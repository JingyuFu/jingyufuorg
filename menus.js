// One floating surface handles hover, touch and keyboard, including nested views.
const pop=(()=>{
  const surface=$('#popover'),heading=$('#popTitle'),body=$('.pop-body');
  let source=null,active='',stack=[],openTimer,leaveTimer,fadeTimer,pending;
  let page=1,zoomed=false,suspendUntil=0,pinned=false;
  const mail=profile.email;
  const control=(key,text,hot=false)=>'<button data-act="'+key+'" class="action '+(hot?'hot':'')+'">'+text+'</button>';
  const row=(key,text,extra='›')=>'<button class="mini-row" data-act="'+key+'"><span>'+text+'</span><b>'+extra+'</b></button>';
  const linkRow=(key,text)=>row('open|'+key,text);
  const info=text=>'<p>'+text+'</p>';
  const line=(a,b)=>'<div class="pair"><span>'+tr(a)+'</span><b>'+b+'</b></div>';
  const metrics=(a,b,c,d)=>'<div class="metrics"><div><strong>'+a+'</strong>'+tr(b)+'</div><div><strong>'+c+'</strong>'+tr(d)+'</div></div>';
  const actions=html=>'<div class="pop-actions">'+html+'</div>';
  const photo=p=>'<div class="pop-image">'+image(p)+'</div>';
  function content(key){
    const [type,num]=key.split(':'),i=Number(num);
    let title=tr(type),html='',size='';
    const p=positions[i];
    switch(type){
      case 'bio':
        html='<div class="bio"><img src="'+media('avatar.jpg')+'" alt="符景昱"><div><strong>'+(lang?'Jingyu Fu <small>符景昱</small>':'符景昱 <small>Jingyu Fu</small>')+'</strong><span>'+tr('roles')+'</span></div></div>'+
          '<div class="degree"><strong>'+tr('university')+'</strong><span>'+tr('degree')+'</span></div>'+
          '<h3 class="skill-heading">'+tr('skills')+'</h3><ul class="skills">'+profile.skills.map(label=>'<li>'+tr(label)+'</li>').join('')+'</ul>'+
          '<div class="bio-mail"><a href="mailto:'+mail+'">'+mail+'</a>'+
          '<button data-act="copy" aria-label="'+tr('email')+'" title="'+tr('email')+'">'+icon('copy')+'</button></div>'+
          actions('<a class="action" href="mailto:'+mail+'">'+tr('mail')+'</a>'+control('open|resume',tr('resume'),true));
        break;
      case 'bili':
        html=info(tr('creator'))+metrics(tr(profile.followers),'fans',tr(profile.views),'views')+
          actions(external(tr('openBili'),profile.bili,true));
        break;
      case 'gaming':
        html=metrics(profile.games,'games',profile.hours,'hours')+'<h3>'+tr('history')+'</h3>'+
          profile.history.map(([a,b])=>line(a,b)).join('')+actions(control('open|genres',tr('categories'))+external(tr('openSteam'),profile.steam,true));
        break;
      case 'genres':
        title=tr('categories');html=profile.genres.map(([a,b])=>line(a,b)).join('');break;
      case 'resume':
        size='paper';
        html='<div class="pdf-tools"><button data-act="prev" aria-label="'+tr('previous')+'" '+(page===1?'disabled':'')+'>‹</button>'+
          '<span>'+page+' / 2</span><button data-act="next" aria-label="'+tr('next')+'" '+(page===2?'disabled':'')+'>›</button>'+
          '<button data-act="zoom">'+tr(zoomed?'fit':'zoom')+'</button><a download="Jingyu-Fu-Resume.pdf" href="'+resumeUrl+'">'+icon('download')+tr('download')+'</a></div>'+
          '<div class="pdf-view'+(zoomed?' zoomed':'')+'" tabindex="0"><img src="'+media('resume-'+page+'.png')+'" alt="'+tr('resume')+' '+page+'" data-act="zoom"></div>';
        break;
      case 'nav0':
        size='compact';html=['bio','bili','gaming','resume'].map(k=>linkRow(k,tr(k))).join('');break;
      case 'nav1':
        size='compact';html=positions.map((item,j)=>row('selectJob|'+j,tr(item.company),tr(item.title))).join('');break;
      case 'nav2':
        size='compact';html=available.map((cat,j)=>row('selectFilter|'+j,j?tr(cat):tr('all'),j?works.filter(w=>w.type===cat).length||tr('artPending'):works.length)).join('')+row('selectFilter|-1',tr('index'));break;
      case 'jump':
        size='compact';html=panels.map((_,j)=>row('go|'+j,tr('nav'+j),'0'+(j+1))).join('');break;
      case 'language':
        size='compact';html=row('lang|0','中文',!lang?'✓':'')+row('lang|1','English',lang?'✓':'');break;
      case 'palette':
        size='compact';html=['light','dark'].map(k=>row('theme|'+k,icon(k==='light'?'sun':'moon')+tr(k),document.documentElement.dataset.theme===k?'✓':'')).join('');break;
      case 'role':
        title=tr('work');
        html='<h3>'+tr(p.company)+' · '+tr(p.title)+'</h3>'+line(p.role,expected(p))+
          (p.notes.length?p.notes.map(n=>info(tr(n))).join(''):info(tr('later')))+actions(control('open|site:'+i,tr('official')+' ↗'));break;
      case 'site':
        title=tr('official');
        html=photo(p)+'<h3>'+tr(p.title)+'</h3>'+info(new URL(p.url).hostname)+actions(external(tr('visit'),p.url,true));break;
      case 'piece':{
        const item=pieces[i];title=tr(item.title);
        const ids=workIds(item.type),at=ids.indexOf(i);
        html=photo(item)+'<div class="piece-meta">'+tr(item.type)+(item.status?' · '+tr(item.status):'')+'</div><h3>'+tr(item.subject)+'</h3>'+
          (item.sample?info(tr('artSoon')):item.description?info(tr(item.description)):item.status?info(tr(item.type==='demo'?'wait':'unwritten')):'')+
          (item.links?.length?actions(item.links.map(([l,url],j)=>external(tr(l),url,!j)).join('')):'')+
          (ids.length>1?'<div class="piece-step"><button data-act="switch|-1">‹ '+tr('prevWork')+'</button><span>'+(at+1)+' / '+ids.length+'</span><button data-act="switch|1">'+tr('nextWork')+' ›</button></div>':'');
        break;
      }
    }
    return {title,html,size}
  }
  function place(){
    if(!source||!source.isConnected)return;
    const r=source.getBoundingClientRect();
    const safe=12,gap=9,xMid=(r.left+r.right)/2,yMid=(r.top+r.bottom)/2;
    const dockSide=innerWidth>=710&&innerHeight>=510&&source.closest('.social,.job-actions')&&active!=='resume';
    surface.style.maxHeight=dockSide?Math.max(180,Math.max(r.top,innerHeight-r.bottom)-safe-gap-1)+'px':'';
    const w=surface.offsetWidth,h=surface.offsetHeight;
    const clamp=(value,max)=>Math.max(safe,Math.min(value,max-safe));
    let x=xMid-w/2,y=r.bottom+gap;
    if(innerWidth<710||innerHeight<510){
      x=innerWidth/2-w/2;
      y=(innerHeight-h)/2;
      if(source.closest('header')&&r.bottom+h+gap<innerHeight)y=r.bottom+gap;
      else if(r.top>h+gap&&r.bottom+h>innerHeight)y=r.top-h-gap;
      else if(r.bottom+h+gap<innerHeight)y=r.bottom+gap;
    }else if(dockSide){
      if(r.bottom+h+gap>innerHeight-safe)y=r.top-h-gap;
      if(source.closest('.job-actions'))x=xMid<innerWidth/2?r.left:r.right-w;
    }else if(source.closest('header')){
      y=r.bottom+gap;
      if(source.matches('.identity'))x=r.left;
    }else if(source.id==='scroll')y=r.top-h-gap;
    else if(active==='resume'||source.matches('.work-card')||r.bottom+h+gap>innerHeight-safe&&r.top<h+gap){
      x=(innerWidth-r.right>w+gap||r.left<w+gap&&xMid<innerWidth*.5)?r.right+gap:r.left-w-gap;
      if(active==='resume'&&r.right+w+gap<=innerWidth)x=r.right+gap;
      y=yMid-h/2;
    }else if(r.bottom+h+gap>innerHeight-safe)y=r.top-h-gap;
    if(stack.length&&active!=='resume'){
      x=parseFloat(surface.style.left)||x;
      y=parseFloat(surface.style.top)||y
    }
    surface.style.left=Math.round(clamp(x,innerWidth-w))+'px';
    surface.style.top=Math.round(clamp(y,innerHeight-h))+'px';
  }
  function cancelTimers(){
    clearTimeout(openTimer);clearTimeout(leaveTimer);pending=null;leaveTimer=0
  }
  function paint(){
    const {title,html,size}=content(active);
    surface.dataset.size=size;
    surface.dataset.kind=active.split(':')[0];
    heading.textContent=title;
    body.innerHTML=html;body.scrollTop=0;
    $('#back').hidden=!stack.length;label('#back',tr('back'));
    markWork();
    place()
  }
  function markWork(){
    $$('.work-card.selected').forEach(el=>el.classList.remove('selected'));
    if(pinned&&source&&active.startsWith('piece:'))source.classList.add('selected')
  }
  function switchWork(dir){
    const currentId=+active.split(':')[1],ids=workIds(pieces[currentId].type);
    const id=ids[(ids.indexOf(currentId)+dir+ids.length)%ids.length];
    const next=locateWork(id);
    if(!next)return;
    source.classList.remove('selected');
    source.setAttribute('aria-expanded','false');
    source=next;source.setAttribute('aria-expanded','true');
    active='piece:'+id;
    const left=surface.style.left,top=surface.style.top;
    paint();
    // Keep the pager in reach on consecutive clicks.
    surface.style.left=left;surface.style.top=top;
    surface.style.top=Math.max(12,Math.min(parseFloat(top),innerHeight-surface.offsetHeight-12))+'px';
    body.querySelector('[data-act="switch|'+dir+'"]')?.focus({preventScroll:true})
  }
  function pin(){
    if(!source)return;
    cancelTimers();
    if(!pinned){pinned=true;surface.dataset.mode='pinned';markWork()}
  }
  function show(el,explicit=false,keyboard=false){
    if(pinned&&!explicit)return;
    cancelTimers();clearTimeout(fadeTimer);
    if(!el.isConnected||el.closest('[inert]'))return;
    pinned=explicit;
    surface.dataset.mode=pinned?'pinned':'preview';
    if(source!==el||stack.length){
      source?.setAttribute('aria-expanded','false');
      source=el;active=el.dataset.pop;stack=[];page=1;zoomed=false;
      surface.hidden=false;surface.inert=false;
      source.setAttribute('aria-expanded','true');
      paint();
      surface.classList.add('shown')
    }
    if(explicit)markWork();
    if(keyboard)surface.querySelector('.exit').focus({preventScroll:true})
  }
  function close(restore=false){
    cancelTimers();
    if(!source)return;
    const old=source;old.classList.remove('selected');
    old.setAttribute('aria-expanded','false');source=null;pinned=false;
    surface.classList.remove('shown');surface.inert=true;
    if(restore&&old.isConnected)old.focus({preventScroll:true});
    fadeTimer=setTimeout(()=>{surface.hidden=true;body.replaceChildren()},165)
  }
  function step(key){
    if(!stack.length&&active===key)return;
    stack.push(active);active=key;page=1;zoomed=false;paint();keepFocus()
  }
  function keepFocus(){
    if(source&&document.activeElement===document.body)surface.querySelector('.exit').focus({preventScroll:true})
  }
  function back(){
    if(stack.length){active=stack.pop();paint();keepFocus()}else close(true)
  }
  async function copy(){
    try{
      await navigator.clipboard.writeText(mail);
      const button=surface.querySelector('[data-act="copy"]');
      if(button){
        button.textContent='✓';button.title=tr('copied');button.setAttribute('aria-label',tr('copied'));
        setTimeout(()=>{button.innerHTML=icon('copy');button.title=tr('email');button.setAttribute('aria-label',tr('email'))},1600)
      }
    }catch{
      const text=body.querySelector('.bio-mail a');
      if(text){const rng=document.createRange();rng.selectNodeContents(text);const sel=getSelection();sel.removeAllRanges();sel.addRange(rng)}
    }
  }
  const backButton=document.createElement('button');
  backButton.id='back';backButton.textContent='←';backButton.hidden=true;
  $('.pop-bar').prepend(backButton);
  backButton.onclick=back;
  $('.exit').onclick=()=>{suspendUntil=performance.now()+300;close(true)};
  body.addEventListener('click',e=>{
    pin();
    const el=e.target.closest('[data-act]');
    if(!el)return;
    const [cmd,v]=el.dataset.act.split('|');
    if(cmd==='open')step(v);
    else if(cmd==='switch')switchWork(+v);
    else if(cmd==='copy')copy();
    else if(cmd==='prev'||cmd==='next'){page=cmd==='prev'?1:2;paint();keepFocus()}
    else if(cmd==='zoom'){
      zoomed=!zoomed;
      $('.pdf-view').classList.toggle('zoomed',zoomed);
      $('.pdf-tools [data-act="zoom"]').textContent=tr(zoomed?'fit':'zoom');
    }else{
      close();suspendUntil=performance.now()+320;
      if(cmd==='lang'){lang=Number(v);language()}
      if(cmd==='theme')chooseTheme(v);
      if(cmd==='go')go(+v);
      if(cmd==='selectJob'){if(current===1)renderJob(+v);else{job=+v;go(1)}}
      if(cmd==='selectFilter'){if(current===2)filterWorks(+v);else{filter=+v;go(2)}}
    }
  });
  function leave(){
    if(!source||pinned||leaveTimer)return;
    leaveTimer=setTimeout(()=>{if(!pinned)close()},185)
  }
  document.addEventListener('pointermove',e=>{
    if(pinned||e.pointerType==='touch'||e.buttons||performance.now()<suspendUntil)return;
    if(surface.contains(e.target)){cancelTimers();leaveTimer=0;return}
    const el=e.target.closest('[data-pop]');
    if(el===source&&el){cancelTimers();leaveTimer=0;return}
    if(el===pending&&el)return;
    clearTimeout(openTimer);pending=null;
    if(!el||turning&&el.closest('main')){leave();return}
    pending=el;
    clearTimeout(leaveTimer);leaveTimer=0;
    const delay=el.matches('.action,.identity')?135:245;
    openTimer=setTimeout(()=>{if(el.matches(':hover'))show(el);else leave()},delay)
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',e=>{
    if(e.pointerType!=='touch'){cancelTimers();leave()}
  });
  document.addEventListener('pointerdown',e=>{
    if(surface.contains(e.target))pin();
    else if(!source?.contains(e.target))close()
  });
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-pop]');
    if(!el||surface.contains(e.target))return;
    e.preventDefault();
    const [type,n]=el.dataset.pop.split(':');
    if(type.startsWith('nav'))go(Number(type.slice(-1)));
    if(type==='jump')go((current+1)%3);
    if(type==='palette'){
      const mode=document.documentElement.dataset.theme;
      chooseTheme(e.target.closest('.sun')?'light':e.target.closest('.moon')?'dark':mode==='light'?'dark':'light')
    }
    if(type==='language'){
      lang=e.target.matches('#lang span:first-child')?0:e.target.matches('#lang span:last-child')?1:1-lang;
      language()
    }
    show(el,true,e.detail===0);
    if(type==='palette'||type==='language'||type==='jump')requestAnimationFrame(()=>{if(source===el)paint()})
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&source){e.preventDefault();close(true)}
    if(!source)return;
    if(pinned&&active.startsWith('piece:')&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();switchWork(e.key==='ArrowLeft'?-1:1);return
    }
    if(e.key==='Tab'&&!e.shiftKey&&e.target===source){e.preventDefault();$('.exit').focus()}
    if(surface.contains(e.target)&&active==='resume'){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();page=e.key==='ArrowLeft'?1:2;paint()}
    }
  });
  document.addEventListener('focusin',e=>{if(!pinned&&source&&e.target!==source&&!surface.contains(e.target)&&!e.target.closest('[data-pop]'))close()});
  window.addEventListener('resize',()=>pinned?place():close());
  $('#works').addEventListener('scroll',()=>{if(source?.closest('#works'))pinned?place():close()},{passive:true});
  function prepare(root){
    root.querySelectorAll('[data-pop]').forEach(el=>{
      el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-controls','popover');
      if(!el.hasAttribute('aria-expanded'))el.setAttribute('aria-expanded','false')
    })
  }
  prepare(document);
  new MutationObserver(()=>prepare($('main'))).observe($('main'),{subtree:true,childList:true});
  return {close,get pinned(){return pinned},get opened(){return !!source},refresh:()=>{if(source)paint()}}
})();

