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
