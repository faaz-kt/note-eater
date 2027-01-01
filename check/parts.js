// Collects every subject file in parts/. Each subject can fill up to six slots.
const SLOTS=['body','colour','skin','top','sides','floating'],LABEL=['Body shape','Colour','Skin','Top','Sides','Floating'];
const SUBJECTS={none:'Nothing'},PARTS=Object.fromEntries(SLOTS.map(s=>[s,s==='colour'?{}:{none:{}}]));
function subject(id,o){SUBJECTS[id]=o.name;for(const s of SLOTS)if(o[s])PARTS[s][id]=o[s]}
const START=['biology','biology','biology','biology','space','none'];
// Pairs the random mixer must never pick, because one part disappears against the other: [slot, subject] with [slot, subject]
const CLASH=[[['top','weather'],['floating','volcano']]];

subject('biology',{name:'Biology',
body:{name:'octopus',top:{move:[0,.13,0],size:.92},sides:{move:[0,.16,0],size:.95},face:{move:[0,.18],size:1},code:`
  // eight arms repeated round the body: each slides out along the floor, then curls up and back in a tapering spiral
  vec3 biA,biQ;       // the point measured along one arm (x outwards, y up, z sideways), and where the curl begins
  float biU,biR,biO,biE;  // place along the curl, its thickness there, how far to its outer side, distance to it
  float armsD(vec3 q){float n=8.,an=atan(q.z,q.x)-.3927,id=floor(an/6.2832*n+.5);an-=id*6.2832/n;float r=length(q.xz),h=hash(vec2(id,4.));
    biA=vec3(r*cos(an),q.y,r*sin(an));float t=time*1.2+id*2.4,s=(h>.5?1.:-1.)*.1+.06*sin(t),L=(.42+.15*h)*gB;
    vec3 m=vec3(.66+L*.35,-.8,s*.3);biQ=vec3(.68+L*.9,-.925+.02*sin(t*.8),s);
    float d=seg(biA,vec3(.34,-.42,0.),m,.25,.175);d=smin(d,seg(biA,m,biQ,.175,.118),.14);
    float w=3.7+.35*sin(t*.9),R=(.155+.04*h)*gB+.002,gap=3.1416-.5*w;vec2 c=biA.xy-biQ.xy-vec2(0.,R);
    biU=clamp(mod(atan(c.y,c.x)+1.5708+gap,6.2832)-gap,0.,w);float k=biU/w,e=R*(1.-.28*k);biR=mix(.118,.034,k);
    vec3 o=vec3(c-e*vec2(sin(biU),-cos(biU)),biA.z-s*(1.+.9*k));biO=dot(o.xy,vec2(sin(biU),-cos(biU)))/biR;
    biE=length(o)-biR;return smin(d,biE,.05);}
  float shapeD(vec3 q,float d){
    float head=(length((q-vec3(0.,.2,0.))/vec3(.96,.93,.92))-1.)*.92;
    head=smin(head,(length((q-vec3(0.,-.48,0.))/vec3(.68,.44,.64))-1.)*.44,.35);
    float h=mix(d,head,gB),a=armsD(q);LIMB=gB*smoothstep(-.02,.1,h-a);return smin(h,a,.15*gB+.02);}
#ifndef BODYKNOWN
#define BODYKNOWN
  float bodyD(vec3 q);
#endif
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    float body=bodyD(q),e=smoothstep(.06,.02,armsD(q)-body);col=mix(col,mix(vec3(.5,.74,.3),vec3(.9,1.,.66),dif),.8*smoothstep(-.1,-.7,n.y)*smoothstep(-.35,-.6,q.y));
    // two rows of suckers along the outer side of the curl, smaller towards the tip
    float z=(biA.z-biQ.z*(1.+.25*biU))/biR,v=log(1.45-.24*biU)*-11.+(z>0.?.5:0.),k=length(vec2((fract(v)-.5)*1.15,abs(z)-.43))/.33;
    vec3 pale=mix(vec3(.55,.74,.36),vec3(.97,1.,.78),dif),deep=mix(vec3(.05,.36,.16),vec3(.3,.72,.26),dif);
    return mix(col,mix(pale,deep,smoothstep(.5,.3,k)),e*smoothstep(.03,.015,biE-body)*smoothstep(1.,.85,k)*smoothstep(.3,.45,biO)*step(.15,biU));}`},
colour:{name:"chlorophyll green",glow:".8,1.,.5",code:`return mix(vec3(.02,.43,.17),vec3(.38,.94,.3),dif);`},
skin:{name:"living cell",allround:1,code:`
  // Small solid things drifting in clear jelly. The line of sight is followed inside the body until it meets one.
#ifndef BODYKNOWN
#define BODYKNOWN
  float bodyD(vec3 q);
#endif
  float biM;vec3 biL;   // what was met (1 nucleus, 2 mitochondrion, 3 vacuole, 4 folds), and the place on it
  float biIn(vec3 p){
    p.y-=.012*sin(time*.9+p.x*4.);
    vec3 a=p-vec3(.32,-.37,.38);float r=length(a),d=r-.19;biM=1.;biL=a;
    vec3 v=p-vec3(-.45,-.3,.36);float e=length(v)-.1;if(e<d){d=e;biM=3.;biL=v;}
    // folded tubes cupped round the nucleus, facing outwards
    vec3 w=a;w.xz=rot(-.64)*w.xz;float an=atan(w.y,w.x),rr=length(w.xy),k=clamp(floor((rr-.255)/.065+.5),0.,1.);
    e=length(vec2(rr-.255-k*.065-.01*sin(an*7.+k*2.),w.z-.06))-.021;e=max(e,(w.x+.3*w.y)+.02);if(e<d){d=e;biM=4.;biL=w;}
    // two rings of mitochondria
    for(int i=0;i<2;i++){float f=float(i),n=4.+f*3.,g=atan(p.x,p.z)+.27+f*.3,id=floor(g/6.2832*n+.5);g-=id*6.2832/n;float l=length(p.xz),h=hash(vec2(id,f+2.));
      vec3 m=vec3(l*sin(g),p.y+(f<.5?.36+.08*h:.74+.14*h),l*cos(g)-(f<.5?.5:.76));m.xy=rot(h*9.+.15*sin(time*.6+id))*m.xy;
      m.y+=m.x*m.x*1.2;e=seg(m,vec3(-.07,0.,0.),vec3(.07,0.,0.),.056,.056);if(e<d){d=e;biM=2.;biL=m;}}
    return d;}
  vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
    vec3 rd=normalize(mix(RD,-n,.3)),L=normalize(vec3(-.5,.8,.65));L.xz=rot(yaw)*L.xz;
    float view=max(dot(n,-RD),0.);
    vec3 jel=mix(col,vec3(.66,1.,.45),.2),g=mix(jel,col*.86,.5*smoothstep(.45,1.,view));
    // tiny dots at five depths
    for(int i=0;i<5;i++){vec3 p=q+rd*(.07+.11*float(i)),id=floor(p*6.5);float h=hash(id.xy+id.z*3.7);
      vec3 c=(id+.25+.5*vec3(h,hash(id.yz+id.x),hash(id.zx+id.y*2.)))/6.5-p;float s=length(c-rd*dot(c,rd));
      g=mix(g,h>.72?vec3(1.,.93,.5):vec3(.04,.42,.3),step(.45,h)*smoothstep(.017,.009,s)*(.75-.13*float(i)));}
    float t=.05,d=1.;for(int i=0;i<14;i++){d=biIn(q+rd*t);if(d<.004||t>1.3)break;t+=d;}
    if(d<.012){vec3 p=q+rd*t;float m=biM;vec3 l=biL;
      vec2 e=vec2(.006,-.006);vec3 N=normalize(e.xyy*biIn(p+e.xyy)+e.yyx*biIn(p+e.yyx)+e.yxy*biIn(p+e.yxy)+e.xxx*biIn(p+e.xxx));
      float li=clamp(dot(N,L)*.55+.5,0.,1.),rim=pow(1.-max(dot(N,-rd),0.),2.);vec3 c;
      if(m<1.5){c=mix(vec3(.27,.1,.55),vec3(.74,.56,1.),li);c+=.3*rim;
        vec3 w=vec3(.03,.02,.03)-l;float s=length(w-rd*dot(w,rd));c=mix(c,mix(vec3(.2,.03,.36),vec3(.5,.2,.72),li),smoothstep(.085,.07,s));}
      else if(m<2.5){c=mix(vec3(.74,.18,.02),vec3(1.,.6,.16),li);c=mix(c,vec3(1.,.9,.6),.8*smoothstep(.25,.6,sin(l.x*95.)*.5+.5)*smoothstep(.045,.03,abs(l.y)));}
      else if(m<3.5)c=mix(vec3(.45,.8,.95),vec3(.9,1.,1.),li)+.3*rim;
      else c=mix(vec3(.0,.34,.42),vec3(.25,.86,.82),li);
      c+=.5*pow(max(dot(N,normalize(L-rd)),0.),40.);
      float in_=smoothstep(.0,-.05,bodyD(p));
      g=mix(g,mix(jel,c,exp(-max(t-.05,0.)*1.15)),in_*smoothstep(.012,.005,d)*(m>2.5&&m<3.5?.85:1.));}
    return g+.22*vec3(.7,1.,.5)*smoothstep(.5,.1,view);}`},
top:{name:'two leaves',k:'.12',code:`
  vec3 biLf;float biSt;   // the place on the leaf, and the distance to the stem
  float topD(vec3 q){vec3 p=q-vec3(.0,.96,0.);p.x-=sway*.4*max(p.y,0.);float s=p.x<0.?1.16:1.03,g=max(gT,.02);biLf=vec3(9.);biSt=9.;
    float far=length(p-vec3(0.,.15,0.))-.75*g;if(far>.3)return far;
    biSt=seg(p,vec3(0.,-.15,0.),vec3(0.,.17*g,0.),.07*g,.042*g);
    vec3 l=vec3(abs(p.x),p.y-.15*g,p.z)/(g*s);l.xy=rot(.62)*l.xy;l.yz=rot(-.85)*l.yz;l.x-=.3;   // tilted so its face is seen
    l.y+=.55*l.x*l.x-.3*sqrt(l.z*l.z+.0012);biLf=l;
    float w=.165*(1.-.5*l.x);                                        // pointed at both ends, fuller near the stem
    vec2 v=abs(l.zx);float b=.3,c=(b*b-w*w)/(2.*w),e=b*v.x<c*(v.y-b)?length(v-vec2(0.,b)):length(v+vec2(c,0.))-c-w;
    vec2 o=vec2(e+.016,abs(l.y)-.003);e=min(max(o.x,o.y),0.)+length(max(o,0.))-.021;
    return smin(biSt,e*g*s*.75,.04);}
  vec3 topC(vec3 q,vec3 n,float dif){topD(q);vec3 l=biLf;float a=abs(l.z),x=l.x+.3;
    vec3 c=mix(vec3(.03,.4,.13),vec3(.52,.93,.27),dif);c=mix(c,mix(vec3(.2,.55,.1),vec3(.86,1.,.5),dif),.6*smoothstep(.05,.15,a));
    c=mix(c,c*.72,smoothstep(.8,.97,sin((x-a*.9)*62.)*.5+.5)*smoothstep(.015,.04,a)*.7);
    c=mix(c,vec3(.88,1.,.64),.85*smoothstep(.02,.009,a)*step(.02,x));
    return mix(c,mix(vec3(.1,.42,.12),vec3(.6,.9,.35),dif),smoothstep(.02,.0,biSt));}`},
floating:{name:'DNA',code:`
  vec3 biH;
  float floatD(vec3 q){float g=max(gF,.02);vec3 p=(q-vec3(-1.25,1.+.04*sin(time*1.1),.1))/g;float far=length(p)-.5;if(far>.25)return far*g;
    p.xy=rot(-.28)*p.xy;float y=clamp(p.y,-.36,.36);p.xz=rot(y*8.5+time*.7)*p.xz;biH=p;
    float k=clamp(floor(p.y/.103+.5),-3.,3.)*.103;
    float d=length(vec3(abs(p.x)-.125,p.y-y,p.z))-.036;d=min(d,length(vec3(max(abs(p.x)-.12,0.),p.y-k,p.z))-.02);return d*g*.62;}
  vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 p=biH;float s=step(0.,p.x),id=floor(p.y/.103+.5),h=mod(id,2.);
    vec3 a=mix(vec3(.16,.12,.55),vec3(.45,.5,1.),dif),b=mix(vec3(.7,.22,.02),vec3(1.,.68,.2),dif);
    vec3 r1=mix(vec3(.6,.55,.4),vec3(1.,.98,.85),dif),r2=mix(vec3(.05,.4,.3),vec3(.4,.95,.7),dif);
    return mix(mix(a,b,s),mix(r1,r2,abs(s-h)),smoothstep(.1,.088,abs(p.x)));}`},
});

subject('zoology',{name:'Zoology',
body:{name:'tiger cub',top:{move:[0,.05,.14],size:1.15},sides:{move:[0,.2,.05],size:.9},face:{move:[0,.1],size:1},shadow:1.1,code:`
  // a cub lying down: big head, low body behind it, two front paws under the chin, tail curling up on one side
  float tgL,tgN; // place along the tail, for its rings
  float tgPaw,tgTail;
  float tgE(vec3 p,vec3 r){return (length(p/r)-1.)*min(r.x,min(r.y,r.z));}
  // a bent stretch of tail: centre, radius, where it starts and how far it turns
  float tgArc(vec3 p,vec2 c,float r,float from,float turn,float l){vec2 v=p.xy-c;float gap=3.1416-.5*turn,u=clamp(mod(atan(v.y,v.x)-from+gap,6.2832)-gap,0.,turn);tgN=l+r*u;return length(vec3(v-r*vec2(cos(from+u),sin(from+u)),p.z))-.1;}
  float shapeD(vec3 q,float d){vec3 a=vec3(abs(q.x),q.y,q.z);
    float f=tgE(q-vec3(0.,.22,.2),vec3(.93,.78,.78));f=smin(f,tgE(q-vec3(0.,-.06,.26),vec3(.84,.5,.68)),.25);
    f=smin(f,tgE(q-vec3(0.,-.5,-.35),vec3(.8,.56,.9)),.12);
    f=smin(f,tgE(a-vec3(.68,-.7,-.42),vec3(.32,.37,.46)),.1);
    f=mix(d,f,gB);
    tgPaw=seg(a,vec3(.48,-.62,.2),vec3(.44,-.84,.55+.33*gB),.2,.205)+.05*(1.-gB);
    vec3 p=(q-vec3(.08,-.62,-.82))/max(gB,.05);p.x-=.07*sin(time*1.6)*(p.y+.1)+.04;p.z-=.72*max(p.y+.14,0.);   // along, up, curl over
    float t=seg(p,vec3(0.),vec3(.79,-.14,0.),.1,.1),e;tgL=clamp(p.x,0.,.79);
    e=tgArc(p,vec2(.82,.34),.48,-1.63,1.63,.79);if(e<t){t=e;tgL=tgN;}
    e=seg(p,vec3(1.3,.34,0.),vec3(1.3,.8,0.),.1,.1);if(e<t){t=e;tgL=1.57+clamp(p.y-.34,0.,.46);}
    e=tgArc(p,vec2(1.13,.8),.17,0.,3.5,2.03);if(e<t){t=e;tgL=tgN;}t*=max(gB,.05);
    tgTail=t+.15*(1.-gB);float l=min(tgPaw,tgTail);LIMB=gB*smoothstep(-.01,.06,f-l);
    return min(smin(f,tgPaw,.07),smin(f,tgTail,.1));}
#ifndef BODYKNOWN
#define BODYKNOWN
  float bodyD(vec3 q);
#endif
  float topAt(vec3 q,float d);
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    float body=bodyD(q);vec3 cream=mix(vec3(.72,.5,.4),vec3(1.,.97,.9),dif),dark=mix(vec3(.1,.04,.03),vec3(.27,.14,.1),dif),warm=mix(vec3(.68,.22,.03),vec3(1.,.66,.22),dif);
    float head=smoothstep(-.02,.05,min(tgPaw,tgTail)-body)*smoothstep(.1,.3,n.z);
    vec2 p=q.xy-vec2(0.,.2)-look*vec2(.1,.07);float ax=abs(p.x);
    // pale belly, muzzle, and the patches over the eyes
    col=mix(col,cream,smoothstep(.1,-.06,ell(q.xy-vec2(0.,-.75),vec2(.5,.36)))*head);
    col=mix(col,cream,smoothstep(.05,-.03,min(ell(vec2(ax-.13,p.y+.2),vec2(.24,.17)),ell(p+vec2(0.,.36),vec2(.3,.17))))*head);
    col=mix(col,cream,.9*smoothstep(.04,-.03,ell(rot(-.35)*vec2(ax-.34,p.y-.33),vec2(.17,.085)))*head);
    // three marks on the forehead
    float y=p.y,m=max(abs(ax)-.038*smoothstep(.36,.52,y),.36-y);m=min(m,max(abs(ax-.19-.1*(y-.4))-.034*smoothstep(.43,.58,y),.43-y));
    col=mix(col,dark,smoothstep(.008,-.008,m)*head*step(.3,y)*(gT>.01?smoothstep(-.02,.0,topAt(q,body)-body):1.));DB=body;
    // small nose
    vec2 k=p+vec2(0.,.095);float no=max(ell(k-vec2(0.,.005),vec2(.07,.045)),ax*.75-k.y-.062);col=mix(col,mix(vec3(.35,.1,.1),vec3(.8,.38,.36),dif)+.25*smoothstep(.02,.0,length(k-vec2(-.02,.02))-.005),smoothstep(.008,-.008,no));
    // paws with pale toes
    float pw=smoothstep(.06,.02,tgPaw-body)*step(tgPaw,tgTail);vec2 c=vec2(abs(q.x)-.44,q.y+.84);
    col=mix(col,cream,pw*smoothstep(.0,.03,q.z-.72-.03*sin(c.x*30.)));
    col=mix(col,dark,pw*smoothstep(.014,.006,abs(abs(c.x)-.06-.1*max(c.y,-.1)))*smoothstep(.05,.0,c.y)*smoothstep(.8,.92,q.z)*.8);
    // ringed tail, dark at the tip
    float tl=smoothstep(.06,.02,tgTail-body)*step(tgTail,tgPaw);
    col=mix(col,mix(mix(warm,cream,.0),dark,max(smoothstep(.25,.45,sin(tgL*17.)),smoothstep(2.32,2.35,tgL))),tl);
    return col;}`},
colour:{name:"tiger orange",glow:"1.,.85,.5",code:`float b=smoothstep(-.3,-1.,q.y);return mix(mix(vec3(.66,.2,.03),vec3(.72,.42,.28),b),mix(vec3(1.,.62,.17),vec3(1.,.88,.68),b),dif);`},
skin:{name:"tiger stripes",allround:1,limbs:1,code:`vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
    float a=abs(atan(q.x,q.z)),sd=q.x<0.?3.:11.;
    // bands that start as points near the front and wrap round the sides, drooping a little
    float v=q.y*4.6+.55*a+.22*sin(a*3.+sd)+.25*noise(vec2(a*2.5,q.y*3.+sd)),id=floor(v),fr=fract(v)-.5,h=hash(vec2(id,sd));
    float w=.27*smoothstep(.55+.45*h,1.35+.3*h,a)*(1.-.75*smoothstep(2.3+.5*h,3.1,a))*(.75+.35*noise(vec2(a*4.,id)))-.045;
    float s=abs(fr)-w;
    // short ones in between
    float v2=v+.5,id2=floor(v2),h2=hash(vec2(id2,sd+5.)),c=1.5+.9*h2;s=min(s,abs(fract(v2)-.5)-(.16*smoothstep(.45,.1,abs(a-c))-.04));
    // over the top of the head they run front to back
    float u=q.x*4.4,t=abs(fract(u+.5)-.5)-.23*smoothstep(.55,1.,n.y+.1*hash(vec2(floor(u+.5),2.)))+.04;
    s=mix(s,t,smoothstep(.55,.7,n.y)*(1.-LIMB));
    // rings on arms, legs and tails
    float r=(length(q.xz)-q.y*.7)*4.6,g=abs(fract(r)-.5)-.17-.08*n.y;s=mix(s,g,LIMB);
    float li=dot(col,vec3(.4,.45,.15));return mix(col,mix(vec3(.1,.04,.03),vec3(.27,.14,.1),smoothstep(.2,.8,li)),smoothstep(.03,-.03,s));}`},
top:{name:'round ears',k:'.07',code:`
  vec3 tgEr;
  float topD(vec3 q){float g=max(gT,.02);vec3 p=vec3(abs(q.x)-.46-.06*g,q.y-.75-.07*g,q.z-.02);p.x-=sway*.15*sign(q.x)*max(p.y,0.);p.xy=rot(.5)*p.xy;p.y-=.07*g;p/=g*.9;
    float d=(length(p/vec3(.235,.235,.13))-1.)*.13;vec3 c=p-vec3(0.,.02,.14);float in_=(length(c/vec3(.15,.15,.12))-1.)*.12;tgEr=p;
    return max(d,-in_)*g*.9;}
  vec3 topC(vec3 q,vec3 n,float dif){topD(q);vec3 p=tgEr;vec3 w=mix(vec3(.66,.2,.03),vec3(1.,.62,.17),dif),k=mix(vec3(.1,.04,.03),vec3(.27,.14,.1),dif),c=mix(vec3(.75,.42,.36),vec3(1.,.84,.74),dif);
    float in_=(length((p-vec3(0.,.02,.14))/vec3(.15,.15,.12))-1.)*.12;
    vec3 o=mix(w,k,smoothstep(.02,-.02,p.z+.02)*smoothstep(-.08,.0,p.y));o=mix(o,c,smoothstep(.02,.0,length(p.xy-vec2(0.,.06))-.06)*step(p.z,0.));
    return mix(o,c,smoothstep(.02,.004,in_)*step(0.,p.z));}`},
floating:{name:'butterfly',code:`
  vec3 tgW;float tgB;
  float floatD(vec3 q){float g=max(gF,.02)*1.1;vec3 p=q-vec3(-1.24+.05*sin(time*.9),1.02+.06*sin(time*1.7),.35);p/=g;float far=length(p)-.36;if(far>.2)return far*g;
    p.xy=rot(.3)*p.xy;p.yz=rot(-.35)*p.yz;p.xz=rot(-.35)*p.xz;
    tgB=seg(p,vec3(0.,-.1,0.),vec3(0.,.1,0.),.016,.026);vec3 o=vec3(abs(p.x),p.y,p.z);tgB=min(tgB,seg(o,vec3(.01,.12,0.),vec3(.06,.2,.03),.007,.011));
    o.xz=rot(-.55-.45*sin(time*6.))*o.xz;tgW=o;
    float w=min(ell(rot(-.6)*(o.xy-vec2(.16,.1)),vec2(.165,.105)),ell(rot(.5)*(o.xy-vec2(.12,-.09)),vec2(.115,.085)));
    vec2 e=vec2(w+.012,abs(o.z)-.002);return min(tgB,min(max(e.x,e.y),0.)+length(max(e,0.))-.012)*g*.8;}
  vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 o=tgW;vec3 k=mix(vec3(.05,.03,.12),vec3(.2,.14,.32),dif);
    float u=ell(rot(-.6)*(o.xy-vec2(.16,.1)),vec2(.165,.105)),l=ell(rot(.5)*(o.xy-vec2(.12,-.09)),vec2(.115,.085)),w=min(u,l),r=length(o.xy);
    vec3 c=mix(mix(vec3(.02,.2,.62),vec3(.2,.72,1.),dif),mix(vec3(.25,.1,.6),vec3(.62,.5,1.),dif),smoothstep(.08,.26,r));
    c=mix(c,k,smoothstep(-.03,-.018,w));c=mix(c,k,.7*smoothstep(.007,.003,abs(u))*step(l,0.));
    c=mix(c,vec3(1.),smoothstep(.009,.004,abs(w+.014))*step(.6,sin(atan(o.y,o.x)*24.))*step(.14,r));
    GLOSS=.5;return mix(c,k,step(tgB,.004));}`},
});

