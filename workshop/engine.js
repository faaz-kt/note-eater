// Puts one blob together from six parts (see parts/) and draws it.
// Only the chosen parts go into the formula, so a bigger catalogue does not make it slower.
{
const $=i=>document.getElementById(i),cv=$('c');
const gl=cv.getContext('webgl',{premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
const still=matchMedia('(prefers-reduced-motion:reduce)');

const BASE=`
precision highp float;
uniform vec2 res,lids,look;
uniform float time,breath,tall,yaw,sway,melt,fancy;
uniform float gB,gC,gS,gT,gL,gF;   // growth of body shape, colour, skin, top, sides, floating
vec3 RD;            // direction you are looking along, for skins that look inside the body
float GLOSS=1.;     // a part can set this while colouring: 1 wet jelly, .3 rock or paper, 0 cloud
float LIMB=0.;      // a body sets this to 1 on arms, tails and wheels, so belly patterns do not smear over them
vec3 EMIT=vec3(0.); // a part can set this while colouring: light it gives off
const float FLOOR=-1.05;
float smin(float a,float b,float k){k=max(k,1e-4);float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float seg(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 d=b-a;float h=clamp(dot(p-a,d)/max(dot(d,d),1e-4),0.,1.);return length(p-a-d*h)-mix(r1,r2,h);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.1+3.)*.28+noise(p*4.3+7.)*.22;}
vec2 wrap(vec3 q){return vec2(atan(q.x,q.z+1e-4),q.y);}   // flattens the body like a label round a jar
float DB;   // distance to the plain body, for parts that hug it
float halfArc(vec2 p,float r,float s){p.y*=s;return p.y>0.?abs(length(p)-r):length(vec2(abs(p.x)-r,p.y));}
float fill(float d){return smoothstep(.009,-.009,d);}
float ell(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}
// colours are mixed in OKLab so two subjects never turn to mud where they meet
vec3 toLab(vec3 c){c=pow(max(c,0.),vec3(2.2));
  vec3 l=pow(max(vec3(dot(c,vec3(.4122,.5363,.0515)),dot(c,vec3(.2119,.6807,.1074)),dot(c,vec3(.0883,.2817,.63))),1e-5),vec3(1./3.));
  return vec3(dot(l,vec3(.2105,.7936,-.0041)),dot(l,vec3(1.978,-2.4286,.4506)),dot(l,vec3(.0259,.7828,-.8087)));}
vec3 toRgb(vec3 c){vec3 l=vec3(c.x+.3963*c.y+.2158*c.z,c.x-.1056*c.y-.0639*c.z,c.x-.0895*c.y-1.2915*c.z);l*=l*l;
  return pow(clamp(vec3(dot(l,vec3(4.0767,-3.3077,.231)),dot(l,vec3(-1.2684,2.6098,-.3413)),dot(l,vec3(-.0042,-.7034,1.7076))),0.,1.),vec3(1./2.2));}
vec3 blend(vec3 a,vec3 b,float t){if(t<.003)return a;if(t>.997)return b;vec3 m=mix(toLab(a),toLab(b),t);m.yz*=1.+.5*t*(1.-t);return toRgb(m);}
// poking and pulling bend space itself, so paint, stripes, tops and faces all stretch along with the body
uniform vec3 pokeA,pokeV,pullA,pullV;uniform float soft;   // soft: how much slower to walk while space is bent, 1 when it is not
vec3 local(vec3 p){if(soft<.999){vec3 a=p-pullA-pullV;p-=pullV*exp(-dot(a,a)*1.78);a=p-pokeA-pokeV;p-=pokeV*exp(-dot(a,a)*6.);}vec3 q=p;q.x-=sway*.12*(p.y-FLOOR);float s=1.+tall+breath;q.y=(q.y-FLOOR)/s+FLOOR;q.xz*=sqrt(s);return q;}
`;
const SHAPE=`
float plainD(vec3 q){
  float d=length(q-vec3(0.,-.06,0.))-.98;
  vec3 e=(q-vec3(0.,-.72,0.))/vec3(1.16,.5,1.);
  d=smin(d,(length(e)-1.)*.5,.6);
  return smin(d,seg(q,vec3(0.,.8,0.),vec3(.12+sway*.1,1.1,0.)-vec3(.12,.36,0.)*TUCK,.2,.13),.35);
}
#ifdef BODY
float bodyD(vec3 q){float d=plainD(q);return gB>.005?shapeD(q,d):d;}
#else
float bodyD(vec3 q){return plainD(q);}
#endif
// the other parts ride along when the body changes shape
float kT(){return mix(1.,TOPSIZE,gB);}
float kS(){return mix(1.,SIDESIZE,gB);}
vec3 qT(vec3 q){return (q-vec3(0.,.95,0.)-TOPMOVE*gB)/kT()+vec3(0.,.95,0.);}
vec3 qS(vec3 q){return (q-vec3(0.,-.36,0.)-SIDEMOVE*gB)/kS()+vec3(0.,-.36,0.);}
float topAt(vec3 q,float d){DB=d/kT();return topD(qT(q))*kT();}
float sideAt(vec3 q,float d){DB=d/kS();return sideD(qS(q))*kS();}
// How near each part could be, at least. While walking along a ray these only shrink by the distance walked,
// so a part that is far away does not need to be worked out again at every step. This is what keeps phones fast.
float LB,LT,LS,LF;
float mapM(vec3 p,float moved){
  vec3 q=local(p);moved*=1.2/soft;LB-=moved;LT-=moved;LS-=moved;LF-=moved;float b=LB,d;
  if(HUGS||LB<min(LT-.3*melt*gT,min(LS-SIDEK,LF))+.03+.3*melt*gT+SIDEK){b=bodyD(q);LB=b;}
  d=b;
#ifdef TOP
  if(gT>.01&&LT<d+TOPK*gT*melt+.02){LT=topAt(q,b);d=smin(d,LT,TOPK*gT*melt);}
#endif
#ifdef SIDES
  if(gL>.01&&LS<d+SIDEK+.02){LS=sideAt(q,b);d=smin(d,LS,SIDEK);}
#endif
#ifdef FLOATING
  if(gF>.06&&LF<d+.02){DB=b;LF=floatD(q);d=min(d,LF);}
#endif
  return max(d,FLOOR-p.y)*.7*soft;
}
bool nT,nS,nF;   // which parts are close to the spot being coloured
float map(vec3 p){
  vec3 q=local(p);float b=bodyD(q),d=b;
#ifdef TOP
  if(nT)d=smin(d,topAt(q,b),TOPK*gT*melt);
#endif
#ifdef SIDES
  if(nS)d=smin(d,sideAt(q,b),SIDEK);
#endif
#ifdef FLOATING
  if(nF){DB=b;d=min(d,floatD(q));}
#endif
  return max(d,FLOOR-p.y)*.7*soft;
}
vec3 nor(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float shadow(vec3 p,vec3 L){float r=1.,t=.07;for(int i=0;i<8;i++){float h=map(p+L*t)*1.43;r=min(r,7.*h/t);t+=clamp(h,.06,.3);if(r<.0||t>1.8)break;}return smoothstep(-.1,.9,r);}
float nook(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<4;i++){float h=.09*float(i);a+=(h-map(p+n*h)*1.43)*w;w*=.6;}return clamp(1.-1.5*a,.35,1.);}
vec3 face(vec3 col,vec2 p){
  vec3 dark=vec3(.07,.1,.16),ink=INK;
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;
    vec2 e=p-vec2(s*.31,.1);float lid=i==0?lids.x:lids.y;
    float edge=mix(.26,-.13,lid)+e.x*e.x*2.*smoothstep(.7,1.,lid)+s*e.x*.09;
    vec2 pu=e-look*vec2(.075,.08);
    vec3 eye=mix(vec3(1.),dark,fill(ell(pu,vec2(.115,.135))));
    eye=mix(eye,vec3(1.),fill(length(pu-vec2(-.035,.05))-.034));
    eye=mix(eye,col*mix(.86,.99,smoothstep(.85,1.,lid)),max(smoothstep(-.008,.008,e.y-edge),smoothstep(.8,.95,lid)));
    eye=mix(eye,ink,fill(abs(e.y-edge)-.014)*smoothstep(.05,.25,lid));
    col=mix(col,eye,fill(ell(e,vec2(.2,.23))));
    col=mix(col,vec3(1.,.42,.5),.2*smoothstep(1.,.2,length((p-vec2(s*.56,-.16))/vec2(.15,.09))));
  }
  vec2 m=p-vec2(.045,-.25);
  float y=.6*.085*((m.x*m.x)/.0225-.5)+.7*m.x*.28;
  return mix(col,ink,fill(max(abs(m.y-y)-.017,abs(m.x)-.15)));
}
void main(){
  float unit=max(2.14/res.y,1.86/res.x),cy=.47;
  vec2 uv=(gl_FragCoord.xy-.5*res)*unit;
  vec3 ro=vec3(0.,cy,5.),rd=normalize(vec3(uv,-2.6));
  mat2 R=rot(yaw);ro.xz=R*ro.xz;rd.xz=R*rd.xz;
  float px=unit/2.6,t=2.6,d=1.,near=1e3,nt=t,cover=0.;bool hit=false;
  vec3 oc=ro-vec3(0.,.3,0.);float bb=dot(oc,rd),miss=dot(oc,oc)-bb*bb;
  if(miss<5.){
    LB=-1.;LT=gT>.01&&HASTOP?-1.:50.;LS=gL>.01&&HASSIDES?-1.:50.;LF=gF>.06&&HASFLOAT?-1.:50.;float moved=0.;
    for(int i=0;i<80;i++){d=mapM(ro+rd*t,moved);moved=d;
      if(d/t<near){near=d/t;nt=t;}
      if(d<px*t*.25){hit=true;break;}
      t+=d;if(t>7.6)break;}
    cover=hit?1.:clamp(1.25-near/(px*.7),0.,1.);if(!hit&&cover>0.){t=nt;LB=LT=LS=LF=-1.;mapM(ro+rd*t,0.);if(!HASTOP||gT<=.01)LT=50.;if(!HASSIDES||gL<=.01)LS=50.;if(!HASFLOAT||gF<=.06)LF=50.;}
  }
  vec4 c=vec4(0.);
  vec2 w=uv*5./2.6+vec2(0.,cy);
  float sh=length((w-vec2(0.,FLOOR+.02))/(vec2(1.5,.2)*mix(1.,SHADOW,gB)));
  c.a=.3*smoothstep(1.,.35,sh);c.rgb=vec3(.2,.02,.1)*c.a;
  if(cover>0.){
    nT=LT<.5;nS=LS<.45;nF=LF<.3;
    vec3 p=ro+rd*t,n=nor(p),q=local(p),L=vec3(-.5,.8,.65);L.xz=R*L.xz;L=normalize(L);
    RD=normalize(rd);
    float fr=pow(1.-max(dot(n,-rd),0.),2.5),dB=bodyD(q);DB=dB;
    float lit=1.,ao=1.;if(fancy>.5){lit=shadow(p+n*.02,L);ao=nook(p,n);}else ao=mix(.8,1.,smoothstep(-1.05,-.3,p.y));
    float dif=(dot(n,L)*.5+.5)*mix(.62,1.,lit)*mix(.72,1.,ao);
    vec3 plain=mix(vec3(.0,.36,.42),vec3(.12,.79,.7),dif);
    float fillC=gC>.995?1.:smoothstep(-.3,.3,mix(-1.4,1.55,gC)-q.y+.1*sin(q.x*3.5+time*.9)+.06*sin(q.x*7.-time*1.3+q.z*3.));
    vec3 own=bodyC(q,dif);float gloss=mix(1.,GLOSS,fillC);vec3 em=EMIT*fillC;
    vec3 col=blend(plain,own,fillC);
    col+=mix(vec3(.2,.34,.16),GLOW*.35,gC)*smoothstep(.5,-1.05,p.y)*.35;
    float s=1.+tall+breath;
    vec2 f=q.xy;
    vec2 ff=(f-vec2(0.,.1)-FACEMOVE*gB)/mix(1.,FACESIZE,gB);   // the same place measured from the face. Only the face follows the cursor, never the skin
    // the face area stays calm
    float calm=smoothstep(.0,.25,ell(ff-vec2(0.,.02),vec2(.6,.36))),front=smoothstep(0.,.15,n.z);
    if(n.z<0.)calm=1.;
#ifdef SKIN
    float sk=gS*calm;LIMB=0.;bodyD(q);
#ifndef LIMBS
    sk*=1.-LIMB;
#endif
#ifndef ALLROUND
    sk*=front;
#endif
    if(sk>.01){GLOSS=gloss;EMIT=vec3(0.);col=mix(col,skinC(col,f,n,q),sk);gloss=mix(gloss,GLOSS,sk);em=mix(em,EMIT,sk);}
#endif
#ifdef BODYC
    GLOSS=gloss;EMIT=em;{vec3 bc=shapeC(col,q,n,dif);col=mix(col,bc,smoothstep(0.,.5,gB));gloss=GLOSS;em=EMIT;}
#endif
    float part=0.;
#ifdef TOP
    float dT=topAt(q,dB),wT=smoothstep(-.5,.5,(dB-dT)/(.06+.55*melt))*smoothstep(.02,.15,gT)*smoothstep(.38,.62,qT(q).y);
    wT*=smoothstep(.12+.28*melt,.03+.28*melt,dT);   // only where the top really is, not on things floating past it
    if(wT>.003){GLOSS=1.;EMIT=vec3(0.);DB=dB/kT();col=blend(col,topC(qT(q),n,dif),wT);gloss=mix(gloss,GLOSS,wT);em=mix(em,EMIT,wT);}part=max(part,smoothstep(.3,.7,wT));
#endif
#ifdef SIDES
    float dS=sideAt(q,dB),wS=smoothstep(-.5,.5,(dB-dS)/(SIDEFADE+.02))*smoothstep(.02,.15,gL);
    wS*=smoothstep(.1+.5*SIDEFADE,.03+.5*SIDEFADE,dS);
#ifdef OUTSIDE
    wS*=smoothstep(.0,.07,dB);
#endif
    if(wS>.003){GLOSS=1.;EMIT=vec3(0.);DB=dB/kS();col=blend(col,sideC(qS(q),n,dif),wS);gloss=mix(gloss,GLOSS,wS);em=mix(em,EMIT,wS);}part=max(part,smoothstep(.2,.5,wS));
#endif
#ifdef FLOATING
    DB=dB;float dF=floatD(q);if(nF&&dF<min(dB,.05)){GLOSS=1.;EMIT=vec3(0.);col=floatC(q,n,dif);gloss=GLOSS;em=EMIT;part=1.;}
#endif
    vec3 h=normalize(L-rd),rr=reflect(RD,n);
    // wet highlights: a small bright point, a soft window, and the sky along the edges
    col+=gloss*(pow(max(dot(n,h),0.),70.)*.45*lit+.13*smoothstep(.72,.9,dot(rr,L))*lit+.07*smoothstep(-.1,.8,rr.y)*(.3+fr));
    if(n.z>0.&&part<.5&&p.z>0.)col=mix(face(col,ff-look*vec2(.055,.04)),col,part*2.);
    col+=mix(vec3(.55,.95,.8),GLOW,gC)*fr*mix(.16,.36,gloss)*(1.-part*.6)*ao;
    col+=em;
    c=mix(c,vec4(clamp(col,0.,1.),1.),cover);
  }
  gl_FragColor=c;
}`;

// ---- building the formula from the chosen parts ----
const part=(s,k)=>PARTS[s][k];
const v3=(a,z)=>'vec3('+(a||z).map(n=>(+n).toFixed(4)).join()+')',v2=(a,z)=>'vec2('+(a||z).map(n=>(+n).toFixed(4)).join()+')',num=(n,z)=>(+(n??z)).toFixed(4);
function source(x){const[by,c,sk,tp,sd,fl]=SLOTS.map((s,i)=>part(s,x[i])),d=n=>'\n#define '+n+'\n';
  let t=BASE+`const vec3 GLOW=vec3(${c.glow});\nconst vec3 INK=vec3(${c.ink||'.07,.1,.16'});\nvec3 bodyC(vec3 q,float dif){${c.code}}\n`;
  if(by.code)t+=d('BODY')+by.code;if(by.code?.includes('vec3 shapeC('))t+=d('BODYC');
  // where things sit on this body, measured from the plain blob
  t+=`\n#define TOPMOVE ${v3(by.top?.move,[0,0,0])}\n#define TOPSIZE ${num(by.top?.size,1)}\n#define SIDEMOVE ${v3(by.sides?.move,[0,0,0])}\n#define SIDESIZE ${num(by.sides?.size,1)}\n#define FACEMOVE ${v2(by.face?.move,[0,0])}\n#define FACESIZE ${num(by.face?.size,1)}\n#define SHADOW ${num(by.shadow,1)}\n`;
  if(sk.code)t+=d('SKIN')+(sk.allround?d('ALLROUND'):'')+(sk.limbs?d('LIMBS'):'')+sk.code;
  t+=`\n#define HASTOP ${!!tp.code}\n#define HASSIDES ${!!sd.code}\n#define HASFLOAT ${!!fl.code}\n#define HUGS ${[tp,sd,fl].some(p=>/\bDB\b/.test(p.code||''))}\n`;   // a part that hugs the body needs its exact place at every step
  if(tp.code)t+=d('TOP')+`#define TOPK ${tp.k}\n`+tp.code;else t+='\n#define TOPK .0\nfloat topD(vec3 q){return 9.;}\n';
  t+=`\n#define TUCK max(${tp.code&&!tp.keep?'gT':'0.'},${by.code&&!by.keeptip?'gB':'0.'})\n`;
  if(sd.outside)t+=d('OUTSIDE');
  if(sd.code)t+=d('SIDES')+`#define SIDEK ${sd.k}\n#define SIDEFADE ${sd.fade}\n`+sd.code;else t+='\n#define SIDEK .0\nfloat sideD(vec3 q){return 9.;}\n';
  if(fl.code)t+=d('FLOATING')+fl.code;
  return t+SHAPE}
function shader(type,text){const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
const made=new Map();let P=null,U=null;
function build(x){const key=x.join();
  if(!made.has(key)){const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p,shader(gl.FRAGMENT_SHADER,source(x)));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    made.set(key,{p,u:new Proxy({},{get:(o,n)=>n in o?o[n]:o[n]=gl.getUniformLocation(p,n)})})}
  ({p:P,u:U}=made.get(key));gl.useProgram(P)}

// ---- controls ----
const sel=SLOTS.map((s,i)=>{const l=document.createElement('label'),e=document.createElement('select');l.textContent=LABEL[i];l.htmlFor=e.id='p-'+s;
  for(const[k,v]of Object.entries(PARTS[s]))e.add(new Option(v.name?`${SUBJECTS[k]}: ${v.name}`:'Nothing',k));
  e.value=START[i];e.onchange=change;l.append(e);$('parts').append(l);return e});
let dirty=true;
function change(){const x=sel.map(e=>e.value);
  try{build(x)}catch(e){$('name').textContent='This mix could not be drawn on this device.';console.error(e);return}
  const count={};x.forEach(k=>{if(k!=='none')count[k]=(count[k]||0)+1});
  $('name').textContent=Object.entries(count).sort((a,b)=>b[1]-a[1]).map(([k])=>SUBJECTS[k]).join(' + ');dirty=true}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// The first subject is the biggest: it always gives body shape and colour. Shares are 6, or 4 + 2, or 3 + 2 + 1.
const SHARE={1:[6],2:[4,2],3:[3,2,1]},ALL=()=>Object.keys(SUBJECTS).filter(k=>k!=='none');
function choose(who){const want=SHARE[who.length];let best=null,score=99;
  for(let t=0;t<400;t++){const left=[...want];left[0]-=2;const x=[who[0]in PARTS.body?who[0]:'none',who[0]];
    for(const i of shuffle([2,3,4,5])){const s=SLOTS[i],o=who.map((k,j)=>j).filter(j=>left[j]>0&&who[j]in PARTS[s]);if(o.length){const j=o[Math.floor(Math.random()*o.length)];x[i]=who[j];left[j]--}else x[i]='none'}
    if(CLASH.some(c=>c.every(([s,k])=>x[SLOTS.indexOf(s)]===k)))continue;
    const miss=who.filter(k=>!x.includes(k)).length*10+x.filter(k=>k==='none').length;if(miss<score){best=x;score=miss}if(!score)break}
  return best}
function mix(n){const who=shuffle(ALL().filter(k=>n>1||1)).slice(0,n);while(!(who[0]in PARTS.colour))who[0]=shuffle(Object.keys(PARTS.colour).filter(k=>!who.includes(k)))[0];
  const x=choose(who);sel.forEach((e,i)=>e.value=x[i]);change();sq.v+=2.2}
for(const n of[1,2,3])$('m'+n).onclick=()=>mix(n);
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
let g=1,m=.45;
const slide=()=>{g=$('grow').value/100;m=$('melt').value/100;$('gv').textContent=Math.round(g*100)+'%';$('mv').textContent=Math.round(m*100)+'%';dirty=true};
$('grow').oninput=$('melt').oninput=slide;

// ---- turning, blinking, breathing ----
const spring=(k,c)=>({x:0,v:0,to:0,k,c,step(dt){this.v+=((this.to-this.x)*this.k-this.v*this.c)*dt;return this.x+=this.v*dt}});
const sq=spring(200,8),yaw=spring(60,9),sway=spring(70,4),look=[0,0];let drag=null,turned=0;
cv.addEventListener('pointerdown',e=>{drag=[e.clientX,yaw.to];cv.setPointerCapture(e.pointerId);sq.v-=1.2});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();look[0]=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/r.width*2.4));look[1]=Math.max(-1,Math.min(1,(r.top+r.height/2-e.clientY)/r.height*2));
  if(drag)yaw.to=Math.max(-1.25,Math.min(1.25,drag[1]-(e.clientX-drag[0])/r.width*3));dirty=true});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>{drag=null;turned=now});
