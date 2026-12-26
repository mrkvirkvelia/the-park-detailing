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
let step = 1, zone = 'bodywork', requests = new Set();
let garage = storage.read('garage',[]), cards = storage.read('cards',[]);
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
const zoneFor = id => extra(id).group === 'in' ? 'inside' : id.startsWith('rain') ? 'glass' : 'bodywork';
function changeExtra(id) {
  zone = zoneFor(id);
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
    cls = i; zone = 'bodywork'; metrics.reach(1); refresh();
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
    const show = choice(id===preview,()=>{ preview=id; zone=zoneFor(id); compare(); renderVehicle() },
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
  $('go').textContent = step === 1 ? t.nextServices : step === 2 ? t.bookNow : start==null?t.choose:t.go;
  if (requests.size) $('sumText').append(block('quotesNote',t.consult+' · '+[...requests].map(x=>t[x]).join(', ')));
}
function refresh() {
  $('err').textContent='';
  $('visits').textContent=active().length || '';
  renderPlans(); renderExtras(); renderWizard();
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
$('review').onclick=()=>openPanel(t.review,breakdown(current()),
  requests.size ? tag('p',t.consult+' · '+[...requests].map(x=>t[x]).join(', ')) : null,block('total',t.price,tag('b',money(current().price))));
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
    [t.withExtras,data.withExtras],[t.gifts,data.gifts],[t.cancelled,data.cancelled],
    [t.callClicks,data.callClicks||0],[t.routeClicks,data.routeClicks||0],...Object.entries(data.plans)];
  const download=button(()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify({...data,stages:Object.fromEntries(names.map((name,i)=>[name,data.stages[i]]))},null,2)],{type:'application/json'}));
    el('a',{href:url,download:'the-park-v3.json'}).click(); setTimeout(()=>URL.revokeObjectURL(url),1500);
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
    b.cancelled=true; b.running=false;
    storage.write('bookings',bookings);
    metrics.cancel();refresh();
  },t.cancel);
  cancel.className='btn ghost';
  const again=button(()=>{
    metrics.begin();metrics.reach(1);
    plan=b.plan;cls=b.cls;
    requests = new Set(b.requests);
    $('car').value=b.model || ''; $('remember').checked=false;
    step=3;
    picks=new Set(b.ids.filter(id=>!covered(id)));
    day=nextSlot(current().dur)?.day || clock().today;
    start=null;show(null);
  },t.repeat);
  again.className='btn';
  $('done').replaceChildren(block('receiptHead',block('',tag('h2',b.cancelled?t.can_h:t.ok_h),tag('p',t.demo)),vehicleImage(b.cls)),
    el('p',{className:'when'},human(b.day)+', '+hm(b.start)),
    tag('p',(b.model || catalog.classes[b.cls][lang])+' · '+t.box+' '+b.box+' · '+t.ready+' '+hm(b.start+b.dur)),
    ...(b.cancelled ? [] : [block('realBooking',tag('strong',t.realBooking),
      el('a',{href:'tel:+995596502222'},t.call+' · +995 596 50 22 22')),block('tracker'),block('share')]),
    breakdown(b),block('total',t.price,tag('b',money(b.price))),
    ...(b.requests.length?[tag('p',t.consult+' · '+b.requests.map(x=>t[x]).join(', '))]:[]),loyalty(),
    block('acts',again,b.cancelled ? null : cancellable(b) ? cancel : tag('p',t.used)));
  if (!b.cancelled) { renderTracking(); messages(b,progress(b).elapsed===30000 ? 2 : 0) }
}
$('fill').onclick=()=>{
  $('name').value='Demo';$('phone').value='000000000';
  for (const id of ['name','phone']) $(id).removeAttribute('aria-invalid');
  $('err').textContent='';
};
$('form').onsubmit=e=>{
  e.preventDefault();
  if (shown) return;
  if (step < 3) {
    move(step+1); return;
  }
  if (start==null) { metrics.reach(2); $('schedule').scrollIntoView(); return }
  for (const id of ['name','phone']) {
    const valid=id==='name'?$('name').value.trim().length>=2:$('phone').value.replace(/\D/g,'').length>=9;
    $(id).setAttribute('aria-invalid',!valid);
    if (!valid) { $('err').textContent=t.e['bad_'+id]; $(id).focus();return }
  }
  const q=current();
  const box=openings(day,q.dur).find(x=>x.start===start)?.bays[0];
  if (!box) {start=null;renderTimes();$('err').textContent=t.e.taken;$('schedule').scrollIntoView();return}
  const b={...q,day,start,box,id:'demo-'+Date.now(),cancelled:false,
    requests:[...requests], model:$('car').value.trim(), elapsed:0, running:false};
  bookings.push(b);storage.write('bookings',bookings);metrics.finish(b);
  for (const id of ['name','phone','car','note']) $(id).value='';
  $('remember').checked=false; show(b);
};

