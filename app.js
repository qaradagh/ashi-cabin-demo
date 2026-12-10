'use strict';

const categories = [
  {name:'کابینت آشپزخانه', en:'Kitchen', image:'kitchen', position:'44% 50%',
   items:[['kitchen','گردویی و سنگ روشن'],['classic','کلاسیک سفید'],['olive','زیتونی با جزیره منحنی']]},
  {name:'کمد دیواری', en:'Wardrobe', image:'wardrobe', position:'58% 50%',
   items:[['wardrobe','کمد شیشه‌ای با نور داخلی'],['sliding','کمد ریلی طوسی'],['linen','کمد سفید قاب‌دار']]},
  {name:'تی‌وی وال', en:'TV Wall', image:'tv', position:'21% 50%',
   items:[['tv','گردویی مینیمال'],['shelves','تراورتن با قفسه باز'],['stone','سنگ تیره و چوب شیاردار']]},
  {name:'نمونه رنگ‌ها', en:'Finishes', image:'swatches', items:[]},
  {name:'یراق‌آلات', en:'Hardware', image:'handles', position:'47% 50%',
   items:[['handles','دستگیره خطی برنجی'],['hinge','لولای کابینت'],['recess','دستگیره مخفی']]},
];
const materials = ['ام‌دی‌اف (MDF)','هایگلاس','انزو','پلی‌اورتان'];
const wardrobeTypes = ['چهارچوب‌دار','بدنه‌دار'];
const doorTypes = ['ریلی','بازشو'];
const colorNames = ['سفید براق','سفید مات','نقره‌ای متالیک','نقره‌ای براق','بتنی روشن','بتنی تیره','سون‌اوک براق','سون‌اوک برجسته','لیون روشن','لیون تیره','رنگ دلخواه'];
const finish = name => `url("images/${name}.webp") center / cover no-repeat`;
const tones = [
  'linear-gradient(140deg,#f4f4f2 20%,white 43%,#e1e1df 46%,#fff)',
  '#f5f4ee','linear-gradient(65deg,#9e9f9c,#cececb,#a6a7a5)',
  'linear-gradient(120deg,#898c8f,#eaeceb 49%,#a7aaac 51%,#c8c9c9)',
  'linear-gradient(45deg,#bebcb6,#d8d5ce)','linear-gradient(35deg,#63605d,#84827e)',
  finish('son-oak-gloss'),finish('son-oak-embossed'),finish('lyon-light'),finish('lyon-dark'),
  'conic-gradient(#ab6747,#e3d6bc,#a3b68f,#7590a2,#ab6747)'
];
const kitchenOptions = [
  ['upper','یونیت هوایی',['مدرن','کلاسیک']],
  ['hinge','لولا',['آرام‌بند','معمولی']],
  ['handle','دستگیره',['مخفی (بدون دستگیره)','با دستگیره']],
  ['top','صفحه رویه',['۳ سانتی','۵ سانتی']],
  ['backsplash','مابین کابینت',['ام‌دی‌اف (MDF)','ماربل شیت']],
  ['sinkBox','یونیت زیر سینک',['PVC (ضدآب)','ام‌دی‌اف (MDF)']],
  ['island','کمد جزیره',['کرو (منحنی)','ساده']],
  ['hood','هود',['مخفی','تلویزیونی']],
  ['stove','اجاق گاز',['صفحه‌ای','مبله']],
  ['sink','سینک',['توکار','روکار']],
  ['fridge','یخچال',['تک‌قلو','دوقلو','ساید']],
  ['samovar','جای سماور',['روگازی','معمولی']]
];
const appliances = ['ماشین لباسشویی','ماشین ظرفشویی','فر','مایکروفر','پکیج'];
const kitchenPrices = [31000000,37000000,45000000,65000000];
const wardrobePrices = [[16000000,20000000],[22000000,28000000]];
const labels = ['نوع کار','جزئیات','مشخصات','پیش‌نمایش'];
const money = new Intl.NumberFormat('fa-IR',{maximumFractionDigits:0});
const byId = id => document.getElementById(id);
const modal = byId('modal');
const content = byId('content');
const orderSteps = byId('orderSteps');
const contentTrack = byId('contentTrack');
const stepLine = document.createElement('span');
stepLine.className='step-line';
stepLine.setAttribute('aria-hidden','true');
const panels = byId('panels');
const pager = document.querySelector('.pager');
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"></use></svg>`;
const escapeText = value => String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const photoSource = id => id.startsWith('data:image/webp;base64,') ? id : `images/${id}.webp`;
categories.forEach((category,index)=>{
  const album=window.ashiPhotos?.[index];
  if(!album?.length)return;
  category.items=album.map(({src,title})=>[src,title]);
  category.image=album[0].src;
});
const fontDigits = n => n.toLocaleString('fa-IR');
function normalize(value) {
  return String(value).trim().replace(/[۰-۹٠-٩]/g,ch=>String(ch.charCodeAt(0)&15)).replace(/[٫،,]/g,'.');
}
function measure(value) {
  const n=normalize(value);
  return /^(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/.test(n) && Number(n)>0 && Number(n)<=100000 ? Number(n) : null;
}
function requiresPhoneQuote(order) {
  return order.type===2 || (order.type===1 && order.material>=2);
}
function estimate(order) {
  if(requiresPhoneQuote(order))return 'برای قیمت با کارگاه تماس بگیرید';
  if(order.material===undefined || (order.type===1 && order.frame===undefined))return 'مشخصات کار را انتخاب کنید';
  const value=measure(order.size);
  if(value===null)return 'اندازه را وارد کنید';
  const rate=order.type===0 ? kitchenPrices[order.material]*1.2 : wardrobePrices[order.frame][order.material];
  return money.format(Math.round(value*rate))+' تومان';
}

let active=0;
let order={};
let galleryIndex=0;
let step=0;
const choice = new URLSearchParams(location.search).get('mark');
if(['1','2','3'].includes(choice)){
  const logo=`images/ac-${choice}.svg`;
  document.querySelector('.mark').src=logo;
  document.querySelector('link[rel=icon]').href=logo;
}
function activate(index) {
  active=index;
  Array.from(panels.children).forEach((el,i)=>el.classList.toggle('open',i===index));
  Array.from(pager.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
}
categories.forEach((c,index)=>{
  const panel=document.createElement('button');
  panel.className='panel';
  panel.style.setProperty('--position',c.position||'center');
  panel.setAttribute('aria-label','مشاهده گالری '+c.name);
  panel.innerHTML=`<img src="${photoSource(c.image)}" alt="" fetchpriority="${index===0?'high':'auto'}">
    <span class="plus">${icon('plus')}</span>
    <span class="caption"><span lang="en" class="latin">${c.en.toUpperCase()}</span><b>${c.name}</b>
    <span class="explore">${icon('grid')}مشاهده گالری</span></span>`;
  panel.onpointerenter=event=>{
    if(event.pointerType==='mouse' && matchMedia('(min-width:701px)').matches && active!==index) activate(index);
  };
  panel.onfocus=()=>{if(panel.matches(':focus-visible') && matchMedia('(min-width:701px)').matches)activate(index)};
  panel.onclick=()=>openGallery(index);
  panels.append(panel);
  const dot=document.createElement('button');
  dot.setAttribute('aria-label',c.name);
  dot.onclick=()=>activate(index);
  pager.append(dot);
});
activate(0);

function toggleNav(open) {
  byId('nav').classList.toggle('visible',open);
  byId('burger').setAttribute('aria-expanded',String(open));
}
byId('burger').onclick=()=>toggleNav(!byId('nav').classList.contains('visible'));
document.addEventListener('click',event=>{if(!event.target.closest('#burger'))toggleNav(false)});
document.addEventListener('keydown',event=>{if(event.key==='Escape')toggleNav(false)});
byId('galleryNav').onclick=()=>openGallery(active);
document.querySelectorAll('[data-start]').forEach(button=>button.onclick=()=>startOrder(active<3?active:0));
function show(title,html,orderStep) {
  resetPull();
  modal.onkeydown=null;
  byId('photoCount').hidden=true;
  orderSteps.hidden=orderStep===undefined;
  if(!orderSteps.hidden){
    Array.from(orderSteps.children).forEach((btn,i)=>{
      btn.classList.toggle('current',i===orderStep);
      if(i===orderStep){
        btn.setAttribute('aria-current','step');
        btn.append(stepLine);
      }
      else btn.removeAttribute('aria-current');
    });
  }
  byId('modalTitle').textContent=title;
  if(typeof html==='string')content.innerHTML=html;
  else content.replaceChildren(html);
  if(!modal.open)modal.showModal();
  content.scrollTop=0;
  byId('closeDialog').focus({preventScroll:true});
}
byId('closeDialog').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const b=modal.getBoundingClientRect();
  if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom)modal.close();
});
modal.onclose=()=>{
  if(modal.open)return; // A previous close event may arrive after a quick reopen.
  resetPull();
  modal.onkeydown=null;
  order={};
  content.replaceChildren();
};
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const dialogHead=modal.querySelector('.dialog-head');
let pull=null, sheetMotion=null, turn=null;
const translateX=x=>'translate3d('+x+'px,0,0)';
function clearTurn(){
  if(!turn)return;
  turn.slide?.cancel();
  turn.line?.cancel();
  turn.peer.remove();
  contentTrack.classList.remove('sliding');
  contentTrack.style.transform='';
  stepLine.style.transform='';
  turn=null;
}
function startTurn(){
  const buttons=orderSteps.children;
  const stride=buttons[0].getBoundingClientRect().left-buttons[1].getBoundingClientRect().left;
  const width=contentTrack.getBoundingClientRect().width;
  const peer=document.createElement('div');
  peer.className='dialog-page';
  peer.inert=true;
  peer.hidden=true;
  peer.setAttribute('aria-hidden','true');
  turn={width,stride,peer,direction:0,x:0};
  contentTrack.append(peer);
  contentTrack.classList.add('sliding');
}
function dragTurn(dx){
  const t=turn,sign=Math.sign(dx),index=step+sign;
  const direction=index>=0 && index<labels.length?sign:0;
  if(direction!==t.direction){
    t.direction=direction;
    t.peer.hidden=!direction;
    if(direction){
      // In RTL, the next page waits on the left and travels right with the finger.
      t.peer.style.transform='translateX('+(-direction*100)+'%)';
      t.peer.replaceChildren(buildStep(index));
    }
  }
  t.x=direction?sign*Math.min(Math.abs(dx),t.width):38*Math.tanh(dx/190);
  contentTrack.style.transform=translateX(t.x);
  stepLine.style.transform=translateX(direction?-t.x/t.width*t.stride:0);
}
function settleTurn(commit){
  const t=turn;
  const delta=commit?t.direction:0;
  const goal=delta*t.width;
  const remaining=Math.abs(goal-t.x)/t.width;
  t.finish=()=>{
    if(turn!==t)return;
    if(delta)showStep(step+delta,t.peer.firstElementChild);
    else clearTurn();
  };
  if(reducedMotion.matches || remaining<.002){t.finish();return}
  const timing={
    duration:(delta?165:145)+Math.min(1,remaining)*145,
    easing:'cubic-bezier(.20,.76,.23,1)',fill:'forwards'
  };
  const glide=(el,x)=>el.animate([{transform:el.style.transform},{transform:translateX(x)}],timing);
  t.slide=glide(contentTrack,goal);
  t.line=glide(stepLine,-delta*t.stride);
  t.slide.onfinish=t.finish;
}
function resetPull(){
  clearTurn();
  pull=null;
  sheetMotion?.cancel();
  sheetMotion=null;
  modal.classList.remove('dismissing');
  modal.style.translate='';
}
function beginPull(point,target,mouse=false){
  if(!modal.open || modal.classList.contains('dismissing') || window.visualViewport?.scale>1.01)return;
  turn?.finish?.();
  if(target.closest('#closeDialog,.photo-arrow,a,input,textarea,select,[contenteditable]'))return;
  const down=dialogHead.contains(target) || content.scrollTop<=0;
  const form=mouse?null:byId('request');
  if(!down && !form)return;
  pull={x:point.clientX,y:point.clientY,start:performance.now(),down,form,mouse,axis:null,distance:0};
}
function trackPull(event,point){
  if(!pull)return;
  const dx=point.clientX-pull.x,dy=point.clientY-pull.y;
  if(!pull.axis){
    if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
    // Lock a single direction. A scroll that started mid-form stays a scroll.
    if(pull.form && Math.abs(dx)>Math.abs(dy)*1.32){
      pull.axis='x';
      startTurn();
    }
    else if(pull.down && dy>Math.abs(dx)*1.25)pull.axis='y';
    else {pull=null;return}
    sheetMotion?.cancel();
  }
  if(event.cancelable)event.preventDefault();
  if(pull.axis==='x'){
    pull.distance=dx;
    dragTurn(dx);
  }else{
    pull.distance=Math.max(0,dy);
    modal.style.translate='0 '+pull.distance+'px';
  }
}
function finishPull(cancel=false){
  const g=pull;
  pull=null;
  if(!g?.axis)return;
  const distance=Math.abs(g.distance);
  const speed=distance/Math.max(1,performance.now()-g.start);
  if(g.axis==='x'){
    settleTurn(!cancel && (distance>=Math.min(135,turn.width*.24) || (distance>40 && speed>.65)));
    return;
  }
  const from=modal.style.translate;
  modal.style.translate='';
  const threshold=Math.min(135,Math.max(80,modal.clientHeight*.16));
  const dismiss=!cancel && (distance>=threshold || (distance>65 && speed>.65));
  if(reducedMotion.matches){
    if(dismiss)modal.close();
    return;
  }
  if(dismiss)modal.classList.add('dismissing');
  const to=dismiss?'0 '+(innerHeight-modal.getBoundingClientRect().top+12)+'px':'0 0';
  sheetMotion=modal.animate([{translate:from},{translate:to}],{
    duration:dismiss?205:180,easing:dismiss?'cubic-bezier(.3,0,.65,1)':'cubic-bezier(.2,.8,.2,1)'
  });
  sheetMotion.onfinish=()=>{
    sheetMotion=null;
    if(dismiss && modal.open)modal.close();
  };
}
modal.addEventListener('touchstart',event=>{
  if(event.touches.length!==1){finishPull(true);return}
  beginPull(event.touches[0],event.target);
},{passive:true});
modal.addEventListener('touchmove',event=>{
  if(!pull || pull.mouse || event.touches.length!==1)return;
  trackPull(event,event.touches[0]);
},{passive:false});
modal.addEventListener('touchend',event=>{
  if(!pull || pull.mouse)return;
  if(pull.axis && event.cancelable)event.preventDefault();
  finishPull();
},{passive:false});
modal.addEventListener('touchcancel',()=>finishPull(true));
window.addEventListener('resize',()=>{if(turn){pull=null;clearTurn()}});
dialogHead.onpointerdown=event=>{
  if(event.pointerType!=='mouse'||event.button!==0)return;
  beginPull(event,event.target,true);
  if(pull?.mouse)dialogHead.setPointerCapture(event.pointerId);
};
dialogHead.onpointermove=event=>{if(pull?.mouse)trackPull(event,event)};
dialogHead.onpointerup=()=>{if(pull?.mouse)finishPull()};
dialogHead.onlostpointercapture=()=>{if(pull?.mouse)finishPull(true)};
function colorPicker(inForm) {
  return `<div class="swatches">${colorNames.map((name,i)=>{
    const tag=inForm?'label':'button';
    const input=inForm?`<input type="radio" name="color" value="${i}" ${order.color===i?'checked':''} required>`:'';
    return `<${tag} class="swatch ${i===10?'custom':''}" data-swatch="${i}">${input}<i style='--tone:${tones[i]}'></i>${name}</${tag}>`;
  }).join('')}</div>`;
}
function openGallery(index) {
  galleryIndex=index;
  const cat=categories[index];
  const tabs=categories.map((c,i)=>`<button data-tab="${i}" aria-pressed="${i===index}">${c.name}</button>`).join('');
  const cards=cat.items.map(([id,name],i)=>`<button class="photo-card" data-photo="${i}">
    <img src="${photoSource(id)}" alt="">${icon('expand')}${escapeText(name)}</button>`).join('');
  const grid=(index===3?colorPicker(false):'')+(cards?`<div class="cards">${cards}</div>`:'');
  const hint=index===3?'رنگ‌ها تقریبی‌اند. برای انتخاب نهایی، نمونه فیزیکی را ببینید.':'تصاویر گالری در نسخه آزمایشی برای آشنایی با مدل‌ها هستند.';
  show('گالری محصولات',`<div class="tabs">${tabs}</div>${grid}<div class="tools"><small class="muted">${hint}</small>
    <button class="primary" id="fromGallery">برآورد قیمت</button></div>`);
  content.querySelectorAll('[data-tab]').forEach(btn=>btn.onclick=()=>openGallery(Number(btn.dataset.tab)));
  content.querySelectorAll('[data-photo]').forEach(btn=>btn.onclick=()=>openPhoto(Number(btn.dataset.photo)));
  content.querySelectorAll('[data-swatch]').forEach(btn=>btn.onclick=()=>startOrder(0,{color:Number(btn.dataset.swatch)}));
  byId('fromGallery').onclick=()=>startOrder(index<3?index:0);
}
function openPhoto(initial) {
  const category=galleryIndex, {items,name}=categories[category];
  const total=items.length, scroll=content.scrollTop;
  let current=initial;
  const arrows=total>1?`
    <button class="photo-arrow prev" id="prevPhoto" aria-label="عکس قبلی" aria-keyshortcuts="ArrowRight">${icon('chevron')}</button>
    <button class="photo-arrow next" id="nextPhoto" aria-label="عکس بعدی" aria-keyshortcuts="ArrowLeft">${icon('chevron')}</button>`:'';
  show(items[current][1],`<div class="photo-viewer" role="group" aria-label="عکس‌های ${escapeText(name)}">
      <div class="photo-window"><div class="photo-track"></div></div>${arrows}
    </div>
    <div class="tools"><button class="secondary" id="backGallery">بازگشت به گالری</button>
    <button class="primary" id="choosePhoto">درخواست مشابه</button></div>`);
  const viewport=content.querySelector('.photo-window'),track=viewport.firstElementChild;
  const counter=byId('photoCount');
  counter.hidden=total<2;
  const wrap=n=>(n+total)%total;
  // The next picture enters from the left in the Persian gallery.
  const slides=(total>1?[0,-1,1]:[0]).map(offset=>{
    const frame=document.createElement('div'),image=new Image();
    frame.className='photo-frame';
    frame.style.transform=`translateX(${-100*offset}%)`;
    if(offset)frame.setAttribute('aria-hidden','true');
    else image.className='detail-img';
    image.draggable=false;
    frame.append(image);
    track.append(frame);
    return {offset,image};
  });
  function renderPhoto(){
    for(const {offset,image} of slides){
      const [id,title]=items[wrap(current+offset)];
      image.src=photoSource(id);
      image.alt=offset?'':title;
    }
    byId('modalTitle').textContent=items[current][1];
    counter.textContent=`${fontDigits(current+1)} از ${fontDigits(total)}`;
  }
  renderPhoto();
  byId('backGallery').onclick=()=>{
    openGallery(category);
    content.scrollTop=scroll;
    const card=content.querySelector(`[data-photo="${current}"]`);
    card.focus({preventScroll:true});
    card.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  byId('choosePhoto').onclick=()=>{
    const [id,title]=items[current];
    const defaults=category===4?{handle:id==='handles'?1:id==='recess'?0:undefined}:{};
    startOrder(category>2?0:category,{...defaults,reference:{id,title}});
  };
  if(total<2)return;
  let drag=null,animation;
  function move(delta,travel=0){
    drag=null;
    animation?.cancel();
    const from=travel-delta*track.clientWidth;
    if(delta){
      current=wrap(current+delta);
      renderPhoto();
    }
    track.style.transform='';
    if(from && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      animation=track.animate([{transform:`translateX(${from}px)`},{transform:'translateX(0)'}],
        {duration:delta?340:200,easing:'cubic-bezier(.22,.72,.18,1)'});
    }
  }
  byId('prevPhoto').onclick=()=>move(-1);
  byId('nextPhoto').onclick=()=>move(1);
  modal.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    move(e.key==='ArrowLeft'?1:-1);
  };
  viewport.onpointerdown=e=>{
    if(!e.isPrimary){if(drag)move(0,drag.travel);return}
    if(e.button!==0 || drag)return;
    animation?.cancel();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};
    viewport.setPointerCapture(e.pointerId);
  };
  viewport.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const x=e.clientX-drag.x, y=e.clientY-drag.y;
    if(!drag.travel && (Math.abs(x)<5 || Math.abs(x)<Math.abs(y)))return;
    const limit=track.clientWidth;
    drag.travel=Math.max(-limit,Math.min(limit,x));
    track.style.transform=`translateX(${drag.travel}px)`;
  };
  viewport.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const x=e.clientX-drag.x, y=e.clientY-drag.y;
    const swipe=Math.abs(x)>Math.min(65,viewport.clientWidth*.14) && Math.abs(x)>Math.abs(y)*1.2;
    move(swipe?Math.sign(x):0,drag.travel);
  };
  viewport.onpointercancel=viewport.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId)move(0,drag.travel);
  };
}
function group(key,name,options,multiple=false,required=false) {
  const selected=order[key];
  return `<fieldset class="${multiple?'full':''}"><legend>${name}</legend><div class="choice-row">${options.map((option,i)=>{
    const checked=multiple?selected?.includes(i):selected===i;
    return `<label><input type="${multiple?'checkbox':'radio'}" name="${key}" value="${i}" ${checked?'checked':''} ${required?'required':''}>
      <span>${option}</span></label>`;
  }).join('')}</div></fieldset>`;
}
function field(key,name,attrs='',placeholder='') {
  return `<label class="field"><span>${name}</span><input type="text" name="${key}" value="${escapeText(order[key])}" placeholder="${placeholder}" ${attrs} required></label>`;
}
function startOrder(type,more={}) {
  order={type,...more};
  showStep(0);
}
labels.forEach((label,i)=>{
  const button=document.createElement('button');
  button.type='button';
  button.dataset.step=i;
  button.setAttribute('aria-controls','request');
  button.textContent=label;
  button.onclick=()=>{
    if(step!==i)showStep(i);
    else content.scrollTop=0;
    button.focus({preventScroll:true});
  };
  orderSteps.append(button);
});
function photoLabel() {
  if(!order.reference)return '';
  const {id,title}=order.reference;
  return `<div class="picked"><img src="${photoSource(id)}" alt=""><span>مدل انتخابی · ${escapeText(title)}</span>
    <button type="button" data-part="removePhoto">حذف مدل</button></div>`;
}
function sizeName(){return order.type===0?'محیط آشپزخانه (متر)':'متراژ کمد (متر مربع)'}
function basics() {
  return `${photoLabel()}<div class="fields">
    <div class="full">${group('type','نوع کار',categories.slice(0,3).map(c=>c.name),false,true)}</div>
    ${order.type===1?group('frame','نوع کمد',wardrobeTypes,false,true)+group('door','نوع در',doorTypes,false,true):''}
    <div class="full">${group('material','متریال',materials,false,true)}</div>
    ${order.type!==2?field('size',sizeName(),'inputmode="decimal" maxlength="12"','مثلاً ۴٫۵'):''}
    <fieldset class="full"><legend>رنگ</legend>${colorPicker(true)}</fieldset>
    <div class="full" data-part="customBox">${field('custom','نام یا کد رنگ دلخواه','maxlength="100"')}</div>
  </div>`;
}
function details() {
  const options=order.type===0?kitchenOptions.map(args=>group(...args)).join('')+group('extras','امکانات و تجهیزات اضافه',appliances,true):'';
  return `<div class="fields">
    ${options?'<p class="muted full">مواردی را که برای آشپزخانه در نظر دارید انتخاب کنید. می‌توانید گزینه‌های نامشخص را خالی بگذارید.</p>':''}
    ${options}<label class="field full"><span>توضیحات تکمیلی (اختیاری)</span>
    <textarea name="notes" placeholder="ابعاد، محل نصب یا جزئیات مورد نظرتان" maxlength="700">${escapeText(order.notes)}</textarea></label></div>`;
}
function customer() {
  return `<p class="notice">این فرم آزمایشی است. از اطلاعات نمونه استفاده کنید. اطلاعات شما فقط در همین پیش‌نمایش نمایش داده می‌شود.</p>
    <div class="fields">
    ${field('name','نام و نام خانوادگی','maxlength="85" minlength="3" autocomplete="off"')}
    ${field('phone','شماره تماس','maxlength="18" inputmode="tel" dir="ltr" autocomplete="off"','09xxxxxxxxx')}
    ${field('national','کد ملی','maxlength="10" inputmode="numeric" dir="ltr" autocomplete="off"','۱۰ رقم')}
    ${field('address','آدرس محل کار','maxlength="250" minlength="4" autocomplete="off"')}</div>
    <div class="tools"><button type="button" class="secondary" data-part="fake">پر کردن با اطلاعات نمونه</button></div>`;
}
function orderRows() {
  const rows=[['نوع کار',categories[order.type].name],['مدل انتخابی',order.reference?.title],
    ['متریال',materials[order.material]],['رنگ',order.color===10?order.custom:colorNames[order.color]]];
  const size=measure(order.size);
  if(order.type!==2 && size!==null)rows.push([sizeName(),fontDigits(size)]);
  if(order.type===1)rows.push(['نوع کمد',wardrobeTypes[order.frame]],['نوع در',doorTypes[order.door]]);
  if(order.type===0) {
    kitchenOptions.forEach(([key,name,options])=>rows.push([name,options[order[key]]]));
    rows.push(['تجهیزات اضافه',order.extras?.map(i=>appliances[i]).join('، ')]);
  }
  rows.push(['توضیحات',order.notes],['نام و نام خانوادگی',order.name],['شماره تماس',order.phone],['کد ملی',order.national],['آدرس محل کار',order.address]);
  return rows.filter(([,v])=>v);
}
function incompleteFields(n) {
  if(n===0)return [
    ['frame','نوع کمد',order.type===1 && order.frame===undefined],
    ['door','نوع در',order.type===1 && order.door===undefined],
    ['material','متریال',order.material===undefined],
    ['size',sizeName(),order.type!==2 && measure(order.size)===null],
    ['color','رنگ',order.color===undefined],
    ['custom','رنگ دلخواه',order.color===10 && !order.custom?.trim()]
  ].filter(item=>item[2]);
  if(n===2)return [
    ['name','نام و نام خانوادگی',(order.name?.trim().length||0)<3],
    ['phone','شماره تماس',!/^(?:0\d{10}|\+98\d{10})$/.test(normalize(order.phone).replace(/[\s-]/g,''))],
    ['national','کد ملی',!/^\d{10}$/.test(normalize(order.national))],
    ['address','آدرس محل کار',(order.address?.trim().length||0)<4]
  ].filter(item=>item[2]);
  return [];
}
function summary(pending) {
  const rows=orderRows().map(([label,value])=>`<dt>${label}</dt><dd><bdi>${escapeText(value)}</bdi></dd>`).join('');
  const links=pending.map(({index,fields})=>`<button type="button" data-edit="${index}"><strong>تکمیل ${labels[index]}</strong>
    <span>${fields.map(([,label])=>label).join('، ')}</span></button>`).join('');
  return `<p class="notice">پیش‌نمایش درخواست برای آقای راسخی. در این نسخه هیچ سفارشی ارسال یا ذخیره نمی‌شود.</p>
    ${links?`<div class="incomplete">${links}</div>`:''}
    ${photoLabel()}<dl class="summary">${rows}</dl>`;
}
function updateTotal(form) {
  const amount=form.querySelector('[data-part="amount"]');
  amount.textContent=estimate(order);
  const link=amount.parentElement.querySelector('.studio-phone');
  if(requiresPhoneQuote(order)){
    if(!link){
      const phone=document.querySelector('#contact .studio-phone').cloneNode(true);
      phone.setAttribute('aria-label','تماس با کارگاه برای استعلام قیمت، '+phone.querySelector('bdi').textContent);
      amount.after(phone);
    }
  }else link?.remove();
}
function syncCustom(form) {
  const customBox=form.querySelector('[data-part="customBox"]');
  if(!customBox)return;
  const visible=order.color===10;
  customBox.hidden=!visible;
  customBox.querySelector('input').disabled=!visible;
}
function recordInput(event) {
  const input=event.target;
  if(!input.name)return;
  input.setCustomValidity('');
  if(input.type==='checkbox'){
    order.extras=Array.from(content.querySelectorAll('[name=extras]:checked'),el=>Number(el.value));
  }else if(input.name==='type'){
    const {color,custom,material,notes,name,phone,national,address}=order;
    order={type:Number(input.value),color,custom,material,notes,name,phone,national,address};
    showStep(0);
    return;
  }else{
    order[input.name]=input.type==='radio'?Number(input.value):input.value;
  }
  syncCustom(event.currentTarget);
  updateTotal(event.currentTarget);
}
function validate(form) {
  const messages={
    size:'اندازه را به صورت عددی بزرگ‌تر از صفر وارد کنید.',
    phone:'شماره تماس را همراه با پیش‌شماره وارد کنید.',
    national:'کد ملی باید ۱۰ رقم باشد.'
  };
  for(const [key,label] of incompleteFields(step)){
    const input=form.elements.namedItem(key);
    if(input?.type==='text')input.setCustomValidity(messages[key]||`${label} را کامل کنید.`);
  }
  return form.reportValidity();
}
// Build the adjacent page without changing the active step or reusing live IDs.
function buildStep(n) {
  const pending=n===3?[0,2].map(index=>({index,fields:incompleteFields(index)})).filter(item=>item.fields.length):[];
  const fields=n===3?summary(pending):[basics,details,customer][n]();
  const next=pending.length?'تکمیل '+labels[pending[0].index]:['ادامه','اطلاعات مشتری','پیش‌نمایش سفارش','پایان پیش‌نمایش'][n];
  const form=document.createElement('form');
  form.className='order-page';
  form.autocomplete='off';
  form.innerHTML=`${fields}<div class="step-end">
    <div class="total" aria-live="polite"><span>قیمت تقریبی</span><b data-part="amount"></b></div>
    <div class="tools">${n>0?'<button type="button" class="secondary" data-part="previous">بازگشت و ویرایش</button>':''}
    <button type="submit" class="primary">${next}</button></div></div>`;
  form.querySelectorAll('[data-edit]').forEach(btn=>btn.onclick=()=>showStep(Number(btn.dataset.edit)));
  syncCustom(form);
  updateTotal(form);
  form.oninput=recordInput;
  form.onsubmit=event=>{
    event.preventDefault();
    if(n===3){
      if(pending.length)showStep(pending[0].index);
      else modal.close();
      return;
    }
    if(validate(form))showStep(n+1);
  };
  if(n>0)form.querySelector('[data-part="previous"]').onclick=()=>showStep(n-1);
  const remove=form.querySelector('[data-part="removePhoto"]');
  if(remove) {
    if(n===3)remove.remove();
    else remove.onclick=()=>{delete order.reference;showStep(0)};
  }
  if(n===2)form.querySelector('[data-part="fake"]').onclick=()=>{
    Object.assign(order,{name:'مشتری آزمایشی',phone:'۰۹۰۰۰۰۰۰۰۰۰',national:'۰۰۰۰۰۰۰۰۰۰',address:'تبریز، نشانی آزمایشی'});
    showStep(2);
  };
  return form;
}
function showStep(n,form=buildStep(n)) {
  step=n;
  show(n===3?'خلاصه سفارش':'برآورد قیمت و درخواست',form,n);
  form.id='request';
  form.querySelectorAll('[data-part]').forEach(el=>el.id=el.dataset.part);
}