cv.addEventListener('pointerleave',()=>{look[0]=look[1]=0});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:.3,ArrowRight:-.3}[e.key];if(k){e.preventDefault();yaw.to=Math.max(-1.25,Math.min(1.25,yaw.to+k));turned=now;dirty=true}});
const buf=gl&&gl.createBuffer();let now=0,last=0,scale=1,slow=0,fine=0,blinkAt=2,frames=0,since=0;const eye=[0,0];
function frame(ms){requestAnimationFrame(frame);
  const real=(ms-last)/1000||0,dt=Math.min(.033,real);last=ms;if(document.hidden||!P)return;
  const calm=still.matches;if(calm&&!dirty&&!drag)return;dirty=false;if(!calm)now+=dt;
  if(!drag&&now-turned>1.2)yaw.to*=.97;
  const before=yaw.x;if(calm)yaw.x=yaw.to;else{for(let i=0;i<2;i++){sq.step(dt/2);yaw.step(dt/2);sway.v+=(yaw.x-before)*3;sway.step(dt/2)}}
  for(const i of[0,1])eye[i]+=(look[i]-eye[i])*Math.min(1,dt*8);
  if(now>blinkAt+.18)blinkAt=now+2+Math.random()*3;
  const bl=now>blinkAt?Math.sin((now-blinkAt)/.18*Math.PI):0;
  // drop the sharpness a little if the device cannot keep up, raise it again when it can
  if(!calm&&real<.25){if(real>.024){slow++;fine=0}else{fine++;slow=Math.max(0,slow-.5)}
    if(slow>14&&scale>.45){scale*=.85;slow=0}if(fine>240&&scale<1){scale=Math.min(1,scale*1.12);fine=0}}
  const dpr=Math.min(devicePixelRatio||1,2)*scale,W=Math.round(cv.clientWidth*dpr),H=Math.round(cv.clientHeight*dpr);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}
  gl.uniform2f(U.res,W,H);gl.uniform2f(U.lids,Math.max(.32,bl),Math.max(.14,bl));gl.uniform2f(U.look,eye[0],eye[1]);
  gl.uniform1f(U.time,now);gl.uniform1f(U.breath,calm?0:.018*Math.sin(now*2.3));gl.uniform1f(U.tall,Math.max(-.3,Math.min(.3,sq.x)));
  gl.uniform1f(U.yaw,yaw.x);gl.uniform1f(U.sway,sway.x+(calm?0:.05*Math.sin(now*1.3)));gl.uniform1f(U.melt,m);gl.uniform1f(U.fancy,1);gl.uniform1f(U.soft,1);
  gl.uniform1f(U.gB,ss(.4,1,g));gl.uniform1f(U.gC,ss(0,.65,g));gl.uniform1f(U.gS,ss(.15,.75,g));gl.uniform1f(U.gL,ss(.3,.92,g));gl.uniform1f(U.gT,ss(.15,.95,g));gl.uniform1f(U.gF,ss(.6,1,g));
  gl.drawArrays(gl.TRIANGLES,0,3);
  frames++;if(ms-since>1000){$('fps').textContent=calm?'Motion is off on this device':`${Math.round(frames*1000/(ms-since))} frames a second, sharpness ${Math.round(scale*100)}%`;frames=0;since=ms}}
if(!gl)$('name').textContent='This browser cannot draw 3D.';
else{gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  slide();change();requestAnimationFrame(frame)}
// For checking every part by machine: window.blob.set([...], growth, melt)
window.blob={set(x,gg,mm){sel.forEach((e,i)=>e.value=x[i]);if(gg!=null)$('grow').value=gg;if(mm!=null)$('melt').value=mm;slide();change()},turn(a){yaw.x=yaw.to=a;turned=now+1e6},at(t){now=t;dirty=true},source,choose};
}
