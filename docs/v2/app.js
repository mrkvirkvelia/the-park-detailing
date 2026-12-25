{
const $ = id => document.getElementById(id);
const el = (tag, props, ...kids) => {
  const e = document.createElement(tag);
  for (const [k,v] of Object.entries(props)) {
    if (k in e) e[k] = v; else e.setAttribute(k,v);
  }
  e.append(...kids.filter(x => x != null));
  return e;
};
const tag = (name,...kids) => el(name,{},...kids);
const block = (className,...kids) => el('div',{className},...kids);
const button = (onclick,...kids) => el('button',{type:'button',onclick},...kids);
const choice = (selected, onclick,...kids) => el('button',{type:'button','aria-pressed':selected,onclick},...kids);
const money = n => n + ' ₾';
const delta = n => (n > 0 ? '+' : '') + money(n);
const hm = n => [Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
const duration = n => [n>=60 ? Math.floor(n/60)+' '+t.h : '',n%60 ? n%60+' '+t.m : ''].filter(Boolean).join(' ');
function fmt(day, options) {
  const date = new Date(day+'T12:00:00Z');
  if (lang === 'ka') {
    if (options.weekday) return ['კვ','ორ','სა','ოთ','ხუ','პა','შა'][date.getUTCDay()];
    const month = ['იან','თებ','მარ','აპრ','მაი','ივნ','ივლ','აგვ','სექ','ოქტ','ნოე','დეკ'][date.getUTCMonth()];
    return options.day ? [date.getUTCDate(),month,options.year ? date.getUTCFullYear() : ''].join(' ').trim() : month;
  }
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, {timeZone:'UTC',...options}).format(date);
}
function human(day) {
  const {today} = clock();
  return day === today ? t.today : day === plus(today,1) ? t.tomorrow : fmt(day,{day:'numeric',month:'long'});
}
let lang = storage.read('language',null) || navigator.languages.map(l=>l.slice(0,2)).find(l=>T[l]) || 'ka';
let t = T[lang], cls = 0, plan = 'Comfort', picks = new Set(), preview = 'rain';
let day = nextSlot(service(plan,cls).dur)?.day || clock().today, start = null;
let shown = bookings.find(b => b.id === new URLSearchParams(location.search).get('b'));
const current = () => quote(plan,cls,picks);
const covered = id => packages[plan].includes.includes(id);
const conflict = id => extra(id).one && current().ids.find(x=>x!==id && extra(x).one === extra(id).one);
const pair = (name,price) => tag('li',tag('span',name),tag('b',money(price)));

function selectPlan(name) {
  if (name !== plan) {
    plan = name;
    // Preserve independent choices. Premium already includes two services.
    for (const id of packages[plan].includes) {
      for (const x of picks) if (extra(x).one === extra(id).one) picks.delete(x);
    }
    preview = plan === 'Premium' ? 'leather' : 'rain';
  }
  metrics.reach(2);
  if (plan === 'Premium') metrics.event('extras');
  refresh();
}
function changeExtra(id) {
  const other = conflict(id);
  const removing = current().ids.includes(id);
  if (covered(id) || (other && covered(other))) {
    for (const x of packages.Premium.includes) picks.add(x);
    plan = 'Comfort';
  }
  if (other) picks.delete(other);
  if (removing) picks.delete(id);
  else { picks.add(id); metrics.event('extras') }
  metrics.reach(2);
  refresh();
}
function renderPlans() {
  $('classes').replaceChildren(...catalog.classes.map((c,i)=>choice(cls === i,()=>{
    cls = i; metrics.reach(1); refresh();
  },el('span',{className:'model '+c.id}),c[lang])));
  $('plans').replaceChildren(...Object.keys(packages).map(name=>{
    const s = service(name,cls);
    return choice(plan === name,()=>selectPlan(name),
      name === 'Comfort' ? el('span',{className:'best'},t.best) : null,
      tag('b',name),tag('small',t[name]),block('plan-price',stamps()>=5 ? tag('s',money(s.price)) : null,
        tag('strong',money(stamps()>=5 ? s.price-s.base : s.price)),duration(s.dur)));
  }));
  $('upgrade').hidden = plan !== 'Start';
  if (plan === 'Start') {
    const diff = quote('Comfort',cls,picks).price - current().price;
    const mins = service('Comfort',cls).dur - service('Start',cls).dur;
    $('upgrade').replaceChildren(block('',tag('b',t.upsell),tag('p',t.upNote+' · +'+duration(mins))),
      button(()=>{ metrics.event('upgrades'); selectPlan('Comfort') },t.upgrade+' '+delta(diff)));
  }
}
function extraAction(id) {
  const other = conflict(id);
  if (current().ids.includes(id)) return t.remove;
  return (other ? t.replace : t.want)+' '+delta(extra(id).prices[cls] - (other ? extra(other).prices[cls] : 0));
}
function compare() {
  $('split').className = preview;
  $('resultName').textContent = extra(preview)[lang]+' · '+duration(extra(preview).min);
  $('reason').textContent = t['reason_'+preview];
  $('slider').setAttribute('aria-label',t.compare+' · '+t[preview]);
  $('want').textContent = extraAction(preview);
  $('want').classList.toggle('chosen', current().ids.includes(preview));
  for (const b of $('suggestions').querySelectorAll('[data-id]')) b.setAttribute('aria-pressed', b.dataset.id === preview);
}
$('slider').oninput = () => {
  $('split').style.setProperty('--at',$('slider').value+'%');
  metrics.event('comparisons');
};
$('want').onclick = () => changeExtra(preview);
function renderExtras() {
  const ids = current().ids;
  const crossSell = ids.includes('leather') && !ids.includes('leathercond') ? 'leathercond'
    : ids.includes('rain') && !covered('rain') ? 'rainall' : null;
  $('related').hidden = !crossSell;
  if (crossSell) {
    const e = extra(crossSell), old = conflict(crossSell);
    const diff = e.prices[cls] - (old ? extra(old).prices[cls] : 0);
    $('related').replaceChildren(block('',tag('b',e[lang]),tag('p',old ? t.replaceRain : t.condition)),
      button(()=>changeExtra(crossSell),delta(diff)+' →'));
  }
  const order = ['rain','leather','wheel'];
  $('suggestions').replaceChildren(...order.map(id=>{
    const e = extra(id), selected = ids.includes(id);
    const show = choice(id===preview,()=>{ preview=id; compare() },
      el('span',{className:'thumb '+id}),tag('b',t[id]),
      tag('small',covered(id) ? t.included : money(e.prices[cls])+' · '+duration(e.min)));
    show.dataset.id=id;
    const add = button(()=>{preview=id; changeExtra(id)},selected ? '✓' : '+');
    add.setAttribute('aria-label',t[id]+' · '+extraAction(id));
    add.setAttribute('aria-pressed', selected);
    return block('rec',show,add);
  }));
  compare();
  $('count').textContent = ids.length || '';
  $('extras').replaceChildren(...['in','out'].map(group=>block('',tag('h3',t[group]),
    ...catalog.extras.filter(e=>e.group===group).map(e=>choice(ids.includes(e.id),()=>changeExtra(e.id),
      tag('span',e[lang]),tag('small',tag('b',covered(e.id)?t.included:money(e.prices[cls])),duration(e.min)))))));
}
function loyalty() {
  const n = stamps();
  return block('loyalty',block('',tag('strong',t.quick),tag('p',n >= 5 ? t.gift+' · −'+money(service(plan,cls).base) : t.progress+' · '+(5-n))),
    block('stamps',...Array.from({length:6},(_,i)=>el('span',{className:i < n || n>=5 ? 'earned' : ''},i===5?'★':i<n?'✓':String(i+1)))));
}
function renderTimes() {
  const {dur} = current(), {today} = clock();
  if (day < today) { day = today; start = null }
  const all = openings(day,dur);
  const free = all.filter(s=>s.bays.length);
  if (start != null && !free.some(s=>s.start===start)) start=null;
  const next = nextSlot(dur);
  $('next').replaceChildren(...(next?[tag('span',t.next),tag('b',human(next.day)+', '+hm(next.start))]:[]));
  $('availability').replaceChildren(tag('b',human(day)+' · '+t.available+' — '+free.length));
  if (!free.length && next) $('availability').append(button(()=>pickDay(next.day),t.nextDay+' · '+human(next.day)+', '+hm(next.start)));
  const days = $('days');
  // Keep the calendar and keyboard focus in place during price and availability updates.
  if (days.dataset.today !== today || days.lang !== lang) {
    days.dataset.today = today;
    days.lang = lang;
    $('weekdays').replaceChildren(...Array.from({length:7},(_,i)=>
      tag('small',fmt(plus(today,i),{weekday:'short'}))));
    days.replaceChildren(...Array.from({length:31},(_,i)=>{
      const d = plus(today,i);
      const cell = choice(d===day,()=>pickDay(d),tag('b',Number(d.slice(-2))),
        tag('small',fmt(d,{month:'short'}).replace(/\.$/,'')));
      cell.dataset.date = d;
      cell.setAttribute('aria-label',fmt(d,{weekday:'long'})+', '+fmt(d,{day:'numeric',month:'long'}));
      return cell;
    }));
  }
  for (const cell of days.children) cell.setAttribute('aria-pressed',cell.dataset.date===day);
  $('slots').replaceChildren(...(free.length ? all.map(s=>{
    const label = hm(s.start)+', '+t.free+' '+s.bays.length;
    const b = choice(s.start===start,()=>{
      start=s.start; metrics.reach(3); $('err').textContent='';
      for (const x of $('slots').children) x.setAttribute('aria-pressed',x===b);
      summary();
    },hm(s.start),tag('i',...[1,2,3].map(i=>el('span',{className:s.bays.includes(i)?'':'off'}))));
    b.disabled=!s.bays.length;
    b.setAttribute('aria-label',label); b.title=label;
    return b;
  }) : [tag('p',t.noslots)]));
  summary();
}
function pickDay(d) { day=d; start=null; metrics.reach(2); $('err').textContent=''; renderTimes() }
function breakdown(q) {
  const s = service(q.plan,q.cls);
  return tag('ul',pair(q.plan==='Premium' ? 'Premium · '+t.Comfort : q.plan,s.base),...q.ids.map(id=>pair(extra(id)[lang],extra(id).prices[q.cls])),
    q.mode === 'gift' ? pair(t.gift,-s.base) : null);
}
function summary() {
  const q = current();
  $('sumText').replaceChildren(
    block('t',start == null ? catalog.classes[cls][lang] : human(day)+', '+hm(start)),
    block('durationLine',duration(q.dur)+(start==null?'':' · '+t.ready+' '+hm(start+q.dur))),
    breakdown(q),block('total',t.price,tag('b',money(q.price))));
  $('go').textContent=start==null?t.choose:t.go;
}
function refresh() {
  $('err').textContent='';
  $('visits').textContent=active().length;
  renderPlans(); renderExtras();
  $('offers').replaceChildren(loyalty());
  renderTimes();
  $('book').classList.toggle('is-done',!!shown);
  $('done').hidden=!shown;
  if (shown) receipt();
}

const panel=$('panel');
function openPanel(title,...content) {
  $('panelTitle').textContent=title;
  $('panelBody').replaceChildren(...content);
  if (!panel.open) {
    // Only reserve space for a scrollbar that actually takes up layout width.
    const root = document.documentElement;
    root.style.setProperty('--scrollbar', Math.max(0, window.innerWidth - root.clientWidth) + 'px');
    panel.showModal();
  }
  panel.scrollTop=0;
}
$('close').onclick=()=>panel.close();
panel.onclick=e=>{
  const r=panel.getBoundingClientRect();
  if(e.target===panel && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) panel.close();
};
$('review').onclick=()=>openPanel(t.review,breakdown(current()),block('total',t.price,tag('b',money(current().price))));
$('historyBtn').onclick=()=>{
  const rows = bookings.slice().reverse().map(b=>{
    const date=fmt(b.day,{day:'numeric',month:'long',year:'numeric'})+', '+hm(b.start);
    return button(()=>{panel.close();show(b)},tag('b',date),tag('span',b.plan+' · '+money(b.price)+(b.cancelled?' · '+t.can_h:'')));
  });
  openPanel(t.visits,loyalty(),tag('p',t.clubNote),block('history',...(rows.length?rows:[t.empty])));
};
function stats() {
  const data=metrics.read(), [visits,,,,completed]=data.stages;
  const ratio=(n,d)=>d?Math.round(n/d*100)+'%':'—';
  const names=[t.journey,t.started,t.chose,t.timed,t.finished];
  const funnel=data.stages.map((n,i)=>{
    const line=block('fill');
    line.style.width=visits ? ratio(n,visits) : '0%';
    const drop=i<4 && n ? t.drop+' · '+(n-data.stages[i+1]) : '';
    return block('step',block('statrow',names[i],tag('b',n+' · '+ratio(n,visits))),block('track',line),tag('small',drop));
  });
  const detail = [[t.extras,data.extras],[t.upgrades,data.upgrades],[t.comparisons,data.comparisons],
    [t.withExtras,data.withExtras],[t.gifts,data.gifts],[t.cancelled,data.cancelled],...Object.entries(data.plans)];
  const download=button(()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify({...data,stages:Object.fromEntries(names.map((name,i)=>[name,data.stages[i]]))},null,2)],{type:'application/json'}));
    el('a',{href:url,download:'the-park-v2.json'}).click(); setTimeout(()=>URL.revokeObjectURL(url),1500);
  },t.download);
  const reset=button(()=>{ if(confirm(t.confirmReset)){metrics.reset();stats()} },t.reset);
  openPanel(t.analytics,tag('p',t.local),
    block('kpis',block('',tag('small',t.conversion),tag('strong',ratio(completed,visits))),
      block('',tag('small',t.avg),tag('strong',completed?money(Math.round(data.gross/completed)):'—'))),
    ...funnel,block('details',...detail.map(([name,n])=>block('statrow',name,tag('b',n)))),
    block('panel-actions',download,reset));
}
$('statsBtn').onclick=stats;