// Displace the controls by a few pixels without changing the camera transform.
(()=>{
  let tick=0,x=0,y=0,near=null;
  const clear=()=>{
    document.body.style.setProperty('--mx','0px');document.body.style.setProperty('--my','0px');
    if(near){near.style.removeProperty('--local-x');near.style.removeProperty('--local-y');near=null}
  };
  function draw(){
    tick=0;
    document.body.style.setProperty('--mx',(-3.5*(x*2/innerWidth-1)).toFixed(2)+'px');
    document.body.style.setProperty('--my',(-2.6*(y*2/innerHeight-1)).toFixed(2)+'px');
    const hit=document.elementFromPoint(x,y)?.closest('button,a');
    if(near!==hit&&near){near.style.removeProperty('--local-x');near.style.removeProperty('--local-y')}
    near=hit;
    if(!hit)return;
    const r=hit.getBoundingClientRect();
    hit.style.setProperty('--local-x',((.5-(x-r.left)/r.width)*4.5).toFixed(2)+'px');
    hit.style.setProperty('--local-y',((.5-(y-r.top)/r.height)*3.4).toFixed(2)+'px')
  }
  document.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    x=e.clientX;y=e.clientY;
    if(!tick)tick=requestAnimationFrame(draw)
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',clear);
  window.addEventListener('blur',clear)
})();
theme(pref('theme','dark'));language();fromHash();