subject('ocean',{name:'Ocean',
body:{name:'little whale',top:{move:[0,-.1,0],size:1},sides:{move:[0,.05,0],size:1},face:{move:[0,.04],size:1},shadow:1.1,code:`
  // round body, a tail that bends up on one side with its two lobes raised, two side flippers
  float ocFin,ocTail;
  float ocE(vec3 p,vec3 r){return (length(p/r)-1.)*min(r.x,min(r.y,r.z));}
  float shapeD(vec3 q,float d){vec3 a=vec3(abs(q.x),q.y,q.z);float g=gB,w=.05*sin(time*1.5)*g;
    float f=ocE(q-vec3(0.,-.12,0.),vec3(1.05,.93,1.05));f=smin(f,ocE(q-vec3(0.,-.5,.04),vec3(1.06,.5,1.04)),.2);f=mix(d,f,g);
    vec3 o=vec3(.1,-.4,-.72),t1=o+vec3(.5,.02,-.2)*g,t2=o+vec3(.96,.34,.02)*g,t3=o+vec3(1.09+w*.5,.88,.24)*g;
    float t=seg(q,o,t1,.42,.25);t=smin(t,seg(q,t1,t2,.25,.15),.15);t=smin(t,seg(q,t2,t3,.15,.075),.1);
    vec3 p=q-t3;p.xy=rot(-.12-w)*p.xy;p.z+=.2*p.y;p.x=abs(p.x);p.z*=2.2;
    float k=seg(p,vec3(0.,-.03,0.),vec3(.18,.11,0.),.11,.135);k=smin(k,seg(p,vec3(.18,.11,0.),vec3(.37,.19,0.),.135,.03),.03);
    ocTail=min(smin(t,mix(.3,k,g)*.6,.06),9.);
    vec3 s=a-vec3(.9,-.5,.3);s.xy=rot(.62+.12*sin(time*1.5)*g)*s.xy;s.y+=.5*s.x*s.x;s.y*=2.1;ocFin=mix(.3,seg(s,vec3(0.),vec3(.46,0.,-.1)*g,.2,.1),g)*.5;
    LIMB=g*smoothstep(-.01,.08,f-min(ocTail,ocFin));return min(smin(f,ocTail,.14),smin(f,ocFin,.07));}
#ifndef BODYKNOWN
#define BODYKNOWN
  float bodyD(vec3 q);
#endif
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){float limb=bodyD(q);limb=smoothstep(.025,.0,min(ocTail,ocFin)-limb);
    // pale grooved belly, with a soft smile-shaped edge
    float a=atan(q.x,q.z),b=abs(a),y=q.y+.38-.1*b*b*smoothstep(1.4,.4,b)+.36*smoothstep(.6,2.1,b);
    vec3 pale=mix(vec3(.5,.68,.82),vec3(.96,1.,.98),dif);float g=abs(fract(a*7.5+.5)-.5)/7.5;
    pale=mix(pale,mix(vec3(.28,.52,.72),vec3(.6,.86,.95),dif),.75*smoothstep(.019,.006,g)*smoothstep(-.05,-.14,y));
    col=mix(col,pale,smoothstep(.015,-.015,y)*(1.-limb));
    // lighter undersides to the fins
    return mix(col,mix(vec3(.3,.6,.78),vec3(.75,.97,1.),dif),.7*limb*smoothstep(.0,-.6,n.y));}`},
colour:{name:"deep to shallow water",glow:".6,1.,1.",code:`float y=smoothstep(-.95,.75,q.y);
    vec3 c=mix(mix(vec3(.0,.06,.28),vec3(.02,.42,.58),y),mix(vec3(.04,.26,.62),vec3(.35,.9,.9),y),dif);
    vec2 v=wrap(q)*vec2(3.2,4.);float l=abs(noise(v+time*.25)-noise(v*1.1-time*.2+9.));
    return c+vec3(.35,.5,.45)*smoothstep(.09,.0,l)*(.15+.55*y);`},
skin:{name:"reef inside",allround:1,code:`
  // The line of sight is followed into the body until it meets a fish, a bubble or a coral.
#ifndef BODYKNOWN
#define BODYKNOWN
  float bodyD(vec3 q);
#endif
  float ocM;vec3 ocL;float ocI;   // 1 fish, 2 bubble, 3 coral; the place on it; which one
  vec3 ocTurn(vec3 p,float n,float off,out float id){float a=atan(p.x,p.z)+off;id=floor(a/6.2832*n+.5);a-=id*6.2832/n;id=mod(id,n);float r=length(p.xz);return vec3(r*sin(a),p.y,r*cos(a));}
  float ocIn(vec3 p){float id,h;
    vec3 m=ocTurn(p,5.,-time*.22,id);h=hash(vec2(id,3.));m-=vec3(0.,-.34-.16*h+.03*sin(time+id),.6);m.z+=.5*m.x*m.x;ocL=m;ocI=id;ocM=1.;
    float d=(length(m/vec3(.105,.062,.04))-1.)*.045,w=m.z+.03*sin(time*7.+id);
    d=min(d,(length(vec3(m.x+.13,abs(m.y)-.03,w)/vec3(.04,.045,.016))-1.)*.016);
    m=ocTurn(p,7.,.3,id);h=hash(vec2(id,7.));float y=m.y-time*(.1+.07*h)+h*3.,k=floor(y/.42);float r=.025+.035*hash(vec2(k,id));
    m=vec3(m.x-.05*sin(k*3.+time),(fract(y/.42)-.5)*.42,m.z-.66);float e=length(m)-r;if(e<d){d=e;ocM=2.;ocL=m/r;ocI=id;}
    m=ocTurn(p,8.,.15,id);h=hash(vec2(id,5.));m.y=(m.y+1.)/(.8+.5*h);m.z-=.76;m.x+=.03*sin(m.y*6.+time*.8)*m.y;
    e=seg(m,vec3(0.,0.,0.),vec3(0.,.3,0.),.045,.035);vec3 b=vec3(abs(m.x),m.yz);e=min(e,seg(b,vec3(0.,.1,0.),vec3(.1,.24,0.),.034,.03));e=min(e,seg(b,vec3(.1,.24,0.),vec3(.1,.33,0.),.03,.026));
    e*=.8;if(e<d){d=e;ocM=3.;ocL=m;ocI=id;}
    return d;}
  vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
    vec3 rd=normalize(mix(RD,-n,.3)),L=normalize(vec3(-.5,.8,.65));L.xz=rot(yaw)*L.xz;
    float view=max(dot(n,-RD),0.);vec3 jel=mix(col,vec3(.3,.85,1.),.22),g=mix(jel,col*.9,.5*smoothstep(.4,1.,view));
    float t=.04,d=1.;for(int i=0;i<18;i++){d=ocIn(q+rd*t);if(d<.004||t>1.3)break;t+=d;}
    if(d<.012){vec3 p=q+rd*t,l=ocL;float m=ocM,id=ocI;
      vec2 e=vec2(.005,-.005);vec3 N=normalize(e.xyy*ocIn(p+e.xyy)+e.yyx*ocIn(p+e.yyx)+e.yxy*ocIn(p+e.yxy)+e.xxx*ocIn(p+e.xxx)),c;
      float li=clamp(dot(N,L)*.55+.5,0.,1.),rim=pow(1.-max(dot(N,-rd),0.),2.),show=1.;
      if(m<1.5){float k=mod(id,2.);c=mix(mix(vec3(.72,.45,.03),vec3(1.,.9,.35),li),mix(vec3(.6,.1,.2),vec3(1.,.5,.42),li),k);
        c=mix(c,vec3(.12,.2,.55),.8*smoothstep(.016,.009,abs(l.x-.01)));c=mix(c,vec3(.05,.06,.14),smoothstep(.015,.01,length(l.xy-vec2(.065,.012))));}
      else if(m<2.5){c=vec3(.8,.97,1.);show=.25+.7*smoothstep(.25,.7,rim)+.8*smoothstep(.45,.25,length(l-vec3(-.3,.4,.6)));show=min(show,1.);}
      else{float k=mod(id,3.);c=k<.5?mix(vec3(.65,.12,.15),vec3(1.,.5,.4),li):k<1.5?mix(vec3(.7,.35,.02),vec3(1.,.82,.3),li):mix(vec3(.35,.12,.55),vec3(.8,.56,1.),li);c=mix(c,vec3(1.,.95,.85),.5*smoothstep(.22,.36,l.y));}
      c+=.35*pow(max(dot(N,normalize(L-rd)),0.),40.);
      g=mix(g,mix(jel,c,exp(-max(t-.04,0.)*.8)),show*smoothstep(.012,.005,d)*smoothstep(.0,-.05,bodyD(p)));}
    return g+.18*vec3(.5,.95,1.)*smoothstep(.5,.1,view);}`},
top:{name:"breaking wave",k:".1",code:`float foam(vec2 p,float z){float d=length(vec3(p-vec2(.43,.72),z))-.105;d=min(d,length(vec3(p-vec2(.37,.87),z))-.11);d=min(d,length(vec3(p-vec2(.23,.98),z))-.105);
      d=min(d,length(vec3(p-vec2(.07,1.02),z))-.085);d=min(d,length(vec3(p-vec2(.48,.57),z))-.07);d=min(d,length(vec3(p-vec2(.66,.66),z))-.04);d=min(d,length(vec3(p-vec2(.62,.9),z))-.045);return min(d,length(vec3(p-vec2(.76,.82),z))-.03);}
    vec3 WV;   // crest, foam, sea cap
    float topD(vec3 q){float g=max(gT,.04)*.66,a=atan(q.x,q.z);vec3 p=vec3((q.xy-vec2(-.03,.88))/g,q.z/g);p.x-=sway*.4*max(p.y,0.);
      float c=max(length(p.xy-vec2(-.02,.5))-.5,.37-length(p.xy-vec2(.2,.43)));c=smin(c,length((p.xy-vec2(-.1,.02))*vec2(.62,1.))-.24,.08);
      vec2 e=vec2(c+.05,abs(p.z)-.2);c=min(max(e.x,e.y),0.)+length(max(e,0.))-.06;
      float fz=p.z-clamp(p.z,-.16,.16),fo=foam(p.xy,fz);
      float edge=mix(1.,.72,gT)+.045*sin(a*5.+time*1.3)+.025*sin(a*9.-time),cap=max(max(DB-.032*smoothstep(0.,.3,gT),edge-q.y),length(q.xz)-.84);
      WV=vec3(c*g,fo*g,cap);return min(smin(WV.x,cap,.08),WV.y)*.9;}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);float g=max(gT,.04)*.66,a=atan(q.x,q.z);vec2 p=(q.xy-vec2(-.03,.88))/g;
      vec3 deep=mix(vec3(.0,.16,.46),vec3(.08,.5,.86),dif),white=mix(vec3(.7,.84,.94),vec3(1.),smoothstep(.1,.8,dif));
      if(WV.y<min(WV.x,WV.z)+.004)return white;
      float s=length(p-vec2(.2,.43))-.37;vec3 c=mix(deep,mix(vec3(.25,.7,.85),vec3(.62,.96,1.),dif),smoothstep(.62,.8,sin(s*52.-1.))*smoothstep(.34,.2,s)*step(.04,p.y));
      c=mix(c,white,smoothstep(.035,.015,s)*step(.1,p.y));
      float edge=mix(1.,.72,gT)+.045*sin(a*5.+time*1.3)+.025*sin(a*9.-time);
      return mix(c,white,smoothstep(.065,.045,q.y-edge));}`},
floating:{name:'little fish',code:`
  vec3 ocP;float ocB;   // the place on the fish, and the distance to its bubbles
  float floatD(vec3 q){float g=max(gF,.02);vec3 p=q-vec3(-1.27+.04*sin(time*.8),.42+.04*sin(time*1.4),.3);p/=g;float far=length(p-vec3(.06,.2,0.))-.46;if(far>.2)return far*g;
    float y=fract(time*.16);ocB=length(p-vec3(.2+.02*sin(time*2.),.2+.1*y,0.))-.035;ocB=min(ocB,length(p-vec3(.13,.36+.06*y,.02))-.05);ocB=min(ocB,length(p-vec3(.22,.5+.05*y,0.))-.028);
    p.xz=rot(-.35)*p.xz;p.xy=rot(.12)*p.xy;p.z+=.06*sin(time*5.-p.x*6.)*smoothstep(.1,-.25,p.x);ocP=p;
    float d=(length((p-vec3(.02,0.,0.))/vec3(.19,.14,.085))-1.)*.085;
    vec3 f=vec3(p.x+.16,abs(p.y),p.z*2.5);d=smin(d,seg(f,vec3(0.),vec3(-.1,.085,0.),.03,.035)*.6,.03);
    f=vec3(p.xy,p.z*2.5);d=smin(d,seg(f,vec3(.04,.11,0.),vec3(-.07,.15,0.),.05,.025)*.6,.02);
    f=vec3(p.xy,abs(p.z)*1.6);d=smin(d,seg(f,vec3(.0,-.03,.12),vec3(-.07,-.07,.2),.03,.03)*.7,.01);
    return min(d,ocB)*g*.85;}
  vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 p=ocP;
    if(ocB<.01)return mix(mix(vec3(.3,.68,.9),vec3(.72,.95,1.),dif),vec3(1.),smoothstep(.55,.1,abs(n.z)));
    vec3 c=mix(vec3(.72,.16,.1),vec3(1.,.5,.3),dif),y=mix(vec3(.75,.42,.03),vec3(1.,.86,.3),dif);
    c=mix(c,mix(vec3(.75,.5,.35),vec3(1.,.95,.8),dif),smoothstep(-.02,-.07,p.y));
    c=mix(c,y,max(smoothstep(-.12,-.15,p.x),smoothstep(.115,.13,p.y)));c=mix(c,y,smoothstep(.085,.1,abs(p.z)));
    float e=length(p.xy-vec2(.11,.03));c=mix(c,vec3(1.),smoothstep(.042,.036,e));c=mix(c,vec3(.06,.07,.14),smoothstep(.029,.023,length(p.xy-vec2(.118,.03))));return mix(c,vec3(1.),smoothstep(.011,.007,length(p.xy-vec2(.11,.042))));}`},
});

subject('volcano',{name:'Volcanoes',
body:{name:'little mountain',top:{move:[0,.0,0],size:.92},sides:{move:[0,-.16,0],size:1},face:{move:[0,-.2],size:.95},shadow:1.08,code:`
  float voRock(vec3 p,float r){return max(length(p)-r,dot(abs(p),vec3(.577))-r*.83);}
  // distance to the edge of the nearest lava stream: two in front beside the face, two behind
  float voStream(vec3 q){float s=q.x<0.?-1.:1.,a=abs(atan(q.x,q.z*1.25)),r=length(q.xz),y=q.y,w=mix(.2,.085,smoothstep(-1.,.7,y));
    float e=abs(a-(s>0.?1.:.92)-.1*sin(y*5.+s*1.3)-.04*sin(y*11.+s))*r;e=length(vec2(e,max((s>0.?-1.2:-.58)-y,0.)));
    return min(e,abs(a-2.3-.1*sin(y*6.+s))*r)-w;}
  float voStones(vec3 q){if(q.y>-.3)return q.y+.64;float s=q.x<0.?-1.:1.;vec3 p=vec3(abs(q.x),q.y,q.z);
    vec3 f=p-vec3(.43,-.9,1.06);f.xz=rot(.5)*f.xz;float d=voRock(f/vec3(1.15,.85,1.2),.21)*.85;
    vec3 b=p-vec3(1.2+.07*s,-.9,.42-.2*s);b.xy=rot(.5+.4*s)*b.xy;d=min(d,voRock(b,.18-.03*s));
    b=p-vec3(1.2-.05*s,-.95,-.3-.2*s);b.xz=rot(.9)*b.xz;return min(d,voRock(b,.15));}
  float shapeD(vec3 q,float d){
    vec3 o=q;q.xz*=mix(vec2(1.),vec2(.975,1.2),smoothstep(.65,-.5,q.y));float an=atan(q.x,q.z),v=clamp((.95-q.y)*.5,0.,1.),m=clamp(smoothstep(.55,1.,abs(an))+smoothstep(-.42,-.65,q.y),0.,1.);
    float R=.42+.86*pow(v,1.1)+.06*smoothstep(-.6,-1.05,q.y);
    R+=m*(.05+.2*v)*(abs(fract(an*1.2732+.14*sin(q.y*4.)+.25)-.5)*2.-.55)+m*.07*(abs(fract(an*2.5465+q.y*1.6)-.5)*2.-.5);
    float h=(length(q.xz)-R)*.72;h=-smin(-h,.95-q.y,.3);h-=.045*smoothstep(.06,-.08,voStream(o));
    return smin(mix(d,h*.9,gB),voStones(o)*.9+.3*(1.-gB),.03);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    vec2 v=wrap(q);vec3 rock=mix(vec3(.14,.07,.09),vec3(.56,.39,.36),dif)*(.7+.6*fbm(v*vec2(5.,6.)));
    float e=voStream(q),st=voStones(q);col=mix(col,rock,.75*smoothstep(1.25,.8,length((q.xy-vec2(0.,-.08))/vec2(.62,.46)))*step(0.,q.z));
    col=mix(col,rock*1.1,smoothstep(.03,.0,st));
    col=mix(col,rock*.45,smoothstep(.07,.0,e)*step(.02,st));
    float fl=noise(vec2(v.x*9.,v.y*5.+time*.5))*.6+noise(vec2(v.x*18.,v.y*11.+time*.8))*.4;
    vec3 lava=mix(vec3(.95,.22,.02),vec3(1.,.85,.3),smoothstep(.0,-.1,e)*.55+.5*smoothstep(.4,.75,fl));
    float l=smoothstep(.012,-.012,e)*step(.02,st);col=mix(col,lava,l);GLOSS=mix(.25,.6,l);EMIT=mix(EMIT*step(.02,st),lava*.16,l);return col;}`},
colour:{name:"cracked rock, hot base",glow:"1.,.55,.25",ink:"1.,.9,.78",code:`vec2 v=wrap(q);float r=fbm(v*vec2(4.,5.)),k=abs(noise(v*vec2(3.2,3.6)+2.)-.5)+abs(noise(v*7.)-.5)*.3;
    vec3 c=mix(vec3(.13,.06,.08),vec3(.48,.31,.3),dif)*(.62+.75*r);
    float hot=smoothstep(.05,-1.,q.y);c*=1.-.5*smoothstep(.1,.03,k);
    c=mix(c,vec3(1.,.5,.1)+vec3(.0,.3,.1)*smoothstep(.03,.0,k),smoothstep(.1,.03,k)*hot*(.8+.2*sin(time*2.+v.x*3.)));
    return mix(c,vec3(1.,.42,.07),.75*smoothstep(-.6,-1.08,q.y+.12*r));`},
skin:{name:"glowing lava cracks",allround:1,limbs:1,code:`// cells of cooled crust in space, so the cracks run over arms and backs without seams
    vec3 voH(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5);}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
      vec3 p=q*2.5+vec3(3.3,1.7,5.1);p+=.16*vec3(noise(q.yz*6.),noise(q.zx*6.+4.),noise(q.xy*6.+8.));vec3 i=floor(p),w=p-i;float a=9.,b=9.;vec3 id=i;
      for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(float(x),float(y),float(z)),r=g+voH(i+g)*.85-w;float d=dot(r,r);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}
      float e=sqrt(b)-sqrt(a),h=voH(id+9.).x,wi=.05+.05*noise(q.xy*3.+q.z*2.);
      float beat=.82+.18*sin(time*1.7+q.y*4.+q.x*2.);
      col=mix(col,col*(.55+.25*h)+vec3(.05,.015,.01),.75*smoothstep(.5,.1,e));
      vec3 lava=mix(vec3(1.,.27,.02),vec3(1.,.9,.42),smoothstep(wi*.75,.0,e));float l=smoothstep(wi+.02,wi-.01,e);
      GLOSS=mix(.5,.2,l);col=mix(col,vec3(.16,.05,.05),.7*smoothstep(wi+.09,wi+.01,e));
      EMIT=vec3(1.,.3,.03)*.3*beat*smoothstep(wi+.17,wi*.5,e);return mix(col,lava*beat,l);}`},
top:{name:"crater with lava",k:".2",code:`float topD(vec3 q){vec3 p=q-vec3(0.,.55,0.);float h=mix(.4,.86,gT),an=atan(p.z,p.x);p.xz*=1.+.06*sin(an*7.)*smoothstep(.1,.5,p.y);
      float d=seg(p,vec3(0.),vec3(0.,h,0.),.55,.2+.04*gT);float cut=.23*smoothstep(0.,.7,gT);d=max(d,p.y-h-.02);d=max(d,cut-length(p-vec3(0.,h+.08,0.)));
      return min(d,max(length(p.xz)-cut,abs(p.y-h+.09+.015*sin(time*3.+p.x*20.))-.02))*.9;}
    vec3 topC(vec3 q,vec3 n,float dif){vec2 v=vec2(atan(q.x,q.z),q.y);float h=.55+mix(.4,.86,gT),r=fbm(v*vec2(4.,6.));
      vec3 c=mix(vec3(.13,.07,.09),vec3(.5,.33,.31),dif)*(.6+.8*r);
      float run=.06+.5*gT*pow(.5+.5*sin(v.x*3.+1.2+.5*sin(v.x*2.)),3.)+.16*gT*pow(.5+.5*sin(v.x*7.+2.),4.);run=max(run,.74*gT*smoothstep(.32,.0,abs(abs(v.x)-1.02-.06*sin(v.y*9.))));
      float l=q.y-(h-run);vec3 lava=mix(vec3(1.,.3,.03),vec3(1.,.82,.25),smoothstep(.0,.3,l+.1*noise(vec2(v.x*8.,v.y*6.+time))));
      GLOSS=mix(.3,.7,smoothstep(.0,.02,l));EMIT=vec3(.1,.04,0.)*smoothstep(.0,.05,l);if(length(q.xz)<.24*smoothstep(0.,.7,gT)&&q.y<h)return vec3(1.,.72,.2)+.2*noise(q.xz*14.+time);
      return mix(mix(c,c*.5,smoothstep(-.06,.0,l)),lava,smoothstep(.0,.02,l));}`},
sides:{name:"ring of lava rocks",outside:1,k:".02",fade:".02",code:`// seven rocks drifting slowly round
    vec4 voR;float voK(vec3 q){float n=length(vec2(length(q.xz)-mix(.7,1.4,gL),q.y+.46))-.32;if(n>.35)return n;n=7.;float an=atan(q.z,q.x)+time*.12,id=floor(an/6.2832*n+.5);an-=id*6.2832/n;id=mod(id,7.);float h=hash(vec2(id,2.)),r=length(q.xz);
      vec3 p=vec3(r*cos(an)-mix(.7,1.4,gL),q.y+.5-.09*h-.03*sin(time*1.3+id*2.),r*sin(an));p.xy=rot(id*1.3+time*.2)*p.xy;p.yz=rot(id*2.1)*p.yz;
      float s=(.105+.075*h)*gL;p.x*=.85;voR=vec4(p/max(s,.02),h);return max(length(p)-s,dot(abs(p),vec3(.577))-s*.83);}
    float sideD(vec3 q){return voK(q)*.8;}
    vec3 sideC(vec3 q,vec3 n,float dif){voK(q);vec3 p=voR.xyz;GLOSS=.25;
      vec3 c=mix(vec3(.13,.07,.09),vec3(.56,.4,.38),dif)*(.75+.5*noise(p.xy*4.+p.z*3.));
      vec3 w=p+.35*sin(p.yzx*2.3+voR.w*20.);float k=min(abs(w.x+.25*w.z),max(abs(w.y-.1+.3*w.x),w.x));float l=smoothstep(.13,.07,k);
      EMIT=vec3(1.,.3,.03)*.25*smoothstep(.3,.05,k);return mix(c,mix(vec3(1.,.32,.03),vec3(1.,.86,.35),smoothstep(.08,.0,k)),l);}`},
floating:{name:"smoke and embers",code:`vec2 SM;float floatD(vec3 q){float d=seg(q,vec3(.6,.75,.15),vec3(1.1,2.05,.15),.5,.62),e=9.;if(d>.35)return d;d=9.;   // far away: a rough answer is enough
      for(int i=0;i<4;i++){float k=float(i),h=fract(time*.1+k/4.+.06),r=(.11+.2*h)*smoothstep(1.,.86,h)*smoothstep(-.05,.12,h)*gF;vec3 c=vec3(.6+.5*h+.06*sin(time*.8+k*2.),.72+1.3*h,.1);float a=k*2.1+time*.25;
        vec3 o=vec3(cos(a),sin(a),.5)*r*.72;float b=smin(length(q-c)-r,length(q-c-o)-r*.72,.05);b=smin(b,length(q-c+o.yxz*vec3(1.,-1.,-.6))-r*.68,.05);b=smin(b,length(q-c+vec3(o.x,-o.y*.6,-r*.3))-r*.6,.05);d=min(d,b);}
      for(int i=0;i<5;i++){float k=float(i),h=fract(time*.23+k*.37);vec3 c=vec3(.55+.75*h*hash(vec2(k,1.))+.1*sin(time*3.+k),.85+1.3*h,.38);e=min(e,length(q-c)-.03*gF*smoothstep(1.,.6,h));}
      d-=.006*gF*sin(q.x*19.)*sin(q.y*19.+time)*sin(q.z*19.);SM=vec2(d,e);return min(d,e)*.85;}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);if(SM.y<SM.x)return vec3(1.,.66,.15);float y=clamp((q.y-.75)/1.2,0.,1.);
      vec3 c=mix(mix(vec3(.2,.17,.19),vec3(.58,.55,.59),y),mix(vec3(.6,.56,.58),vec3(.97,.95,.96),y),smoothstep(.1,.8,dif));return mix(c,vec3(1.,.42,.08),.85*smoothstep(.3,-.7,n.y)*smoothstep(.45,.0,y));}`},
});

