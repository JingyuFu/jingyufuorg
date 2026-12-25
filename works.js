// filter 0 is the three strips, -1 the full index and 1..n a single category.
// Only real portfolio entries count. Layout samples disappear on the first art entry.
const worksScreen=$('#works'),gallery=$('#works .gallery'),workGrid=$('#grid'),reelStart=new Map();
let workFocus=null;
const workTypes=available.slice(1);
// The camera's floating return control fits in the gallery's bottom padding
// only when that padding is visible (short phones and long collections).
function placeWorkGuide(){
  // Ignore temporary scroll overflow while a cover travels between rows.
  const remaining=workGrid.offsetTop+workGrid.offsetHeight-worksScreen.clientHeight-worksScreen.scrollTop;
  document.body.classList.toggle('works-overflow',remaining>2)
}
worksScreen.addEventListener('scroll',placeWorkGuide,{passive:true});
const gallerySize=new ResizeObserver(placeWorkGuide);
gallerySize.observe(worksScreen);
gallerySize.observe(workGrid);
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
  const tag=item.status?'<span class="work-status">'+tr(item.status)+'</span>':'';
  const face=image(item)+'<span class="work-tint"></span>'+
    tag+caption(item);
  return ghost?'<div aria-hidden="true" class="poster ghost '+ghost+'">'+face+'</div>':
    '<button class="work-card tile" aria-expanded="false" data-id="'+id+'"><span class="poster">'+face+'</span></button>'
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
  const heading=sectionTitle(type);
  const controls=ids.length<2?'':'<div class="reel-controls">'+[-1,1].map(d=>{
    const key=d<0?'previous':'next';
    return '<button data-roll="'+d+'" aria-label="'+tr(type)+' · '+tr(key)+'">'+glyph(key)+'</button>'
  }).join('')+'</div>';
  return '<section class="film" data-type="'+type+'" aria-label="'+tr(type)+'" style="--slots:'+count+'">'+
    '<div class="film-head">'+heading+'<span class="perfs"></span>'+controls+'</div>'+
    '<div class="film-window"><div class="film-belt" style="grid-template-columns:'+columnTracks(count)+'">'+reelMarkup(type)+'</div></div></section>'
}
function indexGroup(type){
  if(!visibleCount(type))return '';
  const list=workIds(type).map(id=>{
    const p=pieces[id];
    return '<button class="work-card work-line" data-id="'+id+'">'+
      image(p)+caption(p)+(p.status?'<span class="line-status">'+tr(p.status)+'</span>':'')+glyph('more')+'</button>'
  }).join('');
  return '<section class="catalog-section">'+sectionTitle(type,false)+'<div class="catalog-list">'+list+'</div></section>'
}
let overviewTop=0,lastLayout='',activeDrag=null,blockClickUntil=0;
function layoutKey(){return workTypes.map(capacity).join('/')}
function renderGrid(enter=true){
  activeDrag=null;
  clearPreview();
  lastLayout=layoutKey();
  gallery.classList.remove('is-reading');
  const type=available[filter],isAll=filter===0||!!workFocus,catalog=filter===-1;
  gallery.dataset.view=isAll?'reels':catalog?'index':'full';
  const title=isAll?tr('nav2'):catalog?tr('index'):tr(type);
  const head=$('.gallery-head');
  head.innerHTML='<h2><span class="folio-no">03</span>'+title+'</h2>'+
    (isAll?'<button class="index-button" data-section="-1">'+glyph('index')+tr('index')+'<span>'+doubleDigit(works.length)+'</span></button>':
      '<button class="index-button" data-section="0">'+glyph('back')+tr('overview')+'</button>');
  workGrid.removeAttribute('data-type');
  if(isAll){
    workGrid.style.setProperty('--weights',rowTracks(null));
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
  if(workFocus){
    workGrid.getBoundingClientRect();
    applyWorkFocus();return
  }
  if(enter&&current===2&&!$('.camera').classList.contains('moving')&&isAll){
    Array.from(workGrid.children).forEach((s,i)=>s.animate(
      [{opacity:.3,transform:'translateX(17px)'},{opacity:1,transform:'none'}],
      {duration:325,delay:i*45,easing:'ease-out',fill:'backwards'}))
  }
}
function filterWorks(n,keyboard=false){
  if(n===filter&&!workFocus)return;
  pop.close();
  if(!filter)overviewTop=workFocus?.scroll??worksScreen.scrollTop;
  workFocus=null;
  const before=new Map($$('#grid .work-card').map(b=>[b.dataset.id,b.getBoundingClientRect()]));
  const old=filter;filter=n;renderGrid(false);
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
// Only the painted face moves. Adjacent buttons keep their original hit boxes.
let previewed=null;
function clearPreview(){
  if(!previewed)return;
  previewed=null;
  for(const b of $$('#grid [data-preview]'))b.removeAttribute('data-preview')
}
function previewCard(card){
  if(previewed===card)return;
  clearPreview();
  if(!card||card.closest('.dragging,.expanded')||activeDrag?.roll)return;
  previewed=card;
  card.dataset.preview='active';
  const r=card.getBoundingClientRect();
  for(const b of card.parentElement.querySelectorAll(':scope > .tile')){
    if(b===card)continue;
    const n=b.getBoundingClientRect();
    if(n.bottom<=r.top||n.top>=r.bottom)continue;
    if(Math.min(Math.abs(n.right-r.left),Math.abs(n.left-r.right))<32){
      b.dataset.preview=n.left<r.left?'left':'right'
    }
  }
}
const previewTarget=el=>el.closest('.tile');
gallery.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')previewCard(previewTarget(e.target))});
gallery.addEventListener('pointerout',e=>{if(previewed===e.target)clearPreview()});
gallery.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))previewCard(previewTarget(e.target))});
gallery.addEventListener('focusout',clearPreview);

