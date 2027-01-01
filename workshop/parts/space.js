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
