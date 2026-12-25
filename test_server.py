"""python3 test_server.py"""
import os, tempfile, threading, unittest
os.environ["DATA_DIR"] = tempfile.mkdtemp()
os.environ["ADMIN_PASSWORD"] = "test"
import server as s
from datetime import timedelta
s.init()


class T(unittest.TestCase):
    def setUp(self):
        self.c = s.db()
        self.c.execute("DELETE FROM bookings")
        self.c.execute("DELETE FROM svc")
        self.day = (s.now().date() + timedelta(days=2)).isoformat()

    def tearDown(self):
        self.c.close()

    def book(self, start=600, n=0, **k):
        con = s.db()
        try:
            return s.create(con, {"day": self.day, "start": start, "wash": "full", "cls": "sedan", "name": "Тест",
                                  "phone": f"5550000{n:02d}", **k})
        finally:
            con.close()

    def test_hours(self):
        t = [x["t"] for x in s.slots(self.c, self.day, 120)]
        self.assertEqual((t[0], t[-1]), (600, 1080))
        self.assertEqual(s.slots(self.c, self.day, 240)[-1]["t"], 1020)  # длинная работа успевает до 21:00
        for bad in (570, 1110, 615):
            with self.assertRaises(s.Bad):
                self.book(bad)

    def test_three_boxes(self):
        for i in range(3):
            self.book(n=i)
        self.assertEqual({r["box"] for r in s.day_rows(self.c, self.day)}, {1, 2, 3})
        with self.assertRaises(s.Bad) as e:
            self.book(660, n=4)
        self.assertEqual(e.exception.code, "taken")
        self.book(720, n=5)  # в 12:00 боксы уже свободны

    def test_race(self):
        res = []

        def go(i):
            try:
                self.book(n=i); res.append(1)
            except s.Bad as e:
                res.append(e.code)
        ts = [threading.Thread(target=go, args=(i,)) for i in range(20)]
        [t.start() for t in ts]; [t.join() for t in ts]
        self.assertEqual((res.count(1), res.count("taken")), (3, 17))

    def test_cancel_frees_box(self):
        t = self.book()
        self.c.execute("UPDATE bookings SET status='cancelled' WHERE token=?", (t,))
        self.assertEqual(s.slots(self.c, self.day, 120)[0]["free"], 3)

    def test_phone_limit_and_format(self):
        self.assertEqual(s.phone("555 12-34-56"), "+995555123456")
        for st in (600, 720, 840):
            self.book(st)
        with self.assertRaises(s.Bad) as e:
            self.book(960)
        self.assertEqual(e.exception.code, "too_many")

    def test_price_list(self):
        q = lambda *a: s.quote(self.c, *a)[1]
        self.assertEqual([q("full", c, []) for c in s.CLASSES], [80, 90, 120])
        self.assertEqual([q("body", c, []) for c in s.CLASSES], [60, 70, 70])
        want = dict(leather=200, leathercond=100, engine=150, rain=100, rainall=200, wheel=100, alcside=50, alcfull=150)
        self.assertEqual({e["id"]: e["prices"][0] for e in s.catalog(self.c)["extras"] if e["active"]}, want)
        self.assertEqual(s.quote(self.c, "full", "suv", ["leather", "engine"])[:2], (210, 440))
        self.assertEqual(s.quote(self.c, "body", "sedan", ["rain"])[:2], (120, 160))
        for bad in (["rain", "rainall"], ["wheel", "alcfull"], ["wax"]):
            with self.assertRaises(s.Bad):
                q("full", "sedan", bad)

    def test_admin_prices(self):
        s.save_services(self.c, {"items": [{"id": "full", "mins": [130, 150, 150], "prices": [85, 90, 120]},
                                           {"id": "wax", "mins": [15] * 3, "prices": [None] * 3, "active": True}]})
        self.assertEqual(s.quote(self.c, "full", "sedan", [])[:2], (130, 85))
        self.assertEqual(s.quote(self.c, "full", "sedan", ["wax"])[:2], (145, None))

    def test_admin_block(self):
        for b in (1, 2, 3):
            s.create(self.c, {"kind": "block", "day": self.day, "start": 600, "dur": 660, "box": b}, admin=True)
        self.assertFalse(any(x["free"] for x in s.slots(self.c, self.day, 120)))


unittest.main()
