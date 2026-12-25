#!/usr/bin/env python3
"""The Park Detailing: сайт и онлайн-запись. Только стандартная библиотека Python 3.9+."""
import hmac, json, os, re, secrets, sqlite3, threading, time
from datetime import date, datetime, timedelta, timezone
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
DATA = Path(os.environ.get("DATA_DIR", ROOT / "data"))
PORT = int(os.environ.get("PORT", "8770"))
HOST = os.environ.get("HOST", "127.0.0.1")
SECURE = os.environ.get("SECURE_COOKIE") == "1"  # включить, когда сайт на https

TZ = timezone(timedelta(hours=4))  # Тбилиси, без перехода на летнее время
BOXES = 3
OPEN, CLOSE, LAST_START, STEP = 10 * 60, 21 * 60, 18 * 60, 30  # минуты от полуночи
LEAD = 30          # за сколько минут минимум можно записаться
HORIZON = 30       # на сколько дней вперёд
MAX_PER_PHONE = 3  # активных записей на один номер
STATUSES = ("booked", "arrived", "done", "noshow", "cancelled")
BUSY = "status NOT IN ('cancelled','noshow')"

CATALOG = json.loads((ROOT / "services.json").read_text("utf-8"))
CLASSES = [c["id"] for c in CATALOG["classes"]]
WASHES = [w["id"] for w in CATALOG["washes"]]
EXTRAS = [e["id"] for e in CATALOG["extras"]]
SESSIONS, LOGIN_LOCK = {}, threading.Lock()


class Bad(Exception):
    def __init__(self, code, status=400):
        super().__init__(code)
        self.code, self.status = code, status


def db():
    con = sqlite3.connect(DATA / "park.db", timeout=10, isolation_level=None)
    con.row_factory = sqlite3.Row
    return con


def init():
    DATA.mkdir(parents=True, exist_ok=True)
    con = db()
    con.executescript("""
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS bookings(
      id INTEGER PRIMARY KEY, token TEXT UNIQUE NOT NULL, day TEXT NOT NULL,
      start INTEGER NOT NULL, dur INTEGER NOT NULL, box INTEGER NOT NULL,
      kind TEXT NOT NULL DEFAULT 'wash', wash TEXT, cls TEXT, extras TEXT NOT NULL DEFAULT '[]',
      name TEXT, phone TEXT, car TEXT, note TEXT, price INTEGER,
      status TEXT NOT NULL DEFAULT 'booked', source TEXT NOT NULL, created TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS by_day ON bookings(day);
    CREATE TABLE IF NOT EXISTS svc(
      id TEXT PRIMARY KEY, mins TEXT NOT NULL, prices TEXT NOT NULL, active INTEGER NOT NULL);
    """)
    con.close()
    f = DATA / "admin-password.txt"
    if not os.environ.get("ADMIN_PASSWORD") and not f.exists():
        fd = os.open(f, os.O_WRONLY | os.O_CREAT, 0o600)
        with os.fdopen(fd, "w") as h:
            h.write(secrets.token_urlsafe(9) + "\n")


def password():
    return os.environ.get("ADMIN_PASSWORD") or (DATA / "admin-password.txt").read_text().strip()


def now():
    return datetime.now(TZ)


def catalog(con):
    """Услуги из services.json, поверх которых лежат правки из админки."""
    over = {r["id"]: r for r in con.execute("SELECT * FROM svc")}

    def merge(item):
        o = over.get(item["id"])
        item = {"mins": [item.get("min")] * len(CLASSES), **item}
        return {**item, "mins": json.loads(o["mins"]) if o else item["mins"],
                "prices": json.loads(o["prices"]) if o else item["prices"],
                "active": bool(o["active"]) if o else not item.get("off")}
    return {"classes": CATALOG["classes"], "washes": [merge(w) for w in CATALOG["washes"]],
            "extras": [merge(e) for e in CATALOG["extras"]]}


def quote(con, wash, cls, extras):
    cat = catalog(con)
    if wash not in WASHES or cls not in CLASSES or not isinstance(extras, list):
        raise Bad("bad_service")
    n = CLASSES.index(cls)
    by_id = {e["id"]: e for e in cat["extras"] if e["active"]}
    if any(not isinstance(x, str) or x not in by_id for x in extras):
        raise Bad("bad_service")
    extras = [e for e in EXTRAS if e in extras]
    one = [by_id[e]["one"] for e in extras if by_id[e].get("one")]
    if len(one) != len(set(one)):  # два руля или два антидождя сразу не бывает
        raise Bad("bad_service")
    items = [next(w for w in cat["washes"] if w["id"] == wash)] + [by_id[e] for e in extras]
    prices = [x["prices"][n] for x in items]
    return sum(x["mins"][n] for x in items), None if None in prices else sum(prices), extras


