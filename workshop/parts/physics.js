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
