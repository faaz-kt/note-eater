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