const langs=document.querySelector('.langs');
function draw() {
  t=T[lang];document.documentElement.lang=lang;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent=t[e.dataset.t];
  Object.assign($('rinse').dataset,{ rinse:t.rinse, restore:t.restore });
  $('language').textContent=lang.toUpperCase();
  $('menu').setAttribute('aria-label',t.menu);
  $('historyBtn').setAttribute('aria-label',t.account);
  $('close').setAttribute('aria-label',t.close);
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed',b.dataset.lang===lang);
  $('studioList').replaceChildren(...t.studio.map(([a,b])=>tag('li',tag('b',a),b)));
  refresh();renderGift();
}
function openMenu(open) {
  $('menu').setAttribute('aria-expanded',open);$('nav').classList.toggle('open',open);
}
$('menu').onclick=()=>openMenu(!$('nav').classList.contains('open'));
for(const b of document.querySelectorAll('[data-lang]')) b.onclick=()=>{
  langs.open=false;lang=b.dataset.lang;storage.write('language',lang);draw();
};
document.addEventListener('click',e=>{
  if(e.target.closest('a[href^="tel:"]')) metrics.click('callClicks');
  if(e.target.closest('a[data-t="route"]')) metrics.click('routeClicks');
  if (!langs.contains(e.target)) langs.open=false;
  if (!$('menu').contains(e.target)) openMenu(false);
});
document.addEventListener('keydown',e=>{
  if (e.key==='Escape') { openMenu(false);langs.open=false }
});
for (const a of document.querySelectorAll('a[href="#book"],a[href="#schedule"]')) {
  a.onclick=e=>{
    e.preventDefault();
    if (shown) { shown=null; start=null; step=1; requests.clear(); plan='Comfort'; picks.clear() }
    if (a.id==='next') {
      const next=nextSlot(current().dur);
      if (next) { day=next.day; start=next.start; metrics.reach(3) }
      if(move(3)) $('schedule').scrollIntoView();
    } else move(1);
  };
}
new IntersectionObserver(([entry])=>{
  $('sum').classList.toggle('before-form',!entry.isIntersecting && entry.boundingClientRect.top>0);
},{rootMargin:'0px 0px -150px 0px'}).observe($('form'));
window.addEventListener('storage',e=>{
  if(e.key==='the-park.v3.garage') {garage=storage.read('garage',[]);renderGarage()}
  if(e.key==='the-park.v3.cards') cards=storage.read('cards',[]);
  if(e.key!=='the-park.v3.bookings')return;
  bookings=storage.read('bookings',[]);
  shown=bookings.find(b=>b.id===shown?.id);
  refresh();
});
setInterval(()=>{ if(!document.hidden&&!shown) renderTimes() },60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!shown)renderTimes()});
// Appointment steps. The shared quote remains the single source for totals.
function move(n) {
  if(step===1 && n>1 && $('remember').checked && !saveCar()) return;
  step=n;
  metrics.reach(n===3?2:1);
  history.replaceState(null,'',location.pathname+'#book');
  refresh();
  $('book').scrollIntoView();
  $('steps').children[n-1].focus({preventScroll:true});
  return true;
}
$('back').onclick=()=>move(Math.max(1,step-1));
function renderWizard() {
  $('book').dataset.step=step;
  $('steps').replaceChildren(...[1,2,3].map(n=>{
    const b=choice(n===step,()=>move(n),tag('b',n<step?'✓':'0'+n),tag('span',t['step'+n]));
    if(n===step)b.setAttribute('aria-current','step');
    return b;
  }));
  ['first','second','third'].forEach((id,i)=>$(id).hidden=i+1!==step);
  $('vehicle').hidden=step===3;
  $('back').hidden=step===1;
  $('back').textContent='← '+t.back;
  renderGarage();renderVehicle();
  const missing=packages.Premium.includes.filter(id=>!current().ids.includes(id));
  const offer=plan==='Comfort' && missing.length===1 && !conflict(missing[0]);
  $('premiumDeal').hidden=!offer;
  if(offer){
    const diff=quote('Premium',cls,picks).price-current().price;
    $('premiumDeal').replaceChildren(block('',tag('b',t.plus+' · '+delta(diff)),tag('p',extra(missing[0])[lang]+' · +'+duration(extra(missing[0]).min))),
      button(()=>selectPlan('Premium'),t.premiumCta+' →'));
  }
}
function vehicleImage(index) { return block('machine type'+index) }
const points = [
  [[27,48],[71,30],[47,28],[52,68]],
  [[27,40],[71,24],[47,24],[54,70]],
  [[27,48],[68,27],[43,23],[51,75]]
];
const areas=['bodywork','inside','glass','rims'];
function renderVehicle() {
  const image=$('machine');
  image.className='machine type'+cls;
  image.dataset.zone=zone;
  const choose=id=>{zone=id;renderVehicle()};
  const mark=(id,i)=>{
    const b=choice(zone===id,()=>choose(id),'+');
    b.className='pin'; b.setAttribute('aria-label',t[id]);
    b.style.left=points[cls][i][0]+'%';b.style.top=points[cls][i][1]+'%';
    return b;
  };
  const light=block('spot');
  const [x,y]=points[cls][areas.indexOf(zone)];
  light.style.left=x+'%';light.style.top=y+'%';
  image.replaceChildren(light,...areas.map(mark));
  if (requests.has('ceramic')) image.append(block('coat'));
  $('zones').replaceChildren(...areas.map(id=>choice(id===zone,()=>choose(id),t[id])));
  const info=$('zoneInfo');
  const discussion=id=>choice(requests.has(id),()=>{
    if(!requests.delete(id)) requests.add(id);
    renderVehicle();summary();
  },(requests.has(id)?'✓ ':'+ ')+t[id]);
  const add=id=>button(()=>{
    if(step===1 && !move(2))return;
    preview=id;changeExtra(id);
  },extraAction(id));
  if(zone==='bodywork') {
    info.replaceChildren(tag('small',t.discuss),block('zoneButtons',discussion('polish'),discussion('ceramic')));
  } else if(zone==='rims') {
    info.replaceChildren(tag('small',t.discuss),block('zoneButtons',discussion('rimTitle')));
  } else if(zone==='inside'&&plan==='Start') {
    const diff=quote('Comfort',cls,picks).price-current().price;
    info.replaceChildren(tag('small',t.Comfort),block('zoneButtons',button(()=>{
      metrics.event('upgrades');selectPlan('Comfort');
    },t.upgrade+' '+delta(diff))));
  } else {
    const id=zone==='inside'?'leather':'rain';
    info.replaceChildren(tag('small',extra(id)[lang]+' · '+duration(extra(id).min)),block('zoneButtons',add(id)));
  }
}
function saveCar() {
  const name=$('car').value.trim();
  if(!name){ $('err').textContent=t.needModel;$('car').focus();return false }
  storeVehicle(name,cls);
  return true;
}
function storeVehicle(name,index) {
  garage=garage.filter(c=>c.model.toLowerCase()!==name.toLowerCase());
  garage.push({model:name,cls:index});storage.write('garage',garage);
}
function useCar(c) {
  if(panel.open)panel.close();
  if(shown) {shown=null;start=null;step=1;plan='Comfort';picks.clear();requests.clear()}
  cls=c.cls;$('car').value=c.model;$('remember').checked=false;
  move(1);
}
function renderGarage() {
  $('garage').hidden=!garage.length;
  $('garage').replaceChildren(...garage.map(c=>button(()=>useCar(c),c.model)));
}
function addVehicle() {
  const model=el('input',{maxLength:48,required:true,placeholder:'Porsche Taycan',autocomplete:'off'});
  const select=el('select',{},...catalog.classes.map((c,i)=>el('option',{value:i},c[lang])));
  const save=el('button',{type:'submit',className:'btn'},t.saveCar);
  const editor=el('form',{className:'carEditor'},tag('label',t.s_car,select),tag('label',t.model.split(' ·')[0],model),save);
  editor.onsubmit=e=>{
    e.preventDefault();
    if(!model.value.trim()){model.value='';model.reportValidity();return}
    storeVehicle(model.value.trim(),Number(select.value));
    renderGarage();account();
  };
  openPanel(t.addCar,editor);
  model.focus();
}
function account() {
  const rows=bookings.slice().reverse().map(b=>{
    const date=fmt(b.day,{day:'numeric',month:'long',year:'numeric'})+', '+hm(b.start);
    return button(()=>{panel.close();show(b)},tag('b',date+' · '+(b.model||b.plan)),
      tag('span',b.plan+' · '+money(b.price)+' · '+(b.cancelled?t.can_h:progress(b).label)));
  });
  const vehicles=garage.map(c=>block('garageRow',vehicleImage(c.cls),button(()=>useCar(c),c.model,tag('small',t.useCar+' →')),
    button(()=>{if(confirm(t.delCar)){garage=garage.filter(x=>x!==c);storage.write('garage',garage);renderGarage();account()}},t.remove)));
  const add=button(addVehicle,'+ '+t.addCar);
  const certs=cards.slice().reverse().map(c=>button(()=>giftPanel(c),c.to || t.certs,' · '+money(c.value)+' ↗'));
  openPanel(t.account,loyalty(),tag('p',t.clubNote),tag('h3',t.cars),...vehicles,block('addCar',add),
    tag('h3',t.visits),block('history',...(rows.length?rows:[t.empty])),tag('h3',t.certs),
    block('history',...certs,button(()=>{panel.close();$('gifts').scrollIntoView()},'+ '+t.makeGift)));
}
$('historyBtn').onclick=account;
$('openClub').onclick=account;