function show(b) {
  shown=b;
  history.replaceState(null,'',location.pathname+(b?'?b='+b.id:'#book'));
  refresh();
  $('book').scrollIntoView();
  if (b) $('done').focus({preventScroll:true});
}
function receipt() {
  const b=shown;
  const cancel=button(()=>{
    if (!cancellable(b) || !confirm(t.sure)) return;
    b.cancelled=true;
    storage.write('bookings',bookings);
    metrics.cancel();refresh();
  },t.cancel);
  cancel.className='btn ghost';
  const again=button(()=>{
    metrics.begin();metrics.reach(1);
    plan=b.plan;cls=b.cls;
    picks=new Set(b.ids.filter(id=>!covered(id)));
    day=nextSlot(current().dur)?.day || clock().today;
    start=null;show(null);
  },t.again);
  again.className='btn';
  $('done').replaceChildren(tag('h2',b.cancelled?t.can_h:t.ok_h),tag('p',t.demo),
    el('p',{className:'when'},human(b.day)+', '+hm(b.start)),
    tag('p',catalog.classes[b.cls][lang]+' · '+t.box+' '+b.box+' · '+t.ready+' '+hm(b.start+b.dur)),
    breakdown(b),block('total',t.price,tag('b',money(b.price))),loyalty(),
    block('acts',again,b.cancelled ? null : cancellable(b) ? cancel : tag('p',t.used)));
}
$('fill').onclick=()=>{
  $('name').value='Demo';$('phone').value='000000000';
  for (const id of ['name','phone']) $(id).removeAttribute('aria-invalid');
  $('err').textContent='';
};
$('form').onsubmit=e=>{
  e.preventDefault();
  if (shown) return;
  if (start==null) { metrics.reach(2); $('schedule').scrollIntoView(); return }
  for (const id of ['name','phone']) {
    const valid=id==='name'?$('name').value.trim().length>=2:$('phone').value.replace(/\D/g,'').length>=9;
    $(id).setAttribute('aria-invalid',!valid);
    if (!valid) { $('err').textContent=t.e['bad_'+id]; $(id).focus();return }
  }
  const q=current();
  const box=openings(day,q.dur).find(x=>x.start===start)?.bays[0];
  if (!box) {start=null;renderTimes();$('err').textContent=t.e.taken;$('schedule').scrollIntoView();return}
  const b={...q,day,start,box,id:'demo-'+Date.now(),cancelled:false};
  bookings.push(b);storage.write('bookings',bookings);metrics.finish(b);
  for (const id of ['name','phone','car','note']) $(id).value='';
  show(b);
};

