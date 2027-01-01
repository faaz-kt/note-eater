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
