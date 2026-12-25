{
const T = {
 ru:{nav_home:'Мойка',nav_book:'Онлайн-запись',nav_studio:'Детейлинг',nav_visit:'Контакты',menu:'Меню',
  eyebrow:'Детейлинг-студия в Тбилиси',h1:'Трёхфазная',h2:'мойка',lead:'Бережно отмоем кузов и приведём в порядок салон за 2–2,5 часа.',cta:'Записаться',next:'Ближайшее время',
  short_addr:'Пр. Чавчавадзе, 72А',daily:'Ежедневно',rinse:'Смыть пену',restore:'Нанести пену',summary:'Ваша запись',
  book_h:'Онлайн-запись',s_car:'Класс автомобиля',s_wash:'Вид мойки',s_extras:'Дополнительные услуги',s_extras_hint:'Можно не выбирать. Время указано сверх основной мойки.',in:'Салон',out:'Кузов и техника',
  s_time:'День и время',s_who:'Ваши контакты',f_name:'Имя',f_phone:'Телефон',f_car:'Марка и номер машины',f_note:'Комментарий',
  noslots:'На этот день свободного времени нет. Выберите другой день.',loading:'Загружаем время…',pips:'Полоски под временем показывают, сколько боксов свободно.',go:'Записаться',choose:'Выбрать время',sending:'Записываем…',ready:'готово к',price:'Итого',lari:'₾',askprice:'Стоимость подскажет администратор',
  studio_h:'Детейлинг в студии',studio_p:'Эти работы занимают больше одного визита на мойку. Позвоните, и мастер назовёт срок и стоимость после осмотра.',call:'Позвонить',
  addr_h:'Адрес',addr:'Проспект Чавчавадзе, 72А',entry:'Заезд в паркинг с улицы Мосашвили, 11.',route:'Построить маршрут',visit_h:'Работаем каждый день',visit_p:'Последняя запись на мойку в 18:00.',phone_h:'Телефон',phone_p:'Звоните, если нужно перенести запись или машина приедет позже.',city:'Тбилиси, Грузия',
  ok_h:'Вы записаны',can_h:'Запись отменена',box:'Бокс',save:'Сохраните эту страницу: по ней можно посмотреть или отменить запись.',cal:'Добавить в календарь',cancel:'Отменить запись',again:'Записаться ещё раз',sure:'Точно отменить запись?',today:'сегодня',tomorrow:'завтра',h:'ч',m:'мин',free:'свободно боксов',
  e:{taken:'Это время только что заняли. Выберите другое.',bad_time:'Это время уже недоступно. Выберите другое.',bad_name:'Напишите имя, хотя бы две буквы.',bad_phone:'Проверьте номер телефона.',too_many:'На этот номер уже есть 3 активные записи. Позвоните нам, чтобы добавить ещё.',too_late:'Отменить онлайн уже нельзя. Позвоните нам.',not_found:'Запись не найдена. Проверьте ссылку.',x:'Не получилось связаться с сервером. Попробуйте ещё раз.'},
  studio:[['Полировка','Возвращаем блеск и убираем мелкие дефекты лака.'],['Керамическое покрытие','Защита кузова и долгий блеск.'],['Защитная плёнка','Закрывает кузов от царапин и сколов.'],['Глубокая химчистка','Сиденья, ковры и все поверхности салона.'],['Удаление вмятин','Без покраски.'],['Восстановление салона','Возвращаем вид изношенным деталям.']]},
 en:{nav_home:'Car wash',nav_book:'Booking',nav_studio:'Detailing',nav_visit:'Contact',menu:'Menu',
  eyebrow:'Detailing studio in Tbilisi',h1:'Three-phase',h2:'car wash',lead:'A gentle exterior wash and a complete interior clean in 2–2.5 hours.',cta:'Book now',next:'Next available',
  short_addr:'72A Chavchavadze Ave.',daily:'Daily',rinse:'Rinse off foam',restore:'Apply foam',summary:'Your booking',
  book_h:'Book a wash',s_car:'Vehicle class',s_wash:'Wash type',s_extras:'Extra services',s_extras_hint:'Optional. The time shown is added to the main wash.',in:'Interior',out:'Body and engine',
  s_time:'Day and time',s_who:'Your details',f_name:'Name',f_phone:'Phone',f_car:'Car model and plate',f_note:'Comment',
  noslots:'No free times on this day. Please choose another day.',loading:'Loading times…',pips:'The bars under each time show how many boxes are free.',go:'Book now',choose:'Choose a time',sending:'Booking…',ready:'ready by',price:'Total',lari:'₾',askprice:'Ask our staff about the price',
  studio_h:'Studio detailing',studio_p:'This work takes longer than a wash visit. Call us, and after an inspection we will tell you the time and price.',call:'Call',
  addr_h:'Address',addr:'72A Chavchavadze Avenue',entry:'Enter the car park from 11 Mosashvili Street.',route:'Get directions',visit_h:'Open every day',visit_p:'The last wash booking starts at 18:00.',phone_h:'Phone',phone_p:'Call us if you need to reschedule or are running late.',city:'Tbilisi, Georgia',
  ok_h:'You are booked',can_h:'Booking cancelled',box:'Box',save:'Save this page: you can use it to view or cancel your booking.',cal:'Add to calendar',cancel:'Cancel booking',again:'Book again',sure:'Cancel this booking?',today:'today',tomorrow:'tomorrow',h:'h',m:'min',free:'boxes free',
  e:{taken:'Someone just took this time. Please choose another.',bad_time:'This time is no longer available. Please choose another.',bad_name:'Enter your name, at least two letters.',bad_phone:'Please check the phone number.',too_many:'This number already has 3 active bookings. Call us to add more.',too_late:'It is too late to cancel online. Please call us.',not_found:'Booking not found. Please check the link.',x:'Could not reach the server. Please try again.'},
  studio:[['Polishing','Restores gloss and removes small paint defects.'],['Ceramic coating','Body protection and lasting shine.'],['Protective film','Shields the body from scratches and chips.'],['Deep dry cleaning','Seats, carpets and every interior surface.'],['Dent removal','No repainting.'],['Interior restoration','Brings worn parts back to life.']]},
 ka:{nav_home:'რეცხვა',nav_book:'ჩაწერა',nav_studio:'დეტეილინგი',nav_visit:'კონტაქტი',menu:'მენიუ',
  eyebrow:'დეტეილინგის სტუდია თბილისში',h1:'სამფაზიანი',h2:'რეცხვა',lead:'ძარის ფრთხილი რეცხვა და სალონის დასუფთავება 2–2,5 საათში.',cta:'ჩაწერა',next:'უახლოესი დრო',
  short_addr:'ჭავჭავაძის გამზ. 72ა',daily:'ყოველდღე',rinse:'ქაფის ჩამორეცხვა',restore:'ქაფის დატანა',summary:'თქვენი ჯავშანი',
  book_h:'ონლაინ ჩაწერა',s_car:'ავტომობილის კლასი',s_wash:'რეცხვის ტიპი',s_extras:'დამატებითი სერვისები',s_extras_hint:'არჩევა სავალდებულო არ არის. მითითებული დრო ემატება ძირითად რეცხვას.',in:'სალონი',out:'ძარა და ტექნიკა',
  s_time:'დღე და დრო',s_who:'თქვენი კონტაქტი',f_name:'სახელი',f_phone:'ტელეფონი',f_car:'მანქანის მარკა და ნომერი',f_note:'კომენტარი',
  noslots:'ამ დღეს თავისუფალი დრო არ არის. აირჩიეთ სხვა დღე.',loading:'დრო იტვირთება…',pips:'დროის ქვეშ ხაზები აჩვენებს, რამდენი ბოქსია თავისუფალი.',go:'ჩაწერა',choose:'დროის არჩევა',sending:'იწერება…',ready:'მზად იქნება',price:'სულ',lari:'₾',askprice:'ფასს ადმინისტრატორი გეტყვით',
  studio_h:'დეტეილინგი სტუდიაში',studio_p:'ამ სამუშაოებს რეცხვაზე მეტი დრო სჭირდება. დაგვირეკეთ და დათვალიერების შემდეგ ვადასა და ფასს გეტყვით.',call:'დარეკვა',
  addr_h:'მისამართი',addr:'ჭავჭავაძის გამზირი 72ა',entry:'პარკინგში შესასვლელი მოსაშვილის ქუჩა 11-დან.',route:'მარშრუტის ნახვა',visit_h:'ვმუშაობთ ყოველდღე',visit_p:'რეცხვაზე ბოლო ჩაწერა 18:00 საათზეა.',phone_h:'ტელეფონი',phone_p:'დაგვირეკეთ, თუ ჩაწერის გადატანა გსურთ ან იგვიანებთ.',city:'თბილისი, საქართველო',
  ok_h:'თქვენ ჩაწერილი ხართ',can_h:'ჩაწერა გაუქმებულია',box:'ბოქსი',save:'შეინახეთ ეს გვერდი: აქედან შეგიძლიათ ჩაწერის ნახვა ან გაუქმება.',cal:'კალენდარში დამატება',cancel:'ჩაწერის გაუქმება',again:'ხელახლა ჩაწერა',sure:'გავაუქმოთ ჩაწერა?',today:'დღეს',tomorrow:'ხვალ',h:'სთ',m:'წთ',free:'თავისუფალი ბოქსი',
  e:{taken:'ეს დრო ახლახან დაიკავეს. აირჩიეთ სხვა.',bad_time:'ეს დრო უკვე მიუწვდომელია. აირჩიეთ სხვა.',bad_name:'ჩაწერეთ სახელი, მინიმუმ ორი ასო.',bad_phone:'შეამოწმეთ ტელეფონის ნომერი.',too_many:'ამ ნომერზე უკვე 3 აქტიური ჩაწერაა. დასამატებლად დაგვირეკეთ.',too_late:'ონლაინ გაუქმება უკვე შეუძლებელია. დაგვირეკეთ.',not_found:'ჩაწერა ვერ მოიძებნა. შეამოწმეთ ბმული.',x:'სერვერთან დაკავშირება ვერ მოხერხდა. სცადეთ ხელახლა.'},
  studio:[['პოლირება','ვაბრუნებთ ბზინვარებას და ვაცილებთ ლაქის მცირე დეფექტებს.'],['კერამიკული დაფარვა','ძარის დაცვა და ხანგრძლივი ბზინვარება.'],['დამცავი ფირი','იცავს ძარას ნაკაწრებისა და ჩამონატეხებისგან.'],['ღრმა ქიმწმენდა','სავარძლები, ხალიჩები და სალონის ყველა ზედაპირი.'],['ჩაზნექილების მოცილება','შეღებვის გარეშე.'],['სალონის აღდგენა','ვაახლებთ გაცვეთილ დეტალებს.']]}
};
const $ = id => document.getElementById(id);
const h = (tag, props = {}, ...kids) => { const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in e ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.filter(k => k != null)); return e; };
const store = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch {} } };
const guess = (navigator.languages || []).map(l => l.slice(0, 2)).find(l => T[l]);
let lang = T[store.get('lang')] ? store.get('lang') : guess || 'ka', t = T[lang];
let cat, day, cls = 'sedan', wash = 'full', picked = new Set, start = null, info = null, nextFree = null, shown = null, req = 0;