// Keep every reel and cover in its own grid track. Constant track totals make
// growth and compression share one timeline, even when the user clicks again.
const rowWeight={demo:1.45,study:1.09,art:.87};
function rowTracks(active){
  const sum=workTypes.reduce((s,t)=>s+rowWeight[t],0);
  const share=.59;
  const weights=workTypes.map(type=>!active||workTypes.length===1?rowWeight[type]:
    type===active?sum*share:sum*(1-share)/(workTypes.length-1));
  return weights.map(w=>'minmax(0,'+w.toFixed(4)+'fr)').join(' ')
}
function focusShare(count){
  if(count===1)return 1;
  return innerWidth<520 ? .845 : innerWidth<=760 ? .77 : count>=6 ? .5 : count===4 ? .575 : .63
}
function columnTracks(count,chosen=-1){
  const share=focusShare(count);
  return Array.from({length:count},(_,i)=>{
    const weight=chosen<0||count===1?1:i===chosen?count*share:count*(1-share)/(count-1);
    return 'minmax(0,'+weight.toFixed(4)+'fr)'
  }).join(' ')
}
function workDetail(id,slot,count){
  const item=pieces[id];
  const description=item.sample?tr('artSoon'):item.description?tr(item.description):
    item.status?tr(item.type==='demo'?'wait':'unwritten'):'';
  const links=item.links?.map(([text,url],i)=>external(tr(text),url,!i)).join('');
  const detail=document.createElement('article');
  detail.id='work-detail';
  detail.className='inline-detail';
  detail.setAttribute('aria-label',tr(item.title));
  detail.style.gridColumn=(slot+1)+' / span 1';
  detail.style.setProperty('--share',focusShare(count));
  detail.innerHTML='<div class="lead-copy"><h3>'+tr(item.title)+'</h3><strong>'+tr(item.subject)+'</strong>'+
    (description?'<p>'+description+'</p>':'')+(links?'<div class="lead-links">'+links+'</div>':'')+'</div>';
  return detail
}
// Measure the clicked caption before changing any row styles. Work in local
// bottom-left coordinates so the text travels with its cover as the grid grows.
function captionPose(id){
  const card=workGrid.querySelector('.tile[data-id="'+id+'"]');
  if(!card)return [];
  const box=card.getBoundingClientRect();
  return [...card.querySelectorAll('.work-info > *')].map(label=>{
    const r=label.getBoundingClientRect(),style=getComputedStyle(label);
    if(!r.height||style.writingMode!=='horizontal-tb')return null;
    return {x:r.left-box.left,y:r.bottom-box.bottom,size:parseFloat(style.fontSize),width:r.width}
  })
}
function growCaption(detail,pose,duration){
  const box=detail.getBoundingClientRect();
  const easing=getComputedStyle(gallery).getPropertyValue('--grow-ease').trim();
  detail.querySelectorAll('.lead-copy > h3,.lead-copy > strong').forEach((label,i)=>{
    const origin=pose[i],r=label.getBoundingClientRect();
    if(!origin){
      label.animate([{opacity:0,transform:'translateY(5px) scale(.85)'},{opacity:1,transform:'none'}],
        {delay:duration*.38,duration:duration*.43,fill:'backwards',easing});
      return
    }
    const x=origin.x-(r.left-box.left),y=origin.y-(r.bottom-box.bottom);
    const size=origin.size/parseFloat(getComputedStyle(label).fontSize);
    const scale=Math.min(size,Math.max(.4,origin.width/r.width));
    const from='translate('+x+'px,'+y+'px) scale('+scale+')';
    label.animate([{transform:from},{transform:'none'}],{duration,easing})
  })
}
function revealCard(film,id){
  const type=film.dataset.type,ids=workIds(type),belt=film.querySelector('.film-belt');
  if(belt.querySelector('[data-id="'+id+'"]'))return;
  const start=reelStart.get(type)||0,at=ids.indexOf(id),count=Math.min(ids.length,capacity(type));
  const offset=rollId(ids,start+count)===id?start+1:at;
  reelStart.set(type,offset%ids.length);
  belt.innerHTML=reelMarkup(type)
}
function focusControl(){
  const button=$('.gallery-head .index-button');
  if(workFocus){
    button.removeAttribute('data-section');
    button.setAttribute('data-unfocus','');
    const label=filter?tr('back')+' · '+tr(filter===-1?'index':available[filter]):tr('collapseWork');
    button.innerHTML=glyph('back')+label
  }else{
    button.removeAttribute('data-unfocus');
    button.dataset.section='-1';
    button.innerHTML=glyph('index')+tr('index')+'<span>'+doubleDigit(works.length)+'</span>'
  }
}
let scrollCheck;
function applyWorkFocus(){
  const pose=workFocus?captionPose(workFocus.id):[];
  const duration=parseFloat(getComputedStyle(gallery).getPropertyValue('--grow-ms'));
  clearPreview();
  clearTimeout(scrollCheck);
  const id=workFocus?.id,type=workFocus?pieces[id].type:null;
  const prior=$('#work-detail');
  if(prior){
    // Never flash a still-hidden description when another card is clicked early.
    const text=prior.querySelector('p,.lead-links');
    if(!text||Number(getComputedStyle(text).opacity)<.5)prior.remove();
    else{
      prior.inert=true;prior.removeAttribute('id');
      prior.classList.add('leaving');
      setTimeout(()=>prior.remove(),150)
    }
  }
  const active=type?$('#grid .film[data-type="'+type+'"]'):null;
  if(active)revealCard(active,id);
  gallery.classList.toggle('is-reading',!!active);
  focusControl();
  workGrid.style.setProperty('--weights',rowTracks(type));
  for(const film of $$('#grid .film')){
    const belt=film.querySelector('.film-belt'),cards=[...belt.querySelectorAll('.tile')];
    const slot=film===active?cards.findIndex(card=>+card.dataset.id===id):-1;
    film.classList.toggle('expanded',slot>=0);
    for(const button of film.querySelectorAll('[data-roll]')){
      const prev=Number(button.dataset.roll)<0;
      const key=slot>=0?(prev?'prevWork':'nextWork'):(prev?'previous':'next');
      button.setAttribute('aria-label',tr(film.dataset.type)+' · '+tr(key))
    }
    belt.style.gridTemplateColumns=columnTracks(cards.length,slot);
    for(let i=0;i<cards.length;i++){
      const card=cards[i],chosen=i===slot;
      card.classList.toggle('chosen',chosen);
      card.setAttribute('aria-expanded',String(chosen));
      if(chosen)card.setAttribute('aria-controls','work-detail');
      else card.removeAttribute('aria-controls');
      if(slot<0||chosen)card.removeAttribute('data-yield');
      else card.dataset.yield=i<slot?'left':'right'
    }
    if(slot>=0)belt.append(workDetail(id,slot,cards.length));
  }
  $('#work-live').textContent=active?tr(type)+' · '+tr(pieces[id].title)+' · '+tr(pieces[id].subject):tr('overviewLabel');
  if(!active)return;
  growCaption($('#work-detail'),pose,duration);
  // A short viewport may need a small scroll to expose the bottom row's links.
  scrollCheck=setTimeout(()=>{
    if(current!==2||workFocus?.id!==id||!active.isConnected)return;
    const r=active.getBoundingClientRect(),bottom=worksScreen.getBoundingClientRect().bottom;
    const top=$('.gallery-head').getBoundingClientRect().bottom;
    const delta=r.top<top? r.top-top : Math.min(r.top-top,Math.max(0,r.bottom-bottom+4));
    if(Math.abs(delta)>2)worksScreen.scrollBy({top:delta,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
  },duration+20)
}
function selectWork(id,keyboard=false){
  pop.close();
  const previous=workFocus;
  if(id===previous?.id)id=null;
  const origin=previous?.origin??id,scroll=previous?.scroll??worksScreen.scrollTop;
  workFocus=id===null?null:{origin,scroll,id};
  if(filter&&(!previous||!workFocus)){
    renderGrid(false)
  }else{
    applyWorkFocus()
  }
  if(!workFocus)worksScreen.scrollTop=scroll;
  if(keyboard){
    const target=$('#grid [data-id="'+(workFocus?id:origin)+'"]');
    (target||$('.index-button')).focus({preventScroll:true})
  }
}
function stepWork(dir,keyboard=false){
  const ids=workIds(pieces[workFocus.id].type);
  if(ids.length>1)selectWork(rollId(ids,ids.indexOf(workFocus.id)+dir),keyboard)
}
// Neighbour covers are temporary, inert stand-ins while a strip slides.
function prepRoll(film){
  const type=film.dataset.type,ids=workIds(type),belt=film.querySelector('.film-belt');
  if(ids.length<2||belt.getAnimations().length||belt.querySelector('.ghost'))return;
  clearPreview();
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
    if(!belt.isConnected||current!==2)return;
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
  if(film.classList.contains('expanded'))stepWork(dir,focus);
  else finishRoll(prepRoll(film),dir,focus)
}
let wheelX=0,scrollFilm=null,scrollLock=0;
function rollWheel(film,delta,dt){
  if(scrollFilm!==film||dt>180||wheelX*delta<0){scrollFilm=film;wheelX=0}
  if(performance.now()<scrollLock)return;
  wheelX+=delta;
  if(Math.abs(wheelX)>38){roll(film,Math.sign(wheelX));wheelX=0;scrollLock=performance.now()+385}
}
function galleryKey(e){
  if(workFocus&&!pop.opened){
    if(e.key==='Escape'){e.preventDefault();selectWork(null,true);return true}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();stepWork(e.key==='ArrowRight'?1:-1,true);return true
    }
  }
  if(e.key==='Escape'&&!pop.opened&&filter){filterWorks(0,true);return true}
  const film=e.target.closest('.film');
  if(film&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();roll(film,e.key==='ArrowRight'?1:-1,!!e.target.closest('.work-card'));return true
  }
  return false
}
worksScreen.addEventListener('click',e=>{
  if(e.detail&&performance.now()<blockClickUntil){e.preventDefault();e.stopPropagation();return}
  if(e.target.closest('a'))return;
  const button=e.target.closest('button');
  if(workFocus&&(!button||button.hasAttribute('data-unfocus'))){selectWork(null,e.detail===0);return}
  if(!button)return;
  if(button.hasAttribute('data-id')){selectWork(+button.dataset.id,e.detail===0);return}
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
    const film=drag.view.closest('.film');
    drag.roll=film.classList.contains('expanded')?{focused:true,step:250}:prepRoll(film);
    if(!drag.roll){activeDrag=null;return}
    drag.view.setPointerCapture(e.pointerId);drag.view.classList.add('dragging');pop.close()
  }
  const r=drag.roll;
  r.offset=Math.sign(dx)*Math.min(Math.abs(dx),r.step);
  if(!r.focused)r.belt.style.transform='translateX('+r.offset+'px)'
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
  if(drag.roll.focused){
    if(commit&&workFocus)stepWork(-Math.sign(offset))
  }else finishRoll(drag.roll,commit?-Math.sign(offset):0);
  blockClickUntil=performance.now()+130
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,stopRoll);
window.addEventListener('resize',()=>{
  if(current===2&&(workFocus||!filter)&&lastLayout!==layoutKey()){
    pop.close();renderGrid()
  }
});