def parse_day(s, public=True):
    try:
        d = date.fromisoformat(s)
    except (TypeError, ValueError):
        raise Bad("bad_date")
    today = now().date()
    if public and not today <= d <= today + timedelta(days=HORIZON):
        raise Bad("bad_date")
    return d.isoformat()


def day_rows(con, day):
    return con.execute(f"SELECT box,start,dur FROM bookings WHERE day=? AND {BUSY}", (day,)).fetchall()


def free_boxes(rows, start, dur):
    busy = {r["box"] for r in rows if r["start"] < start + dur and start < r["start"] + r["dur"]}
    free = [b for b in range(1, BOXES + 1) if b not in busy]
    # первым берём бокс, где предыдущая машина закончила позже: меньше пустых окон
    ends = {b: max([r["start"] + r["dur"] for r in rows if r["box"] == b and r["start"] < start] or [0]) for b in free}
    return sorted(free, key=lambda b: (-ends[b], b))


def slots(con, day, dur):
    rows, n = day_rows(con, day), now()
    floor = n.hour * 60 + n.minute + LEAD if day == n.date().isoformat() else 0
    return [{"t": s, "free": len(free_boxes(rows, s, dur))}
            for s in range(OPEN, LAST_START + 1, STEP) if s + dur <= CLOSE and s >= floor]


def text(v, limit):
    if v is not None and not isinstance(v, str):
        raise Bad("bad_input")
    return re.sub(r"[\x00-\x08\x0b-\x1f\x7f]", "", v or "").strip()[:limit]


def phone(v):
    d = re.sub(r"\D", "", text(v, 40))
    if d.startswith("00"):
        d = d[2:]
    if len(d) == 9 and d[0] == "5":
        d = "995" + d
    if not 10 <= len(d) <= 15:
        raise Bad("bad_phone")
    return "+" + d


def create(con, p, admin=False):
    day = parse_day(p.get("day"), not admin)
    start = p.get("start")
    if type(start) is not int:
        raise Bad("bad_time")
    kind = "block" if admin and p.get("kind") == "block" else "wash"
    name, tel, price, wash, cls, extras = text(p.get("name"), 60), None, None, None, None, []
    if kind == "wash":
        wash, cls = p.get("wash"), p.get("cls")
        dur, price, extras = quote(con, wash, cls, p.get("extras") or [])
        if len(name) < 2:
            raise Bad("bad_name")
        tel = phone(p.get("phone")) if p.get("phone") or not admin else None
    else:
        dur = p.get("dur")
        if type(dur) is not int or not 15 <= dur <= CLOSE - OPEN:
            raise Bad("bad_time")
    if admin:
        if not OPEN <= start or start % 5 or start + dur > CLOSE:
            raise Bad("bad_time")
    elif start not in [s["t"] for s in slots(con, day, dur)]:
        raise Bad("bad_time")
    want = p.get("box") if admin else None
    if want is not None and want not in range(1, BOXES + 1):
        raise Bad("bad_box")
    token = secrets.token_urlsafe(16)
    con.execute("BEGIN IMMEDIATE")  # проверка и запись под одним замком: двойной брони не будет
    try:
        if not admin:
            n = now()
            active = con.execute(
                "SELECT count(*) FROM bookings WHERE phone=? AND status='booked' AND (day>? OR (day=? AND start>?))",
                (tel, n.date().isoformat(), n.date().isoformat(), n.hour * 60 + n.minute)).fetchone()[0]
            if active >= MAX_PER_PHONE:
                raise Bad("too_many", 429)
        free = free_boxes(day_rows(con, day), start, dur)
        if want:
            free = [b for b in free if b == want]
        if not free:
            raise Bad("taken", 409)
        con.execute(
            "INSERT INTO bookings(token,day,start,dur,box,kind,wash,cls,extras,name,phone,car,note,price,source,created)"
            " VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (token, day, start, dur, free[0], kind, wash, cls, json.dumps(extras), name, tel, text(p.get("car"), 80),
             text(p.get("note"), 400), price, "admin" if admin else "site", now().isoformat(timespec="seconds")))
        con.execute("COMMIT")
    except BaseException:
        con.execute("ROLLBACK")
        raise
    return token


def full(r):
    return {**dict(r), "extras": json.loads(r["extras"])}


def mine(con, token):
    r = con.execute("SELECT * FROM bookings WHERE token=? AND kind='wash'", (token,)).fetchone()
    if not r:
        raise Bad("not_found", 404)
    return r


