// Draws one blob from six parts (see parts.js) on a canvas. Only the chosen parts go into the formula.
// Three quick passes: (1) a tiny picture finds roughly where the pet is, (2) each pixel starts from there and walks the last bit,
// (3) only pixels that hit the pet are coloured. Empty space costs almost nothing.
function blobStage(cv){
const gl=cv.getContext('webgl2',{premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
const still=matchMedia('(prefers-reduced-motion:reduce)'),par=gl&&gl.getExtension('KHR_parallel_shader_compile');
const TILE=8,HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\nout vec4 O;\nuniform sampler2D tex;uniform int zero;\n';
const BASE=`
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
`;
const WALK=`
uniform float tile;
void main(){
  float unit=max(2.14/res.y,1.86/res.x),cy=.47;
  vec3 ro=vec3(0.,cy,5.);mat2 R=rot(yaw);ro.xz=R*ro.xz;float px=unit/2.6;
  vec2 uv=(gl_FragCoord.xy*tile-.5*res)*unit;vec3 rd=normalize(vec3(uv,-2.6));rd.xz=R*rd.xz;
  bool rough=tile>1.5;float t=2.6,wide=px*tile*.75;
  if(!rough){vec4 s=texelFetch(tex,ivec2(gl_FragCoord.xy)/${TILE},0);if(s.a<.5){O=vec4(0.);return;}t=2.+6.*dot(s.rgb,vec3(1.,1./255.,1./65025.));}
  vec3 oc=ro-vec3(0.,.3,0.);float bb=dot(oc,rd);if(dot(oc,oc)-bb*bb>5.4){O=vec4(0.);return;}
  LB=-1.;LT=gT>.01&&HASTOP?-1.:50.;LS=gL>.01&&HASSIDES?-1.:50.;LF=gF>.06&&HASFLOAT?-1.:50.;
  float d=1.,moved=0.,near=1e3,nt=t,back=0.;bool hit=false;int most=rough?44:56;
  for(int i=zero;i<most;i++){d=mapM(ro+rd*t,moved);
    if(rough){if(d<t*wide*1.15){hit=true;break;}moved=d*.92;t+=moved;}
    else{if(d/t<near){near=d/t;nt=t;}moved=d;t+=d;if(d<px*t*.25){hit=true;break;}}
    if(t>7.6)break;}
  float cover=1.;
  if(rough){if(!hit&&t>7.6){O=vec4(0.);return;}t-=t*wide;}
  else if(!hit){cover=clamp(1.25-near/(px*.7),0.,1.);t=nt;if(cover<=.004){O=vec4(0.);return;}}
  float k=clamp((t-2.)/6.,0.,.99999);vec3 e=fract(k*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);O=vec4(e,rough?1.:cover);
}`;
const PAINT=`bool nT,nS,nF;float NT,NS,NF;   // which parts are close to the spot being coloured
float map(vec3 p){
  vec3 q=local(p);float b=bodyD(q),d=b;
#ifdef TOP
  if(nT){NT=topAt(q,b);d=smin(d,NT,TOPK*gT*melt);}
#endif
#ifdef SIDES
  if(nS){NS=sideAt(q,b);d=smin(d,NS,SIDEK);}
#endif
#ifdef FLOATING
  if(nF){DB=b;NF=floatD(q);d=min(d,NF);}
#endif
  return max(d,FLOOR-p.y)*.7*soft;
}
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
  vec3 ro=vec3(0.,cy,5.);mat2 R=rot(yaw);ro.xz=R*ro.xz;float px=unit/2.6;
  vec2 uv=(gl_FragCoord.xy-.5*res)*unit;vec3 rd=normalize(vec3(uv,-2.6));rd.xz=R*rd.xz;
  vec4 s=texelFetch(tex,ivec2(gl_FragCoord.xy),0);float cover=s.a,t=2.+6.*dot(s.rgb,vec3(1.,1./255.,1./65025.));
  vec4 c=vec4(0.);
  vec2 w=uv*5./2.6+vec2(0.,cy);
  float sh=length((w-vec2(0.,FLOOR+.02))/(vec2(1.5,.2)*mix(1.,SHADOW,gB)));
  c.a=.3*smoothstep(1.,.35,sh);c.rgb=vec3(.2,.02,.1)*c.a;
  if(cover>0.){
    vec3 p=ro+rd*t,n=vec3(0.),q=local(p),L=vec3(-.5,.8,.65);L.xz=R*L.xz;L=normalize(L);
    nT=HASTOP&&gT>.01;nS=HASSIDES&&gL>.01;nF=HASFLOAT&&gF>.06;
    float lit=1.,ao=1.,hole=0.,w8=1.,ts=.08,r0=1.;int last=fancy>.5?13:5;
    for(int i=zero;i<last;i++){
      vec3 at=p;float s8=0.;
      if(i>0&&i<5){vec3 e=i==1?vec3(1.,-1.,-1.):i==2?vec3(-1.,-1.,1.):i==3?vec3(-1.,1.,-1.):vec3(1.);at+=e*.004;n=i==4?n:n;s8=1.;}
      else if(i>4&&i<8)at+=n*.09*float(i-4);
      else if(i>7)at+=n*.02+L*ts;
      float d=map(at);
      if(i==0){nT=nT&&NT<.3;nS=nS&&NS<.3;nF=nF&&NF<.25;}
      else if(i<5){n+=(i==1?vec3(1.,-1.,-1.):i==2?vec3(-1.,-1.,1.):i==3?vec3(-1.,1.,-1.):vec3(1.))*d;if(i==4)n=normalize(n);}
      else if(i<8){hole+=(.09*float(i-4)-d*1.43)*w8;w8*=.6;}
      else{float h=d*1.43;r0=min(r0,7.*h/ts);ts+=clamp(h,.08,.36);}
    }
    if(fancy>.5){ao=clamp(1.-1.5*hole,.35,1.);lit=smoothstep(-.1,.9,r0);}else ao=mix(.8,1.,smoothstep(-1.05,-.3,p.y));
    RD=normalize(rd);
    float fr=pow(1.-max(dot(n,-rd),0.),2.5),dB=bodyD(q);DB=dB;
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
  O=c;
}`;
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
  return HEAD+t+SHAPE}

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
