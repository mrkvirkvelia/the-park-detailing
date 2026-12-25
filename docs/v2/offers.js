// V2 is a self-contained simulation. No contact fields ever enter the ledger.
const storage = {
  read(key, fallback) {
    try { return JSON.parse(localStorage.getItem('the-park.v2.' + key)) ?? fallback }
    catch { return fallback }
  },
  write(key, value) {
    try { localStorage.setItem('the-park.v2.' + key, JSON.stringify(value)) }
    catch { /* In private mode the current page still works in memory. */ }
  }
};
const extra = id => catalog.extras.find(e => e.id === id);
const packages = {
  Start: { wash:'body', includes:[] },
  Comfort: { wash:'full', includes:[] },
  Premium: { wash:'full', includes:['rain','wheel'] }
};
function service(plan, cls) {
  const {wash, includes} = packages[plan];
  const base = catalog.washes.find(w => w.id === wash);
  return {
    wash, includes, base:base.prices[cls],
    price:base.prices[cls] + includes.reduce((n,id) => n + extra(id).prices[cls], 0),
    dur:base.mins[cls] + includes.reduce((n,id) => n + extra(id).min, 0)
  };
}
let bookings = storage.read('bookings', []);
const active = () => bookings.filter(b => !b.cancelled);
// Five paid demo visits earn one wash. Add-ons are always charged separately.
const stamps = (list = active()) => list.reduce((n,b) => n + (b.mode === 'gift' ? -5 : 1), 0);
function cancellable(b) {
  return stamps(active().filter(r => r.id !== b.id)) >= 0;
}
function quote(plan, cls, picks) {
  const s = service(plan, cls);
  const mode = stamps() >= 5 ? 'gift' : 'single';
  const ids = [...new Set([...s.includes, ...picks])];
  const extras = ids.filter(id => !s.includes.includes(id)).map(extra);
  const baseCharge = mode === 'gift' ? 0 : s.base;
  return { plan, cls, wash:s.wash, ids, mode, baseCharge,
    price:s.price - s.base + baseCharge + extras.reduce((n,e) => n + e.prices[cls], 0),
    dur:s.dur + extras.reduce((n,e) => n + e.min, 0) };
}
const clock = () => {
  const d = new Date(Date.now() + 4 * 3600000);
  return {today:d.toISOString().slice(0,10), min:d.getUTCHours()*60 + d.getUTCMinutes()};
};
const plus = (day, n) => new Date(Date.parse(day + 'T12:00:00Z') + n * 86400000).toISOString().slice(0,10);
function openings(day, dur) {
  const {today,min} = clock();
  const busy = active().filter(b => b.day === day);
  const times = [];
  if (day < today || day > plus(today,30)) return times;
  for (let start = 600; start <= 1080 && start + dur <= 1260; start += 30) {
    if (day === today && start < min + 30) continue;
    const bays = [1,2,3].filter(box => !busy.some(b =>
      b.box === box && start < b.start + b.dur && start + dur > b.start));
    times.push({start, bays});
  }
  return times;
}
function nextSlot(dur) {
  const {today} = clock();
  for (let n = 0; n <= 30; n++) {
    const day = plus(today,n);
    const free = openings(day,dur).find(s => s.bays.length);
    if (free) return {day, start:free.start};
  }
}
