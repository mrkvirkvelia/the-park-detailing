/* Пробная версия без сервера: те же правила записи, данные живут только в этой вкладке. */
{
window.DEMO = true;
const CAT = __CATALOG__, OPEN = 600, CLOSE = 1260, LAST = 1080, STEP = 30, LEAD = 30, HORIZON = 30, BOXES = 3;
CAT.extras = CAT.extras.filter(e => !e.off).map(e => ({ ...e, mins: [e.min, e.min, e.min], active: true }));
let list = []; try { list = JSON.parse(sessionStorage.getItem('park')) || [] } catch {}
const now = () => { const d = new Date(Date.now() + 4 * 36e5); return { day: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() } };
const plus = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) };
const quote = (wash, cls, extras) => { const i = CAT.classes.findIndex(c => c.id === cls), a = [CAT.washes.find(w => w.id === wash), ...CAT.extras.filter(e => extras.includes(e.id))];
  return { dur: a.reduce((s, x) => s + x.mins[i], 0), price: a.reduce((s, x) => s + x.prices[i], 0) } };
const free = (day, s, dur) => [1, 2, 3].filter(b => !list.some(r => r.day === day && r.box === b && r.status !== 'cancelled' && r.start < s + dur && s < r.start + r.dur));
const slots = (day, dur) => { const n = now(), out = []; for (let s = OPEN; s <= LAST; s += STEP) if (s + dur <= CLOSE && (day !== n.day || s >= n.min + LEAD)) out.push({ t: s, free: free(day, s, dur).length }); return out };
const view = r => { const n = now(); return { ...r, can_cancel: r.status === 'booked' && (r.day > n.day || r.day === n.day && r.start > n.min) } };
const save = () => { try { sessionStorage.setItem('park', JSON.stringify(list)) } catch {} };
const fail = (error, status) => { throw { error, status } };
const route = (u, body) => {
  const q = u.searchParams, p = u.pathname, t = now().day;
  if (p === '/api/services') return { ...CAT, today: t, horizon: HORIZON, boxes: BOXES };
  if (p === '/api/next') { for (let i = 0; i <= HORIZON; i++) { const d = plus(t, i), s = slots(d, CAT.washes[0].mins[0]).find(s => s.free); if (s) return { day: d, start: s.t } } return { day: null } }
  if (p === '/api/slots') { const r = quote(q.get('wash'), q.get('cls'), q.get('extras').split(',')); return { ...r, slots: slots(q.get('day'), r.dur) } }
  if (p === '/api/bookings') {
    const r = quote(body.wash, body.cls, body.extras), box = free(body.day, body.start, r.dur)[0];
    if (!slots(body.day, r.dur).some(s => s.t === body.start)) fail('bad_time', 400);
    if (!box) fail('taken', 409);
    const { day, start, wash, cls, extras } = body; // имя и телефон в пробной версии не сохраняются
    const b = { token: 'demo-' + (list.length + 1), day, start, wash, cls, extras, ...r, box, status: 'booked' }; list.push(b); save(); return view(b) }
  const m = p.match(/^\/api\/b\/([\w-]+)(\/cancel)?$/), b = m && list.find(b => b.token === m[1]);
  if (!b) fail('not_found', 404);
  if (m[2]) { b.status = 'cancelled'; save() }
  return view(b);
};
const real = window.fetch;
window.fetch = async (url, o) => {
  if (!String(url).startsWith('/api/')) return real(url, o);
  try { return new Response(JSON.stringify(route(new URL(url, 'http://demo'), o?.body && JSON.parse(o.body)))) }
  catch (e) { return new Response(JSON.stringify({ error: e.error || 'x' }), { status: e.status || 500 }) }
};
const NOTE = { ru: 'Пробная версия: можно всё нажимать, но запись никуда не отправляется.', en: 'Preview: try everything, bookings are not sent anywhere.', ka: 'საცდელი ვერსია: ყველაფრის გამოცდა შეგიძლიათ, ჩაწერა არსად იგზავნება.' };
const bar = document.createElement('p'); bar.className = 'demo'; document.querySelector('.book-head').append(bar);
const notice = bar.cloneNode();
document.querySelector('#done').before(notice);
const say = () => { notice.textContent = bar.textContent = NOTE[document.documentElement.lang] || NOTE.ru }; say();
new MutationObserver(say).observe(document.documentElement, { attributeFilter: ['lang'] });
}
