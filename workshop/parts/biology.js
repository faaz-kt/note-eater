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
