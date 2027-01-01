
// ---- preparing a pet: the browser does it in the background, and the page never waits ----
const NAMES=['res','lids','look','time','breath','tall','yaw','sway','melt','fancy','gB','gC','gS','gT','gL','gF','pokeA','pokeV','pullA','pullV','soft','tile','zero','tex'];
const made=new Map();let P=null;
function begin(x){const key=x.join();let m=made.get(key);if(m)return m;
  const src=source(x),sh=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);return o},vs=sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
  m={key,p:[WALK,PAINT].map(main=>{const p=gl.createProgram();p.f=sh(gl.FRAGMENT_SHADER,src+main);gl.attachShader(p,vs);gl.attachShader(p,p.f);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);return p})};
  m.ready=new Promise((ok,no)=>{const t0=performance.now(),look=()=>{if(par&&!m.p.every(p=>gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR))){setTimeout(look,30);return}
    for(const p of m.p)if(!gl.getProgramParameter(p,gl.LINK_STATUS)){made.delete(key);no(Error((gl.getShaderInfoLog(p.f)||gl.getProgramInfoLog(p)||'').slice(0,600)));return}
    m.u=m.p.map(p=>Object.fromEntries(NAMES.map(n=>[n,gl.getUniformLocation(p,n)])));m.took=performance.now()-t0;ok(m)};setTimeout(look,par?20:0)});
  made.set(key,m);if(made.size>24){const k=made.keys().next().value;if(made.get(k)!==P){made.get(k).p.forEach(p=>gl.deleteProgram(p));made.delete(k)}}
  return m}
// ---- the two hidden pictures: rough distances, then exact distances ----
const pics=gl?[0,1].map(()=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return{t,f}}):[];
function size(W,H){if(cv.width===W&&cv.height===H&&pics.W===W)return;cv.width=W;cv.height=H;pics.W=W;
  pics.forEach((o,i)=>{o.w=i?W:Math.ceil(W/TILE);o.h=i?H:Math.ceil(H/TILE);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,o.w,o.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0)})}
function paint(v){const pass=(n,to,w,h,from,tile)=>{const u=P.u[n];gl.useProgram(P.p[n]);gl.bindFramebuffer(gl.FRAMEBUFFER,to);gl.viewport(0,0,w,h);gl.bindTexture(gl.TEXTURE_2D,from);
    gl.uniform1i(u.tex,0);gl.uniform1i(u.zero,0);gl.uniform1f(u.tile,tile);gl.uniform2f(u.res,cv.width,cv.height);for(const k in v)Array.isArray(v[k])?gl['uniform'+v[k].length+'f'](u[k],...v[k]):gl.uniform1f(u[k],v[k]);gl.drawArrays(gl.TRIANGLES,0,3)};
  pass(0,pics[0].f,pics[0].w,pics[0].h,null,TILE);pass(0,pics[1].f,pics[1].w,pics[1].h,pics[0].t,1);pass(1,null,cv.width,cv.height,pics[1].t,1)}

// ---- what is being shown ----
let want='',X=null,g=1,m=.45,dirty=true,running=false;
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// The first subject is the biggest: it always gives body shape and colour. Shares are 6, or 4 + 2, or 3 + 2 + 1.
const SHARE={1:[6],2:[4,2],3:[3,2,1]};
function choose(who){const want=SHARE[who.length];let best=null,score=99;
  for(let t=0;t<400;t++){const left=[...want];left[0]-=2;const x=[who[0]in PARTS.body?who[0]:'none',who[0]];
    for(const i of shuffle([2,3,4,5])){const s=SLOTS[i],o=who.map((k,j)=>j).filter(j=>left[j]>0&&who[j]in PARTS[s]);if(o.length){const j=o[Math.floor(Math.random()*o.length)];x[i]=who[j];left[j]--}else x[i]='none'}
    if(CLASH.some(c=>c.every(([s,k])=>x[SLOTS.indexOf(s)]===k)))continue;
    const miss=who.filter(k=>!x.includes(k)).length*10+x.filter(k=>k==='none').length;if(miss<score){best=x;score=miss}if(!score)break}
  return best}
function random(n){const all=Object.keys(SUBJECTS).filter(k=>k in PARTS.colour);return choose(shuffle(all).slice(0,n))}

