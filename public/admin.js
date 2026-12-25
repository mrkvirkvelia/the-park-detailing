{
const $ = id => document.getElementById(id), OPEN = 600, CLOSE = 1260, PX = 748 / (CLOSE - OPEN);
const h = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e ? e[k] = v : e.setAttribute(k, v); e.append(...kids.filter(k => k != null)); return e };
const hm = m => String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), mins = s => { const [a, b] = s.split(':'); return a * 60 + +b };
const ST = { booked: 'Записан', arrived: 'Машина в боксе', done: 'Готово', noshow: 'Не приехал', cancelled: 'Отменена' };
const ERR = { taken: 'Это время в боксе занято.', bad_time: 'Мойка должна поместиться между 10:00 и 21:00.', bad_name: 'Напишите имя.', bad_phone: 'Проверьте телефон.', wrong_password: 'Неверный пароль.', bad_service: 'Один руль и один антидождь на запись.', bad_input: 'Проверьте числа в полях.' };
let cat, day, today, tab = 'day', seq = 0;
const api = async (url, body) => {
  let r, j; try { r = await fetch('/api' + url, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); j = await r.json() } catch { throw new Error('x') }
  if (r.status === 401) { show(false); throw new Error('auth') }
  if (!r.ok) throw new Error(j.error); return j };
const say = e => e.message === 'auth' ? 'Войдите снова.' : ERR[e.message] || 'Не получилось. Попробуйте ещё раз.';
const shift = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) };
const name = id => [...cat.classes, ...cat.washes, ...cat.extras].find(x => x.id === id)?.ru || id;

function show(ok) { $('login').hidden = ok; $('tabs').hidden = !ok; $('dayTab').hidden = !ok || tab !== 'day'; $('svcTab').hidden = !ok || tab !== 'svc' }
async function start() {
  cat = await api('/admin/services');
  day ||= (await api('/services')).today; show(true); await load() }

