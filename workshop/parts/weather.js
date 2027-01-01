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