subject('weather',{name:'Weather',
body:{name:'rain cloud',top:{move:[.03,.21,-.08],size:.88},sides:{move:[.16,.2,.1],size:1},face:{move:[0,.06],size:1},shadow:.95,code:`
  float weS(vec3 q,float x,float y,float z,float r){return length(q-vec3(x,y,z))-r;}
  float wePuffs(vec3 q){
    float d=(length((q-vec3(0.,.1,.06))/vec3(.9,.74,.8))-1.)*.74;
    d=smin(d,weS(q,-.83,-.14,-.02,.47),.09);d=smin(d,weS(q,.86,-.1,-.02,.5),.09);
    d=smin(d,weS(q,-1.2,-.37,.06,.27),.08);d=smin(d,weS(q,1.23,-.36,.06,.29),.08);
    d=smin(d,weS(q,-.47,.62,-.12,.42),.08);d=smin(d,weS(q,.16,.78,-.16,.46),.08);d=smin(d,weS(q,.66,.5,-.14,.36),.08);
    vec3 b=vec3(abs(q.x),q.yz);d=smin(d,weS(b,.45,-.05,-.55,.55),.1);d=smin(d,weS(b,.5,-.4,.42,.34),.09);
    return -smin(-d,q.y+.62,.22);}
  float weRain(vec3 q){vec3 p=q;vec2 id=vec2(clamp(floor(p.x/.36+.5),-3.,3.),clamp(floor(p.z/.4+.5),-1.,1.));p.xz-=id*vec2(.36,.4);
    float h=hash(id+3.),t=fract(time*(.75+.25*h)+h*7.);p.x+=.06-.12*h;p.y+=.5+.58*t;return seg(p,vec3(0.,-.02,0.),vec3(0.,.07,0.),.036*gB,.006);}
  float weBolt(vec3 q){vec3 p=q-vec3(.3,-.6,.5);vec2 e=p.xy;
    float a=seg(vec3(e,0.),vec3(.06,.12,0.),vec3(-.06,-.16,0.),.07,.045),b=seg(vec3(e,0.),vec3(.06,-.15,0.),vec3(-.05,-.43,0.),.05,.004);
    a=min(a,seg(vec3(e,0.),vec3(-.06,-.16,0.),vec3(.06,-.15,0.),.045,.05));return max(min(a,b),abs(p.z)-.045);}
  float shapeD(vec3 q,float d){float h=mix(d,wePuffs(q),gB);if(gB<.3)return h;
    float r=min(weRain(q),weBolt(q)+.15*(1.-gB));LIMB=step(r,h);return min(h,r)*.92;}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    if(gB>.3){float h=wePuffs(q);if(weBolt(q)<min(h,.02)){EMIT=vec3(.3,.2,.02);return mix(vec3(1.,.66,.08),vec3(1.,.93,.4),dif);}
      if(weRain(q)<min(h,.02)){return mix(vec3(.12,.45,.9),vec3(.55,.85,1.),dif);}}
    return col;}`},
colour:{name:"blue sky, soft clouds",glow:".9,.97,1.",code:`float y=smoothstep(-.9,.9,q.y);
    vec3 c=mix(mix(vec3(.45,.66,.86),vec3(.12,.42,.8),y),mix(vec3(.82,.94,1.),vec3(.4,.74,1.),y),dif);
    float m=fbm(wrap(q)*vec2(1.7,3.2)+vec2(time*.05,2.));c=mix(c,mix(vec3(.66,.76,.9),vec3(1.),dif),.85*smoothstep(.5,.66,m));
    // at full growth the puffs turn cloud white, the face stays sky blue
    float up=smoothstep(-.55,.7,q.y),fc=smoothstep(1.35,.85,length((q.xy-vec2(0.,.16))/vec2(.64,.46)))*step(0.,q.z);
    vec3 w=mix(mix(vec3(.3,.5,.8),vec3(.62,.72,.9),up),mix(vec3(.66,.84,1.),vec3(1.),up),smoothstep(.15,.85,dif));
    c=mix(c,mix(vec3(.36,.6,.9),vec3(.62,.85,1.),dif),.8*fc*gB);
    return mix(c,w,gB*(.6+.35*max(smoothstep(.35,.95,q.y),smoothstep(.55,1.,abs(q.x))))*(1.-.5*fc));`},
skin:{name:"clouds and rain",limbs:1,code:`// four small clouds hang just under the surface and rain falls from each
    float weE(vec2 z){return max(min(min(length(z-vec2(-.17,0.))-.1,length(z-vec2(-.04,.07))-.14),min(length(z-vec2(.13,.03))-.115,length(z-vec2(.25,-.03))-.07)),-z.y-.075);}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){vec2 i=f-n.xy*.05;vec3 c=col;float glo=.9;
      for(int k=0;k<4;k++){float id=float(k);vec3 w=k==0?vec3(-.63,-.3,.95):k==1?vec3(.62,-.36,1.):k==2?vec3(-.03,-.6,.85):vec3(.34,.74,.8);
        vec2 p=(i-w.xy-vec2(.05*sin(time*.35+id*2.),.012*sin(time+id)))/w.z;
        vec2 j=(f-w.xy)/w.z;float X=(p.x+.25)/.125,ix=floor(X),on=step(0.,ix)*step(ix,3.),g=hash(vec2(ix,id+1.)),t=fract(time*(.3+.12*g)+g*7.);
        vec2 o=vec2((X-ix-.5)*.125,j.y+.12+.42*t);float r=(.037+.01*g)*smoothstep(0.,.1,t)*smoothstep(1.,.85,t)+.0005;
        float up=max(o.y,0.),dr=length(vec2(o.x*(1.+.8*up/r),o.y*(o.y>0.?.5:1.)))-r,in1=on*smoothstep(.006,-.006,dr);
        vec3 wa=mix(vec3(.1,.42,.92),vec3(.3,.7,1.),smoothstep(.03,-.03,o.y));wa=mix(wa,vec3(1.),smoothstep(.012,.005,length(o-vec2(-r*.3,r*.15))));
        c=mix(c,vec3(.9,.97,1.),.6*on*smoothstep(.014,.0,dr)*(1.-in1));c=mix(c,wa,in1);
        c=mix(c,c*.7,.6*smoothstep(.06,-.05,weE(p+vec2(-.03,.06))));
        float e=weE(p),m=smoothstep(.008,-.008,e);c=mix(c,mix(vec3(.66,.78,.96),vec3(1.),smoothstep(-.09,.1,p.y+.5*min(-e,.08))),m);glo=mix(glo,.3,m);}
      GLOSS=glo;return c;}`},
top:{name:"three small clouds",k:".03",code:`// one cloud, drawn three times: left, right and a smaller one in the middle
    float weC(vec3 p,float f){p.x*=f;float d=length(p-vec3(-.3,.1,0.))-.17;d=smin(d,length(p-vec3(-.09,.24,0.))-.23,.04);d=smin(d,length(p-vec3(.17,.19,-.02))-.2,.04);
      d=smin(d,length(p-vec3(.36,.08,0.))-.14,.04);return smin(d,length(p-vec3(.03,.09,.13))-.17,.04);}
    float topD(vec3 q){float g=max(gT,.04);vec3 p=q-vec3(0.,.8,0.);p.x-=sway*.5*max(p.y,0.);
      float far=length(max(abs(p/g-vec3(0.,.34,.03))-vec3(1.03,.52,.34),0.))*g;if(far>.35)return far*.9;   // far away: a rough answer is enough
      vec3 a=p-vec3(-.52,.1+.025*sin(time*1.1),.04)*g,b=p-vec3(.52,.17+.025*sin(time*1.1+2.),0.)*g,c=p-vec3(.02,.5+.03*sin(time*1.1+4.),-.02)*g;
      float d=min(min(weC(a/(.9*g),1.)*.9,weC(b/(.84*g),-1.)*.84),weC(c/(.62*g),1.)*.62)*g;
      return (d-.006*g*sin(q.x*19.+1.)*sin(q.y*19.)*sin(q.z*19.+2.))*.9;}
    vec3 topC(vec3 q,vec3 n,float dif){GLOSS=.15;float y=clamp((q.y-.85)/.8,0.,1.);return mix(mix(vec3(.6,.7,.88),vec3(.8,.87,.97),y),vec3(1.),smoothstep(.25,.8,dif*.75+n.y*.2+.12*y));}`},
sides:{name:"little sun behind the shoulder",outside:1,k:".01",fade:".01",code:`vec3 weU(vec3 q){return q-vec3(mix(.5,1.06,gL),.2+.02*sin(time),-.17);}
    float sideD(vec3 q){vec3 p=weU(q);float d=length(p)-.27*gL;p.xy=rot(time*.2)*p.xy;float an=atan(p.y,p.x),k=6.2832/11.;an-=floor(an/k+.5)*k;float r=length(p.xy);
      vec3 e=vec3(r*cos(an),r*sin(an),p.z);return min(d,seg(e,vec3(.35*gL,0.,0.),vec3((.42+.02*sin(time*2.))*gL,0.,0.),.036*gL,.018*gL))*.9;}
    vec3 sideC(vec3 q,vec3 n,float dif){GLOSS=.5;EMIT=vec3(.14,.08,0.);return mix(vec3(1.,.58,.08),vec3(1.,.88,.32),smoothstep(.1,.8,dif));}`},
floating:{name:"rainbow",code:`// an arch behind the head that grows from left to right, with a puff of cloud at each end
    float weP(vec3 q){vec3 p=vec3(abs(q.x)-1.3,q.y+.3,q.z+.5)/max(gF,.04);float d=length(p-vec3(-.1,0.,.04))-.17;d=smin(d,length(p-vec3(.12,-.02,.02))-.15,.04);return smin(d,length(p-vec3(.02,.1,0.))-.17,.04)*max(gF,.04);}
    vec3 weA(vec3 q){vec3 p=q+vec3(0.,.3,.5);p.y/=1.14;return vec3(p.y>0.?length(p.xy)-1.3:9.,p.z,atan(-p.x,p.y)+1.5708);}
    float floatD(vec3 q){vec3 p=weA(q);float r=p.x;if(r>5.){p=q+vec3(0.,.3,.5);r=length(vec2(abs(p.x)-1.3,p.y));p.y=p.z;}
      float w=.13*smoothstep(0.,.3,gF);vec2 e=abs(vec2(r,p.y))-vec2(w,.03);return min(length(max(e,0.))+min(max(e.x,e.y),0.)-.015,weP(q))*.85;}
    vec3 floatC(vec3 q,vec3 n,float dif){if(weP(q)<.012){GLOSS=.15;return mix(vec3(.66,.76,.92),vec3(1.),smoothstep(.2,.8,dif*.8+n.y*.2));}
      float t=clamp((.145-weA(q).x)/.29,0.,.999)*6.;GLOSS=.4;
      vec3 c=t<1.?vec3(.98,.32,.3):t<2.?vec3(1.,.6,.2):t<3.?vec3(1.,.88,.3):t<4.?vec3(.42,.86,.42):t<5.?vec3(.3,.66,1.):vec3(.6,.44,.95);return c*(.64+.45*dif);}`},
});

subject('geography',{name:'Geography',
body:{name:'desk globe',top:{move:[-.06,.12,0],size:.92},sides:{move:[0,.24,0],size:.98},face:{move:[0,.05],size:.98},shadow:.72,code:`
  // brass: a tilted half ring from pole to pole, a pin at each pole, a short stem and a round foot
  float geBrass(vec3 q){vec3 p=q-vec3(0.,.14,0.);p.xy=rot(-.41)*p.xy;float R=mix(.75,1.07,gB);
    vec2 e=vec2(p.x>0.?abs(length(p.xy)-R):length(vec2(p.x,abs(p.y)-R)),p.z);e=abs(e)-vec2(.022,.06);float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.02;
    d=min(d,length(vec3(p.x,abs(p.y)-R,p.z))-.075);
    float r=length(q.xz),y=q.y+1.05;d=smin(d,max(r-.07-.1*smoothstep(.16,.04,y),abs(y-.08)-.1),.04);
    vec2 f=vec2(r-.5*gB,abs(y-.02)-.03);return smin(d,length(max(f,0.))+min(max(f.x,f.y),0.)-.025,.07);}
  float shapeD(vec3 q,float d){float g=length(q-vec3(0.,.14,0.))-.95,h=mix(d,g,gB),b=geBrass(q);LIMB=step(b,h)*gB;return min(h,b+.25*(1.-gB));}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){if(geBrass(q)<min(.05,length(q-vec3(0.,.14,0.))-.95)){GLOSS=.9;float s=pow(max(dot(n,normalize(vec3(.3,.5,.8))),0.),6.);return mix(vec3(.4,.2,.05),vec3(.96,.74,.3),smoothstep(.1,.85,dif))+s*vec3(.2,.16,.08);}
    return col;}`},
colour:{name:"sea and land",glow:".7,.93,1.",code:`vec3 p=normalize(q-vec3(0.,mix(-.08,.14,gB),0.));p.xy=rot(-.41*gB)*p.xy;vec3 s=p;s.xz=rot(time*.05+.6)*s.xz;
    vec3 a=s*1.9+7.;float h=noise(a.xy)+noise(a.yz+3.)+noise(a.zx+6.);a=s*4.6+2.;h=h*.72+(noise(a.xy)+noise(a.yz+5.)+noise(a.zx+8.))*.2;a=s*11.;h+=(noise(a.xy)+noise(a.yz+5.))*.05;
    vec2 m=(q.xy-vec2(0.,.15*gB+.05))/vec2(.6,.44);float face=smoothstep(1.3,.75,length(m))*step(0.,q.z);
    float l=h-1.43-.2*face;
    vec3 sea=mix(vec3(.02,.26,.56),vec3(.2,.66,.95),dif);sea=mix(sea,mix(vec3(.1,.5,.66),vec3(.5,.88,.96),dif),smoothstep(-.11,-.01,l));
    vec3 land=mix(mix(vec3(.12,.4,.16),vec3(.48,.8,.34),dif),mix(vec3(.62,.44,.2),vec3(.97,.84,.52),dif),smoothstep(.06,.16,l+.1*noise(s.xy*7.)));
    land=mix(land,mix(vec3(.5,.36,.2),vec3(1.,.93,.68),dif),smoothstep(.022,.01,l));
    vec3 c=mix(sea,land,smoothstep(-.006,.006,l));
    return mix(c,mix(vec3(.66,.78,.9),vec3(1.),dif),smoothstep(.86,.89,abs(p.y)+.07*(noise(s.xz*6.)-.5)));`},
skin:{name:"hiking map",allround:1,limbs:1,code:`float geH(vec3 q){q=q*1.55+4.;return noise(q.xy)+noise(q.yz+3.)+noise(q.zx+6.);}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){float h=geH(q),e=.03;vec3 g=vec3(geH(q+vec3(e,0.,0.)),geH(q+vec3(0.,e,0.)),geH(q+vec3(0.,0.,e)))-h;g=g/e;g-=n*dot(g,n);
      float k=7.,v=h*k,i=floor(v+.5),d=abs(v-i)/(k*max(length(g),.4)),big=step(mod(i,4.),.5),lum=dot(col,vec3(.3,.6,.1))+.45*(max(col.r,max(col.g,col.b))-min(col.r,min(col.g,col.b)));
      float w=mix(.005,.011,big);
      vec3 c=mix(col*mix(.9,1.12,clamp(floor(v)/k-.9,0.,1.)),vec3(1.,.97,.8),.1*clamp((h-1.3)*2.,0.,1.));
      c=mix(c,mix(col*.38+vec3(.07,.02,0.),vec3(1.,.9,.66),smoothstep(.44,.4,lum)),smoothstep(w+.006,w-.003,d)*mix(.6,.9,big));
      // a dashed red trail that ends at a cross
      float s=.07*sin(f.x*6.+.4),y=f.y+.47-s,t=smoothstep(.024,.016,abs(y)/sqrt(1.+.18*pow(cos(f.x*6.+.4),2.)))*step(abs(f.x+.06),.4)*smoothstep(.36,.42,abs(fract(f.x*8.)-.5)*2.);
      vec2 x=abs(rot(.785)*(f-vec2(.47,-.49)));float cr=min(max(x.x-.095,x.y-.026),max(x.y-.095,x.x-.026)),on=smoothstep(.15,.3,n.z);
      c=mix(c,vec3(1.,.97,.88),max(smoothstep(.03,.018,cr),0.)*on);
      c=mix(c,vec3(.9,.13,.1),max(t,smoothstep(.006,-.006,cr))*on);GLOSS=.6;return c;}`},
top:{name:"snowy mountain and pines",k:".06",code:`vec3 geT;   // peaks, trees, grass
    float gePk(vec3 p,float h,float r){float an=atan(p.z,p.x),y=clamp(p.y/h,0.,1.);return max(length(p.xz)*(1.+.13*sin(an*5.+h*9.)+.05*sin(an*11.+y*6.))-(r+.015)*(1.-y+1.4*min(p.y,0.)),max(-p.y-.4,p.y-h-.01))*.72;}
    float gePi(vec3 p,float s){p/=s;float y=clamp(p.y,0.,.5),t=fract(y*6.);return max(length(p.xz)-(.5-y)*.34*(1.15-.45*t)-.004,abs(p.y-.25)-.26)*.62*s;}
    float topD(vec3 q){float g=max(gT,.04);vec3 p=(q-vec3(0.,.78,0.))/g;p.x-=sway*.15*max(p.y,0.);
      float m=gePk(p-vec3(-.04,0.,-.08),.88,.52);m=smin(m,gePk(p-vec3(.3,-.05,-.04),.58,.27),.03);m=smin(m,gePk(p-vec3(-.32,-.05,-.08),.5,.26),.03);
      vec3 b=vec3(abs(p.x),p.yz);float s=p.x<0.?-1.:1.;
      float t=min(gePi(b-vec3(.3+.03*s,.02,.34),.62-.06*s),gePi(b-vec3(.5-.02*s,-.1,.22),.5+.08*s));t=min(t,gePi(p-vec3(.06,.06,.42),.46));
      geT=vec3(m,t,0.);return min(m,t)*g;}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);float g=max(gT,.04);vec3 p=(q-vec3(0.,.78,0.))/g;GLOSS=.2;
      if(geT.y<min(geT.x,.012))return mix(mix(vec3(.02,.2,.14),vec3(.14,.55,.3),dif),vec3(.95,1.,1.),.75*smoothstep(.55,.9,n.y));
      float a=atan(p.z,p.x),r=noise(vec2(a*3.,p.y*9.));vec3 c=mix(vec3(.26,.28,.4),vec3(.74,.74,.8),dif)*(.8+.35*r);
      c=mix(mix(vec3(.1,.36,.16),vec3(.46,.76,.34),dif),c,smoothstep(.12,.2,p.y+.08*(r-.5)));
      return mix(c,mix(vec3(.7,.8,.95),vec3(1.),smoothstep(.1,.7,dif)),smoothstep(-.015,.015,p.y-.42+.07*sin(a*6.)+.05*sin(a*13.)-.1*step(.3,abs(p.x))*-.9));}`},
sides:{name:"paper plane",outside:1,k:".01",fade:".01",code:`// flies round on a tilted circle (low in front, high behind) and leaves a dotted line
    vec3 geO(vec3 q){q.y+=.3;q.yz=rot(.2)*q.yz;float a=atan(q.z,q.x)+time*.5-.35;a-=floor(a/6.2832+.5)*6.2832;return vec3(a,q.y,length(q.xz)-mix(.6,1.37,gL));}
    vec3 geW(vec3 q){vec3 o=geO(q);vec3 p=vec3(-sin(o.x)*(o.z+1.37),o.y-.03*sin(time*2.),cos(o.x)*(o.z+1.37)-1.37);if(abs(o.x)>1.3)p.x=-9.*sign(o.x);p.yz=rot(-.55)*p.yz;return p/max(1.2*gL,.04);}
    float sideD(vec3 q){vec3 o=geO(q),p=geW(q);float z=abs(p.z),t=clamp(.5-p.x/.46,0.,1.2),e=abs(p.x)-.23;
      float w=max(max(abs(p.y-.3*z)-.011,z-.21*t),e),k=max(max(z-.013,max(p.y-.02,-p.y-.13*t)),e);
      float c=clamp(floor(o.x/.16+.5),2.,8.),b=length(vec3((o.x-c*.16)*1.4,o.y,o.z))-(.03-.0026*c)*gL;
      return min(min(w,k)*max(1.2*gL,.04),b)*.62;}
    vec3 sideC(vec3 q,vec3 n,float dif){vec3 p=geW(q);GLOSS=.25;float z=abs(p.z);vec3 c=mix(vec3(.6,.7,.86),vec3(1.),smoothstep(.1,.75,dif));
      if(abs(p.x)<.25)c=mix(c,vec3(.92,.25,.2),smoothstep(.005,-.002,abs(z-.14*clamp(.5-p.x/.46,0.,1.))-.01)*step(-.02,p.y)*step(p.x,.08));return c;}`},
floating:{name:"compass",code:`vec3 geQ(vec3 q){vec3 p=q-vec3(1.14,1.14+.035*sin(time*1.2),.3);p.xz=rot(.25+.12*sin(time*.7))*p.xz;p.yz=rot(-.12)*p.yz;return p/max(gF,.03);}
    float floatD(vec3 q){vec3 p=geQ(q);float r=length(p.xy);vec2 e=vec2(r-.25,abs(p.z)-.035);float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.012;
      d=min(d,length(vec2(r-.255,p.z-.03))-.034);d=min(d,length(vec2(length(p.xy-vec2(0.,.33))-.05,p.z))-.018);
      vec2 a=rot(.5+.5*sin(time*.9)+.25*sin(time*2.3))*p.xy;return min(d,max(abs(a.x)*3.2+abs(a.y)-.19,abs(p.z-.06)-.012)*.3)*max(gF,.03)*.9;}
    vec3 floatC(vec3 q,vec3 n,float dif){vec3 p=geQ(q);float r=length(p.xy);vec3 br=mix(vec3(.45,.23,.06),vec3(1.,.78,.32),smoothstep(.1,.85,dif));
      if(r>.225||p.z<.02)return br;vec2 a=rot(.5+.5*sin(time*.9)+.25*sin(time*2.3))*p.xy;GLOSS=.5;
      if(p.z>.052)return length(a)<.028?br:(a.y>0.?vec3(.92,.16,.12):vec3(.2,.26,.36))*(.7+.4*dif+.15*step(0.,a.x));
      vec3 c=mix(vec3(.7,.66,.56),vec3(1.,.98,.9),dif);float an=atan(p.x,p.y),k=abs(fract(an/6.2832*4.+.5)-.5)/4.*6.2832*r,s=abs(fract(an/6.2832*16.+.5)-.5)/16.*6.2832*r;
      c=mix(c,vec3(.2,.16,.2),max(smoothstep(.016,.01,k)*step(.14,r),smoothstep(.008,.004,s)*step(.185,r))*step(r,.215));return c;}`},
});

