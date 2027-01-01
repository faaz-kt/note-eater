subject('volcano',{name:'Volcanoes',
body:{name:'little mountain',top:{move:[0,.0,0],size:.92},sides:{move:[0,-.16,0],size:1},face:{move:[0,-.2],size:.95},shadow:1.08,code:`
  float voRock(vec3 p,float r){return max(length(p)-r,dot(abs(p),vec3(.577))-r*.83);}
  // distance to the edge of the nearest lava stream: two in front beside the face, two behind
  float voStream(vec3 q){float s=q.x<0.?-1.:1.,a=abs(atan(q.x,q.z*1.25)),r=length(q.xz),y=q.y,w=mix(.2,.085,smoothstep(-1.,.7,y));
    float e=abs(a-(s>0.?1.:.92)-.1*sin(y*5.+s*1.3)-.04*sin(y*11.+s))*r;e=length(vec2(e,max((s>0.?-1.2:-.58)-y,0.)));
    return min(e,abs(a-2.3-.1*sin(y*6.+s))*r)-w;}
  float voStones(vec3 q){if(q.y>-.3)return q.y+.64;float s=q.x<0.?-1.:1.;vec3 p=vec3(abs(q.x),q.y,q.z);
    vec3 f=p-vec3(.43,-.9,1.06);f.xz=rot(.5)*f.xz;float d=voRock(f/vec3(1.15,.85,1.2),.21)*.85;
    vec3 b=p-vec3(1.2+.07*s,-.9,.42-.2*s);b.xy=rot(.5+.4*s)*b.xy;d=min(d,voRock(b,.18-.03*s));
    b=p-vec3(1.2-.05*s,-.95,-.3-.2*s);b.xz=rot(.9)*b.xz;return min(d,voRock(b,.15));}
  float shapeD(vec3 q,float d){
    vec3 o=q;q.xz*=mix(vec2(1.),vec2(.975,1.2),smoothstep(.65,-.5,q.y));float an=atan(q.x,q.z),v=clamp((.95-q.y)*.5,0.,1.),m=clamp(smoothstep(.55,1.,abs(an))+smoothstep(-.42,-.65,q.y),0.,1.);
    float R=.42+.86*pow(v,1.1)+.06*smoothstep(-.6,-1.05,q.y);
    R+=m*(.05+.2*v)*(abs(fract(an*1.2732+.14*sin(q.y*4.)+.25)-.5)*2.-.55)+m*.07*(abs(fract(an*2.5465+q.y*1.6)-.5)*2.-.5);
    float h=(length(q.xz)-R)*.72;h=-smin(-h,.95-q.y,.3);h-=.045*smoothstep(.06,-.08,voStream(o));
    return smin(mix(d,h*.9,gB),voStones(o)*.9+.3*(1.-gB),.03);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    vec2 v=wrap(q);vec3 rock=mix(vec3(.14,.07,.09),vec3(.56,.39,.36),dif)*(.7+.6*fbm(v*vec2(5.,6.)));
    float e=voStream(q),st=voStones(q);col=mix(col,rock,.75*smoothstep(1.25,.8,length((q.xy-vec2(0.,-.08))/vec2(.62,.46)))*step(0.,q.z));
    col=mix(col,rock*1.1,smoothstep(.03,.0,st));
    col=mix(col,rock*.45,smoothstep(.07,.0,e)*step(.02,st));
    float fl=noise(vec2(v.x*9.,v.y*5.+time*.5))*.6+noise(vec2(v.x*18.,v.y*11.+time*.8))*.4;
    vec3 lava=mix(vec3(.95,.22,.02),vec3(1.,.85,.3),smoothstep(.0,-.1,e)*.55+.5*smoothstep(.4,.75,fl));
    float l=smoothstep(.012,-.012,e)*step(.02,st);col=mix(col,lava,l);GLOSS=mix(.25,.6,l);EMIT=mix(EMIT*step(.02,st),lava*.16,l);return col;}`},
colour:{name:"cracked rock, hot base",glow:"1.,.55,.25",ink:"1.,.9,.78",code:`vec2 v=wrap(q);float r=fbm(v*vec2(4.,5.)),k=abs(noise(v*vec2(3.2,3.6)+2.)-.5)+abs(noise(v*7.)-.5)*.3;
    vec3 c=mix(vec3(.13,.06,.08),vec3(.48,.31,.3),dif)*(.62+.75*r);
    float hot=smoothstep(.05,-1.,q.y);c*=1.-.5*smoothstep(.1,.03,k);
    c=mix(c,vec3(1.,.5,.1)+vec3(.0,.3,.1)*smoothstep(.03,.0,k),smoothstep(.1,.03,k)*hot*(.8+.2*sin(time*2.+v.x*3.)));
    return mix(c,vec3(1.,.42,.07),.75*smoothstep(-.6,-1.08,q.y+.12*r));`},
skin:{name:"glowing lava cracks",allround:1,limbs:1,code:`// cells of cooled crust in space, so the cracks run over arms and backs without seams
    vec3 voH(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5);}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
      vec3 p=q*2.5+vec3(3.3,1.7,5.1);p+=.16*vec3(noise(q.yz*6.),noise(q.zx*6.+4.),noise(q.xy*6.+8.));vec3 i=floor(p),w=p-i;float a=9.,b=9.;vec3 id=i;
      for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(float(x),float(y),float(z)),r=g+voH(i+g)*.85-w;float d=dot(r,r);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}
      float e=sqrt(b)-sqrt(a),h=voH(id+9.).x,wi=.05+.05*noise(q.xy*3.+q.z*2.);
      float beat=.82+.18*sin(time*1.7+q.y*4.+q.x*2.);
      col=mix(col,col*(.55+.25*h)+vec3(.05,.015,.01),.75*smoothstep(.5,.1,e));
      vec3 lava=mix(vec3(1.,.27,.02),vec3(1.,.9,.42),smoothstep(wi*.75,.0,e));float l=smoothstep(wi+.02,wi-.01,e);
      GLOSS=mix(.5,.2,l);col=mix(col,vec3(.16,.05,.05),.7*smoothstep(wi+.09,wi+.01,e));
      EMIT=vec3(1.,.3,.03)*.3*beat*smoothstep(wi+.17,wi*.5,e);return mix(col,lava*beat,l);}`},
top:{name:"crater with lava",k:".2",code:`float topD(vec3 q){vec3 p=q-vec3(0.,.55,0.);float h=mix(.4,.86,gT),an=atan(p.z,p.x);p.xz*=1.+.06*sin(an*7.)*smoothstep(.1,.5,p.y);
      float d=seg(p,vec3(0.),vec3(0.,h,0.),.55,.2+.04*gT);float cut=.23*smoothstep(0.,.7,gT);d=max(d,p.y-h-.02);d=max(d,cut-length(p-vec3(0.,h+.08,0.)));
      return min(d,max(length(p.xz)-cut,abs(p.y-h+.09+.015*sin(time*3.+p.x*20.))-.02))*.9;}
    vec3 topC(vec3 q,vec3 n,float dif){vec2 v=vec2(atan(q.x,q.z),q.y);float h=.55+mix(.4,.86,gT),r=fbm(v*vec2(4.,6.));
      vec3 c=mix(vec3(.13,.07,.09),vec3(.5,.33,.31),dif)*(.6+.8*r);
      float run=.06+.5*gT*pow(.5+.5*sin(v.x*3.+1.2+.5*sin(v.x*2.)),3.)+.16*gT*pow(.5+.5*sin(v.x*7.+2.),4.);run=max(run,.74*gT*smoothstep(.32,.0,abs(abs(v.x)-1.02-.06*sin(v.y*9.))));
      float l=q.y-(h-run);vec3 lava=mix(vec3(1.,.3,.03),vec3(1.,.82,.25),smoothstep(.0,.3,l+.1*noise(vec2(v.x*8.,v.y*6.+time))));
      GLOSS=mix(.3,.7,smoothstep(.0,.02,l));EMIT=vec3(.1,.04,0.)*smoothstep(.0,.05,l);if(length(q.xz)<.24*smoothstep(0.,.7,gT)&&q.y<h)return vec3(1.,.72,.2)+.2*noise(q.xz*14.+time);
      return mix(mix(c,c*.5,smoothstep(-.06,.0,l)),lava,smoothstep(.0,.02,l));}`},
sides:{name:"ring of lava rocks",outside:1,k:".02",fade:".02",code:`// seven rocks drifting slowly round
    vec4 voR;float voK(vec3 q){float n=length(vec2(length(q.xz)-mix(.7,1.4,gL),q.y+.46))-.32;if(n>.35)return n;n=7.;float an=atan(q.z,q.x)+time*.12,id=floor(an/6.2832*n+.5);an-=id*6.2832/n;id=mod(id,7.);float h=hash(vec2(id,2.)),r=length(q.xz);
      vec3 p=vec3(r*cos(an)-mix(.7,1.4,gL),q.y+.5-.09*h-.03*sin(time*1.3+id*2.),r*sin(an));p.xy=rot(id*1.3+time*.2)*p.xy;p.yz=rot(id*2.1)*p.yz;
      float s=(.105+.075*h)*gL;p.x*=.85;voR=vec4(p/max(s,.02),h);return max(length(p)-s,dot(abs(p),vec3(.577))-s*.83);}
    float sideD(vec3 q){return voK(q)*.8;}
    vec3 sideC(vec3 q,vec3 n,float dif){voK(q);vec3 p=voR.xyz;GLOSS=.25;
      vec3 c=mix(vec3(.13,.07,.09),vec3(.56,.4,.38),dif)*(.75+.5*noise(p.xy*4.+p.z*3.));
      vec3 w=p+.35*sin(p.yzx*2.3+voR.w*20.);float k=min(abs(w.x+.25*w.z),max(abs(w.y-.1+.3*w.x),w.x));float l=smoothstep(.13,.07,k);
      EMIT=vec3(1.,.3,.03)*.25*smoothstep(.3,.05,k);return mix(c,mix(vec3(1.,.32,.03),vec3(1.,.86,.35),smoothstep(.08,.0,k)),l);}`},
floating:{name:"smoke and embers",code:`vec2 SM;float floatD(vec3 q){float d=seg(q,vec3(.6,.75,.15),vec3(1.1,2.05,.15),.5,.62),e=9.;if(d>.35)return d;d=9.;   // far away: a rough answer is enough
      for(int i=0;i<4;i++){float k=float(i),h=fract(time*.1+k/4.+.06),r=(.11+.2*h)*smoothstep(1.,.86,h)*smoothstep(-.05,.12,h)*gF;vec3 c=vec3(.6+.5*h+.06*sin(time*.8+k*2.),.72+1.3*h,.1);float a=k*2.1+time*.25;
        vec3 o=vec3(cos(a),sin(a),.5)*r*.72;float b=smin(length(q-c)-r,length(q-c-o)-r*.72,.05);b=smin(b,length(q-c+o.yxz*vec3(1.,-1.,-.6))-r*.68,.05);b=smin(b,length(q-c+vec3(o.x,-o.y*.6,-r*.3))-r*.6,.05);d=min(d,b);}
      for(int i=0;i<5;i++){float k=float(i),h=fract(time*.23+k*.37);vec3 c=vec3(.55+.75*h*hash(vec2(k,1.))+.1*sin(time*3.+k),.85+1.3*h,.38);e=min(e,length(q-c)-.03*gF*smoothstep(1.,.6,h));}
      d-=.006*gF*sin(q.x*19.)*sin(q.y*19.+time)*sin(q.z*19.);SM=vec2(d,e);return min(d,e)*.85;}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);if(SM.y<SM.x)return vec3(1.,.66,.15);float y=clamp((q.y-.75)/1.2,0.,1.);
      vec3 c=mix(mix(vec3(.2,.17,.19),vec3(.58,.55,.59),y),mix(vec3(.6,.56,.58),vec3(.97,.95,.96),y),smoothstep(.1,.8,dif));return mix(c,vec3(1.,.42,.08),.85*smoothstep(.3,-.7,n.y)*smoothstep(.45,.0,y));}`},
});
