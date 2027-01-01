subject('society',{name:'Society',
body:{name:'group hug',top:{move:[0,.1,0],size:.95},sides:{move:[0,0,0],size:1},face:{move:[0,.14],size:.98},shadow:1,code:`
  // one big friend and four little ones leaning in. Each has its own place, size and face.
  float plainD(vec3 q);vec3 soSP;float soSI,soSK;
  vec4 soF(int i){return i==0?vec4(-.9,-.45,.24,.39):i==1?vec4(.92,-.56,.24,.33):i==2?vec4(-.32,-.85,.88,.21):vec4(.9,-.2,-.26,.32);}
  float soOne(vec3 q,int i){vec4 f=soF(i);float s=f.w,far=length(q-f.xyz)-s*(i==3?2.95:1.8)-.5*(1.-gB);if(far>.3)return far;float l=f.x>0.?1.:-1.,t=time*1.4+float(i)*1.9;vec3 p=q-f.xyz;p.y-=i==3?(.06*sin(t)-.5*(1.-gB)):0.;p.xy=rot(l*-.2+.05*sin(t))*p.xy;p/=s;soSK=i==0?1.28:i==1?1.2:i==2?1.:2.1;p.y/=soSK;
    float d=length(p/vec3(1.,1.02,.94))-1.;d=smin(d,length((p-vec3(0.,-.5,0.))/vec3(1.12,.72,1.02))*.72-.72,.35);
    d=smin(d,seg(p,vec3(0.,.8,0.),vec3(.12*l+.06*sin(t),1.28,0.),.2,.12),.35);soSP=p;return d*s*.92;}
  float shapeD(vec3 q,float d){
    float b=(length((q-vec3(0.,.12,-.04))/vec3(.86,.93,.86))-1.)*.86;b=smin(b,(length((q-vec3(0.,-.66,-.04))/vec3(.98,.5,.86))-1.)*.5,.5);
    b=smin(b,seg(q,vec3(0.,.86,0.),vec3(.1+sway*.1,1.2,0.)-vec3(.1,.3,0.)*gT,.17,.12),.3);
    float h=mix(d,b,gB),m=h;soSI=-1.;vec3 P=vec3(0.);float K=1.,e=.5*(1.-gB);
    for(int i=0;i<4;i++){float o=soOne(q,i)+e;if(o<m){m=o;soSI=float(i);P=soSP;K=soSK;}}
    soSP=P;soSK=K;LIMB=soSI<0.?0.:gB;return soSI<0.?h:smin(h,m,.03);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){
    shapeD(q,plainD(q));if(soSI<0.)return col;
    vec3 p=soSP,c=bodyC(p*vec3(.62,.5*soSK,.62)+vec3(0.,soSI*1.7+.3,0.),dif);
    c=mix(c,(soSI<.5?vec3(1.,.5,.42):soSI<1.5?vec3(.3,.66,.98):soSI<2.5?vec3(.68,.5,.96):vec3(.42,.82,.6))*mix(.5,1.08,dif),.55);
    if(p.z>0.){vec2 f=vec2(p.x+(soSI<.5?.2:soSI<1.5?-.16:soSI<2.5?.05:-.26),(p.y-(soSI>2.5?.42:0.))*soSK*.9-.05);f/=1.18;vec2 e=vec2(abs(f.x)-.33,f.y-.08);
      c=mix(c,vec3(1.),smoothstep(.03,-.03,ell(e,vec2(.2,.24))));c=mix(c,vec3(.07,.1,.16),smoothstep(.03,-.03,ell(e-vec2(-.03*sign(f.x),-.02),vec2(.115,.14))));c=mix(c,vec3(1.),smoothstep(.02,-.02,length(e-vec2(-.05,.05))-.035));
      c=mix(c,vec3(1.,.42,.5),.35*smoothstep(.16,.04,length(vec2(abs(f.x)-.55,f.y+.2))));
      c=mix(c,vec3(.07,.1,.16),smoothstep(.04,.015,abs(f.y+.26-1.5*f.x*f.x))*step(abs(f.x),.17));}
    return c;}`},
colour:{name:"patchwork",glow:"1.,.93,.8",code:`vec2 v=wrap(q)*vec2(1.9,2.3)+vec2(.35,.2);float a=9.,b=9.;vec2 w=vec2(0.),c0=vec2(0.),c1=vec2(0.);
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 id=floor(v)+vec2(float(x),float(y)),c=id+.25+.5*vec2(hash(id+1.3),hash(id+5.1));float d=length(v-c);
      if(d<a){b=a;c1=c0;a=d;w=id;c0=c;}else if(d<b){b=d;c1=c;}}
    float h=floor(mod(hash(w+.7)*40.,6.));vec3 c=h<1.?vec3(.98,.62,.5):h<2.?vec3(1.,.84,.5):h<3.?vec3(.58,.84,.72):h<4.?vec3(.55,.76,.95):h<5.?vec3(.8,.7,.95):vec3(1.,.93,.82);
    c*=mix(.52,1.06,dif);vec2 e=normalize(c1-c0+1e-4);float edge=dot((c0+c1)*.5-v,e),al=dot(v,vec2(-e.y,e.x));
    c*=1.-.28*smoothstep(.035,.0,edge);
    return mix(c,vec3(1.)*mix(.7,1.,dif),.9*smoothstep(.022,.008,abs(edge-.085))*step(.45,fract(al*6.)));`},
skin:{name:"paper people",allround:1,code:`// a chain of cut-out people holding hands round the body
    float soDoll(vec2 p,float k){vec2 a=vec2(abs(p.x),p.y);float d=length(p-vec2(0.,.17))-.068;
      d=min(d,max(abs(p.y-.0)-.1,a.x-.045-k*.42*(.1-p.y))-.008);                          // shirt or dress
      d=min(d,max(a.x-.056,max(.012-a.x,abs(p.y+.17)-.085)));                            // legs
      float y=.075-.55*a.x*(1.-a.x*2.55);d=min(d,abs(p.y-y)*.95-.02);return min(d,length(a-vec2(.196,p.y>y-.05?y:9.))-.03);}
    float soRow(vec2 v){const float w=.3927;float id=floor(v.x/w+.5);return soDoll(vec2(v.x-id*w,v.y+.575),mod(id,2.));}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){vec2 v=wrap(q);float d=soRow(v),s=soRow(v+vec2(-.018,.024));
      col*=1.-.5*smoothstep(.025,-.015,s);float li=.74+.26*clamp(dot(n,normalize(vec3(-.5,.8,.65)))*.5+.6,0.,1.);
      col=mix(col,vec3(1.,.985,.95)*li,smoothstep(.005,-.005,d));return mix(col,vec3(.8,.72,.68)*li,.5*smoothstep(.007,.001,abs(d+.008)));}`},
top:{name:"little street",k:".02",code:`vec4 soSH;   // house number, and the place inside the house
    float topD(vec3 q){float g=max(1.14*gT,.04);vec3 p=(q-vec3(0.,.945,0.))/g;p.x-=sway*.2*p.y;float i=clamp(floor(p.x/.31+.5),-1.,1.);
      p.x-=i*.31;p.y+=.1*abs(i);p.xy=rot(i*.24)*p.xy;p.z-=.03;float h=i==0.?.34:i<0.?.22:.27,w=i==0.?.13:.125;
      vec3 b=abs(p-vec3(0.,h*.5-.06,0.))-vec3(w,h*.5+.06,.125);float d=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.);
      vec3 r=vec3(abs(p.x),p.y-h,abs(p.z));float ro=max(max(r.x*.7+r.y*.714-.118,-r.y-.005),r.z-.155);
      float ch=max(abs(p.x-.07)-.028,max(abs(p.z+.03)-.028,abs(p.y-h-.1)-.09));
      soSH=vec4(i,p.x,p.y/h,p.z);return (min(d,min(ro,ch))-.012)*g*.95;}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);float i=soSH.x,x=soSH.y,h=i==0.?.34:i<0.?.22:.27,y=soSH.z*h;GLOSS=.35;
      vec3 w=i==0.?vec3(1.,.95,.84):i<0.?vec3(.62,.86,.78):vec3(1.,.8,.5),r=i==0.?vec3(.95,.42,.34):i<0.?vec3(.98,.68,.3):vec3(.42,.6,.9);
      vec3 c=(y>h+.0?r*(1.-.16*step(.5,fract((y-h)*22.))):w)*mix(.55,1.05,dif);if(y>h)return c;
      if(soSH.w>0.&&n.z>.5){vec2 d=vec2(x,y);float sd=max(abs(d.x)-.034,abs(d.y-.03)-.055);vec2 e=vec2(abs(x)-.055,y-h*.68);float wi=i==0.?max(abs(e.x)-.028,abs(e.y)-.035):max(abs(e.x)-.028,abs(e.y)-.028);
        if(i==0.)wi=min(wi,max(abs(e.x)-.028,9.));c=mix(c,vec3(1.)*mix(.7,1.,dif),smoothstep(.014,.008,wi));c=mix(c,vec3(1.,.8,.3),smoothstep(.003,-.003,wi));EMIT=vec3(.16,.1,.0)*smoothstep(.003,-.003,wi);
        c=mix(c,vec3(.5,.28,.2)*mix(.6,1.1,dif),smoothstep(.004,-.004,sd));}
      return c;}`},
floating:{name:"little crowd",code:`vec3 soCR;float soCI;float floatD(vec3 q){float n=14.,a=atan(q.z*1.12,q.x)+.22,id=floor(a/6.2832*n+.5);a-=id*6.2832/n;float r=length(vec2(q.x,q.z*1.12)),hop=.2*pow(max(sin(time*2.2-id*.9),0.),2.);
      float s=(.82+.4*hash(vec2(id,3.)))*gF+.001;vec3 p=(vec3(r*cos(a)-1.4,q.y-hop*gF+1.05,r*sin(a)))/s;soCR=p;soCI=id;
      float d=smin(length((p-vec3(0.,.1,0.))/vec3(1.,.85,1.))-.13,seg(p,vec3(0.,.12,0.),vec3(0.,.28,0.),.1,.035),.05);return max(d*s,-1.05-q.y)*.8;}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);float h=floor(mod(soCI+28.,7.));vec3 c=h<1.?vec3(1.,.5,.4):h<2.?vec3(1.,.82,.3):h<3.?vec3(.4,.8,.55):h<4.?vec3(.35,.66,.98):h<5.?vec3(.72,.55,.95):h<6.?vec3(1.,.95,.85):vec3(.95,.62,.25);
      c*=mix(.5,1.08,dif);if(soCR.x>0.){vec2 e=vec2(abs(soCR.z)-.05,soCR.y-.17);c=mix(c,vec3(1.),smoothstep(.006,-.006,length(e)-.036));c=mix(c,vec3(.07,.1,.16),smoothstep(.006,-.006,length(e)-.019));
        float m=abs(soCR.y-.105-4.*soCR.z*soCR.z);c=mix(c,vec3(.07,.1,.16),smoothstep(.011,.005,m)*step(abs(soCR.z),.035));}return c;}`},
});