subject('space',{name:'Astronomy',
body:{name:'hovering planet',top:{move:[0,.1,0],size:1},sides:{move:[0,.4,0],size:.95},face:{move:[0,.1],size:1},shadow:.62,code:`
  // one crater: a soft dent with a low rim
  float spPit(vec3 p,vec3 c,float r){float a=length(p-c*.93)/r;return r*(.24*smoothstep(1.05,.5,a)-.08*smoothstep(.42,0.,abs(a-1.15)));}
  vec3 spIn(vec3 q){return q-vec3(0.,.14+.018*sin(time*1.5),0.);}
  float spPits(vec3 p){float a=spPit(p,vec3(-.6,.69,.4),.21)+spPit(p,vec3(.67,.62,.41),.13)+spPit(p,vec3(.93,.05,.36),.16);
      a+=spPit(p,vec3(-.97,-.05,.2),.19)+spPit(p,vec3(-.42,-.75,.51),.2)+spPit(p,vec3(.45,-.66,.6),.13)+spPit(p,vec3(.8,.35,-.49),.22);return a;}
  float shapeD(vec3 q,float d){vec3 p=spIn(q);float b=length(p)-.93;if(b<.15)b+=spPits(p);return mix(d,b,gB);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){vec3 p=spIn(q);float dent=-spPits(p*.93/length(p));
    col=mix(col,mix(vec3(.14,.09,.36),vec3(.58,.46,.92),dif),.7*smoothstep(-.002,-.03,dent));   // pale crater floors
    col+=vec3(.22,.17,.34)*smoothstep(.002,.014,dent)*dif;                                     // bright rims
    return col;}`},
colour:{name:"midnight purple",glow:".62,.45,1.",ink:"1.,.9,.78",code:`return mix(vec3(.03,.02,.14),vec3(.22,.15,.5),dif);`},
skin:{limbs:1,allround:1,name:"starry milky way",code:`vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
    col=mix(col,col*vec3(.45,.4,.6),.8);f=wrap(q);float a=f.y+.42+f.x*.5*cos(f.x*.9),w=fbm(f*3.+2.);
    float band=exp(-pow((a+.22*(w-.5))*3.,2.));col+=band*(vec3(.34,.2,.55)*w*1.3+vec3(.1,.2,.42)*fbm(f*6.+8.));col*=1.-.55*band*smoothstep(.5,.72,fbm(f*5.+20.));
    // three layers of stars, each one deeper inside the body
    for(int k=0;k<3;k++){vec3 i=q+RD*.14*float(2-k);vec2 u=(n.y>.74?i.xz:wrap(i))*(k==0?5.:k==1?10.:19.)+float(k)*7.3,id=floor(u);float h=hash(id);
      vec2 o=vec2(hash(id+3.1),hash(id+8.7))*.6+.2;float on=step(k==2?.45-.3*band:.4,h);
      vec3 tone=h>.85?vec3(1.,.8,.62):h>.7?vec3(.7,.84,1.):vec3(1.,.97,.9);
      col=mix(col,tone,smoothstep(.13+.05*h,.02,length(u-id-o))*on*(.68+.32*sin(time*2.+h*40.)));}
    for(int k=0;k<7;k++){vec2 c=f-(k==0?vec2(-.6,-.35):k==1?vec2(.52,-.5):k==2?vec2(-.1,-.72):k==3?vec2(.95,-.85):k==4?vec2(-.3,.72):k==5?vec2(1.5,.2):vec2(-1.5,.1));c=abs(c);
      float tw=.75+.25*sin(time*2.4+float(k)*2.);col+=vec3(1.,.95,.85)*tw*(smoothstep(.1,.0,c.x+c.y*9.)+smoothstep(.1,.0,c.y+c.x*9.)+.6*smoothstep(.035,.0,length(c)));}
    return col;}`},
top:{name:'tiny rocket',k:'.05',code:`
    float srUp(){float c=mod(time,6.);return smoothstep(.2,1.2,c)*smoothstep(3.6,2.6,c);}   // a small practice hop
    vec3 srP(vec3 q){vec3 p=(q-vec3(0.,.93,0.))/max(gT,.04);p.x-=sway*.35*p.y;p.y-=.13*srUp();p.xy=rot(.1)*p.xy;return p;}
    vec3 SR;float topD(vec3 q){vec3 p=srP(q);vec2 v=vec2(length(p.xz),p.y-.33);v.y=abs(v.y);
      float h=((v.y-.35)*.3131>v.x*.35?length(v-vec2(0.,.35)):length(v+vec2(.3131,0.))-.4696)-.014;h=max(h,.1-p.y);
      h=min(h,length(vec2(length(p.xy-vec2(0.,.41))-.068,p.z-.135))-.017);
      vec3 w=vec3(max(abs(p.x),abs(p.z)),p.y,min(abs(p.x),abs(p.z))*2.);
      float fin=smin(seg(w,vec3(.1,.24,0.),vec3(.235,.08,0.),.055,.045),seg(w,vec3(.235,.08,0.),vec3(.245,-.02,0.),.045,.03),.03)*.6,fl=9.,u=srUp();
      if(u>.02)fl=seg(p,vec3(0.,.07,0.),vec3(0.,.07-(.17+.03*sin(time*31.))*u,0.),.062,.012);
      SR=vec3(h,fin,fl);return min(h,min(fin,fl))*max(gT,.04);}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);vec3 p=srP(q);GLOSS=.8;
      vec3 red=mix(vec3(.55,.05,.1),vec3(1.,.36,.27),dif),c=mix(vec3(.5,.48,.62),vec3(1.,.98,.94),dif);
      if(SR.z<min(SR.x,SR.y)){EMIT=vec3(.5,.3,.05);return mix(vec3(1.,.95,.6),vec3(1.,.5,.1),smoothstep(.03,-.08,p.y));}
      if(SR.y<SR.x)return red;
      c=mix(c,red,smoothstep(.505,.515,p.y));c=mix(c,mix(vec3(.3,.3,.42),vec3(.72,.74,.84),dif),smoothstep(.155,.145,p.y));
      float w=length(p.xy-vec2(0.,.41));if(p.z>0.){c=mix(c,mix(vec3(.5,.3,.1),vec3(1.,.8,.35),dif),smoothstep(.09,.084,w));
        c=mix(c,mix(vec3(.05,.3,.6),vec3(.45,.88,1.),smoothstep(-.05,.05,p.y-.41-p.x)),smoothstep(.058,.052,w));}
      return c;}`},
sides:{name:"planet ring and moon",outside:1,k:"(.02+.35*(1.-gL))",fade:".02",code:`vec3 spR(vec3 q){q.y+=.36;q.xy=mat2(.985,.174,-.174,.985)*q.xy;q.yz=mat2(.98,-.199,.199,.98)*q.yz;return q;}
    vec3 spMoon(){float a=time*.45+.5;return vec3(cos(a),0.,sin(a))*mix(.75,1.5,gL);}
    float sideD(vec3 q){q=spR(q);float r=length(q.xz);
      float a=length(vec2(max(abs(r-mix(.72,1.24,gL))-.06*gL,0.),q.y))-.03*gL,b=length(vec2(max(abs(r-mix(.76,1.47,gL))-.085*gL,0.),q.y))-.03*gL;
      return min(min(a,b),length(q-spMoon()-vec3(0.,.05,0.))-.1*gL);}
    vec3 sideC(vec3 q,vec3 n,float dif){q=spR(q);vec3 m=q-spMoon()-vec3(0.,.05,0.);if(length(m)<.1*gL+.01){GLOSS=.35;return mix(vec3(.36,.34,.48),vec3(.97,.95,.9),dif)*(1.-.28*smoothstep(.5,.62,noise(m.xy*24.+3.)));}
      float r=length(q.xz),s=noise(vec2(r*34.,1.))*.6+noise(vec2(r*80.,4.))*.4;GLOSS=.6;
      vec3 c=mix(mix(vec3(.6,.28,.12),vec3(.92,.56,.26),dif),mix(vec3(.85,.55,.28),vec3(1.,.93,.7),dif),smoothstep(.3,.65,s));
      vec2 u=vec2(atan(q.z,q.x)*24.+time*.6,r*22.),id=floor(u);return c+.5*step(.9,hash(id))*smoothstep(.35,.1,length(u-id-.5))*smoothstep(.75,.9,abs(n.y));}`},
floating:{name:'little comet',code:`
    vec3 scP(vec3 q){vec3 p=(q-vec3(1.04,1.25+.035*sin(time*1.1),.25))/(gF+.001);p.xy=rot(.86)*p.xy;p.xz=rot(-.2)*p.xz;return p;}
    vec3 SC;float floatD(vec3 q){vec3 p=scP(q);float b=length(p-vec3(.35,0.,0.))-.62;if(b>.25)return b*gF;
      float w=.02*sin(p.x*9.-time*4.)*p.x;
      float ice=length(p)-.125,ion=seg(p,vec3(.04,.05,0.),vec3(.72,.18+w,0.),.05,.007);
      vec3 c=p;c.y+=.42*p.x*p.x-w;float dust=seg(vec3(c.xy,c.z*1.3),vec3(.03,-.015,0.),vec3(.6,.02,0.),.125,.01)*.75;
      SC=vec3(ice,ion,dust);return min(smin(ice,dust,.05),ion)*gF;}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 p=scP(q);GLOSS=.5;
      vec3 ice=mix(vec3(.42,.62,.85),vec3(.95,1.,1.),dif);ice=mix(ice,vec3(.5,.68,.88),.6*smoothstep(.55,.65,noise(p.xy*17.+4.)));
      if(SC.y<min(SC.x,SC.z)){EMIT=vec3(.02,.1,.16);return mix(vec3(.75,.97,1.),vec3(.16,.5,1.),smoothstep(.1,.8,p.x));}
      vec3 c=mix(vec3(1.,.97,.8),mix(vec3(1.,.78,.32),vec3(1.,.5,.3),smoothstep(.35,.7,p.x)),smoothstep(.05,.4,p.x))*mix(.8,1.,dif);
      vec2 u=p.xy*22.-vec2(time*2.,0.),id=floor(u);c+=.6*step(.8,hash(id))*smoothstep(.3,.1,length(u-id-.5));EMIT=vec3(.1,.06,.02);
      return mix(c,ice,smoothstep(.02,-.01,SC.x)*smoothstep(.12,.03,p.x));}`},
});

subject('cosmology',{name:'Cosmology',
// a black hole: a dark ball, a flat disc of hot gas, and the same gas seen bent up and over the top. As in real simulations the bent part follows the viewer, but only most of the way, so that no eye or mouth is ever painted on the gas
body:{name:'black hole',top:{move:[0,.16,0],size:.95},sides:{move:[0,.44,0],size:1},face:{move:[0,.22],size:1},shadow:.75,code:`
  #define COSBODY
  float plainD(vec3 q);
  const vec3 cbO=vec3(0.,.22,0.);
  vec3 cbV(vec3 q){q-=cbO;q.xz=rot(-yaw*.74)*q.xz;q.xy=rot(.1)*q.xy;return q;}
  vec3 cbF(vec3 q){q.y-=-.36+.44*gB;q.xz=rot(-yaw*.5)*q.xz;q.xy=rot(.1)*q.xy;return vec3(q.x,.98*q.y+.2*q.z,.98*q.z-.2*q.y);}   // flat in the plane of the disc
  float cbDisc(vec3 q){vec3 u=cbF(q);return length(vec2(max(abs(length(u.xz)-mix(.85,1.05,gB))-.13*gB,0.),u.y))-.035*gB;}
  float cbArch(vec3 v){float w=mix(.03,.1,smoothstep(-.7,.5,v.y));return length(vec2(max(abs(length(v.xy)-mix(.55,.88+w,gB))-w*gB,0.),v.z+.12))-.04*gB;}
  float shapeD(vec3 q,float d){vec3 v=cbV(q);float b=mix(d,length(q-cbO)-.88,gB),g=smin(cbDisc(q),cbArch(v),.16*gB);LIMB=step(g,b);return min(b,g);}
  vec3 cbHot(float x,float s){vec3 c=mix(vec3(1.,.97,.84),vec3(1.,.72,.24),smoothstep(0.,.45,x));c=mix(c,vec3(.95,.3,.05),smoothstep(.4,1.,x));return c*mix(.78,1.12,s);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){vec3 v=cbV(q),u=cbF(q);float a=cbDisc(q),b=cbArch(v),h=mix(plainD(q),length(q-cbO)-.88,gB);
    if(smin(a,b,.16*gB)>h){EMIT+=vec3(.5,.17,.03)*exp(-7.*abs(u.y))*.5;return col;}
    float k=smoothstep(-.06,.06,a-b),r1=length(u.xz),r2=length(v.xy),r=mix(r1,r2,k),x=mix((r1-.93)/.62,(r2-.86)/.34,k),t=a<b?atan(u.x,u.z):atan(v.x,v.y);
    float s=noise(vec2(r*42.,t*2.5+time*.9/r))*.6+noise(vec2(r*90.,t*5.+time*1.5/r))*.4;
    vec3 c=cbHot(x,s)*mix(1.12,.78,smoothstep(-1.,1.,v.x));GLOSS=0.;EMIT=c*.27;return c*.85;}`},
colour:{name:'black with a hot edge',glow:"1.5,.72,.28",ink:"1.,.88,.66",code:`GLOSS=.55;return mix(vec3(.008,.006,.02),vec3(.085,.06,.13),dif);`},
skin:{name:'spiral galaxy',allround:1,code:`
  vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
  #ifdef COSBODY
    vec3 c=vec3(0.,.2,.1),N=normalize(vec3(.12,.35,.93));float R=1.05;
  #define RI .75
  #else
    vec3 c=vec3(0.,-.52,.3),N=normalize(vec3(.14,.76,.62));float R=.8;
  #define RI .3
  #endif
    N.xz=rot(yaw*.7)*N.xz;
    // where the line of sight meets a tilted galaxy floating inside the body
    vec3 U=normalize(cross(vec3(0.,1.,0.),N)),V=cross(N,U);float s=dot(c-q,N)/min(dot(RD,N),-.2),seen=smoothstep(-.06,.08,s);s=max(s,0.);vec3 was=col;
    vec3 p=q+RD*s-c;vec2 g=vec2(dot(p,U),dot(p,V))/R;float r=length(g),a=atan(g.y,g.x)+time*.16;
    float in1=smoothstep(1.05,RI,r),arm=.5+.5*cos(2.*a+6.5*log(r+.12)),dust=noise(vec2(cos(a),sin(a))*r*13.+3.);
    col=mix(col,vec3(.05,.02,.16),.88*smoothstep(1.05,.35,r));
    arm=pow(arm,1.6)*in1;
    col+=arm*mix(vec3(.3,.5,1.),vec3(.75,.55,1.),smoothstep(.2,.8,r))*(.45+.75*dust);
    col+=vec3(1.,.4,.65)*.55*arm*smoothstep(.6,.95,noise(vec2(cos(a),sin(a))*r*22.+9.));
    col*=1.-.55*smoothstep(.3,.0,abs(cos(a+3.25*log(r+.12)-.55)))*in1*smoothstep(.12,.3,r);
    col+=vec3(1.,.86,.6)*(exp(-r*r*55.)*1.1+.4*exp(-r*7.));
    vec2 w=vec2(cos(a),sin(a))*r*26.,id=floor(w);col+=step(.82,hash(id))*smoothstep(.28,.05,length(w-id-.5))*smoothstep(1.1,.6,r);
    return mix(was,col,seen);}`},
sides:{name:'glowing gas disc',outside:1,k:'.02',fade:'.02',code:`
    vec3 csF(vec3 q){q.y+=.36;q.xz=rot(-yaw*.5)*q.xz;q.xy=rot(.1)*q.xy;return vec3(q.x,.98*q.y+.2*q.z,.98*q.z-.2*q.y);}
    // thick and hot inside, thin and ragged outside
    float sideD(vec3 q){vec3 u=csF(q);float r=length(u.xz),t=atan(u.x,u.z),o=.035*sin(3.*t+time*1.1)+.02*sin(7.*t+time*1.7),h=mix(.06,.012,clamp((r-1.15)/.4,0.,1.));
      return (length(vec2(max(abs(r-mix(.7,1.34+o*.5,gL))-(.17+o*.5)*gL,0.),u.y))-h*gL)*.85;}
    vec3 sideC(vec3 q,vec3 n,float dif){vec3 u=csF(q);float r=length(u.xz),t=atan(u.x,u.z),x=(r-.93)/.66;
      float s=noise(vec2(r*36.-t*1.2,t*2.5+time*.9/r))*.6+noise(vec2(r*80.-t*2.,t*5.+time*1.5/r))*.4;
      vec3 c=mix(vec3(1.,.98,.86),vec3(1.,.74,.26),smoothstep(.15,.5,x));c=mix(c,vec3(.98,.34,.05),smoothstep(.45,.8,x));c=mix(c,vec3(.62,.08,.03),smoothstep(.75,1.05,x)*.8);
      c*=mix(.72,1.15,smoothstep(.2,.75,s))*mix(1.12,.8,smoothstep(-1.,1.,u.x));GLOSS=0.;EMIT=c*.27;return c*.85;}`},
floating:{name:'tiny galaxies',code:`
    // a two-armed swirl, flat, with a round bright middle
    float cgOne(vec3 p){float b=length(p)-1.1;if(b>.5)return b;float r=length(p.xz),t=atan(p.z,p.x)+time*.35;
      float k=abs(fract(r*1.25-t/3.14159)-.5)*.8,w=.17*(1.-.75*r);
      float arm=max(length(vec2(max(.4-k-w,0.),p.y))-.055,r-1.);return smin(arm*.7,length(p*vec3(1.,1.3,1.))*.8-.2,.1);}
    vec3 CG;vec3 cgP(vec3 q,int k){vec3 p=k==0?(q-vec3(1.18,1.32+.03*sin(time*1.1),.1))/.34:k==1?(q-vec3(-1.27,1.1+.03*sin(time*1.3+2.),0.))/.22:(q-vec3(-.88,1.66+.03*sin(time+4.),-.1))/.14;
      p/=gF+.001;p.xy=rot(k==0?-.35:k==1?.5:-.1)*p.xy;p.yz=rot(k==0?-.95:k==1?-.8:-1.1)*p.yz;return p;}
    float floatD(vec3 q){CG=vec3(cgOne(cgP(q,0))*.34,cgOne(cgP(q,1))*.22,cgOne(cgP(q,2))*.14)*(gF+.001);return min(CG.x,min(CG.y,CG.z));}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 p=CG.x<min(CG.y,CG.z)?cgP(q,0):CG.y<CG.z?cgP(q,1):cgP(q,2);float r=length(p.xz);
      vec3 a=CG.x<min(CG.y,CG.z)?vec3(.36,.42,1.):CG.y<CG.z?vec3(.62,.36,1.):vec3(.15,.62,.95);
      vec3 c=mix(vec3(1.,.95,.74),a,smoothstep(.15,.5,r));c*=mix(.75,1.1,dif);vec2 u=p.xz*9.,id=floor(u);
      c+=.7*step(.72,hash(id))*smoothstep(.3,.1,length(u-id-.5));GLOSS=.3;EMIT=c*.16;return c;}`},
});

subject('physics',{name:'Physics',
body:{name:'living energy',top:{move:[0,.16,.05],size:.85},sides:{move:[0,.15,0],size:.9},face:{move:[0,.06],size:1},shadow:.6,code:`
  // a soft flame: the tongues are plain cones in a space that waves slowly, so they all curl together
  vec3 phW(vec3 q){q.x+=.15*sin(q.y*4.-time*2.1)*smoothstep(.45,1.2,q.y)+.1*sin(time*1.6-q.y*2.)*smoothstep(-.4,-1.,q.y);return q;}
  vec3 phT(float x,float y,float X,float Y){return mix(vec3(x,y,-.1),vec3(X,Y,-.12),.25+.75*gB);}   // tip of a tongue, which grows out of the body
  float shapeD(vec3 q,float d){vec3 p=phW(q);
    float b=(length((p-vec3(0.,.02,0.))/vec3(.94,.84,.84))-1.)*.84,r=.6+.4*gB,t=time*.45;
    b=smin(b,seg(p,vec3(0.,-.25,0.),vec3(0.,-.92,0.),.64,.06),.25);b=mix(d,b,gB);
    b=smin(b,seg(p,vec3(-.02,.42,-.1),phT(-.02,.42,-.02,1.55)-vec3(0.,0.,.2*gB),.6*r,.025),.16*gB);
    b=smin(b,seg(p,vec3(-.55,.05,-.1),phT(-.55,.05,-.74,1.16),.4*r,.025),.12*gB);
    b=smin(b,seg(p,vec3(.38,.4,-.16),phT(.38,.4,.56,1.26),.36*r,.02),.1*gB);
    b=smin(b,seg(p,vec3(.6,-.1,-.08),phT(.6,-.1,.94,.72),.38*r,.02),.1*gB);
    // two sparks that float off the tips
    float u=fract(t),v=fract(t+.55);
    b=min(b,length(p-vec3(-.7,1.12+.5*u,-.12))-.075*gB*sin(3.14*u));
    b=min(b,length(p-vec3(.64,1.22+.5*v,-.16))-.06*gB*sin(3.14*v));
    return mix(d,b*.8,smoothstep(0.,.1,gB));}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){float tip=smoothstep(.72,1.3,length(q.xy*vec2(1.,.92)-vec2(0.,.05)))*smoothstep(-.4,.3,q.y)+.8*smoothstep(-.5,-.95,q.y);
    col=mix(col,vec3(.3,.86,1.),.8*smoothstep(0.,.6,tip));EMIT+=vec3(.02,.12,.15)*tip;return mix(col,vec3(.88,1.,1.),.8*smoothstep(.45,1.,tip));}`},
colour:{name:"electric blue",glow:".45,.9,1.",code:`return mix(vec3(.0,.1,.55),vec3(.1,.56,1.),dif);`},
skin:{name:'lightning inside',allround:1,code:`
  // distance sideways from a jagged line that runs down the body; e is where it starts to lean out
  float plS(float y,float s){return (noise(vec2(y*4.5,s))-.5)*.34;}
  float plX(float y,float s){return plS(y,s)+(noise(vec2(y*13.,s+5.))-.5)*.13+(noise(vec2(y*31.,s+9.))-.5)*.05;}
  vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){vec3 side=normalize(cross(RD,vec3(0.,1.,0.)));float core=0.,halo=0.;
    col=mix(col,col*vec3(.4,.45,.68),.6);
    // four bolts at different depths, the far ones first: deeper means thinner, softer and bluer
    for(int k=0;k<4;k++){float i=float(k),t=floor(time*6.+i*.37),s=i*7.+mod(t,23.)*3.1;
      vec3 c=k==0?vec3(.0,0.,-.45):k==1?vec3(.8,0.,-.05):k==2?vec3(-.62,0.,.3):vec3(.36,0.,.5);
      vec3 p=q+RD*max(dot(c-q,RD),0.);float deep=clamp(length(p-q)/1.3,0.,1.),y=p.y,x=dot(p-c,side);
      float d=abs(x-plX(y,s)),pw=mix(1.,.5,deep)*(.5+.5*hash(vec2(t,i)));
      float y1=.0-.55*hash(vec2(s,1.)),g=hash(vec2(s,3.))>.5?1.:-1.;
      float d1=abs(x-plX(y1,s)-g*(y1-y)*.95-(plX(y,s+2.)-plX(y1,s+2.))*.8)+step(y1,y)*9.;
      float e=abs(x-plS(y,s)),e1=abs(x-plX(y1,s)-g*(y1-y)*.95)+step(y1,y)*9.,w=mix(.03,.013,deep),z=mix(.35,.05,deep);
      core=max(core,pw*max(smoothstep(w,w*z,d),.9*smoothstep(w*.65,w*.1,d1)*smoothstep(1.,.3,y1-y)));
      halo+=pw*(exp(-e*12.)+.5*exp(-e1*16.)*smoothstep(1.,.3,y1-y));}
    halo=min(halo,1.2);col=mix(col,vec3(1.,.8,.25),halo*.34);col+=vec3(.25,.25,.12)*halo;
    EMIT=vec3(1.,.8,.3)*core*.4;return mix(col,vec3(1.,.95,.55),min(core*1.4,1.));}`},
top:{name:"sparking magnet",k:".04",code:`float phBolt(vec3 p){float t=floor(time*9.);vec3 a=vec3(-.25,.34,0.),e=vec3(.25,.34,0.),b=vec3(-.1,.34+.16*(hash(vec2(t,1.))-.2),.05*hash(vec2(t,5.))),c=vec3(.09,.34+.16*(hash(vec2(t,2.))-.2),-.04);
      return min(seg(p,a,b,.018,.024),min(seg(p,b,c,.024,.024),seg(p,c,e,.024,.018)));}
    vec3 phMg(vec3 q){vec3 p=q-vec3(.07*(1.-gT),1.09+.22*gT,0.);p.x-=sway*.4*(p.y+.3);p.xy=rot(-.14)*p.xy;return p/max(gT,.04);}
    float topD(vec3 q){vec3 p=phMg(q);float H=.25,x=p.y<0.?abs(length(p.xy)-.26):abs(abs(p.x)-.26);
      float d=length(max(vec3(x-.06,p.y-H,abs(p.z)-.06),0.))-.05;if(gT>.5)d=min(d,phBolt(p));return d*max(gT,.04);}
    vec3 topC(vec3 q,vec3 n,float dif){vec3 p=phMg(q);if(gT>.5&&phBolt(p)<.012){EMIT=vec3(.4,.35,.15);return vec3(1.,.97,.6);}
      vec3 c=mix(vec3(.5,.02,.08),vec3(1.,.2,.2),dif),s=mix(vec3(.38,.42,.52),vec3(.98,.99,1.),smoothstep(.1,.9,dif));
      c=mix(c,mix(vec3(.2,.02,.06),vec3(.45,.05,.1),dif),smoothstep(.07,.082,p.y));c=mix(c,s,smoothstep(.098,.11,p.y));
      EMIT=vec3(.3,.26,.08)*smoothstep(.2,.32,p.y)*(.6+.4*hash(vec2(floor(time*9.),3.)));return c;}`},
floating:{name:'falling apple',code:`
    // it grows at the top, drops, bounces three times, rests, shrinks and starts again: x is the height, y the size, z the squash
    vec3 paAt(){float t=mod(time,4.),g=min(smoothstep(0.,.4,t),smoothstep(3.9,3.55,t)),H=2.25,u=t-.55,y=H,T=.72,k=2.*H/(T*T),v=0.;
      if(u>0.)y=H-.5*k*u*u;u-=T;if(u>0.){v=T*.52;y=.5*k*u*(2.*v-u);u-=2.*v;}if(u>0.){v=T*.27;y=.5*k*u*(2.*v-u);u-=2.*v;}if(u>0.){v=T*.12;y=.5*k*u*(2.*v-u);u-=2.*v;}if(u>0.)y=0.;
      return vec3(max(y,0.),g,t>1.1&&t<3.?.2*smoothstep(.16,0.,y):0.);}
    vec3 paP(vec3 q){vec3 a=paAt();float s=.165*a.y*gF+.001;vec3 p=(q-vec3(1.46,FLOOR+s*.8*(1.-a.z)+a.x,0.))/s;p.y/=1.-a.z;p.xz*=1.+.4*a.z;p.xy=rot(.16)*p.xy;return p;}
    vec3 PA;float floatD(vec3 q){vec3 p=paP(q);float s=.165*paAt().y*gF+.001,b=length(p)-1.7;if(b>.8)return b*s*.8;
      float r=length(p.xz)*(1.-.13*p.y);PA.x=(length(vec2(r-.34,p.y*.84))-.66)*.85;
      PA.y=seg(p,vec3(0.,.4,0.),vec3(.1,1.06,0.),.05,.075);vec3 l=p-vec3(.42,1.0,0.);l.xy=rot(.45)*l.xy;l.y+=.5*l.x*l.x;PA.z=(length(l/vec3(.36,.07,.19))-1.)*.07;
      return min(PA.x,min(PA.y,PA.z))*s*.8;}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 p=paP(q);if(PA.z<min(PA.x,PA.y))return mix(vec3(.05,.35,.08),vec3(.5,.9,.25),dif);if(PA.y<PA.x){GLOSS=.3;return mix(vec3(.22,.1,.05),vec3(.55,.32,.16),dif);}
      vec3 c=mix(vec3(.5,.0,.06),vec3(.98,.13,.12),dif);float a=atan(p.x,p.z);c=mix(c,vec3(1.,.72,.25),.45*smoothstep(.25,.75,p.y+.25*noise(vec2(a*5.,p.y*2.)))*smoothstep(.25,.6,length(p.xz)+.1));
      c=mix(c,vec3(.45,.5,.12),.8*smoothstep(.3,.08,length(p.xz))*step(0.,p.y));return c+.14*step(.86,hash(floor(vec2(a*9.,p.y*9.))))*smoothstep(.3,.1,length(fract(vec2(a*9.,p.y*9.))-.5));}`},
});