def can_cancel(r):
    n = now()
    return r["status"] == "booked" and (r["day"], r["start"]) > (n.date().isoformat(), n.hour * 60 + n.minute)


def public_view(r):
    keys = ("token", "day", "start", "dur", "box", "wash", "cls", "name", "car", "price", "status")
    return {**{k: r[k] for k in keys}, "extras": json.loads(r["extras"]), "can_cancel": can_cancel(r)}


def ics(r):
    start = datetime.combine(date.fromisoformat(r["day"]), datetime.min.time(), TZ) + timedelta(minutes=r["start"])
    f = lambda d: d.astimezone(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    return "\r\n".join([
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Park Detailing//Booking//EN", "BEGIN:VEVENT",
        f"UID:{r['id']}-{r['day']}@park-detailing", f"DTSTAMP:{f(now())}", f"DTSTART:{f(start)}",
        f"DTEND:{f(start + timedelta(minutes=r['dur']))}", f"SUMMARY:The Park Detailing, 3-phase wash, box {r['box']}",
        "LOCATION:72A Chavchavadze Ave\\, entrance from 11 Mosashvili St\\, Tbilisi", "GEO:41.7108206;44.7547378",
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:The Park Detailing", "TRIGGER:-PT1H", "END:VALARM",
        "END:VEVENT", "END:VCALENDAR", ""])


def save_services(con, p):
    items = p.get("items")
    if not isinstance(items, list):
        raise Bad("bad_input")
    n, rows = len(CLASSES), []
    whole = lambda v, low, top: type(v) is int and low <= v <= top
    for i in items:
        if not isinstance(i, dict) or i.get("id") not in WASHES + EXTRAS:
            raise Bad("bad_input")
        pr, ms, wash = i.get("prices"), i.get("mins"), i["id"] in WASHES
        if (not isinstance(pr, list) or not isinstance(ms, list) or len(pr) != n or len(ms) != n
                or not all(whole(m, 15 if wash else 0, CLOSE - OPEN) for m in ms)
                or not all(x is None or whole(x, 0, 100000) for x in pr)):
            raise Bad("bad_input")
        rows.append((i["id"], json.dumps(ms), json.dumps(pr), 1 if wash or i.get("active") else 0))
    con.execute("BEGIN IMMEDIATE")
    con.executemany("INSERT OR REPLACE INTO svc VALUES(?,?,?,?)", rows)
    con.execute("COMMIT")


TYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
         ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
         ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".ico": "image/x-icon"}