const api = async (url, body) => {
  let r, j;
  try { r = await fetch(url, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); j = await r.json() }
  catch { throw new Error('x') }
  if (!r.ok) throw new Error(j.error);
  return j;
};
const say = e => t.e[e.message] || t.e.x;
const hm = m => String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const long = m => [m / 60 | 0 ? (m / 60 | 0) + ' ' + t.h : '', m % 60 ? m % 60 + ' ' + t.m : ''].filter(Boolean).join(' ');
const D = s => new Date(s + 'T12:00:00Z');
const plus = (s, n) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) };
const fmt = (s, o) => new Intl.DateTimeFormat({ ru: 'ru-RU', en: 'en-GB', ka: 'ka-GE' }[lang], { timeZone: 'UTC', ...o }).format(D(s));
const human = s => s === cat.today ? t.today : s === plus(cat.today, 1) ? t.tomorrow : fmt(s, { day: 'numeric', month: 'long' });
const money = n => n + ' ' + t.lari;

const carIcon = id => h('span', { className: 'model ' + id, 'aria-hidden': 'true' });

function draw() {
  t = T[lang]; document.documentElement.lang = lang;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t];
  Object.assign($('rinse').dataset, { rinse: t.rinse, restore: t.restore });
  $('language').textContent = lang.toUpperCase();
  $('menu').setAttribute('aria-label', t.menu);
  $('next').href = shown ? '#book' : '#schedule';
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang);
  $('studioList').replaceChildren(...t.studio.map(([a, b]) => h('li', {}, h('b', {}, a), b)));
  if (!cat) return;
  $('next').replaceChildren(...(nextFree?.day ? [h('span', {}, t.next), h('b', {}, human(nextFree.day) + ', ' + hm(nextFree.start))] : []));
  $('classes').replaceChildren(...cat.classes.map(c => h('button', { type: 'button', 'aria-pressed': c.id === cls, onclick() { cls = c.id; load() } },
    carIcon(c.id), c[lang])));
  const i = cat.classes.findIndex(c => c.id === cls);
  $('washes').replaceChildren(...cat.washes.map(w => h('button', { type: 'button', 'aria-pressed': w.id === wash, onclick() { wash = w.id; load() } },
    h('b', {}, w[lang]), h('small', {}, w['d_' + lang], ' · ', h('span', { className:'duration' }, long(w.mins[i]))), w.prices[i] != null ? h('span', { className: 'cost' }, money(w.prices[i])) : null)));
  $('count').textContent = picked.size || '';
  $('extras').replaceChildren(...['in', 'out'].map(g => h('div', {}, h('h3', {}, t[g]), ...cat.extras.filter(e => e.group === g).map(e =>
    h('button', { type: 'button', 'aria-pressed': picked.has(e.id), onclick() { toggle(e); load() } },
      h('span', {}, e[lang]), h('small', {}, e.prices[i] != null ? h('b', {}, money(e.prices[i])) : null, e.mins[i] ? '+' + long(e.mins[i]) : null))))));
  const left = $('days').scrollLeft;
  $('days').replaceChildren(...Array.from({ length: cat.horizon + 1 }, (_, n) => plus(cat.today, n)).map(d =>
    h('button', { type: 'button', 'aria-pressed': d === day, onclick() { day = d; start = null; load() } }, h('small', {}, fmt(d, { weekday: 'short' })), h('b', {}, String(D(d).getUTCDate())), h('small', {}, fmt(d, { month: 'short' })))));
  $('days').scrollLeft = left;
  const selected = $('days').querySelector('[aria-pressed=true]');
  if (selected && !left && selected.offsetLeft > $('days').clientWidth) {
    $('days').scrollLeft = selected.offsetLeft - $('days').clientWidth / 2;
  }
  drawSlots(); drawSum(); if (shown) drawDone();
}
function toggle(e) {
  if (picked.delete(e.id)) return;
  if (e.one) for (const x of cat.extras) if (x.one === e.one) picked.delete(x.id);
  picked.add(e.id);
}
function drawSlots() {
  const box = $('slots');
  if (!info) return box.replaceChildren(h('p', {}, t.loading));
  if (!info.slots.some(s => s.free)) return box.replaceChildren(h('p', {}, t.noslots));
  box.replaceChildren(...info.slots.map(s => h('button', { type: 'button', disabled: !s.free, 'aria-pressed': s.t === start, 'aria-label': `${hm(s.t)}, ${t.free}: ${s.free}`, title: `${t.free}: ${s.free}`,
    onclick() { start = s.t; $('err').textContent = ''; drawSlots(); drawSum() } }, hm(s.t), h('i', {}, ...Array.from({ length: cat.boxes }, (_, n) => h('span', { className: n < s.free ? '' : 'off' }))))));
}
function drawSum() {
  const dur = info?.dur, w = cat.washes.find(w => w.id === wash);
  $('sumText').replaceChildren(
    h('div', { className: 't' }, start == null ? cat.classes.find(c => c.id === cls)[lang] : `${human(day)}, ${hm(start)}`),
    h('div', {}, dur ? long(dur) + (start == null ? '' : `, ${t.ready} ${hm(start + dur)}`) : ''),
    h('ul', {}, h('li', {}, w[lang]), ...cat.extras.filter(e => picked.has(e.id)).map(e => h('li', {}, e[lang]))),
    h('div', { className: 'total' }, info?.price != null ? t.price : null,
      info?.price != null ? h('b', {}, money(info.price)) : h('span', { className: 'ask' }, info ? t.askprice : t.loading)));
  $('go').textContent = start == null ? t.choose : t.go;
}
async function load(keep) {
  const n = ++req;
  if (!keep) $('err').textContent = '';
  draw();
  try {
    const r = await api(`/api/slots?day=${day}&wash=${wash}&cls=${cls}&extras=${[...picked]}`);
    if (n !== req) return;
    info = r;
    if (!r.slots.some(s => s.t === start && s.free)) start = null;
  } catch (e) { if (n !== req) return; info = { slots: [] }; start = null; $('err').textContent = say(e) }
  drawSlots(); drawSum();
}
function drawDone() {
  const b = shown, off = b.status === 'cancelled', c = cat.classes.find(c => c.id === b.cls), w = cat.washes.find(w => w.id === b.wash);
  const link = `/api/b/${b.token}`;
  $('done').replaceChildren(...[
    h('h2', {}, off ? t.can_h : t.ok_h),
    h('p', { className: 'when' }, `${human(b.day)}, ${hm(b.start)}`),
    h('p', {}, `${t.box} ${b.box}, ${t.ready} ${hm(b.start + b.dur)}`),
    h('p', {}, [w[lang] + ' (' + c[lang] + ')', ...cat.extras.filter(e => b.extras.includes(e.id)).map(e => e[lang])].join(', ')),
    off ? null : h('p', {}, t.addr + '. ' + t.entry + ' ', h('a', { href: document.querySelector('.addr a').href, target: '_blank', rel: 'noopener' }, t.route)),
    b.price != null ? h('p', {}, `${t.price}: ${money(b.price)}`) : null,
    off ? null : h('p', {}, t.save), h('p', { id: 'doneErr', role: 'alert' }),
    h('div', { className: 'acts' },
      off || !b.can_cancel || window.DEMO ? null : h('a', { className: 'btn', href: link + '.ics' }, t.cal),
      b.can_cancel ? h('button', { type: 'button', className: 'btn ghost', async onclick() {
        if (!confirm(t.sure)) return;
        try { shown = await api(link + '/cancel', {}); drawDone() } catch (e) { $('doneErr').textContent = say(e) } } }, t.cancel) : null,
      h('a', { className: 'btn ghost', href: '#book', onclick(e) { e.preventDefault(); history.replaceState(null, '', location.pathname); shown = null; start = null; $('done').hidden = true; $('book').classList.remove('is-done'); load() } }, t.again))].filter(Boolean));
  $('next').href = '#book'; $('done').hidden = false; $('book').classList.add('is-done');
}
$('form').onsubmit = async ev => {
  ev.preventDefault();
  const bad = (id, code) => { $('err').textContent = t.e[code]; $(id).setAttribute('aria-invalid', 'true'); $(id).focus() };
  for (const i of ['name', 'phone']) $(i).removeAttribute('aria-invalid');
  if (start == null) return $('days').closest('fieldset').scrollIntoView();
  if ($('name').value.trim().length < 2) return bad('name', 'bad_name');
  if ($('phone').value.replace(/\D/g, '').length < 9) return bad('phone', 'bad_phone');
  $('go').disabled = true; $('go').textContent = t.sending; $('err').textContent = '';
  try {
    shown = await api('/api/bookings', { day, start, wash, cls, extras: [...picked], name: $('name').value, phone: $('phone').value, car: $('car').value, note: $('note').value });
    history.replaceState(null, '', '?b=' + shown.token); drawDone(); $('done').focus({ preventScroll: true }); $('book').scrollIntoView();
  } catch (e) {
    if (e.message === 'bad_phone' || e.message === 'bad_name') bad(e.message.slice(4), e.message); else $('err').textContent = say(e);
    if (e.message === 'taken' || e.message === 'bad_time') { start = null; load(true); $('days').closest('fieldset').scrollIntoView() }
  }
  $('go').disabled = false; drawSum();
};
for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => { b.closest('details').open = false; lang = b.dataset.lang; store.set('lang', lang); draw() };
document.addEventListener('visibilitychange', () => { if (!document.hidden && cat && !shown) load() });