const langs=document.querySelector('.langs');
function draw() {
  t=T[lang];document.documentElement.lang=lang;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent=t[e.dataset.t];
  Object.assign($('rinse').dataset,{ rinse:t.rinse, restore:t.restore });
  $('language').textContent=lang.toUpperCase();
  $('menu').setAttribute('aria-label',t.menu);
  $('close').setAttribute('aria-label',t.close);
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed',b.dataset.lang===lang);
  $('studioList').replaceChildren(...t.studio.map(([a,b])=>tag('li',tag('b',a),b)));
  refresh();
}
function openMenu(open) {
  $('menu').setAttribute('aria-expanded',open);$('nav').classList.toggle('open',open);
}
$('menu').onclick=()=>openMenu(!$('nav').classList.contains('open'));
for(const b of document.querySelectorAll('[data-lang]')) b.onclick=()=>{
  langs.open=false;lang=b.dataset.lang;storage.write('language',lang);draw();
};
document.addEventListener('click',e=>{
  if (!langs.contains(e.target)) langs.open=false;
  if (!$('menu').contains(e.target)) openMenu(false);
});
document.addEventListener('keydown',e=>{
  if (e.key==='Escape') { openMenu(false);langs.open=false }
});
document.querySelectorAll('a[href="#book"],a[href="#results"],a[href="#schedule"],a[href="#club"]').forEach(a=>{
  a.onclick=()=>{
    if (shown) {shown=null;start=null;history.replaceState(null,'',location.pathname);refresh()}
    if (a.id==='next') {const next=nextSlot(current().dur);if (next) pickDay(next.day)}
    metrics.reach(1);
  };
});
new IntersectionObserver(([entry])=>{
  $('sum').classList.toggle('before-form',!entry.isIntersecting && entry.boundingClientRect.top>0);
},{rootMargin:'0px 0px -150px 0px'}).observe($('form'));
window.addEventListener('storage',e=>{
  if(e.key!=='the-park.v2.bookings')return;
  bookings=storage.read('bookings',[]);
  shown=bookings.find(b=>b.id===shown?.id);
  refresh();
});
setInterval(()=>{ if(!document.hidden&&!shown) renderTimes() },60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!shown)renderTimes()});
draw();
if(shown) $('book').scrollIntoView();
if(location.hash==='#analytics') {
  stats();
  panel.addEventListener('close',()=>history.replaceState(null,'',location.pathname+location.search),{once:true});
}
}
