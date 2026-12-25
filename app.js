const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const panels=$$('.screen'), anchors=$$('nav a'), camera=$('.camera');
const pref=(k,f)=>{try{return localStorage.getItem('jf.'+k)||f}catch{return f}};
function save(k,v){try{localStorage.setItem('jf.'+k,v)}catch{}}
let lang=pref('lang','zh')==='en'?1:0;
let current=-1,job=0,filter=0,lock=0,wheelAt=0,wheelAmount=0;
const tr=s=>typeof s==='string'?(wording[s]?.[lang]??s):s[lang];
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const media=name=>window.portable?localSrc(name):'assets/'+name;
const artName=(p,still)=>p.id==='r6'?'r6-stage.jpg':still?p.art.replace(/\.gif$/,'-still.jpg'):p.art;
const image=(p,cn='',still=false)=>'<img class="'+cn+'" src="'+media(artName(p,still))+'" alt="">';
const label=(s,v)=>$(s).setAttribute('aria-label',v);
const expected=p=>(p.upcoming?'<small class="future">'+tr('upcoming')+'</small>':'')+'<time>'+p.time+'</time>';
const pieces=showArtPreview&&!works.some(w=>w.type==='art')?works.concat(artSamples):works;
const available=categories.filter(k=>k==='all'||pieces.some(w=>w.type===k));
function theme(mode){
  document.documentElement.dataset.theme=mode;
  $('meta[name=theme-color]').content=mode==='dark'?'#151517':'#f2f2ee';
  label('#theme',tr(mode==='dark'?'day':'night'));
  waves.build();save('theme',mode)
}
function chooseTheme(mode){
  if(mode===document.documentElement.dataset.theme)return;
  if(document.startViewTransition){
    const r=$('#theme').getBoundingClientRect();
    document.documentElement.style.setProperty('--origin',(r.x+r.width/2)+'px '+(r.y+r.height/2)+'px');
    document.startViewTransition(()=>{theme(mode);pop.refresh()});
  }else{theme(mode);pop.refresh()}
}
function language(){
  document.documentElement.lang=lang?'en':'zh-CN';
  document.title=lang?'Jingyu Fu | Systems & Combat Designer':'符景昱 | 系统策划与战斗策划';
  $$('[data-t]').forEach(el=>el.textContent=tr(el.dataset.t));
  label('#lang',tr('language'));label('.exit',tr('close'));
  label('.track',tr('nav'+Math.max(0,current)));
  label('nav',tr('menu'));label('.switcher',tr('company'));
  panels.forEach((e,i)=>e.setAttribute('aria-label',tr('nav'+i)));
  $('#scroll span:last-child').textContent=tr(current===2?'top':'scroll');
  label('#theme',tr(document.documentElement.dataset.theme==='dark'?'day':'night'));
  save('lang',lang?'en':'zh');
  if($('#stage').childElementCount)renderJob(job,false);
  if($('#grid').childElementCount)renderGrid();
  waves.build()
}