// A time-based demo shared between tabs. Never infer the real studio's progress.
function progress(b) {
  const stages = t.stages.filter((_,i)=>i!==3 || b.wash==='full');
  const elapsed=Math.min(30000,b.elapsed+(b.running?Math.max(0,Date.now()-b.since):0));
  const index=Math.floor(elapsed/30000*(stages.length-1));
  return {stages,index,elapsed,label:elapsed===0&&!b.running?t.waiting:stages[index]};
}
function renderTracking() {
  const b=shown, container=$('done').querySelector('.tracker');
  if(!b||!container||b.cancelled)return;
  const {stages,index,elapsed,label}=progress(b);
  const finished=elapsed===30000;
  const play=button(()=>{
    const pos=progress(b).elapsed;
    b.elapsed=pos===30000?0:pos;
    b.running=pos===30000||!b.running;
    b.since=Date.now();
    storage.write('bookings',bookings);renderTracking();
    if(pos===30000) messages(b);
  },finished?t.replay:b.running?t.pause:elapsed?t.resume:t.play);
  play.className='play';
  const list=tag('ol',...stages.map((name,i)=>el('li',{className:(i<index||finished)?'past':i===index&&(elapsed||b.running)?'now':''},
    tag('i',i<index||finished?'✓':i+1),name)));
  const bar=el('progress',{max:30000,value:elapsed,'aria-label':t.tracking});
  const heading=block('statusHead',block('',tag('small',t.tracking+' · '+t.simulation),tag('h3',label)),play);
  container.replaceChildren(heading,bar,list);
  container.dataset.stage=index;
}
setInterval(()=>{
  if(!shown?.running || shown.cancelled || document.hidden)return;
  const tracker=$('done').querySelector('.tracker');
  const state=progress(shown);
  if(!tracker || tracker.querySelector('progress').value===30000)return;
  if(+tracker.dataset.stage!==state.index) {
    renderTracking();
    if(state.elapsed===30000) messages(shown,2);
  } else tracker.querySelector('progress').value=state.elapsed;
},250);

