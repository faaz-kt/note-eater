subject('engineering',{name:'Engineering',
body:{name:'tower being built',top:{move:[0,.29,0],size:1},sides:{move:[0,-.06,0],size:.98},face:{move:[0,.02],size:.95},shadow:.85,code:`
  float plainD(vec3 q);
  float egBox(vec3 p,vec3 b,float r){vec3 a=abs(p)-b+r;return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-r;}
  vec2 egEG;   // walls, steel frame
  float shapeD(vec3 q,float d){
    float w=egBox(q-vec3(0.,-.25,0.),vec3(.85,.88,.75),.27);               // main floors
    w=smin(w,egBox(q-vec3(0.,.8,0.),vec3(.57,.26*gB+.05,.5),.16),.05);     // core of the next floors
    float h=mix(d,w,gB);
    vec2 e=vec2(.7,.58)*mix(.6,1.,smoothstep(.2,.8,gB)),o=abs(q.xz)-e;vec3 a=vec3(o.x,q.y-.62,o.y);float up=.37*gB;
    h=min(h,egBox(q-vec3(0.,-.99,0.),vec3(.95,.12,.85)*mix(.8,1.,gB),.05)+.1*(1.-gB));   // pavement step
    h=min(h,egBox(q-vec3(0.,.62,0.),vec3(.9,.05,.8)*mix(.7,1.,gB),.03)+.06*(1.-gB));     // edge of the floor slab
    float f=egBox(a-vec3(0.,up*.5,0.),vec3(.045,up*.5+.05,.045),.015);f=min(f,max(abs(max(o.x,o.y)),abs(q.y-.62-up))-.042);
    egEG=vec2(h,f+.1*(1.-smoothstep(.2,.6,gB)));return min(egEG.x,egEG.y);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    shapeD(q,plainD(q));
    if(egEG.y<egEG.x){GLOSS=.5;return mix(vec3(.5,.13,.05),vec3(1.,.46,.2),dif);}
    if(abs(q.y+.99)<.13&&q.y>-1.2||abs(q.y-.62)<.06)return mix(vec3(.3,.34,.4),vec3(.88,.9,.9),dif);
    if(n.y>.6)return col*.9;
    // lit rooms: each window looks into a little box behind the wall
    bool front=abs(n.z)>abs(n.x);vec2 u=front?q.xy:vec2(q.z*sign(n.x)*-1.,q.y);vec3 r=front?vec3(RD.x*sign(n.z),RD.y,-RD.z*sign(n.z)):vec3(RD.z*-sign(n.x),RD.y,-RD.x*sign(n.x));
    if(front)u.x*=sign(n.z);r.z=max(r.z,.15);const float S=.27;vec2 k=vec2(u.x/S,(u.y+.72)/S),id=floor(k+.5),c=(k-id)*S;
    float lim=u.y>.6?.38:front?.68:.5,show=step(abs(id.x)*S+.1,lim)*step(u.y,1.07)*step(-.86,u.y)*step(.1,abs(id.y-5.));
    if(front&&n.z>0.)show*=step(.05,ell(id*S-vec2(0.,.72+.13),vec2(.6,.36)));
    vec2 wb=abs(c)-vec2(.085,.09);float d=length(max(wb,0.))+min(max(wb.x,wb.y),0.)-.012;
    if(show<.5)return col;
    vec3 t=vec3((.11*sign(r.x)-c.x)/(abs(r.x)<.001?.001:r.x),(.115*sign(r.y)-c.y)/(abs(r.y)<.001?.001:r.y),.2/r.z);float m=min(t.x,min(t.y,t.z));vec3 h=vec3(c,0.)+r*m;
    float ha=hash(id+(front?0.:7.)),on=smoothstep(.2,.26,ha+.12*sin(time*.5+ha*40.));
    vec3 room=m==t.z?vec3(1.,.8,.4):m==t.y?(r.y>0.?vec3(1.,.93,.66):vec3(.62,.34,.14)):vec3(.9,.58,.24);
    if(m==t.z){room*=1.-.35*smoothstep(.05,.11,abs(h.x));float s=floor(ha*9.);if(s>5.)room=mix(room,vec3(.45,.22,.2),smoothstep(.006,-.006,min(length(h.xy-vec2(.02,-.02))-.032,ell(h.xy-vec2(.02,-.12),vec2(.055,.075)))));}
    vec3 dark=mix(vec3(.1,.17,.27),vec3(.3,.45,.6),smoothstep(-.1,.1,c.x+c.y));
    float in1=smoothstep(.006,-.006,d);room=mix(dark,room,on);
    room=mix(room,vec3(.25,.28,.34),.9*smoothstep(.01,.004,abs(c.x)));
    vec3 o=mix(col,mix(vec3(.3,.34,.42),vec3(.96,.97,.98),dif),smoothstep(.03,.022,d));
    o=mix(o,room*mix(.75,1.,dif),in1);EMIT=mix(EMIT,vec3(.1,.06,.01)*on,in1);GLOSS=mix(GLOSS,.35,in1);return o;}`},
colour:{name:"brushed steel",glow:".85,.95,1.",code:`return mix(vec3(.2,.26,.34),vec3(.7,.78,.84),dif);`},
skin:{name:"riveted plates",allround:1,code:`vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
    vec2 v=wrap(q)*vec2(2.55,2.9)+vec2(0.,.45);float row=floor(v.y);v.x+=.5*mod(row,2.);vec2 id=floor(v),c=v-id,e=min(c,1.-c)/vec2(2.55,2.9);float h=hash(id+4.);
    vec3 o=col*(.9+.18*h)*(1.+.07*(noise(vec2(wrap(q).x*3.,q.y*90.))-.5));
    float d=min(e.x,e.y);o*=1.-.5*smoothstep(.014,.004,d);                                     // seam
    vec2 l=vec2(c.x<.5?1.:-1.,c.y<.5?1.:-1.);bool sx=e.x<e.y;float li=sx?l.x:-l.y;o=mix(o,li>0.?vec3(1.):col*.35,(li>0.?.45:.3)*smoothstep(.008,.0,abs(d-.02)));   // bevel
    vec2 g=c*vec2(6.,4.);vec2 gi=floor(g),gc=(g-gi-.5)/vec2(6.*2.55,4.*2.9);float edge=(gi.x<.5||gi.x>4.5||gi.y<.5||gi.y>2.5)?1.:0.;
    float r=length(gc);o=mix(o,col*.42,.7*edge*smoothstep(.03,.018,length(gc+vec2(-.004,.008))));
    o=mix(o,mix(col,vec3(1.),.3),edge*smoothstep(.021,.016,r));return mix(o,vec3(1.),.75*edge*smoothstep(.011,.004,length(gc+vec2(.006,-.007))));}`},
top:{name:"hard hat",k:".03",code:`vec3 egH(vec3 q){vec3 p=(q-vec3(0.,.86,0.))/max(gT,.04);p.x-=sway*.15*p.y;p.yz=rot(.09)*p.yz;p.xy=rot(-.07)*p.xy;return p;}
    float topD(vec3 q){vec3 p=egH(q);float dome=(length(p/vec3(.5,.43,.53))-1.)*.43,x=abs(p.x);
      float rib=max(dome-.035,min(x-.055,abs(x-.24)-.025));dome=max(smin(dome,rib,.02),-p.y);
      vec2 o=vec2(length(vec2(p.x,(p.z-.07)*.9))-.57,abs(p.y+.05*p.z-.01)-.012);float brim=length(max(o,0.))+min(max(o.x,o.y),0.)-.02;
      return smin(dome,brim,.05)*max(gT,.04)*.9;}
    vec3 topC(vec3 q,vec3 n,float dif){vec3 p=egH(q);vec3 c=mix(vec3(.8,.42,.0),vec3(1.,.85,.16),dif);
      vec2 b=vec2(p.x,p.y-.17);if(p.z>0.){float d=length(b)-.088;c=mix(c,vec3(1.)*mix(.7,1.,dif),smoothstep(.006,-.006,d));
        float a=atan(b.y,b.x),g=length(b)-.05-.012*smoothstep(-.3,.3,sin(a*8.));c=mix(c,vec3(.2,.3,.42),smoothstep(.006,-.006,max(g,.022-length(b))));}
      return c;}`},
sides:{name:"turning gears",k:".01",fade:".015",code:`// two gears each side: 12 and 8 teeth, same tooth size, so they really mesh
    const vec2 egEA=vec2(1.24,-.5),egEB=vec2(1.205,.035);
    float egGear(vec3 p,float R,float n,float a){float r=length(p.xy),t=atan(p.y,p.x)-a,w=6.2832/n;t-=w*floor(t/w+.5);vec2 s=r*vec2(cos(t),sin(t));
      vec2 b=vec2(abs(s.x-R)-.055,abs(s.y)-.052+.3*(s.x-R));float d=min(r-R+.035,length(max(b,0.))+min(max(b.x,b.y),0.)-.008);
      d=max(d,R*.52-r);d=min(d,r-R*.27);float sp=mod(atan(p.y,p.x)-a+.5236,1.0472)-.5236;d=min(d,max(abs(r*sin(sp))-.035,r-R*.7));
      vec2 o=vec2(d,abs(p.z)-.065);return length(max(o+.015,0.))+min(max(o.x,o.y)+.015,0.)-.015;}
    vec2 egG(vec3 q){float g=max(gL,.03),x=abs(q.x)+.45*(1.-gL),a=time*.5,f=atan(egEB.y-egEA.y,egEB.x-egEA.x);vec3 p=vec3(x,q.y,q.z-.16);
      return vec2(egGear(vec3((p.xy-egEA)/g,p.z/g),.32,12.,a),egGear(vec3((p.xy-egEB)/g,p.z/g),.213,8.,f+3.14159-(a-f)*1.5+.3927))*g;}
    float sideD(vec3 q){float b=length(vec3(abs(q.x)+.45*(1.-gL)-1.23,q.y+.22,q.z-.16))-.72;if(b>.25)return b;vec2 d=egG(q);return min(d.x,d.y)*.9;}
    vec3 sideC(vec3 q,vec3 n,float dif){vec2 d=egG(q);vec2 c=vec2(abs(q.x)+.45*(1.-gL),q.y)-(d.x<d.y?egEA:egEB);float r=length(c),R=d.x<d.y?.32:.213;
      vec3 o=d.x<d.y?mix(vec3(.5,.27,.05),vec3(1.,.8,.34),dif):mix(vec3(.5,.13,.05),vec3(1.,.47,.22),dif);
      o*=1.-.25*smoothstep(.012,.0,abs(r-R*.72));return mix(o,mix(vec3(.25,.3,.36),vec3(.85,.9,.95),dif),smoothstep(.006,-.006,r-R*.15));}`},
floating:{name:"little crane",code:`vec4 egEC;   // yellow frame, cable and hook, steel beam, block
    float egLat(vec2 p,float w,float s){float y=abs(fract(p.y/s)-.5)*2.;return min(abs(abs(p.x)-w),abs(p.x-w*(y*2.-1.))*.62)-.014;}
    vec3 egJ(vec3 q){vec3 p=q-vec3(1.22,1.84*gF-1.05*(1.-gF),-.62);p.xz=rot(.16*sin(time*.45)-.12)*p.xz;return p;}
    float floatD(vec3 q){vec3 m=q-vec3(1.22,0.,-.62),j=egJ(q);float top=1.84*gF-1.05*(1.-gF);
      vec2 a=vec2(m.x,m.z);if(abs(a.y)>abs(a.x))a=a.yx;
      float f=max(max(egLat(vec2(m.x,m.y),.07,.2),abs(m.z)-.05),abs(m.y-(top-1.05)*.5)-(top+1.05)*.5);
      float jl=2.44*gF;f=min(f,max(max(egLat(vec2(j.y,j.x),.06,.2),abs(j.z)-.045),abs(j.x+jl*.5-.12)-jl*.5-.1));
      f=min(f,seg(j,vec3(0.,0.,0.),vec3(0.,.12*gF,0.),.03,.02));f=min(f,seg(j,vec3(0.,.12*gF,0.),vec3(-1.3*gF,.06,0.),.01,.01));
      float l=(.46+.13*sin(time*.7))*gF;vec3 h=j-vec3(-2.44*gF,0.,0.)-vec3(-.0,-l,0.);
      float c=max(length(j.xz-vec2(-2.44*gF,0.))-.012,abs(j.y+l*.5)-l*.5);c=min(c,seg(h,vec3(0.,0.,0.),vec3(0.,.09,0.),.035,.03));
      h.y+=.17;h.xz=rot(time*.4)*h.xz;c=min(c,seg(vec3(abs(h.x),h.yz),vec3(0.,.16,0.),vec3(.2,.05,0.),.01,.01));
      vec2 i=vec2(abs(h.y)-.045,abs(h.z));float be=max(min(max(abs(i.x)-.012,i.y-.05),max(i.x,i.y-.012)),abs(h.x)-.235)-.006;
      vec3 w=abs(j-vec3(.15*gF,-.08,0.))-vec3(.07,.09,.07)*gF;float bl=length(max(w,0.))+min(max(w.x,max(w.y,w.z)),0.)-.015;
      egEC=vec4(f,c,be,bl);return min(min(f,c),min(be,bl));}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);float m=min(min(egEC.x,egEC.y),min(egEC.z,egEC.w));
      if(m==egEC.z)return mix(vec3(.5,.13,.05),vec3(1.,.46,.2),dif);if(m==egEC.y||m==egEC.w){GLOSS=.5;return mix(vec3(.16,.19,.25),vec3(.5,.56,.64),dif);}
      return mix(vec3(.72,.38,.0),vec3(1.,.84,.18),dif);}`},
});
