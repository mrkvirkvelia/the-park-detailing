/* Пробная версия без сервера: те же правила записи, данные живут только в этой вкладке. */
{
window.DEMO = true;
const CAT = {"classes": [{"id": "sedan", "ru": "Седан, хэтчбек", "ka": "სედანი, ჰეტჩბეკი", "en": "Sedan, hatchback"}, {"id": "suv", "ru": "Джип, кроссовер", "ka": "ჯიპი, კროსოვერი", "en": "SUV, crossover"}, {"id": "van", "ru": "Минивэн, 3 ряда", "ka": "მინივენი, 3 რიგი", "en": "Minivan, 3 rows"}], "washes": [{"id": "full", "mins": [120, 150, 150], "prices": [80, 90, 120], "ru": "Комплексная мойка", "ka": "კომპლექსური რეცხვა", "en": "Full wash", "d_ru": "Трёхфазная, кузов и салон", "d_ka": "სამფაზიანი, ძარა და სალონი", "d_en": "Three-phase, exterior and interior"}, {"id": "body", "mins": [90, 90, 90], "prices": [60, 70, 70], "ru": "Мойка кузова", "ka": "ძარის რეცხვა", "en": "Exterior wash", "d_ru": "Трёхфазная, только снаружи", "d_ka": "სამფაზიანი, მხოლოდ გარედან", "d_en": "Three-phase, outside only"}], "extras": [{"id": "leather", "min": 30, "group": "in", "prices": [200, 200, 200], "ru": "Чистка кожи", "ka": "ტყავის წმენდა", "en": "Leather cleaning"}, {"id": "leathercond", "min": 30, "group": "in", "prices": [100, 100, 100], "ru": "Кондиционер для кожи", "ka": "ტყავის კონდიციონერი", "en": "Leather conditioner"}, {"id": "wheel", "min": 30, "group": "in", "prices": [100, 100, 100], "ru": "Чистка обычного руля", "ka": "ჩვეულებრივი საჭის წმენდა", "en": "Standard steering wheel cleaning", "one": "wheel"}, {"id": "alcside", "min": 30, "group": "in", "prices": [50, 50, 50], "ru": "Руль с алькантарой по бокам", "ka": "საჭე, ალკანტარა გვერდებზე", "en": "Steering wheel, Alcantara sides", "one": "wheel"}, {"id": "alcfull", "min": 30, "group": "in", "prices": [150, 150, 150], "ru": "Руль полностью в алькантаре", "ka": "საჭე, მთლიანად ალკანტარა", "en": "Steering wheel, full Alcantara", "one": "wheel"}, {"id": "engine", "min": 30, "group": "out", "prices": [150, 150, 150], "ru": "Мойка двигателя", "ka": "ძრავის რეცხვა", "en": "Engine bay wash"}, {"id": "rain", "min": 30, "group": "out", "prices": [100, 100, 100], "ru": "Антидождь на лобовое", "ka": "ანტიწვიმა საქარე მინაზე", "en": "Rain repellent, windshield", "one": "rain"}, {"id": "rainall", "min": 30, "group": "out", "prices": [200, 200, 200], "ru": "Антидождь на все стёкла", "ka": "ანტიწვიმა ყველა მინაზე", "en": "Rain repellent, all glass", "one": "rain"}, {"id": "plastic", "min": 15, "group": "in", "ru": "Уход за пластиком салона", "ka": "სალონის პლასტიკის მოვლა", "en": "Interior plastic care", "prices": [null, null, null], "off": true}, {"id": "seats", "min": 90, "group": "in", "ru": "Химчистка сидений", "ka": "სავარძლების ქიმწმენდა", "en": "Seat dry cleaning", "prices": [null, null, null], "off": true}, {"id": "pet", "min": 30, "group": "in", "ru": "Удаление шерсти животных", "ka": "ცხოველის ბეწვის მოცილება", "en": "Pet hair removal", "prices": [null, null, null], "off": true}, {"id": "trunk", "min": 15, "group": "in", "ru": "Чистка багажника", "ka": "საბარგულის წმენდა", "en": "Trunk cleaning", "prices": [null, null, null], "off": true}, {"id": "ozone", "min": 30, "group": "in", "ru": "Озонирование, удаление запахов", "ka": "ოზონირება, სუნის მოცილება", "en": "Ozone odour removal", "prices": [null, null, null], "off": true}, {"id": "wax", "min": 15, "group": "out", "ru": "Воск для кузова", "ka": "ძარის ცვილი", "en": "Body wax", "prices": [null, null, null], "off": true}, {"id": "clay", "min": 30, "group": "out", "ru": "Очистка кузова глиной", "ka": "ძარის წმენდა თიხით", "en": "Clay bar treatment", "prices": [null, null, null], "off": true}, {"id": "tar", "min": 15, "group": "out", "ru": "Удаление битума и насекомых", "ka": "ბიტუმისა და მწერების მოცილება", "en": "Tar and insect removal", "prices": [null, null, null], "off": true}, {"id": "wheels", "min": 15, "group": "out", "ru": "Глубокая чистка дисков", "ka": "დისკების ღრმა წმენდა", "en": "Deep wheel cleaning", "prices": [null, null, null], "off": true}, {"id": "tires", "min": 0, "group": "out", "ru": "Чернение шин", "ka": "საბურავების გაშავება", "en": "Tire dressing", "prices": [null, null, null], "off": true}, {"id": "under", "min": 15, "group": "out", "ru": "Мойка днища и арок", "ka": "ძირისა და თაღების რეცხვა", "en": "Underbody and arch wash", "prices": [null, null, null], "off": true}]}, OPEN = 600, CLOSE = 1260, LAST = 1080, STEP = 30, LEAD = 30, HORIZON = 30, BOXES = 3;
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
