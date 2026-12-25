// filter 0 is the three strips, -1 the full index and 1..n a single category.
// Only real portfolio entries count. Layout samples disappear on the first art entry.
const gallery=$('#works .gallery'),workGrid=$('#grid'),reelStart=new Map();
const workTypes=available.slice(1);
const workIds=type=>pieces.map((w,id)=>id).filter(id=>pieces[id].type===type)
  .sort((a,b)=>Number(!!pieces[a].status)-Number(!!pieces[b].status));
const doubleDigit=n=>String(n).padStart(2,'0');
const visibleCount=type=>works.filter(item=>item.type===type).length;
const rollId=(ids,i)=>ids[(i%ids.length+ids.length)%ids.length];
const glyph=key=>'<svg class="work-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="'+({
  previous:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',more:'M5 19L19 5M6 5h13v13',
  index:'M3 5h2m3 0h13M3 12h2m3 0h13M3 19h2m3 0h13',back:'M10 5l-7 7 7 7M4 12h17'
})[key]+'"/></svg>';
function capacity(type){
  const w=innerWidth;
  return type==='study'?(w>=1180?6:w>=940?4:w>620?3:2):w>620?3:2
}
function caption(item){
  return '<span class="work-info"><strong>'+tr(item.title)+'</strong><span class="work-sub">'+tr(item.subject)+'</span></span>'
}
function workCard(id,ghost=''){
  const item=pieces[id];
  const face=image(item)+'<span class="work-tint"></span>'+
    (item.status?'<span class="work-status">'+tr(item.status)+'</span>':'')+caption(item);
  return ghost?'<div aria-hidden="true" class="poster ghost '+ghost+'">'+face+'</div>':
    '<button class="poster work-card" data-pop="piece:'+id+'" data-id="'+id+'">'+face+'</button>'
}
function sectionTitle(type,expand=true){
  const count=visibleCount(type);
  const title=tr(type)+'<span class="shelf-count">'+(count?doubleDigit(count):tr('artPending'))+'</span>';
  return '<h3>'+(expand?'<button class="section-open" data-section="'+available.indexOf(type)+'" aria-label="'+tr('expand')+' · '+tr(type)+'">'+title+glyph('more')+'</button>':title)+'</h3>'
}
function reelMarkup(type){
  const ids=workIds(type),count=Math.min(capacity(type),ids.length),start=reelStart.get(type)||0;
  const cards=Array.from({length:count},(_,i)=>workCard(rollId(ids,start+i)));
  return cards.join('')
}
function band(type){
  const ids=workIds(type),count=Math.min(capacity(type),ids.length);
  const controls=ids.length<2?'':'<div class="reel-controls">'+[-1,1].map(d=>{
    const key=d<0?'previous':'next';
    return '<button data-roll="'+d+'" aria-label="'+tr(type)+' · '+tr(key)+'">'+glyph(key)+'</button>'
  }).join('')+'</div>';
  return '<section class="film" data-type="'+type+'" aria-label="'+tr(type)+'" style="--slots:'+count+'">'+
    '<div class="film-head">'+sectionTitle(type)+'<span class="perfs"></span>'+controls+'</div>'+
    '<div class="film-window"><div class="film-belt">'+reelMarkup(type)+'</div></div></section>'
}
function indexGroup(type){
  if(!visibleCount(type))return '';
  const list=workIds(type).map(id=>{
    const p=pieces[id];
    return '<button class="work-card work-line" data-pop="piece:'+id+'" data-id="'+id+'">'+
      image(p)+caption(p)+(p.status?'<span class="line-status">'+tr(p.status)+'</span>':'')+glyph('more')+'</button>'
  }).join('');
  return '<section class="catalog-section">'+sectionTitle(type,false)+'<div class="catalog-list">'+list+'</div></section>'
}
let overviewTop=0,lastLayout='',activeDrag=null,blockClickUntil=0;
function layoutKey(){return workTypes.map(capacity).join('/')}
function renderGrid(){
  activeDrag=null;
  lastLayout=layoutKey();
  const type=available[filter],isAll=filter===0,catalog=filter===-1;
  gallery.dataset.view=isAll?'reels':catalog?'index':'full';
  const title=isAll?tr('nav2'):catalog?tr('index'):tr(type);
  const head=$('.gallery-head');
  head.innerHTML='<h2><span class="folio-no">03</span>'+title+'</h2>'+
    (isAll?'<button class="index-button" data-section="-1">'+glyph('index')+tr('index')+'<span>'+doubleDigit(works.length)+'</span></button>':
      '<button class="index-button" data-section="0">'+glyph('back')+tr('overview')+'</button>');
  workGrid.removeAttribute('data-type');
  if(isAll){
    workGrid.style.setProperty('--weights',workTypes.map(type=>({demo:'1.45fr',study:'1.09fr',art:'.87fr'})[type]).join(' '));
    workGrid.style.setProperty('--bands',workTypes.length);
    workGrid.innerHTML=workTypes.map(band).join('')
  }else if(catalog)workGrid.innerHTML=workTypes.map(indexGroup).join('');
  else{
    const ids=workIds(type);
    workGrid.dataset.type=type;
    workGrid.innerHTML=ids.map(id=>workCard(id)).join('')
  }
  $('#works').scrollTop=isAll?overviewTop:0;
  $('#work-live').textContent=title;
  if(current===2&&!$('.camera').classList.contains('moving')&&isAll){
    Array.from(workGrid.children).forEach((s,i)=>s.animate(
      [{opacity:.3,transform:'translateX(17px)'},{opacity:1,transform:'none'}],
      {duration:325,delay:i*45,easing:'ease-out',fill:'backwards'}))
  }
}
function filterWorks(n,keyboard=false){
  if(n===filter)return;
  pop.close();
  if(!filter)overviewTop=$('#works').scrollTop;
  const before=new Map($$('#grid .work-card').map(b=>[b.dataset.id,b.getBoundingClientRect()]));
  const old=filter;filter=n;renderGrid();
  for(const film of $$('#grid .film'))film.getAnimations().forEach(a=>a.cancel());
  $$('#grid .work-card').forEach((el,i)=>{
    const a=before.get(el.dataset.id),b=el.getBoundingClientRect();
    if(b.top>innerHeight||b.bottom<0||!b.width||!b.height)return;
    const from=a&&a.top<innerHeight&&a.bottom>0&&n!==-1&&old!==-1?
      {transformOrigin:'0 0',transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+(a.width/b.width)+','+(a.height/b.height)+')',opacity:.75}:
      {opacity:0,transform:'translateY(13px)'};
    el.animate([from,{opacity:1,transformOrigin:'0 0',transform:'none'}],
      {duration:385,delay:Math.min(i,9)*18,easing:'cubic-bezier(.21,.76,.24,1)',fill:'backwards'})
  });
  if(keyboard)($('.section-open[data-section="'+old+'"]')||$('.index-button')).focus({preventScroll:true})
}
function locateWork(id){
  const find=()=>$('#grid [data-id="'+id+'"]');
  if(!find()&&!filter){
    const type=pieces[id].type,ids=workIds(type);
    const film=$('.film[data-type="'+type+'"]');
    if(film){
      reelStart.set(type,ids.indexOf(id));
      const belt=film.querySelector('.film-belt');
      belt.getAnimations().forEach(a=>a.cancel());
      belt.innerHTML=reelMarkup(type);belt.style.transform=''
    }
  }
  return find()
}
// Neighbour covers are temporary, inert stand-ins while a strip slides.
function prepRoll(film){
  const type=film.dataset.type,ids=workIds(type),belt=film.querySelector('.film-belt');
  if(ids.length<2||belt.getAnimations().length||belt.querySelector('.ghost'))return;
  const first=belt.querySelector('button'),start=reelStart.get(type)||0;
  const step=first.offsetWidth+parseFloat(getComputedStyle(belt).columnGap);
  belt.insertAdjacentHTML('beforeend',workCard(rollId(ids,start-1),'past')+workCard(rollId(ids,start+belt.querySelectorAll('button').length),'future-frame'));
  return {type,ids,belt,step,start,offset:0}
}
function finishRoll(roll,dir,keepFocus=false){
  if(!roll)return;
  const {belt,step,offset,type,ids,start}=roll;
  const move=belt.animate([{transform:'translateX('+offset+'px)'},{transform:'translateX('+(-step*dir)+'px)'}],
    {duration:dir?325:200,easing:'cubic-bezier(.2,.76,.18,1)'});
  move.onfinish=()=>{
    if(!belt.isConnected)return;
    reelStart.set(type,(start+dir+ids.length)%ids.length);
    belt.style.transform='';
    belt.innerHTML=reelMarkup(type);
    const first=belt.querySelector('button');
    $('#work-live').textContent=tr(type)+' · '+first.querySelector('strong').textContent;
    if(keepFocus)first.focus({preventScroll:true})
  }
}
function roll(film,dir,focus=false){
  if(activeDrag)return;
  pop.close();
  finishRoll(prepRoll(film),dir,focus)
}
let wheelX=0,scrollFilm=null,scrollLock=0;
function rollWheel(film,delta,dt){
  if(scrollFilm!==film||dt>180||wheelX*delta<0){scrollFilm=film;wheelX=0}
  if(performance.now()<scrollLock)return;
  wheelX+=delta;
  if(Math.abs(wheelX)>38){roll(film,Math.sign(wheelX));wheelX=0;scrollLock=performance.now()+385}
}
function galleryKey(e){
  if(e.key==='Escape'&&!pop.opened&&filter){filterWorks(0,true);return true}
  const film=e.target.closest('.film');
  if(film&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();roll(film,e.key==='ArrowRight'?1:-1,!!e.target.closest('.work-card'));return true
  }
  return false
}
gallery.addEventListener('click',e=>{
  if(e.detail&&performance.now()<blockClickUntil){e.preventDefault();e.stopPropagation();return}
  const button=e.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-section'))filterWorks(+button.dataset.section,e.detail===0);
  if(button.hasAttribute('data-roll'))roll(button.closest('.film'),+button.dataset.roll)
},true);
gallery.addEventListener('dragstart',e=>e.preventDefault());
gallery.addEventListener('pointerdown',e=>{
  const view=e.target.closest('.film-window');
  if(!view||!e.isPrimary||e.button!==0)return;
  activeDrag={view,x:e.clientX,y:e.clientY,pointer:e.pointerId}
});
gallery.addEventListener('pointermove',e=>{
  const drag=activeDrag;
  if(!drag||drag.pointer!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.roll){
    if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
    if(Math.abs(dy)>Math.abs(dx)){activeDrag=null;return}
    drag.roll=prepRoll(drag.view.closest('.film'));
    if(!drag.roll){activeDrag=null;return}
    drag.view.setPointerCapture(e.pointerId);drag.view.classList.add('dragging');pop.close()
  }
  const r=drag.roll;
  r.offset=Math.sign(dx)*Math.min(Math.abs(dx),r.step);
  r.belt.style.transform='translateX('+r.offset+'px)'
});
function stopRoll(e){
  const drag=activeDrag;
  if(!drag||drag.pointer!==e.pointerId)return;
  // Touch transfers implicit capture from the pressed card to its strip.
  if(e.type==='lostpointercapture'&&e.target!==drag.view)return;
  activeDrag=null;
  if(!drag.roll)return;
  drag.view.classList.remove('dragging');
  const {step,offset}=drag.roll;
  const commit=e.type==='pointerup'&&Math.abs(offset)>Math.min(54,step*.21);
  finishRoll(drag.roll,commit?-Math.sign(offset):0);
  blockClickUntil=performance.now()+130
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,stopRoll);
window.addEventListener('resize',()=>{
  if(current===2&&!filter&&lastLayout!==layoutKey()){
    pop.close();renderGrid()
  }
});

