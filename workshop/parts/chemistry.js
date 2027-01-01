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