class Handler(BaseHTTPRequestHandler):
    server_version, sys_version, timeout = "park", "", 20

    def log_message(self, fmt, *a):  # без query-строк и токенов в логах
        print(self.command, re.sub(r"/api/b/[^/.?]+", "/api/b/…", self.path.split("?")[0]), a[1] if len(a) > 1 else "", flush=True)

    def send(self, body, ctype="application/json; charset=utf-8", status=200, headers=()):
        if not isinstance(body, (bytes, str)):
            body = json.dumps(body, ensure_ascii=False)
        body = body.encode() if isinstance(body, str) else body
        self.send_response(status)
        for k, v in (("Content-Type", ctype), ("Content-Length", str(len(body))), ("Cache-Control", "no-cache"),
                     ("X-Content-Type-Options", "nosniff"), ("X-Frame-Options", "SAMEORIGIN"),
                     ("Referrer-Policy", "same-origin"), *headers):
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def session(self):
        c = SimpleCookie(self.headers.get("Cookie", "")).get("park")
        return c.value if c and SESSIONS.get(c.value, 0) > time.time() else None

    def body(self):
        if "application/json" not in self.headers.get("Content-Type", ""):
            raise Bad("bad_input", 415)
        try:
            n = int(self.headers.get("Content-Length", 0))
        except ValueError:
            raise Bad("bad_input")
        if not 0 <= n <= 20000:
            raise Bad("too_big", 413)
        try:
            p = json.loads(self.rfile.read(n) or b"{}")
        except ValueError:
            raise Bad("bad_input")
        if not isinstance(p, dict):
            raise Bad("bad_input")
        return p

    def handle_any(self, fn):
        con = db()
        try:
            u = urlparse(self.path)
            fn(con, u.path, {k: v[0] for k, v in parse_qs(u.query).items()})
        except Bad as e:
            self.send({"error": e.code}, status=e.status)
        except (BrokenPipeError, ConnectionResetError, TimeoutError):
            pass
        except Exception as e:
            print("ERROR", type(e).__name__, e, flush=True)
            self.send({"error": "server"}, status=500)
        finally:
            con.close()

    def do_GET(self):
        self.handle_any(self.get)

    do_HEAD = do_GET

    def do_POST(self):
        self.handle_any(self.post)

    def get(self, con, path, q):
        if path == "/api/services":
            c = catalog(con)
            c["extras"] = [e for e in c["extras"] if e["active"]]
            return self.send({**c, "today": now().date().isoformat(), "horizon": HORIZON, "boxes": BOXES})
        if path == "/api/slots":
            dur, price, _ = quote(con, q.get("wash"), q.get("cls"), [x for x in q.get("extras", "").split(",") if x])
            return self.send({"dur": dur, "price": price, "slots": slots(con, parse_day(q.get("day")), dur)})
        if path == "/api/next":
            for i in range(HORIZON + 1):
                d = (now().date() + timedelta(days=i)).isoformat()
                s = next((s for s in slots(con, d, CATALOG["washes"][0]["mins"][0]) if s["free"]), None)
                if s:
                    return self.send({"day": d, "start": s["t"]})
            return self.send({"day": None})
        m = re.fullmatch(r"/api/b/([\w-]{10,40})(\.ics)?", path)
        if m:
            r = mine(con, m[1])
            return self.send(ics(r), "text/calendar; charset=utf-8") if m[2] else self.send(public_view(r))
        if path.startswith("/api/admin/"):
            if not self.session():
                raise Bad("auth", 401)
            if path == "/api/admin/day":
                rows = con.execute("SELECT * FROM bookings WHERE day=? ORDER BY start,box", (parse_day(q.get("day"), False),))
                return self.send({"rows": [full(r) for r in rows], "today": now().date().isoformat(),
                                  "now": now().hour * 60 + now().minute})
            if path == "/api/admin/services":
                return self.send(catalog(con))
        if path.startswith("/api/"):
            raise Bad("not_found", 404)
        f = (PUBLIC / {"/": "index.html", "/admin": "admin.html"}.get(path, path.lstrip("/"))).resolve()
        if PUBLIC not in f.parents or not f.is_file() or f.suffix not in TYPES:
            return self.send("Not found", "text/plain", 404)
        self.send(f.read_bytes(), TYPES[f.suffix])

    def post(self, con, path, q):
        p = self.body()
        if path == "/api/bookings":
            return self.send(public_view(mine(con, create(con, p))), status=201)
        m = re.fullmatch(r"/api/b/([\w-]{10,40})/cancel", path)
        if m:
            if not can_cancel(mine(con, m[1])):
                raise Bad("too_late", 409)
            con.execute("UPDATE bookings SET status='cancelled' WHERE token=? AND status='booked'", (m[1],))
            return self.send(public_view(mine(con, m[1])))
        if path == "/api/admin/login":
            with LOGIN_LOCK:  # одна попытка в секунду на всех: перебор не имеет смысла
                time.sleep(1)
                ok = hmac.compare_digest(str(p.get("password", "")).encode(), password().encode())
            if not ok:
                raise Bad("wrong_password", 403)
            sid = secrets.token_urlsafe(24)
            SESSIONS[sid] = time.time() + 14 * 86400
            flags = "; Secure" if SECURE else ""
            return self.send({"ok": 1}, headers=[("Set-Cookie", f"park={sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=1209600{flags}")])
        sid = self.session()
        if not path.startswith("/api/admin/"):
            raise Bad("not_found", 404)
        if not sid:
            raise Bad("auth", 401)
        if path == "/api/admin/logout":
            SESSIONS.pop(sid, None)
            return self.send({"ok": 1})
        if path == "/api/admin/bookings":
            create(con, p, admin=True)
            return self.send({"ok": 1}, status=201)
        if path == "/api/admin/services":
            save_services(con, p)
            return self.send({"ok": 1})
        m = re.fullmatch(r"/api/admin/bookings/(\d+)", path)
        if m:
            st = p.get("status")
            if st not in STATUSES:
                raise Bad("bad_input")
            con.execute("BEGIN IMMEDIATE")
            try:
                r = con.execute("SELECT * FROM bookings WHERE id=?", (int(m[1]),)).fetchone()
                if not r:
                    raise Bad("not_found", 404)
                back = r["status"] in ("cancelled", "noshow") and st not in ("cancelled", "noshow")
                if back and r["box"] not in free_boxes(day_rows(con, r["day"]), r["start"], r["dur"]):
                    raise Bad("taken", 409)
                con.execute("UPDATE bookings SET status=? WHERE id=?", (st, r["id"]))
                con.execute("COMMIT")
            except BaseException:
                con.execute("ROLLBACK")
                raise
            return self.send({"ok": 1})
        raise Bad("not_found", 404)


if __name__ == "__main__":
    init()
    print(f"The Park Detailing: http://{HOST}:{PORT}  админка: /admin", flush=True)
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