function downloadFile(name,type,body) {
  const href=URL.createObjectURL(new Blob([body],{type}));
  el('a',{href,download:name}).click();setTimeout(()=>URL.revokeObjectURL(href),2000);
}
function calendar(b) {
  const iso=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
  const date=m=>iso(new Date(Date.parse(b.day+'T00:00:00+04:00')+m*60000));
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Park//V3 Demo//EN','BEGIN:VEVENT',
    'UID:'+b.id+'@the-park-v3','DTSTAMP:'+iso(new Date()),'DTSTART:'+date(b.start),'DTEND:'+date(b.start+b.dur),
    'SUMMARY:DEMO - The Park Detailing - '+b.plan,'LOCATION:72A Chavchavadze Ave Tbilisi',
    'BEGIN:VALARM','TRIGGER:-PT1H','ACTION:DISPLAY','DESCRIPTION:DEMO - The Park Detailing','END:VALARM','END:VEVENT','END:VCALENDAR',''];
  downloadFile('The-Park-Demo.ics','text/calendar;charset=utf-8',lines.join('\r\n'));
}
function messengers(text) {
  const msg=encodeURIComponent(text);
  const link=(label,href)=>el('a',{target:'_blank',rel:'noopener noreferrer',href},label+' ↗');
  return block('messengers',link('Telegram','https://t.me/share/url?url='+encodeURIComponent(location.origin+location.pathname)+'&text='+msg),
    link('WhatsApp','https://wa.me/?text='+msg));
}
function messages(b,selected=0) {
  const names=[t.confirmMsg,t.remindMsg,t.readyMsg];
  const date=fmt(b.day,{day:'numeric',month:'long',year:'numeric'})+' · '+hm(b.start);
  const text=['DEMO · The Park Detailing',names[selected],date+' · '+b.plan+' · '+money(b.price),t.addr].join('\n');
  $('done').querySelector('.share').replaceChildren(tag('h3',t.messages),tag('p',t.manual),
    block('messageTabs',...names.map((name,i)=>choice(selected===i,()=>messages(b,i),name))),
    block('messageText',text),messengers(text),button(()=>calendar(b),t.addCalendar+' ↓'));
}