// ---- turning, blinking, breathing ----
const spring=(k,c)=>({x:0,v:0,to:0,k,c,step(dt){this.v+=((this.to-this.x)*this.k-this.v*this.c)*dt;return this.x+=this.v*dt}});
const sq=spring(200,8),yaw=spring(60,9),sway=spring(70,4),look=[0,0],lim=v=>Math.max(-3.1,Math.min(3.1,v));let drag=null,turned=-9;
// ---- playing: poke it, pull it, or drag beside it to turn it ----
const poke=spring(260,9),px=spring(170,8),py=spring(170,8),turnBy=(x,z)=>{const c=Math.cos(yaw.x),s=Math.sin(yaw.x);return[c*x+s*z,-s*x+c*z]};
let pokeA=[0,0,9],pokeDir=[0,0,0],pullA=[0,0,9],pullTurn=null,grab=null,lidsWish=null,lidsTill=0;
const wish=(a,b,t)=>{lidsWish=[a,b];lidsTill=now+t;dirty=true};
// what is under this point? Reads the distance picture that was just drawn, so it knows the real shape
function touch(e){if(!P||!pics.W)return null;const r=cv.getBoundingClientRect(),W=cv.width,H=cv.height,x=(e.clientX-r.left)/r.width*W,y=(1-(e.clientY-r.top)/r.height)*H,px4=new Uint8Array(4);
  gl.bindFramebuffer(gl.FRAMEBUFFER,pics[1].f);let t=0;for(const[a,b]of[[0,0],[6,0],[-6,0],[0,6],[0,-6]]){const X=Math.round(x+a*W/400),Y=Math.round(y+b*W/400);if(X<0||Y<0||X>=W||Y>=H)continue;gl.readPixels(X,Y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px4);if(px4[3]>120){t=2+6*(px4[0]+px4[1]/255+px4[2]/65025)/255;break}}
  if(!t)return null;const unit=Math.max(2.14/H,1.86/W),u=(x-.5*W)*unit,v=(y-.5*H)*unit,l=Math.hypot(u,v,2.6),[rx,rz]=turnBy(u/l,-2.6/l),[ox,oz]=turnBy(0,5);
  return{p:[ox+rx*t,.47+v/l*t,oz+rz*t],d:[rx,v/l,rz],size:unit*W/r.width*t/l}}   // size: how much one screen dot is worth at that depth
function zone(p){const b=PARTS.body[X[0]]||{},k=ss(.4,1,g),f=b.face||{},z=1+((f.size??1)-1)*k,x=(p[0]-(f.move?.[0]||0)*k)/z,y=(p[1]-.1-(f.move?.[1]||0)*k)/z;
  if(p[2]>0){if(((Math.abs(x)-.31)/.21)**2+((y-.1)/.24)**2<1)return'eye';if(((x-.045)/.2)**2+((y+.25)/.1)**2<1)return'mouth'}
  return p[1]>.72+(b.top?.move?.[1]||0)*k?'head':p[1]<-.35&&p[2]>0?'belly':'poke'}
const give=()=>GIVE[X[0]==='none'?'':X[0]]??.8;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const h=api.playful&&touch(e);if(!h){drag=[e.clientX,yaw.to];sq.v-=.5;return}
  grab={...h,x:e.clientX,y:e.clientY,far:false,zone:zone(h.p)};turned=now;yaw.to=yaw.x;pokeA=h.p;pokeDir=h.d;poke.to=1;sq.v-=.5;if(grab.zone==='eye')wish(1,1,.45);dirty=true;api.onpoke?.(grab.zone)});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();look[0]=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/r.width*2.4));look[1]=Math.max(-1,Math.min(1,(r.top+r.height/2-e.clientY)/r.height*2));
  if(grab){const x=(e.clientX-grab.x)*grab.size,y=-(e.clientY-grab.y)*grab.size,l=Math.hypot(x,y),most=.85*give();
    if(!grab.far&&Math.hypot(e.clientX-grab.x,e.clientY-grab.y)>9){grab.far=true;pullA=grab.p;pullTurn=turnBy(1,0);px.x=py.x=px.v=py.v=0;poke.to=0}
    if(grab.far){const k=l?most*(1-Math.exp(-l/most*.9))/l:0;px.to=x*k;py.to=y*k;wish(.05,.02,.2);if(l>.45&&!grab.said){grab.said=true;api.onpull?.(l)}}}
  else if(drag)yaw.to=lim(drag[1]-(e.clientX-drag[0])/r.width*5);dirty=true});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>{drag=null;turned=now;poke.to=0;if(grab){const s=Math.hypot(px.x,py.x);px.to=py.to=0;if(grab.far){sq.v+=s*2.2;if(grab.said)api.onsnap?.(s)}grab=null;dirty=true}});
