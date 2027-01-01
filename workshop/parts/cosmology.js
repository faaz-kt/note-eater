subject('cosmology',{name:'Cosmology',
// a black hole: a dark ball, a flat disc of hot gas, and the same gas seen bent up and over the top. As in real simulations the bent part follows the viewer, but only most of the way, so that no eye or mouth is ever painted on the gas
body:{name:'black hole',top:{move:[0,.16,0],size:.95},sides:{move:[0,.44,0],size:1},face:{move:[0,.22],size:1},shadow:.75,code:`
  #define COSBODY
  float plainD(vec3 q);
  const vec3 cbO=vec3(0.,.22,0.);
  vec3 cbV(vec3 q){q-=cbO;q.xz=rot(-yaw*.74)*q.xz;q.xy=rot(.1)*q.xy;return q;}
  vec3 cbF(vec3 q){q.y-=-.36+.44*gB;q.xz=rot(-yaw*.5)*q.xz;q.xy=rot(.1)*q.xy;return vec3(q.x,.98*q.y+.2*q.z,.98*q.z-.2*q.y);}   // flat in the plane of the disc
  float cbDisc(vec3 q){vec3 u=cbF(q);return length(vec2(max(abs(length(u.xz)-mix(.85,1.05,gB))-.13*gB,0.),u.y))-.035*gB;}
  float cbArch(vec3 v){float w=mix(.03,.1,smoothstep(-.7,.5,v.y));return length(vec2(max(abs(length(v.xy)-mix(.55,.88+w,gB))-w*gB,0.),v.z+.12))-.04*gB;}
  float shapeD(vec3 q,float d){vec3 v=cbV(q);float b=mix(d,length(q-cbO)-.88,gB),g=smin(cbDisc(q),cbArch(v),.16*gB);LIMB=step(g,b);return min(b,g);}
  vec3 cbHot(float x,float s){vec3 c=mix(vec3(1.,.97,.84),vec3(1.,.72,.24),smoothstep(0.,.45,x));c=mix(c,vec3(.95,.3,.05),smoothstep(.4,1.,x));return c*mix(.78,1.12,s);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){vec3 v=cbV(q),u=cbF(q);float a=cbDisc(q),b=cbArch(v),h=mix(plainD(q),length(q-cbO)-.88,gB);
    if(smin(a,b,.16*gB)>h){EMIT+=vec3(.5,.17,.03)*exp(-7.*abs(u.y))*.5;return col;}
    float k=smoothstep(-.06,.06,a-b),r1=length(u.xz),r2=length(v.xy),r=mix(r1,r2,k),x=mix((r1-.93)/.62,(r2-.86)/.34,k),t=a<b?atan(u.x,u.z):atan(v.x,v.y);
    float s=noise(vec2(r*42.,t*2.5+time*.9/r))*.6+noise(vec2(r*90.,t*5.+time*1.5/r))*.4;
    vec3 c=cbHot(x,s)*mix(1.12,.78,smoothstep(-1.,1.,v.x));GLOSS=0.;EMIT=c*.27;return c*.85;}`},
colour:{name:'black with a hot edge',glow:"1.5,.72,.28",ink:"1.,.88,.66",code:`GLOSS=.55;return mix(vec3(.008,.006,.02),vec3(.085,.06,.13),dif);`},
skin:{name:'spiral galaxy',allround:1,code:`
  vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){
  #ifdef COSBODY
    vec3 c=vec3(0.,.2,.1),N=normalize(vec3(.12,.35,.93));float R=1.05;
  #define RI .75
  #else
    vec3 c=vec3(0.,-.52,.3),N=normalize(vec3(.14,.76,.62));float R=.8;
  #define RI .3
  #endif
    N.xz=rot(yaw*.7)*N.xz;
    // where the line of sight meets a tilted galaxy floating inside the body
    vec3 U=normalize(cross(vec3(0.,1.,0.),N)),V=cross(N,U);float s=dot(c-q,N)/min(dot(RD,N),-.2),seen=smoothstep(-.06,.08,s);s=max(s,0.);vec3 was=col;
    vec3 p=q+RD*s-c;vec2 g=vec2(dot(p,U),dot(p,V))/R;float r=length(g),a=atan(g.y,g.x)+time*.16;
    float in1=smoothstep(1.05,RI,r),arm=.5+.5*cos(2.*a+6.5*log(r+.12)),dust=noise(vec2(cos(a),sin(a))*r*13.+3.);
    col=mix(col,vec3(.05,.02,.16),.88*smoothstep(1.05,.35,r));
    arm=pow(arm,1.6)*in1;
    col+=arm*mix(vec3(.3,.5,1.),vec3(.75,.55,1.),smoothstep(.2,.8,r))*(.45+.75*dust);
    col+=vec3(1.,.4,.65)*.55*arm*smoothstep(.6,.95,noise(vec2(cos(a),sin(a))*r*22.+9.));
    col*=1.-.55*smoothstep(.3,.0,abs(cos(a+3.25*log(r+.12)-.55)))*in1*smoothstep(.12,.3,r);
    col+=vec3(1.,.86,.6)*(exp(-r*r*55.)*1.1+.4*exp(-r*7.));
    vec2 w=vec2(cos(a),sin(a))*r*26.,id=floor(w);col+=step(.82,hash(id))*smoothstep(.28,.05,length(w-id-.5))*smoothstep(1.1,.6,r);
    return mix(was,col,seen);}`},
sides:{name:'glowing gas disc',outside:1,k:'.02',fade:'.02',code:`
    vec3 csF(vec3 q){q.y+=.36;q.xz=rot(-yaw*.5)*q.xz;q.xy=rot(.1)*q.xy;return vec3(q.x,.98*q.y+.2*q.z,.98*q.z-.2*q.y);}
    // thick and hot inside, thin and ragged outside
    float sideD(vec3 q){vec3 u=csF(q);float r=length(u.xz),t=atan(u.x,u.z),o=.035*sin(3.*t+time*1.1)+.02*sin(7.*t+time*1.7),h=mix(.06,.012,clamp((r-1.15)/.4,0.,1.));
      return (length(vec2(max(abs(r-mix(.7,1.34+o*.5,gL))-(.17+o*.5)*gL,0.),u.y))-h*gL)*.85;}
    vec3 sideC(vec3 q,vec3 n,float dif){vec3 u=csF(q);float r=length(u.xz),t=atan(u.x,u.z),x=(r-.93)/.66;
      float s=noise(vec2(r*36.-t*1.2,t*2.5+time*.9/r))*.6+noise(vec2(r*80.-t*2.,t*5.+time*1.5/r))*.4;
      vec3 c=mix(vec3(1.,.98,.86),vec3(1.,.74,.26),smoothstep(.15,.5,x));c=mix(c,vec3(.98,.34,.05),smoothstep(.45,.8,x));c=mix(c,vec3(.62,.08,.03),smoothstep(.75,1.05,x)*.8);
      c*=mix(.72,1.15,smoothstep(.2,.75,s))*mix(1.12,.8,smoothstep(-1.,1.,u.x));GLOSS=0.;EMIT=c*.27;return c*.85;}`},
floating:{name:'tiny galaxies',code:`
    // a two-armed swirl, flat, with a round bright middle
    float cgOne(vec3 p){float b=length(p)-1.1;if(b>.5)return b;float r=length(p.xz),t=atan(p.z,p.x)+time*.35;
      float k=abs(fract(r*1.25-t/3.14159)-.5)*.8,w=.17*(1.-.75*r);
      float arm=max(length(vec2(max(.4-k-w,0.),p.y))-.055,r-1.);return smin(arm*.7,length(p*vec3(1.,1.3,1.))*.8-.2,.1);}
    vec3 CG;vec3 cgP(vec3 q,int k){vec3 p=k==0?(q-vec3(1.18,1.32+.03*sin(time*1.1),.1))/.34:k==1?(q-vec3(-1.27,1.1+.03*sin(time*1.3+2.),0.))/.22:(q-vec3(-.88,1.66+.03*sin(time+4.),-.1))/.14;
      p/=gF+.001;p.xy=rot(k==0?-.35:k==1?.5:-.1)*p.xy;p.yz=rot(k==0?-.95:k==1?-.8:-1.1)*p.yz;return p;}
    float floatD(vec3 q){CG=vec3(cgOne(cgP(q,0))*.34,cgOne(cgP(q,1))*.22,cgOne(cgP(q,2))*.14)*(gF+.001);return min(CG.x,min(CG.y,CG.z));}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 p=CG.x<min(CG.y,CG.z)?cgP(q,0):CG.y<CG.z?cgP(q,1):cgP(q,2);float r=length(p.xz);
      vec3 a=CG.x<min(CG.y,CG.z)?vec3(.36,.42,1.):CG.y<CG.z?vec3(.62,.36,1.):vec3(.15,.62,.95);
      vec3 c=mix(vec3(1.,.95,.74),a,smoothstep(.15,.5,r));c*=mix(.75,1.1,dif);vec2 u=p.xz*9.,id=floor(u);
      c+=.7*step(.72,hash(id))*smoothstep(.3,.1,length(u-id-.5));GLOSS=.3;EMIT=c*.16;return c;}`},
});
