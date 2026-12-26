// One journey per landing or new booking attempt. Reloads and receipts are not new landings.
const metrics = (() => {
  const empty = () => ({ stages:[0,0,0,0,0], extras:0, upgrades:0, comparisons:0,
    gifts:0, withExtras:0, gross:0, cancelled:0, plans:{Start:0, Comfort:0, Premium:0} });
  let data = storage.read('analytics',empty());
  const sessionKey = 'the-park.v3.journey';
  let journey;
  try { journey = JSON.parse(sessionStorage.getItem(sessionKey)) } catch {}
  function save() {
    storage.write('analytics', data);
    try { sessionStorage.setItem(sessionKey, JSON.stringify(journey)) } catch {}
  }
  function begin() { journey = {step:0}; data.stages[0]++; save() }
  function reach(step) {
    if (!journey || journey.step === 4) begin();
    while (journey.step < step) data.stages[++journey.step]++;
    save();
  }
  function event(name) {
    if (!journey || journey.step === 4) begin();
    if (!journey[name]) { journey[name] = true; data[name]++; save() }
  }
  function finish(b) {
    reach(4);
    data.plans[b.plan]++;
    if (b.ids.length) data.withExtras++;
    if (b.mode === 'gift') data.gifts++;
    data.gross += b.price;
    save();
  }
  const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  if (location.hash === '#analytics') journey = null;
  else if (!location.search.includes('b=') && (!reload || !journey)) begin();
  window.addEventListener('storage', e => {
    if (e.key === 'the-park.v3.analytics') data = storage.read('analytics',empty());
  });
  return {begin,reach,event,finish, read:() => data,
    click(key) { data[key]=(data[key]||0)+1; save() },
    cancel() { data.cancelled++; save() },
    reset() { data = empty(); journey = null; save() }
  };
})();