// Gift card text is assigned through textContent before SVG serialization.
let amount=200,cardSequence=0;
function draft() {
  return {value:amount,to:$('recipient').value.trim(),note:$('greeting').value.trim()||t.greetingExample};
}
function giftCard(c) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 800 480');
  svg.setAttribute('width','800'); svg.setAttribute('height','480');
  svg.setAttribute('class','voucher');svg.setAttribute('role','img');svg.setAttribute('aria-label',t.certs+' · '+money(c.value));
  svg.innerHTML='<defs><linearGradient id="blueCard" x2="1" y2=".5"><stop stop-color="#060e20"/><stop offset=".56" stop-color="#073987"/><stop offset="1" stop-color="#147bff"/></linearGradient></defs><rect width="800" height="480" rx="32" fill="url(#blueCard)"/><path fill="none" stroke="#91d3ff" stroke-opacity=".3" stroke-width="36" d="M480 510L770 -30M550 510L840 -30M620 510L910 -30"/>';
  const gradientId='blueCard'+(++cardSequence);
  svg.querySelector('linearGradient').id=gradientId;
  svg.querySelector('rect').setAttribute('fill','url(#'+gradientId+')');
  const write=(x,y,size,value,weight=500)=>{
    const text=document.createElementNS(svg.namespaceURI,'text');
    Object.entries({x,y,fill:'white',stroke:'none','font-family':'Arial, sans-serif','font-size':size,'font-weight':weight}).forEach(([k,v])=>text.setAttribute(k,v));
    text.textContent=value;svg.append(text);
  };
  write(45,63,29,'THE PARK  /  DETAILING',800);
  write(605,63,22,'GIFT CARD',700);
  write(40,193,114,money(c.value),800);
  const measure=document.createElement('canvas').getContext('2d');
  function lines(str,y,size,maxLines){
    measure.font='600 '+size+'px Arial, sans-serif';
    let line='',rows=[];
    for(const ch of str.replace(/\s+/g,' ')){
      if(measure.measureText(line+ch).width>685){rows.push(line);line=''}
      line+=ch;
    }
    rows.push(line);
    if(rows.length>maxLines) return lines(str,y,size-1,maxLines);
    rows.forEach((row,i)=>write(46,y+i*(size+5),size,row,600));
  }
  lines(c.to,251,31,1);
  lines(c.note,300,24,4);
  write(46,445,18,t.sample,700);
  return svg;
}
function renderGift() {
  $('amounts').replaceChildren(...[100,200,300,500].map(n=>choice(amount===n,()=>{amount=n;renderGift()},money(n))));
  $('greeting').placeholder=t.greetingExample;
  $('cardPreview').replaceChildren(giftCard(draft()));
}
function giftPanel(c) {
  const img=giftCard(c);
  const save=button(()=>downloadFile('The-Park-'+c.value+'-DEMO.svg','image/svg+xml;charset=utf-8',new XMLSerializer().serializeToString(img)),t.saveGift+' ↓');
  save.className='btn';
  openPanel(t.certs,img,tag('p',t.giftDemo),save,messengers([t.sample,'The Park · '+money(c.value),c.to,c.note].join('\n')));
}
$('recipient').oninput=$('greeting').oninput=()=>{$('cardPreview').replaceChildren(giftCard(draft()))};
$('createGift').onclick=()=>{
  const c=draft();cards.push(c); storage.write('cards',cards);giftPanel(c);
};

draw();
if(shown) $('book').scrollIntoView();
if(location.hash==='#analytics') {
  stats();
  panel.addEventListener('close',()=>history.replaceState(null,'',location.pathname+location.search),{once:true});
}
}