subject('chemistry',{name:'Chemistry',
body:{name:'round flask',top:{move:[0,.37,0],size:.86},sides:{move:[0,0,0],size:.98},face:{move:[0,-.1],size:.96},shadow:.9,code:`
  // the liquid surface leans with the pet and always tips a little towards you, so you see its top
  float cmLev(vec3 q){return .5-.085*dot(q.xz,-RD.xz)+q.x*(.07*sin(time*1.6)-sway*.5)+.012*sin(q.x*9.+time*3.);}
  float shapeD(vec3 q,float d){
    float h=mix(d,length(q-vec3(0.,-.12,0.))-.94,gB),r=length(q.xz),y=mix(.66,1.27,gB);
    float k=max(r-.27,abs(q.y-.5)-(y-.5));h=smin(h,k,.2*gB+.02);
    return min(h,length(vec2(r-.285*gB,q.y-y))-.07*gB);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    float v=max(dot(n,-RD),0.),x=dot(n,normalize(vec3(-RD.z,0.,RD.x))),y=cmLev(q);vec3 c=q-vec3(0.,-.12,0.),b=q-RD*2.*min(dot(c,RD),0.);
    vec3 glass=mix(vec3(.44,.6,.76),vec3(.8,.91,.97),dif),o=col;
    float up=smoothstep(-.006,.006,q.y-y),back=smoothstep(.01,-.01,b.y-cmLev(b))*step(q.y,.8);
    vec3 air=mix(glass,vec3(1.,.72,.3),.16+.1*smoothstep(1.,.5,q.y));air=mix(air,mix(vec3(1.,.6,.14),vec3(1.,.86,.46),smoothstep(-.3,.5,dot(b.xz,RD.xz))),back);
    o=mix(o,air,up);o=mix(o,vec3(1.,.95,.75),.85*smoothstep(.02,.008,abs(q.y-y))*smoothstep(.25,.4,v));
    // thick glass wall: a pale rim with a dark line where the liquid starts
    o=mix(o,mix(vec3(.66,.2,.02),vec3(.5,.62,.74),up),mix(.55,.8,up)*smoothstep(.07,.0,abs(v-.42)));
    o=mix(o,glass,.85*smoothstep(.4,.3,v));
    o=mix(o,vec3(1.),.6*smoothstep(.05,.02,abs(length(vec2(x+.1,n.y-.05))-.76))*smoothstep(-.35,-.5,x)*smoothstep(-.35,-.1,n.y)*smoothstep(.62,.35,n.y));
    return o;}`},
colour:{name:"reaction orange",glow:"1.,.85,.5",code:`vec3 c=mix(vec3(.72,.2,.0),vec3(1.,.58,.1),dif);vec2 v=wrap(q)*6.;v.y-=time*.7;vec2 id=floor(v);float h=hash(id);
    float d=length(v-id-vec2(.3+.4*h,.3+.4*hash(id+4.)))-.1-.16*h;
    float s=length(v-id-vec2(.3+.4*h,.3+.4*hash(id+4.))+vec2(.05,-.07))-.025-.05*h;
    return c+step(.76,h)*smoothstep(.1,-.5,q.y)*(vec3(.3,.28,.16)*(.8*smoothstep(.05,.0,abs(d))+.4*smoothstep(.02,-.04,d))+vec3(.2,.35,.5)*smoothstep(.03,-.02,s));`},
skin:{name:"fizzing bubbles",allround:1,code:`vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
    // real little spheres inside the body: walk inwards from the back to the front and draw every bubble on the way
    vec3 c=col,last=vec3(99.),side=normalize(vec3(-RD.z,0.,RD.x));const float S=.27;
    for(int k=8;k>=0;k--){vec3 u=(q+RD*(.03+.1*float(k)))/S;vec2 l=floor(u.xz);float w=hash(l+.3),up=time*(.5+w)+w*9.;vec3 id=vec3(l.x,floor(u.y-up),l.y);
      if(id==last)continue;last=id;float h=hash(id.xy*1.7+id.z*5.3),h2=hash(id.zy*2.3+id.x*3.1);if(h>.62)continue;
      float r=.16+.26*h2*h2;vec3 m=id+.5+(vec3(h*2.,h2,fract(h2*7.))-.5)*(1.-2.*r);m.y+=up;vec3 e=m*S-q;float a=dot(e,RD);if(a<0.)continue;
      vec3 z=(RD*a-e)/(r*S);vec2 o=vec2(dot(z,side),z.y);float d=length(o),fade=exp(-a*1.5),in1=smoothstep(1.,.9,d);
      c=mix(c,c*.8,.5*in1*fade);c=mix(c,mix(col,vec3(1.,.99,.9),.75),in1*fade*(.2+.8*smoothstep(.62,.95,d)*(.5+.5*smoothstep(.6,-.8,o.y-o.x*.5))));
      c=mix(c,vec3(1.),.95*fade*smoothstep(.3,.16,length(o-vec2(-.38,.42))));}
    return c;}`},
top:{name:"popping cork",k:".05",code:`vec3 cmCM;   // cork, foam, and the height inside the cork
    float topD(vec3 q){float g=max(gT,.04),t=time*2.2,j=max(sin(t),0.);vec3 p=(q-vec3(0.,.95,0.))/g;p.x-=sway*.3*max(p.y,0.);
      vec3 c=p-vec3(.03*j,.27+.2*j*j,0.);c.xy=rot(.1+.16*j*cos(t*1.5))*c.xy;float r=length(c.xz);
      float co=max((r-.2-.2*c.y)*.97,abs(c.y)-.15)-.025;
      float n=7.,a=atan(p.z,p.x),id=floor(a/6.2832*n+.5);a-=id*6.2832/n;float l=length(p.xz),h=hash(vec2(id+3.,2.)),w=.02*sin(time*3.+id*2.);
      vec3 f=vec3(l*cos(a),p.y,l*sin(a));float fo=length(f-vec3(.27,.05+.05*h,0.))-.12-.03*h-w;fo=smin(fo,length(p-vec3(0.,.04,0.))-.24,.04);
      fo=smin(fo,length(vec3(f.xy,abs(f.z))-vec3(.345,-.05-.06*h,.1))-.085-.02*h+w,.025);fo=smin(fo,length(f-vec3(.38,-.15-.07*h,0.))-.03-.05*h,.03);
      float y=fract(t/6.2832);if(y<.5)fo=min(fo,length(f-vec3(.2+.5*y,.12+1.5*y-2.6*y*y*(1.+h*.4),0.))-.05*smoothstep(.5,.3,y)*step(.35,h));
      cmCM=vec3(co*g,fo*g,c.y);return min(co,fo)*g*.95;}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);
      if(cmCM.x<cmCM.y){GLOSS=.15;vec3 c=mix(vec3(.45,.24,.1),vec3(.93,.7,.42),dif);vec2 u=vec2(atan(q.x,q.z)*.25+cmCM.z*.1,cmCM.z)*34.;c*=1.-.3*smoothstep(.62,.74,noise(u))-.12*smoothstep(.6,.7,noise(u*2.3+4.));return c;}
      GLOSS=.6;vec3 c=mix(vec3(.9,.6,.3),vec3(1.,.985,.9),smoothstep(.1,.72,dif));return c;}`},
sides:{name:"bubbling flasks",k:".03",fade:".03",code:`vec3 cmFl(vec3 q){vec3 p=vec3(abs(q.x)-mix(.95,1.23,gL),q.y+.36,q.z-.2)/max(1.28*gL,.05);p.xy=rot(.16)*p.xy;return p;}
    float cmBub(vec3 p){float d=9.;for(int i=0;i<3;i++){float h=fract(time*.35+float(i)/3.);d=min(d,length(p-vec3(.05*sin(time*2.+float(i)*2.),.52+.42*h,0.))-(.03+.035*h)*smoothstep(1.,.85,h));}return d;}
    float sideD(vec3 q){vec3 p=cmFl(q);float d=max(seg(p,vec3(0.,-.1,0.),vec3(0.,.24,0.),.27,.07),-.24-p.y);d=smin(d,seg(p,vec3(0.,.2,0.),vec3(0.,.42,0.),.07,.07),.04);
      d=min(d,length(vec2(length(p.xz)-.075,p.y-.46))-.03);if(gL>.6)d=min(d,cmBub(p));return d*max(1.28*gL,.05)*.95;}
    vec3 sideC(vec3 q,vec3 n,float dif){vec3 p=cmFl(q);bool L=q.x<0.;vec3 a=L?vec3(.1,.55,.12):vec3(.28,.12,.62),b=L?vec3(.55,1.,.25):vec3(.72,.5,1.);
      if(gL>.6&&cmBub(p)<.012)return mix(b,vec3(1.),.45);float y=.06+.02*sin(p.x*14.+time*3.);
      vec3 glass=mix(vec3(.6,.74,.84),vec3(.95,1.,1.),dif),c=mix(a,b,smoothstep(.1,.9,dif));vec2 u=vec2(p.x*9.,p.y*9.-time*1.4),id=floor(u);float h=hash(id);
      c=mix(c,vec3(1.),.6*step(.5,h)*smoothstep(.06,.02,abs(length(u-id-.5)-.12-.15*h)));c=mix(c,glass,smoothstep(y-.008,y+.008,p.y));
      c=mix(c,vec3(1.),.8*smoothstep(.018,.008,abs(p.y-y))*.8);float tick=smoothstep(.012,.005,abs(fract(p.y*9.)-.5)/9.)*step(.02,p.x)*step(p.x,.12)*step(p.y,.02);
      return mix(c,vec3(1.),.75*tick*step(0.,n.z));}`},
floating:{name:"water molecules",code:`vec3 cmW(vec3 q,out float s){float l=q.x<0.?-1.:1.;s=(l>0.?1.12:.84)*gF+.001;
      vec3 p=q-(l>0.?vec3(1.2,1.36+.05*sin(time*1.3),.15):vec3(-1.2,1.16+.05*sin(time*1.1+2.),.1));p.xz=rot(.25*sin(time*.7+l))*p.xz;p.xy=rot(l*.3+.16*sin(time*.9+l))*p.xy;return p/s;}
    float floatD(vec3 q){float s;vec3 p=cmW(q,s);float b=length(p+vec3(0.,.08,0.))-.48;if(b>.25)return b*s;vec3 a=vec3(abs(p.x),p.y,p.z);
      return min(length(p)-.2,min(length(a-vec3(.285,-.225,0.))-.125,seg(a,vec3(0.),vec3(.285,-.225,0.),.045,.045)))*s;}
    vec3 floatC(vec3 q,vec3 n,float dif){float s;vec3 p=cmW(q,s);vec3 a=vec3(abs(p.x),p.y,p.z);
      float o=length(p)-.2,h=length(a-vec3(.285,-.225,0.))-.125,k=seg(a,vec3(0.),vec3(.285,-.225,0.),.045,.045);if(h<min(o,k))return mix(vec3(.6,.68,.8),vec3(1.),dif);if(k<o)return mix(vec3(.4,.44,.52),vec3(.86,.9,.95),dif);
      vec3 c=mix(vec3(.6,.03,.08),vec3(1.,.32,.27),dif);if(p.z<0.)return c;
      vec2 e=vec2(abs(p.x)-.07,p.y-.03);c=mix(c,vec3(1.),smoothstep(.008,-.008,length(e)-.05));c=mix(c,vec3(.07,.1,.16),smoothstep(.008,-.008,length(e-vec2(-.008*sign(p.x),-.004))-.028));
      return mix(c,vec3(.25,.0,.05),smoothstep(.014,.006,abs(p.y+.07-5.*p.x*p.x))*step(abs(p.x),.05));}`},
});

subject('engineering',{name:'Engineering',
body:{name:'tower being built',top:{move:[0,.29,0],size:1},sides:{move:[0,-.06,0],size:.98},face:{move:[0,.02],size:.95},shadow:.85,code:`
  float plainD(vec3 q);
  float egBox(vec3 p,vec3 b,float r){vec3 a=abs(p)-b+r;return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-r;}
  vec2 egEG;   // walls, steel frame
  float shapeD(vec3 q,float d){
    float w=egBox(q-vec3(0.,-.25,0.),vec3(.85,.88,.75),.27);               // main floors
    w=smin(w,egBox(q-vec3(0.,.8,0.),vec3(.57,.26*gB+.05,.5),.16),.05);     // core of the next floors
    float h=mix(d,w,gB);
    vec2 e=vec2(.7,.58)*mix(.6,1.,smoothstep(.2,.8,gB)),o=abs(q.xz)-e;vec3 a=vec3(o.x,q.y-.62,o.y);float up=.37*gB;
    h=min(h,egBox(q-vec3(0.,-.99,0.),vec3(.95,.12,.85)*mix(.8,1.,gB),.05)+.1*(1.-gB));   // pavement step
    h=min(h,egBox(q-vec3(0.,.62,0.),vec3(.9,.05,.8)*mix(.7,1.,gB),.03)+.06*(1.-gB));     // edge of the floor slab
    float f=egBox(a-vec3(0.,up*.5,0.),vec3(.045,up*.5+.05,.045),.015);f=min(f,max(abs(max(o.x,o.y)),abs(q.y-.62-up))-.042);
    egEG=vec2(h,f+.1*(1.-smoothstep(.2,.6,gB)));return min(egEG.x,egEG.y);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    shapeD(q,plainD(q));
    if(egEG.y<egEG.x){GLOSS=.5;return mix(vec3(.5,.13,.05),vec3(1.,.46,.2),dif);}
    if(abs(q.y+.99)<.13&&q.y>-1.2||abs(q.y-.62)<.06)return mix(vec3(.3,.34,.4),vec3(.88,.9,.9),dif);
    if(n.y>.6)return col*.9;
    // lit rooms: each window looks into a little box behind the wall
    bool front=abs(n.z)>abs(n.x);vec2 u=front?q.xy:vec2(q.z*sign(n.x)*-1.,q.y);vec3 r=front?vec3(RD.x*sign(n.z),RD.y,-RD.z*sign(n.z)):vec3(RD.z*-sign(n.x),RD.y,-RD.x*sign(n.x));
    if(front)u.x*=sign(n.z);r.z=max(r.z,.15);const float S=.27;vec2 k=vec2(u.x/S,(u.y+.72)/S),id=floor(k+.5),c=(k-id)*S;
    float lim=u.y>.6?.38:front?.68:.5,show=step(abs(id.x)*S+.1,lim)*step(u.y,1.07)*step(-.86,u.y)*step(.1,abs(id.y-5.));
    if(front&&n.z>0.)show*=step(.05,ell(id*S-vec2(0.,.72+.13),vec2(.6,.36)));
    vec2 wb=abs(c)-vec2(.085,.09);float d=length(max(wb,0.))+min(max(wb.x,wb.y),0.)-.012;
    if(show<.5)return col;
    vec3 t=vec3((.11*sign(r.x)-c.x)/(abs(r.x)<.001?.001:r.x),(.115*sign(r.y)-c.y)/(abs(r.y)<.001?.001:r.y),.2/r.z);float m=min(t.x,min(t.y,t.z));vec3 h=vec3(c,0.)+r*m;
    float ha=hash(id+(front?0.:7.)),on=smoothstep(.2,.26,ha+.12*sin(time*.5+ha*40.));
    vec3 room=m==t.z?vec3(1.,.8,.4):m==t.y?(r.y>0.?vec3(1.,.93,.66):vec3(.62,.34,.14)):vec3(.9,.58,.24);
    if(m==t.z){room*=1.-.35*smoothstep(.05,.11,abs(h.x));float s=floor(ha*9.);if(s>5.)room=mix(room,vec3(.45,.22,.2),smoothstep(.006,-.006,min(length(h.xy-vec2(.02,-.02))-.032,ell(h.xy-vec2(.02,-.12),vec2(.055,.075)))));}
    vec3 dark=mix(vec3(.1,.17,.27),vec3(.3,.45,.6),smoothstep(-.1,.1,c.x+c.y));
    float in1=smoothstep(.006,-.006,d);room=mix(dark,room,on);
    room=mix(room,vec3(.25,.28,.34),.9*smoothstep(.01,.004,abs(c.x)));
    vec3 o=mix(col,mix(vec3(.3,.34,.42),vec3(.96,.97,.98),dif),smoothstep(.03,.022,d));
    o=mix(o,room*mix(.75,1.,dif),in1);EMIT=mix(EMIT,vec3(.1,.06,.01)*on,in1);GLOSS=mix(GLOSS,.35,in1);return o;}`},
colour:{name:"brushed steel",glow:".85,.95,1.",code:`return mix(vec3(.2,.26,.34),vec3(.7,.78,.84),dif);`},
skin:{name:"riveted plates",allround:1,code:`vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
    vec2 v=wrap(q)*vec2(2.55,2.9)+vec2(0.,.45);float row=floor(v.y);v.x+=.5*mod(row,2.);vec2 id=floor(v),c=v-id,e=min(c,1.-c)/vec2(2.55,2.9);float h=hash(id+4.);
    vec3 o=col*(.9+.18*h)*(1.+.07*(noise(vec2(wrap(q).x*3.,q.y*90.))-.5));
    float d=min(e.x,e.y);o*=1.-.5*smoothstep(.014,.004,d);                                     // seam
    vec2 l=vec2(c.x<.5?1.:-1.,c.y<.5?1.:-1.);bool sx=e.x<e.y;float li=sx?l.x:-l.y;o=mix(o,li>0.?vec3(1.):col*.35,(li>0.?.45:.3)*smoothstep(.008,.0,abs(d-.02)));   // bevel
    vec2 g=c*vec2(6.,4.);vec2 gi=floor(g),gc=(g-gi-.5)/vec2(6.*2.55,4.*2.9);float edge=(gi.x<.5||gi.x>4.5||gi.y<.5||gi.y>2.5)?1.:0.;
    float r=length(gc);o=mix(o,col*.42,.7*edge*smoothstep(.03,.018,length(gc+vec2(-.004,.008))));
    o=mix(o,mix(col,vec3(1.),.3),edge*smoothstep(.021,.016,r));return mix(o,vec3(1.),.75*edge*smoothstep(.011,.004,length(gc+vec2(.006,-.007))));}`},
top:{name:"hard hat",k:".03",code:`vec3 egH(vec3 q){vec3 p=(q-vec3(0.,.86,0.))/max(gT,.04);p.x-=sway*.15*p.y;p.yz=rot(.09)*p.yz;p.xy=rot(-.07)*p.xy;return p;}
    float topD(vec3 q){vec3 p=egH(q);float dome=(length(p/vec3(.5,.43,.53))-1.)*.43,x=abs(p.x);
      float rib=max(dome-.035,min(x-.055,abs(x-.24)-.025));dome=max(smin(dome,rib,.02),-p.y);
      vec2 o=vec2(length(vec2(p.x,(p.z-.07)*.9))-.57,abs(p.y+.05*p.z-.01)-.012);float brim=length(max(o,0.))+min(max(o.x,o.y),0.)-.02;
      return smin(dome,brim,.05)*max(gT,.04)*.9;}
    vec3 topC(vec3 q,vec3 n,float dif){vec3 p=egH(q);vec3 c=mix(vec3(.8,.42,.0),vec3(1.,.85,.16),dif);
      vec2 b=vec2(p.x,p.y-.17);if(p.z>0.){float d=length(b)-.088;c=mix(c,vec3(1.)*mix(.7,1.,dif),smoothstep(.006,-.006,d));
        float a=atan(b.y,b.x),g=length(b)-.05-.012*smoothstep(-.3,.3,sin(a*8.));c=mix(c,vec3(.2,.3,.42),smoothstep(.006,-.006,max(g,.022-length(b))));}
      return c;}`},
sides:{name:"turning gears",k:".01",fade:".015",code:`// two gears each side: 12 and 8 teeth, same tooth size, so they really mesh
    const vec2 egEA=vec2(1.24,-.5),egEB=vec2(1.205,.035);
    float egGear(vec3 p,float R,float n,float a){float r=length(p.xy),t=atan(p.y,p.x)-a,w=6.2832/n;t-=w*floor(t/w+.5);vec2 s=r*vec2(cos(t),sin(t));
      vec2 b=vec2(abs(s.x-R)-.055,abs(s.y)-.052+.3*(s.x-R));float d=min(r-R+.035,length(max(b,0.))+min(max(b.x,b.y),0.)-.008);
      d=max(d,R*.52-r);d=min(d,r-R*.27);float sp=mod(atan(p.y,p.x)-a+.5236,1.0472)-.5236;d=min(d,max(abs(r*sin(sp))-.035,r-R*.7));
      vec2 o=vec2(d,abs(p.z)-.065);return length(max(o+.015,0.))+min(max(o.x,o.y)+.015,0.)-.015;}
    vec2 egG(vec3 q){float g=max(gL,.03),x=abs(q.x)+.45*(1.-gL),a=time*.5,f=atan(egEB.y-egEA.y,egEB.x-egEA.x);vec3 p=vec3(x,q.y,q.z-.16);
      return vec2(egGear(vec3((p.xy-egEA)/g,p.z/g),.32,12.,a),egGear(vec3((p.xy-egEB)/g,p.z/g),.213,8.,f+3.14159-(a-f)*1.5+.3927))*g;}
    float sideD(vec3 q){float b=length(vec3(abs(q.x)+.45*(1.-gL)-1.23,q.y+.22,q.z-.16))-.72;if(b>.25)return b;vec2 d=egG(q);return min(d.x,d.y)*.9;}
    vec3 sideC(vec3 q,vec3 n,float dif){vec2 d=egG(q);vec2 c=vec2(abs(q.x)+.45*(1.-gL),q.y)-(d.x<d.y?egEA:egEB);float r=length(c),R=d.x<d.y?.32:.213;
      vec3 o=d.x<d.y?mix(vec3(.5,.27,.05),vec3(1.,.8,.34),dif):mix(vec3(.5,.13,.05),vec3(1.,.47,.22),dif);
      o*=1.-.25*smoothstep(.012,.0,abs(r-R*.72));return mix(o,mix(vec3(.25,.3,.36),vec3(.85,.9,.95),dif),smoothstep(.006,-.006,r-R*.15));}`},
floating:{name:"little crane",code:`vec4 egEC;   // yellow frame, cable and hook, steel beam, block
    float egLat(vec2 p,float w,float s){float y=abs(fract(p.y/s)-.5)*2.;return min(abs(abs(p.x)-w),abs(p.x-w*(y*2.-1.))*.62)-.014;}
    vec3 egJ(vec3 q){vec3 p=q-vec3(1.22,1.84*gF-1.05*(1.-gF),-.62);p.xz=rot(.16*sin(time*.45)-.12)*p.xz;return p;}
    float floatD(vec3 q){vec3 m=q-vec3(1.22,0.,-.62),j=egJ(q);float top=1.84*gF-1.05*(1.-gF);
      vec2 a=vec2(m.x,m.z);if(abs(a.y)>abs(a.x))a=a.yx;
      float f=max(max(egLat(vec2(m.x,m.y),.07,.2),abs(m.z)-.05),abs(m.y-(top-1.05)*.5)-(top+1.05)*.5);
      float jl=2.44*gF;f=min(f,max(max(egLat(vec2(j.y,j.x),.06,.2),abs(j.z)-.045),abs(j.x+jl*.5-.12)-jl*.5-.1));
      f=min(f,seg(j,vec3(0.,0.,0.),vec3(0.,.12*gF,0.),.03,.02));f=min(f,seg(j,vec3(0.,.12*gF,0.),vec3(-1.3*gF,.06,0.),.01,.01));
      float l=(.46+.13*sin(time*.7))*gF;vec3 h=j-vec3(-2.44*gF,0.,0.)-vec3(-.0,-l,0.);
      float c=max(length(j.xz-vec2(-2.44*gF,0.))-.012,abs(j.y+l*.5)-l*.5);c=min(c,seg(h,vec3(0.,0.,0.),vec3(0.,.09,0.),.035,.03));
      h.y+=.17;h.xz=rot(time*.4)*h.xz;c=min(c,seg(vec3(abs(h.x),h.yz),vec3(0.,.16,0.),vec3(.2,.05,0.),.01,.01));
      vec2 i=vec2(abs(h.y)-.045,abs(h.z));float be=max(min(max(abs(i.x)-.012,i.y-.05),max(i.x,i.y-.012)),abs(h.x)-.235)-.006;
      vec3 w=abs(j-vec3(.15*gF,-.08,0.))-vec3(.07,.09,.07)*gF;float bl=length(max(w,0.))+min(max(w.x,max(w.y,w.z)),0.)-.015;
      egEC=vec4(f,c,be,bl);return min(min(f,c),min(be,bl));}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);float m=min(min(egEC.x,egEC.y),min(egEC.z,egEC.w));
      if(m==egEC.z)return mix(vec3(.5,.13,.05),vec3(1.,.46,.2),dif);if(m==egEC.y||m==egEC.w){GLOSS=.5;return mix(vec3(.16,.19,.25),vec3(.5,.56,.64),dif);}
      return mix(vec3(.72,.38,.0),vec3(1.,.84,.18),dif);}`},
});