async function load() {
  const n = ++seq; let r;
  try { r = await api('/admin/day?day=' + day) } catch (e) { $('dayErr').textContent = say(e); return }
  if (n !== seq) return;
  today = r.today; $('dayErr').textContent = ''; $('date').value = day;
  $('title').textContent = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(day + 'T12:00:00Z'));
  const live = r.rows.filter(b => !['cancelled', 'noshow'].includes(b.status)), gone = r.rows.filter(b => !live.includes(b));
  const cars = live.filter(b => b.kind === 'wash');
  $('count').textContent = cars.length ? `Машин: ${cars.length}` : 'Записей пока нет.';
  $('grid').replaceChildren(
    ...Array.from({ length: 12 }, (_, i) => h('div', { className: 'hour', style: `top:${i * 60 * PX}px` }, i < 11 ? hm(OPEN + i * 60) : '')),
    ...[1, 2, 3].map(x => h('div', { className: 'lane', style: `grid-column:${x + 1}` }, ...live.filter(b => b.box === x).map(b =>
      h('button', { className: b.kind === 'block' ? 'block' : b.status, style: `top:${(b.start - OPEN) * PX}px;height:${b.dur * PX - 2}px`, onclick: () => open(b) },
        h('b', {}, hm(b.start) + '–' + hm(b.start + b.dur)), h('span', {}, b.kind === 'block' ? b.name || 'Закрыто' : b.name), b.wash ? h('span', {}, name(b.wash)) : null, b.car ? h('span', {}, b.car) : null)))),
    day === today && r.now >= OPEN && r.now <= CLOSE ? h('div', { className: 'now', style: `top:${(r.now - OPEN) * PX}px` }) : '');
  $('gone').hidden = !gone.length; $('gone').firstElementChild.textContent = `Отменённые и не приехавшие: ${gone.length}`;
  $('gone').lastElementChild.replaceChildren(...gone.map(b => h('li', {}, h('button', { onclick: () => open(b) }, `${hm(b.start)}, ${b.name || 'Закрыто'}, ${ST[b.status].toLowerCase()}`))));
}
function open(b) {
  const err = h('p', { className: 'bad', role: 'alert' }), d = $('dlg');
  const set = status => async () => { try { await api('/admin/bookings/' + b.id, { status }); d.close(); load() } catch (e) { err.textContent = say(e) } };
  const row = (k, v) => v ? h('p', {}, k + ': ', v) : null, wash = b.kind === 'wash';
  const btn = (s, label, main) => b.status === s ? null : h('button', { className: main ? 'main' : '', onclick: set(s) }, label);
  d.replaceChildren(h('h2', {}, wash ? b.name : 'Бокс закрыт'), ...[
    h('p', {}, `${hm(b.start)}–${hm(b.start + b.dur)}, бокс ${b.box}`), row('Статус', wash ? ST[b.status] : null),
    b.phone ? row('Телефон', h('a', { href: 'tel:' + b.phone }, b.phone)) : null, row('Машина', [b.cls && name(b.cls), b.car].filter(Boolean).join(', ')),
    row('Услуга', b.wash && name(b.wash)), row('Допы', b.extras.map(name).join(', ')), row('Цена', b.price != null ? b.price + ' ₾' : ''), row('Комментарий', b.note), wash ? row('Откуда', b.source === 'site' ? 'с сайта' : 'добавил администратор') : row('Причина', b.name), err].filter(Boolean),
    h('div', { className: 'acts' }, ...(wash ? [btn('arrived', 'Машина в боксе', b.status === 'booked'), btn('done', 'Готово', b.status === 'arrived'), btn('booked', 'Вернуть в «Записан»'), btn('noshow', 'Не приехал'), btn('cancelled', 'Отменить запись')] : [btn('cancelled', 'Открыть бокс', true), btn('booked', 'Закрыть снова')]).filter(Boolean), h('button', { onclick: () => d.close() }, 'Закрыть окно')));
  d.showModal();
}
$('add').onclick = () => {
  const d = $('dlg'), err = h('p', { className: 'bad', role: 'alert' }), f = {};
  const field = (k, label, el) => h('label', {}, label, f[k] = el);
  const opts = (a, v) => h('select', { value: v }, ...a.map(([x, y]) => h('option', { value: x }, y)));
  const kind = field('kind', 'Что добавить', opts([['wash', 'Мойка'], ['block', 'Закрыть бокс']]));
  const checks = cat.extras.filter(e => e.active).map(e => h('label', {}, h('input', { type: 'checkbox', value: e.id }), e.ru));
  const wash = h('div', { style: 'display:grid;gap:14px' }, h('div', { className: 'two' }, field('cls', 'Машина', opts(cat.classes.map(c => [c.id, c.ru]))), field('wash', 'Мойка', opts(cat.washes.map(c => [c.id, c.ru])))), h('div', { className: 'two' }, field('name', 'Имя', h('input', { maxLength: 60 })), field('phone', 'Телефон', h('input', { type: 'tel' }))),
    field('car', 'Марка и номер', h('input', { maxLength: 80 })), h('details', {}, h('summary', {}, 'Дополнительные услуги'), h('div', { className: 'checks' }, ...checks)));
  const block = h('div', { className: 'two', hidden: true }, field('until', 'До', h('input', { type: 'time', value: '21:00' })), field('why', 'Причина', h('input', { maxLength: 60 })));
  const form = h('form', { noValidate: true, async onsubmit(ev) { ev.preventDefault();
    const w = f.kind.value === 'wash', s = f.time.value ? mins(f.time.value) : -1;
    try { await api('/admin/bookings', { kind: f.kind.value, day: f.day.value, start: s, box: +f.box.value || null,
      ...(w ? { wash: f.wash.value, cls: f.cls.value, name: f.name.value, phone: f.phone.value, car: f.car.value, extras: checks.map(c => c.firstChild).filter(c => c.checked).map(c => c.value) } : { dur: f.until.value ? mins(f.until.value) - s : 0, name: f.why.value }) });
      day = f.day.value; d.close(); load() } catch (e) { err.textContent = say(e) } } },
    kind, h('div', { className: 'two' }, field('day', 'День', h('input', { type: 'date', value: day })), field('time', 'Начало', h('input', { type: 'time', step: 300, value: '10:00' }))),
    field('box', 'Бокс', opts([['', 'Любой свободный'], [1, 'Бокс 1'], [2, 'Бокс 2'], [3, 'Бокс 3']])), wash, block, err,
    h('div', { className: 'acts', style: 'margin:0' }, h('button', { className: 'main' }, 'Добавить'), h('button', { type: 'button', onclick: () => d.close() }, 'Закрыть окно')));
  f.kind.onchange = () => { wash.hidden = f.kind.value !== 'wash'; wash.style.display = wash.hidden ? 'none' : 'grid'; block.hidden = !wash.hidden };
  d.replaceChildren(h('h2', {}, 'Новая запись'), form); d.showModal();
};
function drawSvc() {
  const cells = (k, a, what, s) => a.map((v, i) => h('input', { type: 'number', inputMode: 'numeric', min: 0, value: v ?? '', 'data-k': k, 'aria-label': `${s.ru}, ${what}, ${cat.classes[i].ru}` }));
  const line = (s, wash) => h('div', { className: 'svc', 'data-id': s.id }, wash ? h('span', { className: 'on' }, s.ru) : h('label', { className: 'on' }, h('input', { type: 'checkbox', checked: s.active }), s.ru),
    h('div', { className: 'nums' }, h('span'), ...['Седан', 'Джип', 'Минивэн'].map(x => h('span', {}, x)), h('span', {}, 'Цена'), ...cells('p', s.prices, 'цена', s), h('span', {}, 'Минут'), ...cells('m', s.mins, 'минут', s)));
  $('svcList').replaceChildren(h('h3', {}, 'Мойка'), ...cat.washes.map(w => line(w, 1)), h('h3', {}, 'Дополнительные услуги. Галочка включает услугу на сайте'), ...cat.extras.map(e => line(e)));
}
$('svcForm').onsubmit = async ev => { ev.preventDefault();
  const v = i => i.value === '' ? null : Number(i.value);
  const items = [...document.querySelectorAll('.svc')].map(r => ({ id: r.dataset.id, mins: [...r.querySelectorAll('[data-k=m]')].map(v), prices: [...r.querySelectorAll('[data-k=p]')].map(v), active: r.querySelector('[type=checkbox]')?.checked ?? true }));
  try { await api('/admin/services', { items }); cat = await api('/admin/services'); drawSvc(); $('svcErr').textContent = ''; const b = ev.submitter; if (b) { b.textContent = 'Сохранено'; setTimeout(() => b.textContent = 'Сохранить', 1800) } } catch (e) { $('svcErr').textContent = say(e) } };
for (const b of document.querySelectorAll('[data-tab]')) b.onclick = () => { tab = b.dataset.tab; for (const x of document.querySelectorAll('[data-tab]')) x.setAttribute('aria-pressed', x === b); show(true); tab === 'svc' ? drawSvc() : load() };
$('login').onsubmit = async ev => { ev.preventDefault(); try { await api('/admin/login', { password: $('pw').value }); $('pw').value = ''; $('loginErr').textContent = ''; await start() } catch (e) { $('loginErr').textContent = say(e) } };
$('out').onclick = async () => { try { await api('/admin/logout', {}) } catch {} show(false) };
$('prev').onclick = () => { day = shift(day, -1); load() }; $('nextD').onclick = () => { day = shift(day, 1); load() }; $('today').onclick = () => { day = today; load() };
$('date').onchange = () => { if ($('date').value) { day = $('date').value; load() } };
setInterval(() => { if (!document.hidden && !$('dayTab').hidden) load() }, 20000);
start().catch(() => show(false));
}
