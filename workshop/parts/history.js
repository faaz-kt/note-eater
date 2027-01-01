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