// The three adjacent sections share one vertical transform, including the
// temporary overscroll at each end. The page index stays at the screen edge.
let settle=0,elastic=null,turning=false;
const panelAt=index=>'translate3d(0,'+(-100*index)+'%,0)';
function rest(){
  clearTimeout(settle);
  turning=false;
  camera.classList.remove('moving');
  camera.classList.remove('lifting');
  if(current!==1)$('#stage').replaceChildren();
  if(current!==2)$('#grid').replaceChildren();
  waves.run(current===0&&!document.hidden)
}
function bounce(offset,release=true){
  elastic?.cancel();
  const travel=Math.min(innerHeight*.115,Math.max(22,Math.abs(offset)))*Math.sign(offset);
  if(!release){camera.style.translate='0 '+travel+'px';return}
  const dragged=camera.style.translate;
  camera.style.translate='';
  const peak='0 '+travel+'px';
  elastic=camera.animate(dragged?[{translate:dragged},{translate:'0 0'}]:
     [{translate:'0 0'},{translate:peak,offset:.32},{translate:'0 0'}],
     {duration:dragged?415:530,easing:'cubic-bezier(.18,.72,.22,1)'});
}
function go(index,manual=true){
  pop.close();
  if(index<0||index>=panels.length){if(!turning)bounce(index<0?80:-80);return}
  if(current===index)return;
  const old=current;current=index;
  elastic?.cancel();camera.style.translate='';
  if(manual)history.pushState(null,'','#'+panels[index].id);
  document.body.dataset.page=index;
  if(index===1)renderJob(job,true,old>=0);
  else if(old>=0&&Math.abs(index-old)>1&&!$('#stage').childElementCount)renderJob(job,false);
  if(index===2)renderGrid();
  panels.forEach((el,i)=>{
    el.classList.toggle('current',i===index);el.inert=i!==index;
    if(i===index){el.scrollTop=0;anchors[i].setAttribute('aria-current','page')}
    else anchors[i].removeAttribute('aria-current')
  });
  $('.track').setAttribute('aria-valuenow',String(current+1));
  label('.track',tr('nav'+current));
  $('#scroll span:last-child').textContent=tr(current===2?'top':'scroll');
  clearTimeout(settle);
  turning=old>=0;
  const lift=old===0&&index===1;
  const duration=turning?(lift?920:Math.abs(old-index)===2?960:790):0;
  if(!document.hidden&&(index===0||old===0))waves.run(true,lift?duration:0);
  camera.style.setProperty('--travel',duration+'ms');
  camera.classList.toggle('moving',turning);
  camera.classList.toggle('lifting',lift);
  camera.style.transform=panelAt(index);
  lock=performance.now()+duration;
  if(turning)settle=setTimeout(rest,duration+25);else rest()
}
function fromHash(){go(Math.max(0,panels.findIndex(el=>location.hash==='#'+el.id)),false)}
window.addEventListener('hashchange',fromHash);
document.addEventListener('visibilitychange',()=>{
  waves.run(current===0&&!document.hidden);
  const v=$('#stage .feature:not(.retiring) video');
  if(v){if(document.hidden)v.pause();else if(current===1)v.play().catch(()=>{})}
});
function overflow(d){
  const el=panels[current];
  if(getComputedStyle(el).overflowY!=='auto')return false;
  return d>0?el.scrollHeight-el.scrollTop-el.clientHeight>2:el.scrollTop>2
}
window.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||e.target.closest('#popover'))return;
  if(pop.pinned){e.preventDefault();return}
  pop.close();
  const t=performance.now(),dt=t-wheelAt;wheelAt=t;
  const horiz=Math.abs(e.deltaX)>1.6*Math.abs(e.deltaY);
  const delta=(horiz?e.deltaX:e.deltaY)*(e.deltaMode===1?17:e.deltaMode===2?innerHeight:1);
  if(current===2&&horiz){
    const strip=e.target.closest('.film');
    if(strip){e.preventDefault();rollWheel(strip,e.deltaX,dt)}
    return
  }
  if(!delta||(horiz&&current!==1)||(!horiz&&!turning&&overflow(Math.sign(delta))))return;
  e.preventDefault();
  if(dt>155||delta*wheelAmount<0)wheelAmount=0;
  if(t<lock){if(dt<80)lock=Math.max(lock,t+100);return}
  wheelAmount+=delta;if(Math.abs(wheelAmount)<35)return;
  wheelAmount=0;
  if(horiz){renderJob(job+Math.sign(delta));lock=t+480}
  else if(current===0&&delta<0||current===2&&delta>0){
    bounce(-Math.sign(delta)*(35+Math.abs(delta)*.24));lock=t+380
  }else go(current+Math.sign(delta))
},{passive:false});
let touch;
window.addEventListener('touchstart',e=>{
  touch=!pop.pinned&&e.touches.length===1&&!e.target.closest('#popover')?{p:e.touches[0],up:overflow(-1),down:overflow(1)}:null
},{passive:true});
window.addEventListener('touchmove',e=>{
  if(!touch||turning||e.touches.length!==1)return;
  const y=e.touches[0].clientY-touch.p.clientY;
  const edge=(current===0&&y>0)||(current===2&&y<0&&!touch.down);
  if(edge&&Math.abs(y)>10&&Math.abs(y)>Math.abs(e.touches[0].clientX-touch.p.clientX)){
    pop.close();touch.pull=y*.35;bounce(touch.pull,false)
  }
},{passive:true});
function releaseTouch(e){
  if(!touch)return;
  const start=touch;touch=null;
  if(start.pull){bounce(start.pull);return}
  if(e.type==='touchcancel')return;
  const t=e.changedTouches[0],x=start.p.clientX-t.clientX,y=start.p.clientY-t.clientY;
  if(Math.abs(x)>Math.abs(y)*1.25&&Math.abs(x)>42&&current===1){pop.close();renderJob(job+Math.sign(x))}
  else if(Math.abs(y)>50&&Math.abs(y)>Math.abs(x)&&!(y<0?start.up:start.down))go(current+Math.sign(y))
}
for(const type of ['touchend','touchcancel'])window.addEventListener(type,releaseTouch,{passive:true});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.target.closest('#popover'))return;
  if(pop.pinned){
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].includes(e.key))e.preventDefault();
    return
  }
  if(current===2&&galleryKey(e))return;
  if(current===1&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
    e.preventDefault();pop.close();renderJob(job+(e.key==='ArrowLeft'?-1:1));return
  }
  const d={ArrowUp:-1,ArrowDown:1,PageDown:1,PageUp:-1}[e.key];
  if(d&&!overflow(d)){e.preventDefault();go(current+d)}
  if(e.key==='Home')go(0);
  if(e.key==='End')go(2)
});
function stageMedia(p){
  const poster=image(p,'backdrop',false);
  if(p.id!=='r6')return poster;
  return poster+'<video class="backdrop reel" autoplay muted playsinline preload="auto" disablepictureinpicture aria-hidden="true">'+
    '<source src="'+media('r6-stage.mp4')+'" type="video/mp4"><source src="'+media('r6-stage.webm')+'" type="video/webm"></video>';
}
function playReel(){
  const v=$('#stage .feature:not(.retiring) .reel');
  if(!v)return;
  v.muted=true;
  v.onplaying=()=>v.classList.add('running');
  v.onended=()=>{
    if(!v.isConnected)return;
    // Play the 4s entry only once, then return to the start of the seamless loop.
    v.currentTime=4;
    if(!document.hidden&&current===1)v.play().catch(()=>{});
  };
  v.play().catch(()=>{});
}
function renderJob(n,animate=true,entering=false){
  const focus=document.activeElement.closest('.option');
  const dir=n>=job?1:-1;
  job=(n+positions.length)%positions.length;
  const p=positions[job],stage=$('#stage');
  const title=p.logo?'<img class="job-logo" src="'+media(p.logo)+'" alt="'+tr(p.title)+'">':(lang?'MECHARASHI':'钢岚<small>MECHARASHI</small>');
  const feature=document.createElement('article');
  feature.className='feature '+p.id;
  feature.innerHTML='<div class="scenery">'+stageMedia(p)+'</div><div class="fx" aria-hidden="true"><i></i><i></i></div>'+
    '<div class="job"><p class="company">'+tr(p.company)+'</p><h2><span class="wordmark">'+title+'</span></h2>'+
    '<p class="job-meta"><span>'+tr(p.role)+'</span><span>'+expected(p)+'</span></p>'+
    '<div class="job-actions"><button class="action" data-pop="role:'+job+'">'+tr('work')+icon('spark')+'</button>'+
    '<button class="action site" data-pop="site:'+job+'">'+tr('official')+'<span aria-hidden="true">↗</span></button></div></div>';
  if(p.id==='r6'){
    const h=feature.querySelector('.wordmark');
    const shine=h.firstElementChild.cloneNode();
    shine.className='job-logo shine';shine.alt='';h.append(shine);
  }
  const old=stage.lastElementChild;
  if(old&&animate){
    for(const item of [...stage.children])if(item!==old)item.remove();
    stage.append(feature);
    old.inert=true;old.classList.add('retiring');
    const path=dir>0?'polygon(-16% 0,-16% 0,-32% 100%,-32% 100%)':'polygon(132% 0,132% 0,116% 100%,116% 100%)';
    const wipe=feature.animate([{clipPath:path},{clipPath:'polygon(-1% 0,117% 0,101% 100%,-17% 100%)'}],{duration:570,easing:'cubic-bezier(.5,.04,.18,1)'});
    wipe.onfinish=()=>old.remove();
  }else stage.replaceChildren(feature);
  playReel();
  if(!$('.switcher').children.length){
    $('.switcher').innerHTML=positions.map((item,i)=>'<button class="option" data-job="'+i+'" aria-controls="stage">'+image(item,'',true)+'<span></span></button>').join('');
    $$('.option').forEach((el,i)=>{
      const select=()=>{
        pop.close();
        if(current===1&&job!==i)renderJob(i)
      };
      el.addEventListener('click',select);
      el.addEventListener('pointerenter',e=>{
        if(e.pointerType!=='touch'&&!pop.pinned&&!turning)select()
      });
      el.addEventListener('pointermove',e=>{
        if(e.pointerType!=='touch'&&!pop.pinned&&!turning&&job!==i)select()
      })
    })
  }
  $$('.option').forEach((el,i)=>{
    const item=positions[i];
    el.setAttribute('aria-pressed',job===i);
    el.setAttribute('aria-label',tr(item.company)+' · '+tr(item.title));
    el.querySelector('span').textContent=tr(item.title);
  });
  if(focus)$$('.option')[job].focus({preventScroll:true});
  if(animate){
    const delay=entering?360:150;
    feature.querySelectorAll('.job>*').forEach((e,i)=>{
      const offset=job===0?52:26;
      const skew=job===1&&i===1?'skew(-9deg) ':'';
      const from=job===2?'inset(20% 0 30% 0)':'inset(-10% 100% -10% -10%)';
      e.animate([{opacity:0,clipPath:from,transform:skew+'translate('+(-dir*offset)+'px,12px)'},{opacity:1,clipPath:'inset(-10% -10% -10% -10%)',transform:skew+'translate(0,0)'}],{duration:job===2?900:650,delay:delay+i*76,easing:'cubic-bezier(.1,.72,.2,1)',fill:'backwards'})
    })
  }
}
function external(text,url,hot=false){
  return '<a target="_blank" rel="noopener noreferrer" class="action '+(hot?'hot':'')+'" href="'+url+'">'+text+' ↗</a>'
}
const resumeUrl=location.protocol==='file:'||window.portable?
  URL.createObjectURL(new Blob([Uint8Array.from(atob(resumeData),x=>x.charCodeAt(0))],{type:'application/pdf'})):'assets/Jingyu-Fu-Resume.pdf';

