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
