subject('zoology',{name:'Zoology',
body:{name:'tiger cub',top:{move:[0,.05,.14],size:1.15},sides:{move:[0,.2,.05],size:.9},face:{move:[0,.1],size:1},shadow:1.1,code:`
  // a cub lying down: big head, low body behind it, two front paws under the chin, tail curling up on one side
  float tgL,tgN; // place along the tail, for its rings
  float tgPaw,tgTail;
  float tgE(vec3 p,vec3 r){return (length(p/r)-1.)*min(r.x,min(r.y,r.z));}
  // a bent stretch of tail: centre, radius, where it starts and how far it turns
  float tgArc(vec3 p,vec2 c,float r,float from,float turn,float l){vec2 v=p.xy-c;float gap=3.1416-.5*turn,u=clamp(mod(atan(v.y,v.x)-from+gap,6.2832)-gap,0.,turn);tgN=l+r*u;return length(vec3(v-r*vec2(cos(from+u),sin(from+u)),p.z))-.1;}
  float shapeD(vec3 q,float d){vec3 a=vec3(abs(q.x),q.y,q.z);
    float f=tgE(q-vec3(0.,.22,.2),vec3(.93,.78,.78));f=smin(f,tgE(q-vec3(0.,-.06,.26),vec3(.84,.5,.68)),.25);
    f=smin(f,tgE(q-vec3(0.,-.5,-.35),vec3(.8,.56,.9)),.12);
    f=smin(f,tgE(a-vec3(.68,-.7,-.42),vec3(.32,.37,.46)),.1);
    f=mix(d,f,gB);
    tgPaw=seg(a,vec3(.48,-.62,.2),vec3(.44,-.84,.55+.33*gB),.2,.205)+.05*(1.-gB);
    vec3 p=(q-vec3(.08,-.62,-.82))/max(gB,.05);p.x-=.07*sin(time*1.6)*(p.y+.1)+.04;p.z-=.72*max(p.y+.14,0.);   // along, up, curl over
    float t=seg(p,vec3(0.),vec3(.79,-.14,0.),.1,.1),e;tgL=clamp(p.x,0.,.79);
    e=tgArc(p,vec2(.82,.34),.48,-1.63,1.63,.79);if(e<t){t=e;tgL=tgN;}
    e=seg(p,vec3(1.3,.34,0.),vec3(1.3,.8,0.),.1,.1);if(e<t){t=e;tgL=1.57+clamp(p.y-.34,0.,.46);}
    e=tgArc(p,vec2(1.13,.8),.17,0.,3.5,2.03);if(e<t){t=e;tgL=tgN;}t*=max(gB,.05);
    tgTail=t+.15*(1.-gB);float l=min(tgPaw,tgTail);LIMB=gB*smoothstep(-.01,.06,f-l);
    return min(smin(f,tgPaw,.07),smin(f,tgTail,.1));}
#ifndef BODYKNOWN
#define BODYKNOWN
  float bodyD(vec3 q);
#endif
  float topAt(vec3 q,float d);
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    float body=bodyD(q);vec3 cream=mix(vec3(.72,.5,.4),vec3(1.,.97,.9),dif),dark=mix(vec3(.1,.04,.03),vec3(.27,.14,.1),dif),warm=mix(vec3(.68,.22,.03),vec3(1.,.66,.22),dif);
    float head=smoothstep(-.02,.05,min(tgPaw,tgTail)-body)*smoothstep(.1,.3,n.z);
    vec2 p=q.xy-vec2(0.,.2)-look*vec2(.1,.07);float ax=abs(p.x);
    // pale belly, muzzle, and the patches over the eyes
    col=mix(col,cream,smoothstep(.1,-.06,ell(q.xy-vec2(0.,-.75),vec2(.5,.36)))*head);
    col=mix(col,cream,smoothstep(.05,-.03,min(ell(vec2(ax-.13,p.y+.2),vec2(.24,.17)),ell(p+vec2(0.,.36),vec2(.3,.17))))*head);
    col=mix(col,cream,.9*smoothstep(.04,-.03,ell(rot(-.35)*vec2(ax-.34,p.y-.33),vec2(.17,.085)))*head);
    // three marks on the forehead
    float y=p.y,m=max(abs(ax)-.038*smoothstep(.36,.52,y),.36-y);m=min(m,max(abs(ax-.19-.1*(y-.4))-.034*smoothstep(.43,.58,y),.43-y));
    col=mix(col,dark,smoothstep(.008,-.008,m)*head*step(.3,y)*(gT>.01?smoothstep(-.02,.0,topAt(q,body)-body):1.));DB=body;
    // small nose
    vec2 k=p+vec2(0.,.095);float no=max(ell(k-vec2(0.,.005),vec2(.07,.045)),ax*.75-k.y-.062);col=mix(col,mix(vec3(.35,.1,.1),vec3(.8,.38,.36),dif)+.25*smoothstep(.02,.0,length(k-vec2(-.02,.02))-.005),smoothstep(.008,-.008,no));
    // paws with pale toes
    float pw=smoothstep(.06,.02,tgPaw-body)*step(tgPaw,tgTail);vec2 c=vec2(abs(q.x)-.44,q.y+.84);
    col=mix(col,cream,pw*smoothstep(.0,.03,q.z-.72-.03*sin(c.x*30.)));
    col=mix(col,dark,pw*smoothstep(.014,.006,abs(abs(c.x)-.06-.1*max(c.y,-.1)))*smoothstep(.05,.0,c.y)*smoothstep(.8,.92,q.z)*.8);
    // ringed tail, dark at the tip
    float tl=smoothstep(.06,.02,tgTail-body)*step(tgTail,tgPaw);
    col=mix(col,mix(mix(warm,cream,.0),dark,max(smoothstep(.25,.45,sin(tgL*17.)),smoothstep(2.32,2.35,tgL))),tl);
    return col;}`},
colour:{name:"tiger orange",glow:"1.,.85,.5",code:`float b=smoothstep(-.3,-1.,q.y);return mix(mix(vec3(.66,.2,.03),vec3(.72,.42,.28),b),mix(vec3(1.,.62,.17),vec3(1.,.88,.68),b),dif);`},
skin:{name:"tiger stripes",allround:1,limbs:1,code:`vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
    float a=abs(atan(q.x,q.z)),sd=q.x<0.?3.:11.;
    // bands that start as points near the front and wrap round the sides, drooping a little
    float v=q.y*4.6+.55*a+.22*sin(a*3.+sd)+.25*noise(vec2(a*2.5,q.y*3.+sd)),id=floor(v),fr=fract(v)-.5,h=hash(vec2(id,sd));
    float w=.27*smoothstep(.55+.45*h,1.35+.3*h,a)*(1.-.75*smoothstep(2.3+.5*h,3.1,a))*(.75+.35*noise(vec2(a*4.,id)))-.045;
    float s=abs(fr)-w;
    // short ones in between
    float v2=v+.5,id2=floor(v2),h2=hash(vec2(id2,sd+5.)),c=1.5+.9*h2;s=min(s,abs(fract(v2)-.5)-(.16*smoothstep(.45,.1,abs(a-c))-.04));
    // over the top of the head they run front to back
    float u=q.x*4.4,t=abs(fract(u+.5)-.5)-.23*smoothstep(.55,1.,n.y+.1*hash(vec2(floor(u+.5),2.)))+.04;
    s=mix(s,t,smoothstep(.55,.7,n.y)*(1.-LIMB));
    // rings on arms, legs and tails
    float r=(length(q.xz)-q.y*.7)*4.6,g=abs(fract(r)-.5)-.17-.08*n.y;s=mix(s,g,LIMB);
    float li=dot(col,vec3(.4,.45,.15));return mix(col,mix(vec3(.1,.04,.03),vec3(.27,.14,.1),smoothstep(.2,.8,li)),smoothstep(.03,-.03,s));}`},
top:{name:'round ears',k:'.07',code:`
  vec3 tgEr;
  float topD(vec3 q){float g=max(gT,.02);vec3 p=vec3(abs(q.x)-.46-.06*g,q.y-.75-.07*g,q.z-.02);p.x-=sway*.15*sign(q.x)*max(p.y,0.);p.xy=rot(.5)*p.xy;p.y-=.07*g;p/=g*.9;
    float d=(length(p/vec3(.235,.235,.13))-1.)*.13;vec3 c=p-vec3(0.,.02,.14);float in_=(length(c/vec3(.15,.15,.12))-1.)*.12;tgEr=p;
    return max(d,-in_)*g*.9;}
  vec3 topC(vec3 q,vec3 n,float dif){topD(q);vec3 p=tgEr;vec3 w=mix(vec3(.66,.2,.03),vec3(1.,.62,.17),dif),k=mix(vec3(.1,.04,.03),vec3(.27,.14,.1),dif),c=mix(vec3(.75,.42,.36),vec3(1.,.84,.74),dif);
    float in_=(length((p-vec3(0.,.02,.14))/vec3(.15,.15,.12))-1.)*.12;
    vec3 o=mix(w,k,smoothstep(.02,-.02,p.z+.02)*smoothstep(-.08,.0,p.y));o=mix(o,c,smoothstep(.02,.0,length(p.xy-vec2(0.,.06))-.06)*step(p.z,0.));
    return mix(o,c,smoothstep(.02,.004,in_)*step(0.,p.z));}`},
floating:{name:'butterfly',code:`
  vec3 tgW;float tgB;
  float floatD(vec3 q){float g=max(gF,.02)*1.1;vec3 p=q-vec3(-1.24+.05*sin(time*.9),1.02+.06*sin(time*1.7),.35);p/=g;float far=length(p)-.36;if(far>.2)return far*g;
    p.xy=rot(.3)*p.xy;p.yz=rot(-.35)*p.yz;p.xz=rot(-.35)*p.xz;
    tgB=seg(p,vec3(0.,-.1,0.),vec3(0.,.1,0.),.016,.026);vec3 o=vec3(abs(p.x),p.y,p.z);tgB=min(tgB,seg(o,vec3(.01,.12,0.),vec3(.06,.2,.03),.007,.011));
    o.xz=rot(-.55-.45*sin(time*6.))*o.xz;tgW=o;
    float w=min(ell(rot(-.6)*(o.xy-vec2(.16,.1)),vec2(.165,.105)),ell(rot(.5)*(o.xy-vec2(.12,-.09)),vec2(.115,.085)));
    vec2 e=vec2(w+.012,abs(o.z)-.002);return min(tgB,min(max(e.x,e.y),0.)+length(max(e,0.))-.012)*g*.8;}
  vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 o=tgW;vec3 k=mix(vec3(.05,.03,.12),vec3(.2,.14,.32),dif);
    float u=ell(rot(-.6)*(o.xy-vec2(.16,.1)),vec2(.165,.105)),l=ell(rot(.5)*(o.xy-vec2(.12,-.09)),vec2(.115,.085)),w=min(u,l),r=length(o.xy);
    vec3 c=mix(mix(vec3(.02,.2,.62),vec3(.2,.72,1.),dif),mix(vec3(.25,.1,.6),vec3(.62,.5,1.),dif),smoothstep(.08,.26,r));
    c=mix(c,k,smoothstep(-.03,-.018,w));c=mix(c,k,.7*smoothstep(.007,.003,abs(u))*step(l,0.));
    c=mix(c,vec3(1.),smoothstep(.009,.004,abs(w+.014))*step(.6,sin(atan(o.y,o.x)*24.))*step(.14,r));
    GLOSS=.5;return mix(c,k,step(tgB,.004));}`},
});