cv.addEventListener('pointerleave',()=>{look[0]=look[1]=0});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:.4,ArrowRight:-.4}[e.key];if(k){e.preventDefault();yaw.to=lim(yaw.to+k);turned=now;dirty=true}});
let moveAnyway=false,gap=14,V=null,weak=false,rises=0,shot=false,now=0,last=0,scale=.7,fancy=0,slow=0,fine=0,blinkAt=2,frames=0,since=0;const eye=[0,0],lid=[.32,.14];
function frame(ms){if(!running)return;requestAnimationFrame(frame);
  if(ms-last<(weak&&!drag&&!grab?90:gap))return;const real=(ms-last)/1000||0,dt=Math.min(.033,real);last=ms;if(document.hidden||!P)return;
  const calm=still.matches&&!moveAnyway;if(calm&&!dirty&&!drag&&!grab)return;dirty=false;if(!calm)now+=dt;
  if(!drag&&!grab&&now-turned>1.2)yaw.to+=(.62*Math.sin(now*.8)-yaw.to)*Math.min(1,dt*1.6);   // turns gently from side to side by itself
  const before=yaw.x;if(calm){yaw.x=yaw.to;for(const s of[poke,px,py])s.x=s.to}else for(let i=0;i<2;i++){sq.step(dt/2);poke.step(dt/2);px.step(dt/2);py.step(dt/2);yaw.step(dt/2);sway.v+=(yaw.x-before)*3;sway.step(dt/2)}
  for(const i of[0,1])eye[i]+=(look[i]-eye[i])*Math.min(1,dt*8);
  if(now>blinkAt+.18)blinkAt=now+2+Math.random()*3;
  const bl=now>blinkAt?Math.sin((now-blinkAt)/.18*Math.PI):0;
  // drop the sharpness if the device cannot keep up; raise it, then add finer light, when it can
  if(!calm&&!weak&&real<.5){if(real>Math.max(.026,gap/1000+.014)){slow++;fine=0}else{fine++;slow=Math.max(0,slow-.5)}
    if(slow>8){slow=0;if(fancy)fancy=0;else if(scale>.34)scale*=.8;else if(!weak){weak=true;scale=.5}rises++}
    if(fine>150*(1+rises)){fine=0;if(scale<1)scale=Math.min(1,scale*1.2);else fancy=1}}
  const full=calm||shot,dpr=Math.min(devicePixelRatio||1,full?2:1.5)*(full?1:scale);size(Math.max(8,Math.round(cv.clientWidth*dpr)),Math.max(8,Math.round(cv.clientHeight*dpr)));
  const w=now<lidsTill&&lidsWish||[.32,.14];for(const i of[0,1])lid[i]+=(w[i]-lid[i])*(calm?1:Math.min(1,dt*16));
  const pk=poke.x*.2*Math.min(1,give()+.25),T=pullTurn||[1,0],bend=Math.hypot(px.x,py.x);
  paint(V={pokeA,pokeV:pokeDir.map(v=>v*pk),pullA,pullV:[T[0]*px.x,py.x,T[1]*px.x],soft:Math.abs(pk)+bend<.004?1:1/(1+1.15*bend+2.1*Math.abs(pk)),lids:[Math.max(lid[0],bl),Math.max(lid[1],bl)],look:[eye[0],eye[1]],time:now,breath:calm?0:.018*Math.sin(now*2.3),tall:Math.max(-.3,Math.min(.3,sq.x)),yaw:yaw.x,sway:Math.max(-1.2,Math.min(1.2,sway.x))+(calm?0:.05*Math.sin(now*1.3)),melt:m,fancy:full?1:fancy,
    gB:ss(.4,1,g),gC:ss(0,.65,g),gS:ss(.15,.75,g),gL:ss(.3,.92,g),gT:ss(.15,.95,g),gF:ss(.6,1,g)});
  frames++;if(ms-since>1000){api.onspeed?.(calm?'Motion is off on this device':`${Math.round(frames*1000/(ms-since))} frames a second, sharpness ${Math.round(scale*100)}%`);frames=0;since=ms}}
if(gl){const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}
const api={ok:!!gl,get x(){return[...X]},random,choose,
  // resolves true when the pet is ready to draw, or false if another one was asked for meanwhile
  async show(x){const k=x.join();want=k;const n=await begin(x).ready;if(want!==k)return false;P=n;X=[...x];dirty=true;sq.v+=1.6;fine=0;slow=-6;return true},grow(v){g=v;dirty=true},melt(v){m=v;dirty=true},turn(a){yaw.x=yaw.to=a;turned=now+1e6;dirty=true},release(){turned=now-9},
  // sets the clock. The timers that count on it move along, or the next pet would keep its eyes shut and stand still until the clock caught up
  at(t){turned+=t-now;blinkAt+=t-now;now=lidsTill=t;dirty=true},
  playful:false,wish,
  play(on,every=14){gap=every;if(on===running)return;running=on;dirty=true;if(on){since=performance.now();frames=0;requestAnimationFrame(frame)}},
took:()=>P?.took,slow:()=>weak||scale<.42,prepare(x){if(par)begin(x).ready.catch(()=>{})},move(v){moveAnyway=v;dirty=true},sharp(v){shot=v;dirty=true},
  // milliseconds for one picture, for measuring
  cost(n=4,f=0){const px=new Uint8Array(4),t=performance.now();for(let i=0;i<n;i++){paint({...V,time:i,fancy:f});gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}return(performance.now()-t)/n}};
return api}