subject('psychology',{name:'Psychology',
body:{name:'big soft mind',top:{move:[0,.16,0],size:1.05},sides:{move:[0,.34,.06],size:1.05},face:{move:[0,.06],size:1},shadow:.95,code:`
  // the folds of the mind: soft winding grooves, the same on both halves, and none near the face
  float pyG(vec3 q){vec3 p=(vec3(abs(q.x),q.yz)-vec3(.42,.38,-.02))/vec3(.66,.67,.88);p*=5.4/max(length(p),.2);p+=.7*sin(p.yzx*.8+1.);return dot(sin(p),cos(p.yzx));}
  float pyM(vec3 q){float a=length((q.xy-vec2(0.,.1))/vec2(.7,.47))-1.;return max(smoothstep(.0,.3,a),smoothstep(.4,.1,q.z))*smoothstep(-.3,-.08,q.y);}
  float shapeD(vec3 q,float d){
    vec3 a=vec3(sqrt(q.x*q.x+.07*smoothstep(-.1,.5,q.z)*smoothstep(.85,.45,q.y)),q.yz);float h=(length((a-vec3(.45,.4,-.02))/vec3(.67,.68,.88))-1.)*.67;
    h=smin(h,(length((q-vec3(0.,.1,.1))/vec3(.9,.66,.86))-1.)*.66,.26);
    if(h<.2){float s=pyG(q);h+=(.06*exp(-7.*s*s)-.02)*pyM(q)*smoothstep(.3,1.,gB);}
    h=smin(h,(length((q-vec3(0.,-.62,0.))/vec3(1.,.52,.9))-1.)*.52,.34);
    return mix(d,h*.78,gB);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    float s=abs(pyG(q)),m=pyM(q)*smoothstep(.2,.9,gB);col=mix(col,mix(vec3(.4,.28,.62),vec3(.64,.52,.87),dif),.85*exp(-9.*s*s)*m);
    col=mix(col,vec3(.97,.92,1.),.3*smoothstep(.4,1.1,s)*m*dif);
    return mix(col,mix(vec3(.36,.25,.58),vec3(.58,.46,.82),dif),.85*smoothstep(.07,.0,abs(q.x))*smoothstep(.68,.8,q.y));}`},
colour:{name:"misty lilac",glow:"1.,.9,1.",code:`return mix(vec3(.44,.34,.64),vec3(.86,.79,.99),dif);`},
skin:{name:"inkblot belly",code:`vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
    vec2 i=f-n.xy*.12;i.x=abs(i.x);vec2 c=(i-vec2(0.,-.6))/vec2(.66,.3);
    float t=time*.16,b=noise(i*5.+vec2(t,-t*.7))*.6+noise(i*11.+vec2(-t,t*1.3)+7.)*.4;
    float d=b*.95+.62-.8*length(c)+.12*smoothstep(.14,.0,i.x);
    vec3 ink=vec3(.17,.09,.33);
    return mix(mix(col,ink,.28*smoothstep(.3,.5,d)),ink,.92*smoothstep(.48,.51,d));}`},
sides:{name:"two moods",k:".09",fade:".05",code:`// a glad face and a sad face leaning out of the same mind
    vec3 pyS(vec3 q){float l=q.x<0.?-1.:1.,t=time*1.3+(l>0.?1.6:0.);vec3 p=q-vec3(l*mix(.6,1.17,gL),.02+.04*sin(t),.12);p.xy=rot(l*(.28+.06*sin(t)))*p.xy;return p/max(gL,.05);}
    float sideD(vec3 q){vec3 p=pyS(q);float b=length(p+vec3(0.,.08,0.))-.52;if(b>.25)return b*max(gL,.05);return smin(length(p/vec3(.95,1.,.9))-.34,length(p-vec3(0.,-.16,0.))-.29,.1)*max(gL,.05)*.9;}
    vec3 sideC(vec3 q,vec3 n,float dif){vec3 p=pyS(q);bool L=q.x<0.;
      vec3 c=L?mix(vec3(.74,.46,.66),vec3(1.,.86,.95),dif):mix(vec3(.25,.2,.5),vec3(.58,.56,.92),dif);if(p.z<0.)return c;
      vec3 ink=vec3(.17,.09,.33);vec2 f=vec2(p.x+(L?.05:-.05),p.y),e=vec2(abs(f.x)-.115,f.y-.06);
      if(L){c=mix(c,ink,smoothstep(.014,.006,abs(length(e+vec2(0.,.02))-.055))*smoothstep(-.02,.0,e.y+.01));          // laughing eyes
        float m=max(length(f-vec2(0.,-.07))-.085,f.y+.07);c=mix(c,ink,smoothstep(.006,-.006,m));c=mix(c,vec3(1.,.5,.62),smoothstep(.006,-.006,max(m+.006,.05-length(f-vec2(0.,-.07)))*1.)*step(f.y,-.115));
        return mix(c,vec3(1.,.42,.55),.4*smoothstep(.06,.02,length(vec2(abs(f.x)-.2,f.y+.04))));}
      c=mix(c,vec3(1.),smoothstep(.006,-.006,ell(e,vec2(.066,.075))));c=mix(c,ink,smoothstep(.006,-.006,length(e-vec2(0.,-.022))-.04));c=mix(c,vec3(1.),smoothstep(.006,-.004,length(e-vec2(-.014,-.006))-.012));
      c=mix(c,ink,smoothstep(.014,.006,abs(e.y-.1+.35*abs(f.x)-.02))*step(abs(e.x),.06));
      c=mix(c,ink,smoothstep(.014,.006,abs(f.y+.13+5.*f.x*f.x))*step(abs(f.x),.065));
      vec2 w=f-vec2(.135,-.06-.1*fract(time*.3));float dr=length(w)-.024;dr=min(dr,max(abs(w.x)-.024+.5*w.y,-w.y)*.8);return mix(c,vec3(.75,.93,1.),smoothstep(.005,-.005,dr));}`},
floating:{name:"thought cloud",code:`vec3 pyP(vec3 q){return (q-vec3(1.06,1.5+.04*sin(time*1.1),.1))/(gF+.001);}
    float floatD(vec3 q){vec3 p=pyP(q);float b=length(p+vec3(.05,.08,0.))-.74;if(b>.25)return b*(gF+.001);float w=.012*sin(time*1.7);
      float d=(length(p/vec3(.36,.25,.2))-1.)*.2;d=smin(d,length(p-vec3(-.26,-.05,0.))-.17-w,.05);d=smin(d,length(p-vec3(.28,-.04,0.))-.18+w,.05);
      d=smin(d,length(p-vec3(-.1,.15,0.))-.19+w,.05);d=smin(d,length(p-vec3(.15,.14,0.))-.17-w,.05);d=smin(d,length(p-vec3(.04,-.14,0.))-.17,.05);
      d=min(d,length(p-vec3(-.34,-.37,.02))-.075);d=min(d,length(p-vec3(-.47,-.52,.04))-.045);return d*(gF+.001)*.95;}
    float pyHeart(vec2 p){p.x=abs(p.x);p.y+=.1;if(p.y+p.x>.2)return length(p-vec2(.05,.15))-.0707;return min(length(p-vec2(0.,.2)),length(p-.5*max(p.x+p.y,0.)))*sign(p.x-p.y);}
    float pyStar(vec2 p){float a=atan(p.x,p.y),k=1.2566;a=abs(a-k*floor(a/k+.5));vec2 s=length(p)*vec2(cos(a),sin(a));return dot(s-vec2(.135,0.),normalize(vec2(.55,.83)));}
    vec3 floatC(vec3 q,vec3 n,float dif){vec3 p=pyP(q);GLOSS=.15;vec3 c=mix(vec3(.72,.66,.9),vec3(1.),smoothstep(.1,.8,dif));if(p.z<0.)return c;
      vec2 u=p.xy-RD.xy*.1-vec2(.0,.0);float t=mod(time*.28,3.),k=smoothstep(.72,1.,fract(t));
      float a=pyHeart(u),b=pyStar(u),o=length(u)-.045-.055*0.-.05;o=max(o,.085-length(u-vec2(.055,.03)));
      float d=t<1.?mix(a,b,k):t<2.?mix(b,o,k):mix(o,a,k);vec3 ca=vec3(.98,.38,.55),cb=vec3(1.,.74,.2),cc=vec3(.45,.5,.95),cd=t<1.?mix(ca,cb,k):t<2.?mix(cb,cc,k):mix(cc,ca,k);
      c=mix(c,vec3(.62,.54,.84),.5*smoothstep(.05,-.01,d));c=mix(c,cd*mix(.8,1.08,smoothstep(-.1,.1,u.y)),smoothstep(.008,-.008,d));return mix(c,vec3(1.),.5*smoothstep(.02,.0,length(u-vec2(-.045,.05))-.012)*step(d,-.01));}`},
});

subject('society',{name:'Society',
body:{name:'group hug',top:{move:[0,.1,0],size:.95},sides:{move:[0,0,0],size:1},face:{move:[0,.14],size:.98},shadow:1,code:`
  // one big friend and four little ones leaning in. Each has its own place, size and face.
  float plainD(vec3 q);vec3 soSP;float soSI,soSK;
  vec4 soF(int i){return i==0?vec4(-.9,-.45,.24,.39):i==1?vec4(.92,-.56,.24,.33):i==2?vec4(-.32,-.85,.88,.21):vec4(.9,-.2,-.26,.32);}
  float soOne(vec3 q,int i){vec4 f=soF(i);float s=f.w,far=length(q-f.xyz)-s*(i==3?2.95:1.8)-.5*(1.-gB);if(far>.3)return far;float l=f.x>0.?1.:-1.,t=time*1.4+float(i)*1.9;vec3 p=q-f.xyz;p.y-=i==3?(.06*sin(t)-.5*(1.-gB)):0.;p.xy=rot(l*-.2+.05*sin(t))*p.xy;p/=s;soSK=i==0?1.28:i==1?1.2:i==2?1.:2.1;p.y/=soSK;
    float d=length(p/vec3(1.,1.02,.94))-1.;d=smin(d,length((p-vec3(0.,-.5,0.))/vec3(1.12,.72,1.02))*.72-.72,.35);
    d=smin(d,seg(p,vec3(0.,.8,0.),vec3(.12*l+.06*sin(t),1.28,0.),.2,.12),.35);soSP=p;return d*s*.92;}
  float shapeD(vec3 q,float d){
    float b=(length((q-vec3(0.,.12,-.04))/vec3(.86,.93,.86))-1.)*.86;b=smin(b,(length((q-vec3(0.,-.66,-.04))/vec3(.98,.5,.86))-1.)*.5,.5);
    b=smin(b,seg(q,vec3(0.,.86,0.),vec3(.1+sway*.1,1.2,0.)-vec3(.1,.3,0.)*gT,.17,.12),.3);
    float h=mix(d,b,gB),m=h;soSI=-1.;vec3 P=vec3(0.);float K=1.,e=.5*(1.-gB);
    for(int i=0;i<4;i++){float o=soOne(q,i)+e;if(o<m){m=o;soSI=float(i);P=soSP;K=soSK;}}
    soSP=P;soSK=K;LIMB=soSI<0.?0.:gB;return soSI<0.?h:smin(h,m,.03);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    shapeD(q,plainD(q));if(soSI<0.)return col;
    vec3 p=soSP,c=bodyC(p*vec3(.62,.5*soSK,.62)+vec3(0.,soSI*1.7+.3,0.),dif);
    c=mix(c,(soSI<.5?vec3(1.,.5,.42):soSI<1.5?vec3(.3,.66,.98):soSI<2.5?vec3(.68,.5,.96):vec3(.42,.82,.6))*mix(.5,1.08,dif),.55);
    if(p.z>0.){vec2 f=vec2(p.x+(soSI<.5?.2:soSI<1.5?-.16:soSI<2.5?.05:-.26),(p.y-(soSI>2.5?.42:0.))*soSK*.9-.05);f/=1.18;vec2 e=vec2(abs(f.x)-.33,f.y-.08);
      c=mix(c,vec3(1.),smoothstep(.03,-.03,ell(e,vec2(.2,.24))));c=mix(c,vec3(.07,.1,.16),smoothstep(.03,-.03,ell(e-vec2(-.03*sign(f.x),-.02),vec2(.115,.14))));c=mix(c,vec3(1.),smoothstep(.02,-.02,length(e-vec2(-.05,.05))-.035));
      c=mix(c,vec3(1.,.42,.5),.35*smoothstep(.16,.04,length(vec2(abs(f.x)-.55,f.y+.2))));
      c=mix(c,vec3(.07,.1,.16),smoothstep(.04,.015,abs(f.y+.26-1.5*f.x*f.x))*step(abs(f.x),.17));}
    return c;}`},
colour:{name:"patchwork",glow:"1.,.93,.8",code:`vec2 v=wrap(q)*vec2(1.9,2.3)+vec2(.35,.2);float a=9.,b=9.;vec2 w=vec2(0.),c0=vec2(0.),c1=vec2(0.);
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 id=floor(v)+vec2(float(x),float(y)),c=id+.25+.5*vec2(hash(id+1.3),hash(id+5.1));float d=length(v-c);
      if(d<a){b=a;c1=c0;a=d;w=id;c0=c;}else if(d<b){b=d;c1=c;}}
    float h=floor(mod(hash(w+.7)*40.,6.));vec3 c=h<1.?vec3(.98,.62,.5):h<2.?vec3(1.,.84,.5):h<3.?vec3(.58,.84,.72):h<4.?vec3(.55,.76,.95):h<5.?vec3(.8,.7,.95):vec3(1.,.93,.82);
    c*=mix(.52,1.06,dif);vec2 e=normalize(c1-c0+1e-4);float edge=dot((c0+c1)*.5-v,e),al=dot(v,vec2(-e.y,e.x));
    c*=1.-.28*smoothstep(.035,.0,edge);
    return mix(c,vec3(1.)*mix(.7,1.,dif),.9*smoothstep(.022,.008,abs(edge-.085))*step(.45,fract(al*6.)));`},
skin:{name:"paper people",allround:1,code:`// a chain of cut-out people holding hands round the body
    float soDoll(vec2 p,float k){vec2 a=vec2(abs(p.x),p.y);float d=length(p-vec2(0.,.17))-.068;
      d=min(d,max(abs(p.y-.0)-.1,a.x-.045-k*.42*(.1-p.y))-.008);                          // shirt or dress
      d=min(d,max(a.x-.056,max(.012-a.x,abs(p.y+.17)-.085)));                            // legs
      float y=.075-.55*a.x*(1.-a.x*2.55);d=min(d,abs(p.y-y)*.95-.02);return min(d,length(a-vec2(.196,p.y>y-.05?y:9.))-.03);}
    float soRow(vec2 v){const float w=.3927;float id=floor(v.x/w+.5);return soDoll(vec2(v.x-id*w,v.y+.575),mod(id,2.));}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){vec2 v=wrap(q);float d=soRow(v),s=soRow(v+vec2(-.018,.024));
      col*=1.-.5*smoothstep(.025,-.015,s);float li=.74+.26*clamp(dot(n,normalize(vec3(-.5,.8,.65)))*.5+.6,0.,1.);
      col=mix(col,vec3(1.,.985,.95)*li,smoothstep(.005,-.005,d));return mix(col,vec3(.8,.72,.68)*li,.5*smoothstep(.007,.001,abs(d+.008)));}`},
top:{name:"little street",k:".02",code:`vec4 soSH;   // house number, and the place inside the house
    float topD(vec3 q){float g=max(1.14*gT,.04);vec3 p=(q-vec3(0.,.945,0.))/g;p.x-=sway*.2*p.y;float i=clamp(floor(p.x/.31+.5),-1.,1.);
      p.x-=i*.31;p.y+=.1*abs(i);p.xy=rot(i*.24)*p.xy;p.z-=.03;float h=i==0.?.34:i<0.?.22:.27,w=i==0.?.13:.125;
      vec3 b=abs(p-vec3(0.,h*.5-.06,0.))-vec3(w,h*.5+.06,.125);float d=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.);
      vec3 r=vec3(abs(p.x),p.y-h,abs(p.z));float ro=max(max(r.x*.7+r.y*.714-.118,-r.y-.005),r.z-.155);
      float ch=max(abs(p.x-.07)-.028,max(abs(p.z+.03)-.028,abs(p.y-h-.1)-.09));
      soSH=vec4(i,p.x,p.y/h,p.z);return (min(d,min(ro,ch))-.012)*g*.95;}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);float i=soSH.x,x=soSH.y,h=i==0.?.34:i<0.?.22:.27,y=soSH.z*h;GLOSS=.35;
      vec3 w=i==0.?vec3(1.,.95,.84):i<0.?vec3(.62,.86,.78):vec3(1.,.8,.5),r=i==0.?vec3(.95,.42,.34):i<0.?vec3(.98,.68,.3):vec3(.42,.6,.9);
      vec3 c=(y>h+.0?r*(1.-.16*step(.5,fract((y-h)*22.))):w)*mix(.55,1.05,dif);if(y>h)return c;
      if(soSH.w>0.&&n.z>.5){vec2 d=vec2(x,y);float sd=max(abs(d.x)-.034,abs(d.y-.03)-.055);vec2 e=vec2(abs(x)-.055,y-h*.68);float wi=i==0.?max(abs(e.x)-.028,abs(e.y)-.035):max(abs(e.x)-.028,abs(e.y)-.028);
        if(i==0.)wi=min(wi,max(abs(e.x)-.028,9.));c=mix(c,vec3(1.)*mix(.7,1.,dif),smoothstep(.014,.008,wi));c=mix(c,vec3(1.,.8,.3),smoothstep(.003,-.003,wi));EMIT=vec3(.16,.1,.0)*smoothstep(.003,-.003,wi);
        c=mix(c,vec3(.5,.28,.2)*mix(.6,1.1,dif),smoothstep(.004,-.004,sd));}
      return c;}`},
floating:{name:"little crowd",code:`vec3 soCR;float soCI;float floatD(vec3 q){float n=14.,a=atan(q.z*1.12,q.x)+.22,id=floor(a/6.2832*n+.5);a-=id*6.2832/n;float r=length(vec2(q.x,q.z*1.12)),hop=.2*pow(max(sin(time*2.2-id*.9),0.),2.);
      float s=(.82+.4*hash(vec2(id,3.)))*gF+.001;vec3 p=(vec3(r*cos(a)-1.4,q.y-hop*gF+1.05,r*sin(a)))/s;soCR=p;soCI=id;
      float d=smin(length((p-vec3(0.,.1,0.))/vec3(1.,.85,1.))-.13,seg(p,vec3(0.,.12,0.),vec3(0.,.28,0.),.1,.035),.05);return max(d*s,-1.05-q.y)*.8;}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);float h=floor(mod(soCI+28.,7.));vec3 c=h<1.?vec3(1.,.5,.4):h<2.?vec3(1.,.82,.3):h<3.?vec3(.4,.8,.55):h<4.?vec3(.35,.66,.98):h<5.?vec3(.72,.55,.95):h<6.?vec3(1.,.95,.85):vec3(.95,.62,.25);
      c*=mix(.5,1.08,dif);if(soCR.x>0.){vec2 e=vec2(abs(soCR.z)-.05,soCR.y-.17);c=mix(c,vec3(1.),smoothstep(.006,-.006,length(e)-.036));c=mix(c,vec3(.07,.1,.16),smoothstep(.006,-.006,length(e)-.019));
        float m=abs(soCR.y-.105-4.*soCR.z*soCR.z);c=mix(c,vec3(.07,.1,.16),smoothstep(.011,.005,m)*step(abs(soCR.z),.035));}return c;}`},
});

