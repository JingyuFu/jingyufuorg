// Canvas for the home screen. All positions are relative to the live dock and screen.
const waves=(()=>{
  const art=document.querySelector('#waves'),g=art.getContext('2d');
  const box=document.querySelector('.dock'),heading=document.querySelector('.intro h1');
  let w,h,unit,cols,rows,floor,palette,grid,zones,socket,dpr,cord,plug,grain,loop=0,visible=false;
  let lastFrame=0,started=null;
  const cursor={x:0,y:0,lx:0,ly:0,tx:0,ty:0};
  const curtain=document.querySelector('#curtain'),cg=curtain.getContext('2d');
  let layers=[],departure=null,topBar=0;
  const smooth=t=>t*t*(3-2*t);
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const mix=(a,b,n)=>a+(b-a)*n;
  const rnd=(x,y)=>{const a=Math.sin(39.92*x+583.13*y+8.232)*35123.4;return a-Math.floor(a)};
  function cloud(x,y){
    const i=Math.floor(x),j=Math.floor(y);
    let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
    return mix(mix(rnd(i,j),rnd(i+1,j),u),mix(rnd(i,j+1),rnd(i+1,j+1),u),v)
  }
  const cover=(x,y,r,pad)=>x+unit>r.x-pad&&x<r.x+r.width+pad&&y+unit>r.y-pad&&y<r.y+r.height+pad;
  function makeCable(){
    cord=null;
    if(socket<148||w<760||h<440)return;
    const W=box.offsetWidth,cy=box.offsetHeight/2+box.offsetTop+box.parentElement.offsetTop;
    const end=w/2+W/2+clamp(socket*.065,19,43),startX=w/2+W*.44;
    const cy0=document.querySelector('header').offsetHeight;
    const R=clamp(Math.min(socket*.105,(cy-cy0)*.134),20,60),a=cy0+(cy-cy0)*.32;
    const A=w*.5+W/2+socket*.48;
    cord=new Path2D();
    cord.moveTo(startX,cy0);
    cord.bezierCurveTo(startX,a-R*.25,startX+R*1.05,a+R*1.1,startX+R*1.67,a+R*1.1);
    cord.bezierCurveTo(startX+R*3.25,a+R*1.06,startX+R*2.85,a-R*1.29,startX+R*1.48,a-R*.76);
    cord.bezierCurveTo(startX+R*.38,a-R*.4,startX+R*.93,a+1.48*R,startX+R*2.6,a+2.14*R);
    cord.bezierCurveTo(A-1.14*R,a+2.56*R,A,cy-2.1*R,A,cy-R);
    cord.lineTo(A,cy-.78*R);
    cord.quadraticCurveTo(A,cy,A-R,cy);
    const k=clamp(w/1150,.83,1.3);
    cord.lineTo(end+81*k,cy);
    plug={x:end,y:cy,k};
    if(A-end<92*k+R)cord=null;
  }
  function paintCable(t){
    if(!cord)return;
    const {x,y,k}=plug;g.save();
    const ink=palette[1],deep=palette[2];
    if(!grain){
      const dots=document.createElement('canvas');
      dots.width=4;dots.height=4;
      const p=dots.getContext('2d');
      p.fillStyle=palette[0];p.fillRect(0,0,4,4);p.fillStyle=ink;p.fillRect(0,0,2,2);p.fillRect(2,2,2,2);
      grain=g.createPattern(dots,'repeat');
    }
    g.strokeStyle=grain;g.lineWidth=9*k;g.stroke(cord);
    g.setLineDash([23*k,234*k,12*k,534*k]);g.lineDashOffset=-t*62;
    g.strokeStyle=deep;g.lineWidth=6*k;g.stroke(cord);
    g.translate(x,y);g.scale(k,k);
    g.fillStyle=grain;g.fillRect(3,-5,38,10);g.fillRect(38,-9,34,18);
    g.fillRect(33,-7,45,14);g.fillRect(76,-5,12,10);
    g.fillStyle=ink;g.fillRect(38,-8,32,2);g.fillRect(72,-6,6,2);g.fillRect(4,-4,3,8);
    g.fillStyle=deep;g.fillRect(11,-5,2,10);g.fillRect(17,-5,2,10);g.fillRect(29,-6,3,12);g.fillRect(36,4,40,3);g.fillRect(39,7,31,2);g.fillRect(76,2,12,3);
    g.restore()
  }
  function build(){
    w=art.clientWidth;h=art.clientHeight;
    if(w<5||h<5)return;
    dpr=Math.min(2,devicePixelRatio||1);
    art.width=Math.round(w*dpr);art.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0);
    const night=document.documentElement.dataset.theme==='dark';
    palette=night?['#482327','#983638','#ee453e','#ff9d33','#ffc747','#c36e8c']:['#d6e2f3','#96b4df','#3069bc','#ffda21','#ff290b','#a871c5'];
    const mobile=w<760;
    unit=Math.max(8,Math.round(Math.min(w/(mobile?36:67),h/(mobile?60:40))));
    floor=h;cols=Math.ceil(w/unit)+1;rows=Math.ceil(h/unit);grain=null;
    const rect=el=>({x:w/2-el.offsetWidth/2,y:el.offsetTop+el.parentElement.offsetTop,width:el.offsetWidth,height:el.offsetHeight});
    zones=[rect(heading),rect(box)];socket=zones[1].x;
    makeCable();
    const center=Math.floor((h-zones[1].y-zones[1].height)/unit*.34);
    const wing=Math.min(w*.427,Math.max(w*.36,socket*1.3));
    topBar=document.querySelector('header').offsetHeight;
    g.lineWidth=unit*2.3;
    grid=[];
    for(let i=-3;i<cols+3;i++){
      const x=Math.round(w/2+(i-cols/2)*unit);
      const distance=Math.min(x+unit/2,w-x-unit/2);
      const r=clamp(distance/wing);
      const variance=cloud(i*.33,14.4)*3.3+cloud(i*.18,19.6)*3.4-3.5;
      const side=(x<w/2?.665:.61)*h/unit*Math.pow(1-r,.57)+variance;
      const top=Math.max(center+1.6*cloud(i/4,32.5),side);
      const cells=[];
      for(let j=-3;j<Math.min(rows,top+8);j++){
        const y=floor-(j+1)*unit;
        if(y<topBar+unit*.4)continue;
        if(zones.some(z=>cover(x,y,z,unit*1.4)))continue;
        if(cord&&(g.isPointInStroke(cord,(x+unit/2)*dpr,(y+unit/2)*dpr)||
          cover(x,y,{x:plug.x-10,y:plug.y-11,width:105*plug.k,height:28},unit*.8)))continue;
        const v=cloud(i/3.05+7,j/2.94-1);
        const accent=rnd(i*.72,j*1.17)>.966?3+Math.floor(rnd(i,j+.18)*3):-1;
        const depth=top-j, dice=rnd(i+2,j-.3);
        if(dice>(depth<0?.36*Math.exp(depth*.62):Math.min(.97,.36+depth*.128)))continue;
        const surface=clamp((j+1)/top),foam=clamp(1-depth/4.5);
        const l=v*.84+.17*clamp(depth/8);
        const base=l<.43?0:l<.705?1:2;
        const color=accent>=0&&depth>-.5?accent:base;
        cells.push({x,y,depth,base,color,foam,surface,
          spray:foam>.85&&dice<.14?unit*(1.7+rnd(i,j)*4.1):0,
          delay:.47*clamp(distance*2/w)+surface*.11+dice*.07});
      }
      grid.push({x,cells});
    }
    makeStreams();makeLayers(night);
    if(departure)sizeCurtain();
    if(visible||started!==null)frame(performance.now(),true)
  }
  // Painter's order is independent of tile size. Even disconnected pixels of
  // a colour share one transform. The final pass is always the yellow accent.
  function makeLayers(night){
    const order=night?[0,1,2,5,3,4]:[2,4,5,1,0,3];
    const reach=night?[.30,.43,.56,.66,.77,1]:[.30,.35,.39,.45,.59,1];
    layers=order.map((color,i)=>({color,reach:reach[i],tiles:[],tail:[],x:0,y:0}));
    const byColor=[];
    for(const layer of layers)byColor[layer.color]=layer;
    // Only join edges that actually touch. Overpainting a full dark copy of
    // the silhouette would leave outlines on the pale edges of the day theme.
    const ground=new Map(),stride=h+unit*8;
    const join=(a,b,ax,ay)=>{
      if(!b||a.color===b.color)return;
      const first=byColor[a.color],second=byColor[b.color];
      const lower=first.reach<second.reach;
      const p=lower?a:b;
      (p.joins??=[]).push({dx:lower?ax:-ax,dy:lower?ay:-ay,next:lower?second:first})
    };
    for(const col of grid){
      const motion=col.motion={shift:0,flow:0};
      for(const p of col.cells){
        p.motion=motion;
        const layer=byColor[p.color],bed=byColor[p.base];
        layer.tiles.push(p);
        let base=p;
        if(p.color>=3&&p.depth>0){
          const under=bed.reach<layer.reach?bed:layers[0];
          base={...p,color:under.color};under.tiles.push(base)
        }
        ground.set(p.x*stride+p.y,base)
      }
      for(const p of col.tail){
        p.motion=motion;byColor[p.color].tail.push(p)
      }
    }
    for(const [key,p] of ground){
      join(p,ground.get(key+unit*stride),1,0);
      join(p,ground.get(key+unit),0,1)
    }
  }
  function drift(t,dt){
    // Position keeps the scene responsive across the whole viewport. The
    // slower follow adds a small amount of travel that settles after a sweep.
    const a=1-Math.exp(-dt/88),b=1-Math.exp(-dt/285);
    const c=cursor;
    c.x=mix(c.x,c.tx,a);c.y=mix(c.y,c.ty,a);
    c.lx=mix(c.lx,c.tx,b);c.ly=mix(c.ly,c.ty,b);
    const x=clamp(c.x+.42*(c.x-c.lx),-1.13,1.13);
    const y=clamp(c.y+.42*(c.y-c.ly),-1.13,1.13);
    const travel=Math.min(23,unit);
    for(const layer of layers){
      const r=layer.reach,phase=t*(.59+.28*r)+r*4.2;
      layer.x=r*travel*(-x+.05*Math.cos(phase*.83));
      layer.y=r*travel*(-y*.78+.107*Math.sin(phase))
    }
  }
  // Extend the existing columns below the fold. Their staggered tails cross
  // the moving seam between screens, then travel completely above the header.
  function makeStreams(){
    for(const [i,col] of grid.entries()){
      const edge=clamp(Math.abs(2*(col.x+unit*.5)/w-1));
      const run=cloud(i*.41,31.1),variation=rnd(i,4.53);
      col.delay=.012+.107*(1-edge)+.05*run+.024*variation;
      col.duration=Math.min(.965-col.delay,.518+.222*edge+.113*run+.07*variation);
      const count=Math.ceil(rows*(.17+run*.22+variation*.115));
      col.length=h-topBar+(count+1)*unit;
      col.tail=[];
      for(let k=3;k<count;k++){
        const q=k/count;
        if(rnd(i,k+92)<q*q*.79)continue;
        const tint=cloud(i*.48+4,k*.21);
        const accent=rnd(i,k+124)>.971;
        const color=accent?3+Math.floor(rnd(i,k+126)*3):tint<.31?0:tint<.63?1:2;
        col.tail.push({x:col.x,y:h+k*unit,color})
      }
    }
  }
  function sizeCurtain(){
    curtain.width=Math.round(w*dpr);curtain.height=Math.round((h-topBar)*dpr);
    cg.setTransform(dpr,0,0,dpr,0,-topBar*dpr)
  }
  function clearCurtain(){
    departure=null;
    if(curtain.hidden)return;
    curtain.hidden=true;curtain.width=curtain.height=1
  }
  function paintTiles(ctx,age,progress){
    const pad=Math.min(1,Math.ceil(dpr*.5)/dpr),edge=unit+pad*2;
    // Ease the entire stack back into the original columns as they take off.
    const follow=1-smooth(clamp(progress/.37));
    if(departure)for(const col of grid){
      const a=clamp((progress-col.delay)/col.duration);
      col.motion.shift=col.length*a**1.67;
      col.motion.flow=smooth(clamp(a*4))
    }
    const draw=(p,ox,oy)=>{
      let x=p.x+ox,y=p.y+oy;
      if(departure)y-=p.motion.shift+(p.spray||0)*p.motion.flow;
      if(age<2.05&&p.delay!==undefined){
        const sec=age-p.delay;
        if(sec<=0)return;
        const rise=clamp(sec/.76),kick=Math.max(0,(sec-.34)/.98);
        const surge=kick<1?Math.sin(kick*Math.PI*1.72)*(1-kick)**2*2.35:0;
        y+=(h-p.y+unit*1.8)*(1-smooth(rise))-unit*surge*(1+p.surface*2.75+p.foam);
        x+=(p.x<w/2?1:-1)*unit*(surge*1.35-(1-rise)*3.9)*(.63+.5*p.surface+.3*p.foam)
      }
      if(y>=h||y+unit<topBar||x+unit<0||x>w)return;
      if(p.joins&&age>1.46&&follow){
        for(const {dx,dy,next} of p.joins){
          const gap=(next.x*follow-ox)*dx+(next.y*follow-oy)*dy;
          if(gap<=pad)continue;
          if(dx)ctx.fillRect(x+(dx>0?unit:-gap)-pad,y-pad,gap+2*pad,edge);
          else ctx.fillRect(x-pad,y+(dy>0?unit:-gap)-pad,edge,gap+2*pad)
        }
      }
      ctx.fillRect(x-pad,y-pad,edge,edge)
    };
    for(const layer of layers){
      ctx.fillStyle=palette[layer.color];
      const ox=layer.x*follow,oy=layer.y*follow;
      for(const p of layer.tiles)draw(p,ox,oy);
      if(departure)for(const p of layer.tail)draw(p,ox,oy)
    }
  }
  function frame(time,single=false){
    if(!single&&!visible)return;
    const dt=clamp(time-lastFrame,0,64);
    if(!single&&dt<14){loop=requestAnimationFrame(frame);return}
    lastFrame=time;
    if(visible&&started===null)started=time;
    const t=time*.001,age=started===null?3:(time-started)*.001;
    drift(t,dt);
    g.clearRect(0,0,w,h);
    if(departure){
      cg.clearRect(0,topBar,w,h-topBar);
      const progress=clamp((time-departure.time)/departure.duration);
      // Complete a still-running entrance smoothly on an immediate first scroll.
      paintTiles(cg,age+Math.max(0,1.95-age)*smooth(clamp(progress*2.6)),progress);
      if(progress>=1)clearCurtain()
    }else paintTiles(g,age,0);
    paintCable(t);
    if(!single&&visible)loop=requestAnimationFrame(frame)
  }
  function run(flag,duration=0){
    cancelAnimationFrame(loop);visible=flag;
    if(flag&&duration){
      departure={time:performance.now(),duration};
      sizeCurtain();curtain.hidden=false
    }else clearCurtain();
    if(!visible){reset();return}
    loop=requestAnimationFrame(frame)
  }
  const observer=new ResizeObserver(build);[art,box,heading].forEach(s=>observer.observe(s));
  document.fonts.ready.then(build);
  document.addEventListener('pointermove',e=>{
    if(!visible||departure||e.pointerType==='touch')return;
    cursor.tx=clamp(2*e.clientX/w-1,-1,1);
    cursor.ty=clamp(2*e.clientY/h-1,-1,1)
  },{passive:true});
  function reset(){
    cursor.tx=cursor.ty=0;
    if(!visible)cursor.x=cursor.y=cursor.lx=cursor.ly=0
  }
  document.documentElement.addEventListener('pointerleave',reset);
  window.addEventListener('blur',reset);
  build();return {run,build}
})();