// Keep the mobile total out of the hero until visitors reach the booking form.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    $('sum').classList.toggle('before-form', !entry.isIntersecting && entry.boundingClientRect.top > 0);
  }, { rootMargin: '0px 0px -150px 0px' });
  observer.observe($('form'));
}

const langs = document.querySelector('.langs');
const menu = $('menu');
function openMenu(open) {
  menu.setAttribute('aria-expanded', open);
  $('nav').classList.toggle('open', open);
}
menu.onclick = () => openMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => {
  if (!langs.contains(e.target)) langs.open = false;
  if (!menu.contains(e.target)) openMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (langs.open) { langs.open = false; langs.querySelector('summary').focus() }
  if ($('nav').classList.contains('open')) { openMenu(false); menu.focus() }
});

draw();
(async () => {
  try {
    [cat, nextFree] = await Promise.all([api('/api/services'), api('/api/next')]);
    day = nextFree.day || cat.today;
    const token = new URLSearchParams(location.search).get('b');
    if (token) try { shown = await api('/api/b/' + encodeURIComponent(token)); draw(); $('book').scrollIntoView() } catch (e) { await load(); $('err').textContent = say(e); return }
    load();
  } catch (e) { $('go').textContent = t.choose; $('err').textContent = say(e) }
})();
}