subject('history',{name:'History',
// An old ruin: a stepped tower of plump stone blocks with a staircase up to the face.
body:{name:'stepped ruin',top:{move:[0,-.04,0],size:.84},sides:{move:[0,0,.36],size:.95},face:{move:[0,.12],size:1},shadow:1.1,code:`
  float hibJ,hibS,hibB,hibR;   // joint depth, staircase, broken corners (for the colours)
  float hibBox(vec3 p,vec3 b,float r){vec3 e=abs(p)-b+r;return length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-r;}
  float shapeD(vec3 q,float d){
    float k=1.+.1*(q.y+.5),row=q.y<-.64?0.:1.;vec3 p=vec3(q.x*k,q.y,q.z*k);
    // joints between the blocks of the two lower steps, and blocks that sit a little out of line
    bool fr=abs(p.x)*.86<abs(p.z);float u=(fr?p.x/.448:p.z/.351)+row*.5,id=floor(u),j=(.5-abs(u-id-.5))*.42;
    hibJ=smoothstep(.055,.0,j)*smoothstep(-.16,-.24,q.y);
    float m=min(hibBox(p-vec3(0.,-.87,0.),vec3(1.12,.24,.88),.12),hibBox(p-vec3(0.,-.42,0.),vec3(.92,.235,.7),.12));
    m+=.045*hibJ-.05*(hash(vec2(id+(fr?0.:20.)+(q.z<0.?40.:0.),row))-.5)*smoothstep(-.16,-.24,q.y);
    m=smin(m,hibBox(p-vec3(0.,.22,0.),vec3(.8,.46,.6),.15),.03);
    m=smin(m,hibBox(p-vec3(0.,.74,0.),vec3(.46,.13,.4),.1),.03);
    // two corners have crumbled away
    hibB=min(length(q-vec3(.9,.72,.56))-.26+.02*sin(q.x*23.)*sin(q.y*19.+q.z*17.),length(q-vec3(-1.02,-.18,.7))-.25);m=-smin(-m,hibB,.02);
    // stairs with a low wall on each side
    float ax=abs(q.x),sl=(q.z-1.24)*.88+(q.y+1.05)*.475,st=(q.y+1.05)*.88-(q.z-1.24)*.475;
    hibR=fract(st/.184);float a=max(sl+.16*abs(hibR-.5)-.01,ax-.27),b=max(sl-.05,abs(ax-.32)-.055);
    hibS=max(max(min(a,b),q.y+.24),.4-q.z)-.015;m=min(m,hibS);
    vec3 f=q-vec3(.9,-.94,1.);f.xz=rot(.6)*f.xz;f.xy=rot(.25)*f.xy;m=min(m,hibBox(f,vec3(.15,.13,.14),.05));
    return mix(d,m,gB);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){shapeD(q,0.);vec3 c=col;
    if(hibS<.03){c=bodyC(q,dif)*1.05;if(abs(q.x)<.265)c*=mix(.8,1.07,smoothstep(.15,.7,n.y));else c*=1.-.3*smoothstep(.09,.03,abs(hibR-.5))*step(.5,fract((q.y+1.05)*3.1));}
    c*=1.-.5*hibJ*step(.03,hibS);
    c=mix(c,mix(vec3(.55,.32,.18),vec3(1.,.87,.64),dif)*(.9+.2*noise(q.xy*14.)),.8*smoothstep(.05,.01,hibB));      // fresh stone where it broke
    // courses of stone on the face block, kept away from the face itself
    if(q.y>-.19&&q.y<.66){bool fr=abs(q.x)*.78<abs(q.z);float u=fr?q.x:q.z,y=(q.y+.19)/.213,ro=floor(y),v=u/.43+.5*mod(ro,2.)+.25;vec2 e=vec2(abs(fract(y+.5)-.5)*.213,abs(fract(v)-.5)*.43);
      float far=fr?smoothstep(.56,.64,abs(q.x)):1.,g=min(e.x,e.y),h=hash(vec2(floor(v),ro+(fr?0.:9.)));c*=1.+(.16*h-.08)*far;c*=1.-.42*far*smoothstep(.02,.004,g);}
    float w=noise(q.xz*3.2+q.y*2.)*.6+noise(q.xy*9.+q.z*7.)*.4;
    float up=smoothstep(.35,.8,n.y),ms=smoothstep(.5,.6,w+.13*up-.24*(1.-up)*smoothstep(.05,.25,abs(fract((q.y+.64)/.44+.02)-.5)))*step(q.y,-.1)*step(.1,hibS);
    c=mix(c,mix(vec3(.13,.24,.06),vec3(.55,.74,.24),dif)*(.82+.36*noise(q.xz*26.+q.y*20.)),.9*ms);
    float sa=smoothstep(-.86,-.97,q.y-.07*noise(vec2(atan(q.x,q.z)*4.,1.)));
    return mix(c,mix(vec3(.66,.42,.24),vec3(1.,.9,.66),dif)*(.94+.12*noise(q.xz*40.+q.y*30.)),.85*sa);}`},
colour:{name:"worn sandstone",glow:"1.,.84,.58",code:`vec2 v=vec2(q.x+q.z*.6,q.y);
    float w=q.y*6.5+.8*noise(v*vec2(1.6,2.))+.3*noise(v*vec2(6.,5.)),id=floor(w),f=w-id,h=hash(vec2(id,3.));
    vec3 c=mix(vec3(.52,.29,.17),vec3(.98,.8,.54),dif),b=mix(vec3(.44,.2,.12),vec3(.93,.63,.4),dif),y=mix(vec3(.6,.38,.2),vec3(1.,.89,.66),dif);
    vec3 o=h>.55?b:y;c=mix(c,o,(.25+.45*abs(h-.5)*2.)*smoothstep(0.,.35,f)*smoothstep(1.,.8,f));
    c*=1.-.1*smoothstep(.12,.0,f)*noise(v*8.);c*=.94+.11*noise(v*38.);c*=1.-.16*smoothstep(.8,.9,noise(v*30.+9.));GLOSS=.22;return c;`},
skin:{name:"carved picture bands",allround:1,code:`
    float hikL(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
    float hikG(vec2 f){float e=9.,b=abs(abs(f.y+.43)-.15);e=min(e,b);e=min(e,abs(f.y+1.0));
      vec2 p=vec2(0.,f.y+.43);
      if(abs(p.y)<.14){float u=f.x/.27+.5,id=floor(u),k=mod(id+40.,4.);p.x=(u-id-.5)*.27;
        if(k<.5||k>1.5&&k<2.5){if(k>1.)p.x=-p.x;float r=length(p),a=atan(p.y,p.x)/6.2832+.5;float s=(r-.034*a)/.034;e=min(e,max(abs(s-floor(s+.5))*.034,r-.098));}            // spiral
        else if(k<1.5){                                                                                                                       // bird
          vec2 w=rot(.45)*(p-vec2(-.012,-.012));e=min(e,ell(w,vec2(.062,.034))+.006);                                                            // body
          e=min(e,hikL(p,vec2(-.05,-.02),vec2(-.108,-.058)));e=min(e,hikL(p,vec2(.03,.015),vec2(.045,.082)));                                      // tail, neck
          e=min(e,length(p-vec2(.052,.084))-.012);e=min(e,hikL(p,vec2(.055,.084),vec2(.11,.068))+.004);                                            // head, beak
          e=min(e,hikL(p,vec2(-.02,-.03),vec2(-.03,-.108))+.003);e=min(e,hikL(p,vec2(.012,-.02),vec2(.012,-.108))+.003);}
        else{float r=abs(p.x)+abs(p.y);e=min(e,abs(r-.1)*.7);e=min(e,abs(r-.055)*.7);e=min(e,length(p)-.002);}}                                  // diamond
      float y=f.y+.79,t=abs(fract(f.x/.2)-.5)*2.;
      if(abs(y)<.17){e=min(e,abs(y-.05-(t-.5)*.14)*.72);e=min(e,abs(y+.03-(t-.5)*.14)*.72);e=min(e,length(vec2((fract(f.x/.2)-.5)*.2,y-.1))-.008);e=min(e,length(vec2((fract(f.x/.2+.5)-.5)*.2,y+.1))-.008);}
      return e-.013;}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
      vec2 p=abs(q.x)*.86<abs(q.z)?vec2(q.x,q.y):vec2(q.z+.13,q.y);
      float a=smoothstep(.007,-.007,hikG(p)),b=smoothstep(.008,-.006,hikG(p+vec2(-.012,.014)));
      vec3 c=mix(col,mix(col,vec3(1.,.95,.78),.6),b*(1.-a));return mix(c,col*vec3(.46,.38,.36),.92*a);}`},
top:{name:'old war helmet',k:'.03',code:`float hitC,hitB;
    float topD(vec3 q){vec3 p=(q-vec3(0.,.62,0.))/(gT+.001);
      float dome=(length(p/vec3(.72,.54,.74))-1.)*.54;dome=max(dome,-.0-p.y);
      float r=length(p.xz/vec2(1.,1.03));vec2 e=abs(vec2(r-.745,p.y-.035))-vec2(.03,.05);hitB=length(max(e,0.))+min(max(e.x,e.y),0.)-.02;
      float fl=length(vec2(r-.79-.06*smoothstep(.2,.8,p.z),p.y+.0))-.032;hitB=min(hitB,fl);                // the rim sticks out a little over the brow
      // brush crest from ear to ear
      float R=length(p.xy/vec2(1.06,1.)),a=atan(p.y,abs(p.x)),out_=.60+.16*smoothstep(.15,1.2,a);
      vec2 c=vec2(max(abs(R-.57)-(out_-.5),-(a-.2)*R),abs(p.z+.02)-.075-.035*smoothstep(.5,.75,R)-.006*sin(atan(p.y,p.x)*46.));hitC=length(max(c+.03,0.))+min(max(c.x,c.y)+.03,0.)-.03;
      vec2 h=abs(vec2(R-.57,p.z+.02))-vec2(.035,.095);h.x=max(h.x,-(a-.14)*R);float ho=length(max(h,0.))+min(max(h.x,h.y),0.)-.012;hitB=min(hitB,ho);
      return min(min(dome,hitB),hitC*.8)*(gT+.001);}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);vec3 p=(q-vec3(0.,.62,0.))/(gT+.001);float a=atan(p.y,p.x),an=atan(p.x,p.z);
      if(hitC<hitB&&hitC<.02&&p.y>.15){float s=noise(vec2(a*34.,length(p.xy)*2.)),t=noise(vec2(a*80.,p.z*30.));GLOSS=.25;
        return mix(vec3(.34,.02,.04),vec3(.95,.2,.13),dif)*(.72+.4*s+.14*t)*(.8+.35*smoothstep(.5,.75,length(p.xy)));}
      vec3 c=mix(vec3(.3,.17,.05),vec3(.96,.76,.36),dif)*(.9+.16*fbm(vec2(an*3.,p.y*7.)));
      if(hitB<.012){c=mix(vec3(.42,.24,.05),vec3(1.,.88,.5),dif);float rv=length(vec2((fract(an*3.)-.5)/3.*.76,p.y-.04));if(p.y<.1&&length(p.xz)>.7){c*=1.-.45*smoothstep(.05,.036,rv);c=mix(c,mix(vec3(.5,.1,.05),vec3(1.,.36,.2),dif),smoothstep(.034,.028,rv));}}
      else c=mix(c,vec3(.4,.22,.08),.6*smoothstep(.012,.004,abs(p.y-.16-.03*abs(sin(an*4.)))));                                              // a beaten line round the dome
      GLOSS=.9;c+=vec3(.5,.36,.14)*pow(max(dot(reflect(RD,n),normalize(vec3(-.4,.75,.5))),0.),6.)*.5;return c;}`},
sides:{name:'two broken columns',k:'.03',fade:'.02',code:`float hisP;
    float sideD(vec3 q){float s=q.x<0.?-1.:1.,top=s<0.?.34:-.16;vec3 p=vec3(abs(q.x)-1.3,q.y+1.05,q.z-.08);float g=gL+.001,r=length(p.xz),a=atan(p.z,p.x);
      float H=(top+1.05)*g,y=p.y;
      float sh=r-.165*g+.014*g*cos(a*10.);                                           // fluted shaft
      float dr=abs(fract(y/.36+.12)-.5)*.36;sh+=.012*smoothstep(.172,.18,dr);            // joints between the drums
      sh=max(sh,(y-H+.55*p.x*s+.25*p.z+.035*sin(a*3.+s)+.02*sin(a*7.))*.8);sh=max(sh,-y);              // broken slanting top
      vec2 b=abs(vec2(r,y-.05*g))-vec2(.235,.05)*g;float ba=length(max(b,0.))+min(max(b.x,b.y),0.)-.02*g;
      b=vec2(r-.185*g,y-.14*g);ba=min(ba,length(b)-.035*g);hisP=ba;return min(sh,ba)*.9;}
    vec3 sideC(vec3 q,vec3 n,float dif){sideD(q);vec3 p=vec3(abs(q.x)-1.3,q.y+1.05,q.z-.08);float a=atan(p.z,p.x);
      vec3 c=mix(vec3(.5,.4,.34),vec3(1.,.95,.84),dif);c*=.94+.1*noise(vec2(a*3.,p.y*9.))+.05*noise(vec2(a*20.,p.y*40.));
      if(hisP>.01)c*=1.-.2*smoothstep(.3,.95,cos(a*10.))*step(abs(n.y),.6);
      c=mix(c,c*vec3(.8,.62,.45),smoothstep(.45,.8,noise(vec2(a*1.5+q.x,p.y*3.))));
      c*=1.-.4*smoothstep(.014,.004,abs(p.x*.6+.03*sin(p.y*17.)+.014*sin(p.y*41.)))*step(0.,p.z)*step(q.x,0.)*step(.95,p.y);      // a crack
      c=mix(c,mix(vec3(.13,.24,.06),vec3(.5,.7,.22),dif),.85*smoothstep(.5,.62,noise(vec2(a*2.+q.x*3.,p.y*6.))+.5*smoothstep(.4,.05,p.y)-.22));GLOSS=.2;return c;}`},
floating:{name:'hourglass that turns over',code:`vec3 hifP;float hifG,hifW;
    float floatD(vec3 q){float g=gF+.001;vec3 p=(q-vec3(1.16,1.28+.03*sin(time*1.3),.2))/g;
      float T=time/9.;p.xy=rot(.16+3.1416*(floor(T)+smoothstep(.0,.13,fract(T))))*p.xy;p.xz=rot(.5)*p.xz;hifP=p;
      float ay=abs(p.y),r=length(p.xz);
      vec2 e=abs(vec2(r,ay-.285))-vec2(.17,.02);hifW=length(max(e,0.))+min(max(e.x,e.y),0.)-.018;
      hifW=min(hifW,length(vec2(r-.1,ay-.25))-.025);
      vec2 c=abs(p.xz)-.108;hifW=min(hifW,max(length(c)-.017-.008*smoothstep(.05,.0,abs(ay-.13)),ay-.28));
      hifG=smin(length(vec3(p.x,ay-.135,p.z)/vec3(1.,1.1,1.))-.118,max(r-.03,ay-.1),.07);
      return min(hifW,hifG)*g;}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 p=hifP;
      if(hifW<hifG){float s=noise(vec2(p.x*9.+p.z*9.,p.y*50.));GLOSS=.6;return mix(vec3(.3,.13,.05),vec3(.82,.5,.24),dif)*(.85+.25*s);}
      float f=fract(time/9.),T=time/9.,up=cos(.16+3.1416*(floor(T)+smoothstep(.0,.13,f)))>0.?1.:-1.,pr=f<.065?1.:(f-.065)/.935;
      float y=p.y*up,r=length(p.xz);bool sand=y>0.?y<.235*sqrt(1.-pr):y<-.245+.2*sqrt(pr)-.25*(r-.06)||abs(p.x)+.0<.012&&pr<.98;
      vec3 c=mix(vec3(.62,.72,.74),vec3(.95,1.,1.),dif);if(sand)c=mix(vec3(.66,.38,.12),vec3(1.,.8,.38),dif)*(.92+.16*hash(floor(p.xy*90.)));
      else c=mix(c,vec3(.7,.85,.88),.5);GLOSS=1.3;return c;}`},
});

{
// Letters are lists of strokes, traced from real fonts (Devanagari and Malayalam: FreeSans, Arabic and Greek: DejaVu, Chinese and Japanese: Noto CJK), so they are written the way a reader expects.
const LET={
  A:[[-.095,-.115,0,.118,.095,-.115],[-.06,-.035,.06,-.035]],
  hi:[[-.092,.066,-.075,.083,-.053,.092,-.028,.09,-.011,.075,-.008,.051,-.014,.032,-.028,.018,-.055,.014],[-.028,.018,-.006,.01,.008,-.01,.012,-.032,.006,-.056,-.008,-.071,-.03,-.076,-.055,-.068,-.08,-.046,-.104,-.01],[.006,-.006,.03,-.012,.074,-.002],[.074,.095,.074,-.1],[.032,.095,.112,.095]],
  zh:[[-.006,.122,.008,.078],[-.116,.07,.116,.07],[.07,.07,.058,.034,.038,-.006,.006,-.046,-.034,-.078,-.072,-.099,-.113,-.115],[-.07,.07,-.056,.03,-.034,-.012,0,-.052,.036,-.08,.074,-.101,.113,-.115]],
  ar:[[.016,.112,-.012,.109,-.036,.098,-.051,.079,-.055,.058,-.048,.038,-.027,.027,.008,.032,.05,.05],[-.027,.027,-.05,.006,-.066,-.022,-.071,-.05,-.064,-.076,-.044,-.096,-.014,-.107,.022,-.109,.056,-.104,.082,-.09]],
  el:[[-.1,-.105,-.046,-.105,-.046,-.096,-.074,-.064,-.09,-.026,-.093,.02,-.082,.06,-.058,.09,-.026,.106,0,.109,.026,.106,.058,.09,.082,.06,.093,.02,.09,-.026,.074,-.064,.046,-.096,.046,-.105,.1,-.105]],
  ja:[[-.101,.08,-.04,.076,.02,.079,.076,.088],[-.02,.122,-.029,.078,-.034,.02,-.033,-.03,-.027,-.07,-.018,-.1],[.05,.05,.036,.012,.012,-.033,-.02,-.066,-.056,-.092,-.086,-.097,-.105,-.078,-.101,-.044,-.085,-.018,-.06,.004,-.03,.02,.01,.031,.046,.031,.076,.021,.096,0,.106,-.03,.102,-.058,.086,-.082,.06,-.1,.022,-.113]],
  ml:[[.003,.102,.02,.086,.026,.056,.018,.008,-.006,-.036,-.051,-.1],[-.051,-.1,-.1,-.1,-.1,-.02,-.095,.04,-.08,.076,-.055,.096,-.026,.103,.003,.102,.03,.102,.056,.094,.078,.074,.09,.045,.096,-.02,.098,-.1,-.051,-.1]],
};
// turns a letter into GLSL: the distance to its nearest stroke
const ink=(ln,l)=>'d=9.;'+LET[l].map(s=>{let o='';for(let i=0;i+3<s.length;i+=2)o+='d=min(d,'+ln+'(p,vec2('+s.slice(i,i+2).map(n=>n.toFixed(3))+'),vec2('+s.slice(i+2,i+4).map(n=>n.toFixed(3))+')));';return o}).join('')+'return d;';
const letters=(pre,list)=>'float '+pre+'L(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}\nfloat '+pre+'G(vec2 p,float k){float d;'+list.map((l,i)=>(i<list.length-1?'if(k<'+i+'.5)':'')+'{'+ink(pre+'L',l)+'}').join('\n')+'}\n';
subject('languages',{name:'Languages',
// The pet itself is a plump speech bubble standing on its tail.
body:{name:'speech bubble',top:{move:[0,-.05,0],size:.95},sides:{move:[0,-.02,0],size:1},face:{move:[0,.1],size:1},shadow:.62,code:`
  float shapeD(vec3 q,float d){
    vec3 e=abs(q-vec3(0.,.15,0.))-vec3(.62,.27,.14);float b=length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-.48;
    float t=seg(q,vec3(-.42,-.3,.04),vec3(-.62,-.72,.1),.3,.15);t=smin(t,seg(q,vec3(-.62,-.72,.1),vec3(-.9,-1.02,.16),.15,.035),.08);
    LIMB=gB*smoothstep(.0,.06,b-t);return mix(d,smin(b,t,.16),gB);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){   // a soft fold shadow where the tail leaves the bubble
    return col*(1.-.12*smoothstep(-.5,-.62,q.y));}`},
colour:{name:"notebook paper",glow:"1.,.97,.85",code:`vec3 c=mix(vec3(.66,.53,.4),vec3(1.,.96,.86),dif);vec2 v=wrap(q);
    c*=.965+.05*noise(v*vec2(52.,40.))-.04*smoothstep(.5,.72,fbm(v*2.4));
    float ln=abs(fract((q.y+.03)*5.5)-.5);c=mix(c,vec3(.42,.6,.86),.55*smoothstep(.07,.03,ln));GLOSS=.45;
    return mix(c,vec3(.9,.35,.38),.65*smoothstep(.016,.007,abs(v.x+.86)));`},
skin:{name:"letter stamps",code:letters('lak',['A','hi','zh','ar','el','ja','ml'])+`
    float lakB(vec2 p){vec2 e=abs(p)-.088;return length(max(e,0.))+min(max(e.x,e.y),0.)-.05;}
    vec3 lakT(float i){           // where each stamp sits, and how it leans
      if(i<.5)return vec3(-.34,-.44,.1);if(i<1.5)return vec3(0.,-.47,-.07);if(i<2.5)return vec3(-.68,-.35,-.16);if(i<3.5)return vec3(.34,-.44,.12);
      if(i<4.5)return vec3(.85,.04,-.14);if(i<5.5)return vec3(-.85,.05,.16);if(i<6.5)return vec3(.68,-.34,-.12);
      if(i<7.5)return vec3(.18,-.82,.12);if(i<8.5)return vec3(-.17,-.84,-.1);if(i<9.5)return vec3(.52,-.77,-.16);return vec3(-.5,-.78,.18);}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){float b=9.,k=0.;vec2 P=vec2(9.);
      for(int i=0;i<11;i++){vec3 t=lakT(float(i));vec2 p=rot(t.z)*(f-t.xy);float d=lakB(p);if(d<b){b=d;P=p;k=float(i);}}
      if(b>.06)return col;
      float s=lakB(P+vec2(-.018,.024));vec3 c=mix(col,col*.62,.8*smoothstep(.03,-.03,s));            // soft shadow, so the stamp lifts off the skin
      float m=k<6.5?k:k<7.5?4.:k<8.5?5.:k<9.5?1.:3.,h=mod(k,5.);
      vec3 t=h<.5?vec3(.9,.27,.24):h<1.5?vec3(.16,.36,.78):h<2.5?vec3(.1,.55,.42):h<3.5?vec3(.52,.3,.72):vec3(.93,.58,.14);
      float li=dot(n,normalize(vec3(-.4,.7,.6)))*.3+.78;t*=li;
      t=mix(t,t*1.35+.08,smoothstep(-.028,-.008,b)*smoothstep(-.3,.3,dot(P,vec2(-.7,.7))*8.));       // raised edge that catches the light
      t=mix(t,t*.72,smoothstep(-.03,-.008,b)*smoothstep(.3,-.3,dot(P,vec2(-.7,.7))*8.));
      float g=lakG(P*1.16,m);t=mix(t,t*.6,.7*smoothstep(.026,.014,lakG((P+vec2(-.007,.009))*1.16,m)));t=mix(t,vec3(1.,.97,.88)*min(li+.08,1.),smoothstep(.021,.012,g));
      GLOSS=.8;return mix(c,t,smoothstep(.006,-.006,b));}`},
top:{name:'signpost of letters',k:'.06',code:letters('lat',['A','hi'])+`
    vec3 latP;float latK;
    float latB(vec3 p,float s){p.x*=s;float y=abs(p.y),e=max(max(y-.1,(p.x+y*.9-.36)*.743),-.24-p.x);vec2 w=vec2(e+.02,abs(p.z)-.012);return length(max(w,0.))+min(max(w.x,w.y),0.)-.02;}
    float topD(vec3 q){float g=gT+.001;vec3 p=(q-vec3(0.,.9,0.))/g;p.x-=sway*.25*max(p.y,0.);p.xy=rot(-.05)*p.xy;
      float d=seg(p,vec3(0.,-.1,0.),vec3(0.,.84,0.),.045,.035);d=min(d,length(p-vec3(0.,.87,0.))-.06);latK=0.;latP=p;
      vec3 a=p-vec3(.06,.66,.05);a.xz=rot(-.22)*a.xz;a.xy=rot(-.06)*a.xy;float b=latB(a,1.);if(b<d){d=b;latK=1.;latP=a;}
      a=p-vec3(-.05,.38,.05);a.xz=rot(.25)*a.xz;a.xy=rot(-.07)*a.xy;b=latB(a,-1.);if(b<d){d=b;latK=2.;latP=a;}
      return d*g;}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);vec3 p=latP;float w=noise(vec2(p.x*5.,p.y*50.));GLOSS=.5;
      if(latK<.5)return p.y>.8?mix(vec3(.6,.36,.06),vec3(1.,.83,.36),dif):mix(vec3(.32,.17,.09),vec3(.82,.57,.34),dif)*(.84+.3*noise(vec2(p.x*40.,p.y*6.)));
      vec3 c=latK<1.5?mix(vec3(.5,.06,.08),vec3(.96,.34,.29),dif):mix(vec3(.04,.17,.45),vec3(.24,.52,.93),dif);c*=.93+.12*w;
      float s=latK<1.5?1.:-1.,y=abs(p.y),e=max(max(y-.1,(p.x*s+y*.9-.36)*.743),-.24-p.x*s);c=mix(c,vec3(1.,.96,.86)*(.45+.6*dif),.9*smoothstep(.006,.002,abs(e+.022)-.004));
      if(p.z>0.)c=mix(c,vec3(1.,.97,.88)*(.45+.6*dif),smoothstep(.026,.014,latG((p.xy-vec2(.03*s,0.))*1.75,latK-1.)));return c;}`},
floating:{name:"speech bubbles",code:letters('laf',['A','hi','zh'])+`
    vec3 lafP;float lafO(vec3 q,vec3 c,float s,float side,float k,float d){vec3 p=(q-c-vec3(0.,.03*sin(time*1.4+k*2.),0.))/(s*gF+.001);vec3 e=abs(p)-vec3(.17,.11,.02);
      float b=length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-.1;b=smin(b,seg(p,vec3(-.1*side,-.14,0.),vec3(-.24*side,-.34,0.),.06,.012),.03);b*=s*gF+.001;if(b<d){lafP=vec3(p.xy,k);return b;}return d;}
    float floatD(vec3 q){float d=lafO(q,vec3(1.25,.93,.3),.95,1.,0.,9.);d=lafO(q,vec3(1.17,1.52,.2),1.2,1.,1.,d);return lafO(q,vec3(-1.14,1.2,.25),1.12,-1.,2.,d);}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 c=mix(vec3(.72,.74,.86),vec3(1.),smoothstep(.1,.75,dif));
      vec3 ink=lafP.z<.5?vec3(.86,.2,.25):lafP.z<1.5?vec3(.14,.3,.72):vec3(.06,.46,.36);return n.z>.3?mix(c,ink,smoothstep(.024,.014,lafG(lafP.xy,lafP.z))):c;}`},
});
}

subject('literature',{name:'Literature',
// A plump closed book, turned a little so the pages show, with the face on its cover.
body:{name:'plump book',top:{move:[-.1,-.04,-.02],size:.95},sides:{move:[0,-.06,0],size:.98},face:{move:[-.12,.13],size:.96},shadow:.95,code:`
  float libP,libR,libC;vec3 libQ;   // pages, ribbon, and the place measured along the book
  float libB(vec3 p,vec3 b,float r){vec3 e=abs(p)-b+r;return length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-r;}
  float shapeD(vec3 q,float d){
    vec3 p=q-vec3(.06,-.06,0.);p.xz=rot(.43)*p.xz;libQ=p;
    float puff=.1*(1.-min(p.x*p.x/.8,1.))*(1.-min(p.y*p.y/.95,1.));                                     // the covers are stuffed like a cushion
    float z=abs(p.z)-.43-puff+.03*smoothstep(.06,.0,abs(p.x+.73));                                       // soft hinge beside the spine
    float c=libB(vec3(p.x-.02,p.y,z),vec3(.88,.97,.07),.06);
    float ba=.022*smoothstep(.07,.05,abs(abs(abs(p.y)-.36)-.24));                                        // raised bands on the spine
    vec2 e=vec2((length(vec2(max(-p.x-.68,0.)/.3,p.z/.5))-1.)*.3-ba,abs(p.y)-.97);e.x=max(e.x,p.x+.7);float sp=length(max(e+.05,0.))+min(max(e.x,e.y)+.05,0.)-.05;
    libP=libB(vec3(p.x-.0,p.y,p.z),vec3(.85,.9,.42),.05);
    libR=libB(vec3(p.x-.68,p.y-.78,p.z-.52-puff*.9),vec3(.07,.235,.02),.015);libR=max(libR,-(p.y-.6-abs(p.x-.68)*.9)*.74);      // ribbon end with a notch
    libC=min(c,sp);float m=min(smin(c,sp,.05),min(libP,libR));
    return mix(d,m,gB);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){shapeD(q,0.);vec3 p=libQ,m=n;m.xz=rot(.43)*m.xz;
    vec3 gold=mix(vec3(.5,.27,.05),vec3(1.,.84,.42),dif);gold+=vec3(.6,.45,.2)*pow(max(dot(reflect(RD,n),normalize(vec3(-.3,.6,.7))),0.),5.)*.45;
    if(libR<.012){GLOSS=.8;return mix(vec3(.45,.24,.03),vec3(1.,.78,.26),dif)*(.95+.06*sin(p.x*160.));}
    if(libP<libC){GLOSS=.15;float l=noise(vec2(p.z*58.,p.y*1.3+3.))*.6+noise(vec2(p.z*120.,p.y*2.+p.x*2.))*.4;
      return mix(vec3(.78,.64,.48),vec3(1.,.97,.86),smoothstep(.0,.7,dif))*(.72+.42*l)*mix(.8,1.,smoothstep(.43,.33,abs(p.z)));}
    vec3 c=col;
    if(abs(m.z)>.6&&p.x>-.68){float b=min(min(.9-p.x,p.x+.675),.97-abs(p.y));                              // gold frame and corners on the cover
      float l=min(abs(b-.085)-.012,abs(b-.125)-.004);vec2 k=vec2(min(.9-p.x,p.x+.675),.97-abs(p.y))-.125;float r=length(k);
      l=min(l,max(abs(r-.1)-.008,-min(k.x,k.y)));l=min(l,length(k-.035)-.02);
      c=mix(c,gold,smoothstep(.006,-.004,l));}
    if(p.x<-.7){float y=abs(abs(abs(p.y)-.36)-.24);c=mix(c,gold,smoothstep(.006,-.004,abs(y-.075)-.008));
      c=mix(c,gold,smoothstep(.006,-.004,abs(length(vec2(p.z,p.y)*vec2(1.,1.))-.09)-.01)*step(abs(p.y),.13));}
    return c;}`},
colour:{name:"burgundy leather",glow:"1.,.72,.36",ink:"1.,.88,.66",code:`vec2 v=vec2(q.x+q.z*.7,q.y);
    vec3 c=mix(vec3(.2,.01,.06),vec3(.74,.13,.2),dif);float g=noise(v*34.)*.55+noise(v*71.+4.)*.45;
    c*=.86+.26*g;c=mix(c,c*vec3(1.25,1.2,1.1)+.03,.5*smoothstep(.5,.75,fbm(v*2.1+2.)));GLOSS=.55;return c;`},
skin:{name:"golden handwriting",code:`
    // one line of joined-up writing: small loops, tall loops, humps and tails, in words of different lengths
    float liwE(vec2 p,vec2 r){float k=length(p/r);return abs(k-1.)*k/max(length(p/(r*r)),.001);}
    float liwW(float y,float a,float u){float s=a*6.2832/.066*sin(u*6.2832);return abs(y+a*cos(u*6.2832))/sqrt(1.+s*s);}
    float liwH(vec2 p,float row){p.x-=p.y*.36;float w=.066,pe=6.+floor(2.9*hash(vec2(row,8.))),x=(p.x-(row<.5?-.47:-.7))/w,wd=floor(x/pe),in_=x-wd*pe,len=pe-1.-floor(1.7*hash(vec2(wd,row)));
      if(in_>len||x<0.||(wd*pe+len)*w>(row<.5?1.2:row>2.5?1.06:1.44))return 9.;      // whole words only
      float id=floor(x),u=x-id-.5,h=hash(vec2(id,row+5.)),d;vec2 c=vec2(u*w,p.y);
      float join=liwW(p.y-.004,.012,u);                                                        // the joining stroke along the line
      if(h<.66||mod(id,2.)<1.)d=min(liwE(c-vec2(0.,.022),vec2(.02,.03)),join);                  // small loops: a scribble, never real letters
      else if(h<.86)d=min(liwE(c-vec2(0.,.05),vec2(.016,.058)),join);                          // a tall loop
      else d=min(liwE(c-vec2(0.,-.03),vec2(.016,.05)),join);                                   // a loop that hangs down
      return max(d,(in_-len)*w);}
    float liwQ(vec2 p){                                                                       // a curly quotation mark
      p.x=abs(p.x+.0)<9.?p.x:0.;float d=9.;for(int i=0;i<2;i++){vec2 a=p-vec2(i==0?-.06:.06,0.);d=min(d,length(a)-.042);vec2 b=a-vec2(.045,.03);float r=length(b);d=min(d,max(abs(r-.085)-.02*smoothstep(-.09,.05,-b.y+.02),max(b.x,-b.y-.02)));}return d;}
    float liwA(vec2 f){float r=floor((-f.y-.27)/.155),y=f.y+.27+(r+.62)*.155,d=9.;
      if(r>-.5&&r<3.5)d=liwH(vec2(f.x,y),r)-.0085;
      return min(d,min(liwQ((f-vec2(-.62,-.325))*.9),liwQ((vec2(.5,-.77)-f)*.9)));}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){float a=smoothstep(.006,-.005,liwA(f)),s=smoothstep(.012,-.004,liwA(f+vec2(-.006,.009)));
      vec3 c=mix(col,col*.3,.75*s);float li=.86+.2*max(dot(n,normalize(vec3(-.4,.7,.6))),0.);GLOSS=mix(GLOSS,1.,a);return mix(c,vec3(1.,.92,.62)*li,a);}`},
top:{name:'feather quill',k:'.03',code:`vec3 liqP;float liqS;
    float topD(vec3 q){float g=gT+.001;vec3 p=(q-vec3(.1,.88,0.))/g;p.x-=sway*.3*max(p.y,0.);p.xy=rot(.3)*p.xy;p.x+=.16*p.y*p.y-.1*p.y;p.xz=rot(.35)*p.xz;liqP=p;
      liqS=min(seg(p,vec3(0.,-.1,0.),vec3(0.,1.1,0.),.026,.008),length((p-vec3(0.,.03,0.))/vec3(1.,.6,1.))-.06);
      float y=(p.y-.66)/.5,w=.155*sqrt(max(1.-y*y,0.))*(1.+.25*y)*(p.x<0.?1.:.78);
      float cut=.03*smoothstep(.35,.5,abs(fract(p.y*4.3-abs(p.x)*2.2+(p.x<0.?.3:0.))-.5))*smoothstep(.03,.12,abs(p.x));
      vec2 e=vec2(max(abs(p.x)-w+cut,abs(y)*.5-.5),abs(p.z+.25*p.x*p.x)-.012-.02*smoothstep(.15,.0,abs(p.x)));
      float v=length(max(e,0.))+min(max(e.x,e.y),0.)-.008;return min(liqS,v*.6)*g;}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);vec3 p=liqP;GLOSS=.25;
      if(liqS<.008){if(p.y<.07){GLOSS=1.;return mix(vec3(.05,.06,.2),vec3(.2,.26,.6),dif);}return mix(vec3(.6,.42,.2),vec3(1.,.9,.66),dif);}
      float b=sin((p.y-abs(p.x)*1.5)*120.);vec3 c=mix(vec3(.58,.6,.76),vec3(1.,.99,.96),smoothstep(.05,.8,dif));
      c*=.95+.06*b;return mix(c,mix(vec3(.1,.16,.42),vec3(.34,.5,.9),dif),.85*smoothstep(.72,1.02,p.y+.3*abs(p.x)+.03*b));}`},
sides:{name:"paper collar",k:".02",fade:".02",code:`float sideD(vec3 q){float r=length(q.xz),a=atan(q.z,q.x),R=mix(.9,1.5,gL),w=abs(fract(a*26./6.2832)-.5)*2.;
      float y=q.y+.5+.28*(r-1.)-(w-.5)*.2*smoothstep(.95,1.4,r)*gL;vec2 e=vec2(max(r-R,.45-r),abs(y)-.012);
      return (min(max(e.x,e.y),0.)+length(max(e,0.))-.012)*.55;}
    vec3 sideC(vec3 q,vec3 n,float dif){float r=length(q.xz),a=atan(q.z,q.x),w=abs(fract(a*26./6.2832)-.5)*2.,R=mix(.9,1.5,gL);
      vec3 c=mix(vec3(.66,.56,.46),vec3(1.,.97,.9),smoothstep(.1,.8,dif))*(.84+.16*w);
      float ln=smoothstep(.3,.15,abs(fract(r*17.)-.5))*smoothstep(.12,.2,w)*smoothstep(.92,.84,w)*step(1.08,r)*step(r,R-.06);return mix(c,vec3(.28,.24,.36),.6*ln*step(.22,hash(vec2(floor(r*17.),floor(a*26./6.2832+.0)))));}`},
floating:{name:'paper bird and loose pages',code:`vec3 lifP;float lifK;
    float lifT(vec3 p){                                                                       // the folded bird, made of flat pieces of paper
      float x=abs(p.x),fl=.45+.28*sin(time*2.2);vec2 w=rot(fl)*vec2(x,p.y-.02);                     // flapping wings
      float a=max(max(abs(p.z+.02)+w.x*.24-.135,w.x-.4),-w.x);vec2 e=vec2(a,abs(w.y)-.006);float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.006;
      float b=max(abs(p.z)*.5+abs(p.y+.02)*.9+x*.9-.095,x-.05);d=min(d,b);                            // body
      vec3 s=vec3(p.x*1.8,p.yz);float n=seg(s,vec3(0.,0.,.1),vec3(0.,.21,.27),.05,.022);n=min(n,seg(s,vec3(0.,.21,.27),vec3(0.,.15,.37),.024,.006));
      n=min(n,seg(s,vec3(0.,0.,-.1),vec3(0.,.2,-.33),.05,.006));return min(d,n*.55);}
    float lifS(vec3 p){p.y-=.5*p.x*p.x-.25*p.z*p.x;vec3 e=abs(p)-vec3(.15,.003,.2);return (length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-.006)*.8;}
    float floatD(vec3 q){float g=gF+.001,t=time;
      vec3 p=(q-vec3(1.12,1.33+.05*sin(t*1.1),.2))/g;p.xz=rot(1.0+.15*sin(t*.5))*p.xz;p.zy=rot(.12)*p.zy;p/=1.15;float d=lifT(p)*1.15;lifP=p;lifK=0.;
      p=(q-vec3(-1.16,1.3+.05*sin(t*.9+1.),.2))/g;p.yz=rot(1.05+.15*sin(t*.7))*p.yz;p.xz=rot(.35+.2*sin(t*.6))*p.xz;float a=lifS(p);if(a<d){d=a;lifP=p;lifK=1.;}
      p=(q-vec3(-1.3,.72+.05*sin(t*.8+3.),.3))/g;p.yz=rot(.95+.15*sin(t*.6+2.))*p.yz;p.xz=rot(-.5+.2*sin(t*.5))*p.xz;p/=.8;a=lifS(p)*.8;if(a<d){d=a;lifP=p;lifK=2.;}
      return d*g;}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 p=lifP;GLOSS=.2;vec3 c=mix(vec3(.6,.52,.5),vec3(1.,.97,.9),smoothstep(.1,.8,dif));
      if(lifK>.5){float u=p.x/.15,v=p.z/.045;float id=floor(v),l=smoothstep(.34,.2,abs(v-id-.5))*step(abs(p.z),.16)*step(abs(u),.76)*step(id<2.5?-.9:.2,hash(vec2(floor(u*3.5+id*.7),id+lifK))-.12);
        return mix(c,vec3(.25,.22,.36),.75*l);}
      float x=abs(p.x),l=smoothstep(.3,.16,abs(fract(x*17.)-.5))*step(.09,x)*step(x,.33)*step(abs(p.z+.02),.085-x*.2+.02);return mix(c,vec3(.25,.22,.36),.6*l);}`},
});

subject('art',{name:'Art',
// A plump blank canvas on a little easel. Learning fills it with paint.
body:{name:'canvas on an easel',top:{move:[0,-.03,-.02],size:.94},sides:{move:[0,.1,0],size:1},face:{move:[0,.12],size:1},shadow:1,code:`
  float arbW,arbP;   // wood, and thick paint running over the top edge
  float arbB(vec3 p,vec3 b,float r){vec3 e=abs(p)-b+r;return length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-r;}
  float arbE(vec2 p){                                                                            // how far the paint has run down: a wavy edge with round drops
    p.x=clamp(p.x,-.89,.89);float u=p.x/.215+.5,id=floor(u),h=hash(vec2(id,7.)),x=(u-id-.5)*.215,far=smoothstep(.5,.66,abs(id*.215));
    float L=.8-(.05+.1*h)-far*(.14+.38*h);float d=abs(x)-.066-.014*smoothstep(.1,.0,p.y-L);d=p.y<L?length(vec2(x,p.y-L))-.08:d;return smin(d,.85-p.y,.09);}
  float shapeD(vec3 q,float d){vec3 p=q-vec3(0.,.16,0.);float ax=abs(q.x);
    float puff=.13*(1.-min(p.x*p.x/.9,1.))*(1.-min(p.y*p.y/.66,1.));
    vec3 s=p;s.z=sign(p.z)*max(abs(p.z)-puff,0.);float c=arbB(s,vec3(.96,.79,.3),.17);
    arbP=arbE(vec2(q.x,q.y+max(-.2-q.z,0.)*.4));c-=.05*smoothstep(.045,-.03,arbP);
    vec3 a=vec3(ax,q.yz);
    arbW=seg(a,vec3(.42,-.5,.0),vec3(.86,-1.06,.3),.1,.085);                                       // front legs
    arbW=min(arbW,seg(q,vec3(0.,.5,-.3),vec3(0.,-1.06,-.95),.08,.075));                            // back leg
    arbW=min(arbW,arbB(q-vec3(0.,-.68,.2),vec3(.98,.065,.3),.05));                                 // the shelf the canvas stands on
    arbW+=.5*(1.-gB);d=mix(d,c,gB);LIMB=step(arbW,d);return smin(d,arbW,.02*gB);}       // the wood only comes out once the canvas has its shape
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){shapeD(q,0.);
    if(LIMB>.5){float g=noise(vec2(q.x*5.+q.z*4.,q.y*44.))*.6+noise(vec2(q.x*40.,q.y*9.+q.z*9.))*.4;GLOSS=.35;
      vec3 c=mix(vec3(.34,.16,.07),vec3(.9,.62,.36),dif)*(.84+.28*g);float k=hash(floor(q.xz*9.));
      float s=smoothstep(.5,.3,length(fract(q.xz*9.+q.y*2.)-.5)*2.)*step(.78,k)*step(.4,n.y);return mix(c,k>.9?vec3(.95,.32,.3):vec3(.16,.5,.9),s);}
    float a=smoothstep(.02,.004,arbP);if(a<.01)return col;
    float h=floor(clamp(q.x,-.89,.89)/.215+.5);h=mod(h*2.+20.,5.);
    vec3 t=h<.5?vec3(.98,.3,.3):h<1.5?vec3(1.,.74,.1):h<2.5?vec3(.1,.68,.62):h<3.5?vec3(.2,.42,.95):vec3(.93,.36,.66);
    GLOSS=mix(GLOSS,1.5,a);return mix(col,t*mix(.5,1.08,dif),a);}`},
colour:{name:"canvas filling with paint",glow:"1.,.95,.88",code:`vec2 v=vec2(q.x+.6*q.z*step(.75,abs(q.x)),q.y);
    float we=sin(v.x*130.)*sin(v.y*130.),th=.5*noise(vec2(v.x*9.,v.y*130.))+.5*noise(vec2(v.x*130.,v.y*9.));
    vec3 c=mix(vec3(.66,.58,.54),vec3(1.,.975,.93),dif)*(.93+.03*we+.08*th);GLOSS=.25;
    float keep=max(smoothstep(-.32,-.12,q.z),smoothstep(.8,.92,abs(q.x)));if(keep<.01)return c;vec3 bare=c;   // paint wraps round the sides, the back stays bare
    // splashes that open one after the other as the pet learns
    for(int i=0;i<7;i++){float k=float(i);
      vec4 s=i==0?vec4(-.74,-.36,.27,0.):i==1?vec4(.76,-.3,.25,1.):i==2?vec4(.72,.56,.2,2.):i==3?vec4(-.76,.5,.22,3.):i==4?vec4(.16,-.5,.17,4.):i==5?vec4(-.25,-.56,.13,1.):vec4(.5,-.62,.15,0.);
      float g=smoothstep(.12+k*.09,.5+k*.08,gC);if(g<.01)continue;
      vec2 p=v-s.xy;float a=atan(p.y,p.x),r=length(p),R=s.z*g;
      float d=(r-R*(.84+.1*sin(a*5.+k*2.)+.07*sin(a*7.+k*5.)+.05*sin(a*12.+k)))*.85;
      float y=clamp(p.y,-R*(1.5+.5*sin(k*3.)),0.);d=smin(d,length(vec2(p.x-.35*R*sin(k*4.),p.y-y))-.028*g+.014*y,.04);                                       // one run of paint going down
      for(int j=0;j<3;j++){float b=k*2.1+float(j)*2.3;d=smin(d,length(p-R*(1.25+.16*sin(b*3.))*vec2(cos(b),sin(b)))-.15*R*(1.+.45*sin(b*5.)),.05);}              // small drops
      if(d<.02){vec3 t=s.w<.5?vec3(.99,.36,.33):s.w<1.5?vec3(.18,.5,.97):s.w<2.5?vec3(1.,.77,.14):s.w<3.5?vec3(.1,.72,.62):vec3(.72,.36,.9);
        float m=smoothstep(.008,-.008,d);t*=mix(.55,1.06,dif)*(1.-.16*smoothstep(-.03,.0,d));GLOSS=mix(GLOSS,1.1,m);c=mix(c*(1.-.2*smoothstep(.02,.0,d)),t,m);}}
    return mix(bare,c,keep);`},
skin:{name:"thick brush strokes",limbs:1,code:`
    vec3 arkK;
    // height of the paint at a point; also leaves the paint colour in arkK
    float arkS(vec2 p,vec2 a,vec2 b,float w,float bend,float id){vec2 d=b-a;float L=length(d);d/=L;p-=a;vec2 u=vec2(dot(p,d),dot(p,vec2(-d.y,d.x)));
      float x=u.x/L;u.y-=bend*4.*x*(1.-x);float t=u.y/w;if(abs(t)>1.||x<-.1||x>1.1)return 0.;
      float br=noise(vec2(t*7.+id*7.,x*1.5)),e=smoothstep(-.05,.01,x+.06*(br-.5))*smoothstep(1.04,.97,x+.28*max(br-.45,0.));    // a round start and a ragged end
      return e*smoothstep(1.,.72,abs(t))*(.66+.34*noise(vec2(t*9.+id*3.,x*2.)));}
    float arkH(vec2 f){float h=0.,z;
      z=arkS(f,vec2(.66,-.72),vec2(-.56,-.8),.1,-.07,2.);if(z>.12){h=z;arkK=vec3(1.,.73,.1);}
      z=arkS(f,vec2(-.7,-.36),vec2(.66,-.46),.105,-.13,1.);if(z>.12){h=z;arkK=vec3(.98,.27,.3);}
      z=arkS(f,vec2(-.88,.42),vec2(-.86,-.24),.085,.05,3.);if(z>.12){h=z;arkK=vec3(.1,.68,.62);}
      z=arkS(f,vec2(.88,-.2),vec2(.84,.44),.085,.05,4.);if(z>.12){h=z;arkK=vec3(.2,.43,.96);}
      z=arkS(f,vec2(-.34,.75),vec2(.36,.78),.085,.05,5.);if(z>.12){h=z;arkK=vec3(.74,.33,.88);}
      return h;}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){arkK=col;float s=arkH(f+vec2(-.016,.02)),lo=arkH(f+vec2(.007,-.009));arkK=col;float h=arkH(f),a=smoothstep(.1,.22,h);
      vec3 c=mix(col,col*.62,.7*smoothstep(.1,.4,s));float li=.74+.34*max(dot(n,normalize(vec3(-.4,.7,.6))),0.),b=h-lo;
      vec3 t=arkK*li*(1.+clamp(b,-.5,.5)*.9);t+=.55*smoothstep(.16,.5,b);GLOSS=mix(GLOSS,1.4,a);return mix(c,t,a);}`},
top:{name:"painter's beret",k:'.03',code:`float artS;
    float topD(vec3 q){float g=gT+.001;vec3 p=(q-vec3(.03,.9,0.))/g;p.xy=rot(.2)*p.xy;
      vec3 e=p-vec3(.1,.13,0.);e.y+=.16*e.x*e.x*step(0.,e.x);float r=length(e/vec3(.66,.2,.6)),d=(r-1.)*.2+.012*sin(atan(e.z,e.x)*9.)*smoothstep(.4,1.,r)*smoothstep(.05,-.05,e.y);
      float b=length(vec2(length(p.xz)-.43,p.y+.02))-.06;d=smin(d,b,.05);
      artS=seg(p,vec3(.08,.3,0.),vec3(.05,.42,0.),.035,.025);return smin(d,artS,.04)*.8*g;}
    vec3 topC(vec3 q,vec3 n,float dif){vec3 p=(q-vec3(.03,.9,0.))/(gT+.001);p.xy=rot(.2)*p.xy;GLOSS=.12;
      vec3 c=mix(vec3(.28,.02,.1),vec3(.9,.16,.27),dif)*(.95+.07*noise(vec2(p.x,p.z+p.y)*30.));
      c=mix(c,mix(vec3(.12,.02,.07),vec3(.5,.08,.17),dif),smoothstep(.05,.02,p.y+.0)*smoothstep(.3,.4,length(p.xz))*step(length(p.xz),.5));
      vec2 u=p.xy;float s=min(length((u-vec2(.33,.17))*vec2(1.,1.3))-.055,length(u-vec2(.42,.12))-.022);
      if(p.z>0.){c=mix(c,vec3(1.,.78,.16)*(.5+.6*dif),smoothstep(.008,-.008,s));c=mix(c,vec3(.2,.62,.95)*(.5+.6*dif),smoothstep(.008,-.008,min(length((u-vec2(-.18,.15))*vec2(1.,1.2))-.045,length(u-vec2(-.26,.1))-.018)));}return c;}`},
sides:{name:'palette and a pot of brushes',k:'.02',fade:'.01',code:`float arsK;vec3 arsP;
    float sideD(vec3 q){float g=gL+.001;
      if(q.x>0.){vec3 p=(q-vec3(1.15,-.3,.42))/g;p.xz=rot(.25)*p.xz;p.yz=rot(-.3)*p.yz;p.xy=rot(-.35)*p.xy;arsP=p;
        vec2 u=p.xy;float d=ell(u,vec2(.36,.28));d=-smin(-d,length(u-vec2(-.34,-.2))-.13,.08);d=max(d,.055-length(u-vec2(-.13,-.1)));
        vec2 w=vec2(d,abs(p.z)-.02);d=length(max(w+.012,0.))+min(max(w.x,w.y)+.012,0.)-.012;arsK=0.;
        float a=atan(u.y,u.x),id=clamp(floor(a/.62+.5),-1.,4.),an=id*.62;float b=(length((p-vec3(.25*cos(an),.18*sin(an),.03))/vec3(1.,1.,.7))-.058)*.7;if(b<d+.004){d=min(d,b);arsK=id+2.;}
        return d*g;}
      vec3 p=(q-vec3(-1.27,-1.04,.3))/g;arsP=p;float r=length(p.xz);
      float d=max(r-.15-.03*smoothstep(.1,.34,p.y),abs(p.y-.17)-.17);d=max(d,-max(r-.13-.03*smoothstep(.1,.34,p.y),.28-p.y))-.012;arsK=10.;
      for(int i=0;i<3;i++){float k=float(i);vec3 t=i==0?vec3(-.12,.72,.03):i==1?vec3(.06,.82,-.05):vec3(.15,.62,.08);vec3 o=vec3(-t.x*.5,.05,-t.z);
        float h=seg(p,o,t,.02,.026),b=seg(p,t,t+(t-o)*.22,.045,.008);if(h<d){d=h;arsK=11.;}if(b<d){d=b;arsK=12.+k;}}
      return d*g*.9;}
    vec3 sideC(vec3 q,vec3 n,float dif){sideD(q);vec3 p=arsP;float k=arsK;GLOSS=.5;
      if(k<.5)return mix(vec3(.36,.18,.08),vec3(.93,.67,.4),dif)*(.86+.24*noise(vec2(p.x*6.+p.y*3.,p.y*40.)));
      if(k<9.){GLOSS=1.5;vec3 t=k<1.5?vec3(1.,.97,.92):k<2.5?vec3(.98,.28,.28):k<3.5?vec3(1.,.55,.12):k<4.5?vec3(1.,.82,.14):k<5.5?vec3(.16,.72,.5):vec3(.2,.44,.96);return t*mix(.5,1.08,dif);}
      if(k<10.5){vec3 c=mix(vec3(.3,.42,.55),vec3(.86,.95,1.),dif);GLOSS=1.;float y=p.y-.2-.02*sin(atan(p.x,p.z)*5.);return mix(c,mix(vec3(.08,.2,.5),vec3(.3,.6,.98),dif),.85*smoothstep(.01,-.01,y)*smoothstep(.0,.02,p.y-.03));}
      if(k<11.5)return p.y>.6?mix(vec3(.4,.4,.45),vec3(.95,.95,1.),dif):mix(vec3(.3,.1,.06),vec3(.93,.5,.25),dif);
      GLOSS=1.2;return (k<12.5?vec3(.98,.3,.3):k<13.5?vec3(1.,.76,.12):vec3(.62,.34,.9))*mix(.5,1.08,dif);}`},
floating:{name:'brush painting the air',code:`float arfA,arfK;vec3 arfP;
    float floatD(vec3 q){float g=gF+.001,t=time*.55;vec2 c=q.xy-vec2(0.,.4);
      float h=1.57-1.2*sin(t),a=1.57-1.2*sin(t-.8),b=1.57-1.2*sin(t-1.6),lo=min(h,min(a,b)),hi=max(h,max(a,b));             // the brush swings over the head, the paint follows
      float an=atan(c.y,c.x);if(an<-1.57)an+=6.2832;arfA=an;float e=clamp(an,lo,hi),w=mix(1.,.25,smoothstep(.3,1.6,abs(e-h)))*g;
      vec2 k=vec2(cos(e),sin(e));float R=1.2+.03*sin(e*7.);vec3 p=vec3(dot(c,k)-R,dot(c,vec2(-k.y,k.x)),q.z+.2-.05*sin(e*5.));
      vec2 u=abs(p.xz)-vec2(.085,.022)*w;float d=length(vec3(max(u,0.),p.y))+min(max(u.x,u.y),0.)-.022*w;d+=.008*w*sin(p.x*120.);arfK=0.;
      k=vec2(cos(h),sin(h));R=1.2;p=vec3(c-k*R,q.z+.2);p.xy=vec2(dot(p.xy,k),dot(p.xy,vec2(-k.y,k.x)));p.xy=rot(-.3*cos(t))*p.xy;p/=g;arfP=p;
      float m=seg(p,vec3(-.04,0.,.0),vec3(.12,0.,.05),.05,.07),f=seg(p,vec3(.13,0.,.05),vec3(.19,0.,.07),.055,.042),s=seg(p,vec3(.19,0.,.07),vec3(.46,0.,.16),.036,.016);
      m=min(m,min(f,s))*g;if(m<d){arfK=1.;d=m;}return d*.85;}
    vec3 arfC(float a){float h=clamp((a-.3)/2.6,0.,1.)*4.;vec3 c=mix(vec3(.2,.45,.97),vec3(.1,.72,.6),smoothstep(.2,.8,h));c=mix(c,vec3(1.,.8,.14),smoothstep(1.2,1.8,h));c=mix(c,vec3(.99,.42,.25),smoothstep(2.2,2.8,h));return mix(c,vec3(.93,.3,.62),smoothstep(3.2,3.8,h));}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);GLOSS=1.4;if(arfK<.5)return arfC(arfA)*mix(.55,1.08,dif);
      float x=arfP.x;if(x<.07+.012*sin(atan(arfP.y,arfP.z)*5.))return arfC(1.57-1.2*sin(time*.55))*mix(.55,1.08,dif);
      if(x<.125){GLOSS=.3;return mix(vec3(.3,.17,.1),vec3(.86,.62,.4),dif);}
      if(x<.2){GLOSS=1.5;return mix(vec3(.4,.4,.46),vec3(.98,.98,1.),dif);}return mix(vec3(.38,.06,.05),vec3(.95,.3,.2),dif);}`},
});
