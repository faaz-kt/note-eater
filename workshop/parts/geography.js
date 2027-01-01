subject('geography',{name:'Geography',
body:{name:'desk globe',top:{move:[-.06,.12,0],size:.92},sides:{move:[0,.24,0],size:.98},face:{move:[0,.05],size:.98},shadow:.72,code:`
  // brass: a tilted half ring from pole to pole, a pin at each pole, a short stem and a round foot
  float geBrass(vec3 q){vec3 p=q-vec3(0.,.14,0.);p.xy=rot(-.41)*p.xy;float R=mix(.75,1.07,gB);
    vec2 e=vec2(p.x>0.?abs(length(p.xy)-R):length(vec2(p.x,abs(p.y)-R)),p.z);e=abs(e)-vec2(.022,.06);float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.02;
    d=min(d,length(vec3(p.x,abs(p.y)-R,p.z))-.075);
    float r=length(q.xz),y=q.y+1.05;d=smin(d,max(r-.07-.1*smoothstep(.16,.04,y),abs(y-.08)-.1),.04);
    vec2 f=vec2(r-.5*gB,abs(y-.02)-.03);return smin(d,length(max(f,0.))+min(max(f.x,f.y),0.)-.025,.07);}
  float shapeD(vec3 q,float d){float g=length(q-vec3(0.,.14,0.))-.95,h=mix(d,g,gB),b=geBrass(q);LIMB=step(b,h)*gB;return min(h,b+.25*(1.-gB));}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){if(geBrass(q)<min(.05,length(q-vec3(0.,.14,0.))-.95)){GLOSS=.9;float s=pow(max(dot(n,normalize(vec3(.3,.5,.8))),0.),6.);return mix(vec3(.4,.2,.05),vec3(.96,.74,.3),smoothstep(.1,.85,dif))+s*vec3(.2,.16,.08);}
    return col;}`},
colour:{name:"sea and land",glow:".7,.93,1.",code:`vec3 p=normalize(q-vec3(0.,mix(-.08,.14,gB),0.));p.xy=rot(-.41*gB)*p.xy;vec3 s=p;s.xz=rot(time*.05+.6)*s.xz;
    vec3 a=s*1.9+7.;float h=noise(a.xy)+noise(a.yz+3.)+noise(a.zx+6.);a=s*4.6+2.;h=h*.72+(noise(a.xy)+noise(a.yz+5.)+noise(a.zx+8.))*.2;a=s*11.;h+=(noise(a.xy)+noise(a.yz+5.))*.05;
    vec2 m=(q.xy-vec2(0.,.15*gB+.05))/vec2(.6,.44);float face=smoothstep(1.3,.75,length(m))*step(0.,q.z);
    float l=h-1.43-.2*face;
    vec3 sea=mix(vec3(.02,.26,.56),vec3(.2,.66,.95),dif);sea=mix(sea,mix(vec3(.1,.5,.66),vec3(.5,.88,.96),dif),smoothstep(-.11,-.01,l));
    vec3 land=mix(mix(vec3(.12,.4,.16),vec3(.48,.8,.34),dif),mix(vec3(.62,.44,.2),vec3(.97,.84,.52),dif),smoothstep(.06,.16,l+.1*noise(s.xy*7.)));
    land=mix(land,mix(vec3(.5,.36,.2),vec3(1.,.93,.68),dif),smoothstep(.022,.01,l));
    vec3 c=mix(sea,land,smoothstep(-.006,.006,l));
    return mix(c,mix(vec3(.66,.78,.9),vec3(1.),dif),smoothstep(.86,.89,abs(p.y)+.07*(noise(s.xz*6.)-.5)));`},
skin:{name:"hiking map",allround:1,limbs:1,code:`float geH(vec3 q){q=q*1.55+4.;return noise(q.xy)+noise(q.yz+3.)+noise(q.zx+6.);}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){float h=geH(q),e=.03;vec3 g=vec3(geH(q+vec3(e,0.,0.)),geH(q+vec3(0.,e,0.)),geH(q+vec3(0.,0.,e)))-h;g=g/e;g-=n*dot(g,n);
      float k=7.,v=h*k,i=floor(v+.5),d=abs(v-i)/(k*max(length(g),.4)),big=step(mod(i,4.),.5),lum=dot(col,vec3(.3,.6,.1))+.45*(max(col.r,max(col.g,col.b))-min(col.r,min(col.g,col.b)));
      float w=mix(.005,.011,big);
      vec3 c=mix(col*mix(.9,1.12,clamp(floor(v)/k-.9,0.,1.)),vec3(1.,.97,.8),.1*clamp((h-1.3)*2.,0.,1.));
      c=mix(c,mix(col*.38+vec3(.07,.02,0.),vec3(1.,.9,.66),smoothstep(.44,.4,lum)),smoothstep(w+.006,w-.003,d)*mix(.6,.9,big));
      // a dashed red trail that ends at a cross
      float s=.07*sin(f.x*6.+.4),y=f.y+.47-s,t=smoothstep(.024,.016,abs(y)/sqrt(1.+.18*pow(cos(f.x*6.+.4),2.)))*step(abs(f.x+.06),.4)*smoothstep(.36,.42,abs(fract(f.x*8.)-.5)*2.);
      vec2 x=abs(rot(.785)*(f-vec2(.47,-.49)));float cr=min(max(x.x-.095,x.y-.026),max(x.y-.095,x.x-.026)),on=smoothstep(.15,.3,n.z);
      c=mix(c,vec3(1.,.97,.88),max(smoothstep(.03,.018,cr),0.)*on);
      c=mix(c,vec3(.9,.13,.1),max(t,smoothstep(.006,-.006,cr))*on);GLOSS=.6;return c;}`},
top:{name:"snowy mountain and pines",k:".06",code:`vec3 geT;   // peaks, trees, grass
    float gePk(vec3 p,float h,float r){float an=atan(p.z,p.x),y=clamp(p.y/h,0.,1.);return max(length(p.xz)*(1.+.13*sin(an*5.+h*9.)+.05*sin(an*11.+y*6.))-(r+.015)*(1.-y+1.4*min(p.y,0.)),max(-p.y-.4,p.y-h-.01))*.72;}
    float gePi(vec3 p,float s){p/=s;float y=clamp(p.y,0.,.5),t=fract(y*6.);return max(length(p.xz)-(.5-y)*.34*(1.15-.45*t)-.004,abs(p.y-.25)-.26)*.62*s;}
    float topD(vec3 q){float g=max(gT,.04);vec3 p=(q-vec3(0.,.78,0.))/g;p.x-=sway*.15*max(p.y,0.);
      float m=gePk(p-vec3(-.04,0.,-.08),.88,.52);m=smin(m,gePk(p-vec3(.3,-.05,-.04),.58,.27),.03);m=smin(m,gePk(p-vec3(-.32,-.05,-.08),.5,.26),.03);
      vec3 b=vec3(abs(p.x),p.yz);float s=p.x<0.?-1.:1.;
      float t=min(gePi(b-vec3(.3+.03*s,.02,.34),.62-.06*s),gePi(b-vec3(.5-.02*s,-.1,.22),.5+.08*s));t=min(t,gePi(p-vec3(.06,.06,.42),.46));
      geT=vec3(m,t,0.);return min(m,t)*g;}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);float g=max(gT,.04);vec3 p=(q-vec3(0.,.78,0.))/g;GLOSS=.2;
      if(geT.y<min(geT.x,.012))return mix(mix(vec3(.02,.2,.14),vec3(.14,.55,.3),dif),vec3(.95,1.,1.),.75*smoothstep(.55,.9,n.y));
      float a=atan(p.z,p.x),r=noise(vec2(a*3.,p.y*9.));vec3 c=mix(vec3(.26,.28,.4),vec3(.74,.74,.8),dif)*(.8+.35*r);
      c=mix(mix(vec3(.1,.36,.16),vec3(.46,.76,.34),dif),c,smoothstep(.12,.2,p.y+.08*(r-.5)));
      return mix(c,mix(vec3(.7,.8,.95),vec3(1.),smoothstep(.1,.7,dif)),smoothstep(-.015,.015,p.y-.42+.07*sin(a*6.)+.05*sin(a*13.)-.1*step(.3,abs(p.x))*-.9));}`},
sides:{name:"paper plane",outside:1,k:".01",fade:".01",code:`// flies round on a tilted circle (low in front, high behind) and leaves a dotted line
    vec3 geO(vec3 q){q.y+=.3;q.yz=rot(.2)*q.yz;float a=atan(q.z,q.x)+time*.5-.35;a-=floor(a/6.2832+.5)*6.2832;return vec3(a,q.y,length(q.xz)-mix(.6,1.37,gL));}
    vec3 geW(vec3 q){vec3 o=geO(q);vec3 p=vec3(-sin(o.x)*(o.z+1.37),o.y-.03*sin(time*2.),cos(o.x)*(o.z+1.37)-1.37);if(abs(o.x)>1.3)p.x=-9.*sign(o.x);p.yz=rot(-.55)*p.yz;return p/max(1.2*gL,.04);}
    float sideD(vec3 q){vec3 o=geO(q),p=geW(q);float z=abs(p.z),t=clamp(.5-p.x/.46,0.,1.2),e=abs(p.x)-.23;
      float w=max(max(abs(p.y-.3*z)-.011,z-.21*t),e),k=max(max(z-.013,max(p.y-.02,-p.y-.13*t)),e);
      float c=clamp(floor(o.x/.16+.5),2.,8.),b=length(vec3((o.x-c*.16)*1.4,o.y,o.z))-(.03-.0026*c)*gL;
      return min(min(w,k)*max(1.2*gL,.04),b)*.62;}
    vec3 sideC(vec3 q,vec3 n,float dif){vec3 p=geW(q);GLOSS=.25;float z=abs(p.z);vec3 c=mix(vec3(.6,.7,.86),vec3(1.),smoothstep(.1,.75,dif));
      if(abs(p.x)<.25)c=mix(c,vec3(.92,.25,.2),smoothstep(.005,-.002,abs(z-.14*clamp(.5-p.x/.46,0.,1.))-.01)*step(-.02,p.y)*step(p.x,.08));return c;}`},
floating:{name:"compass",code:`vec3 geQ(vec3 q){vec3 p=q-vec3(1.14,1.14+.035*sin(time*1.2),.3);p.xz=rot(.25+.12*sin(time*.7))*p.xz;p.yz=rot(-.12)*p.yz;return p/max(gF,.03);}
    float floatD(vec3 q){vec3 p=geQ(q);float r=length(p.xy);vec2 e=vec2(r-.25,abs(p.z)-.035);float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.012;
      d=min(d,length(vec2(r-.255,p.z-.03))-.034);d=min(d,length(vec2(length(p.xy-vec2(0.,.33))-.05,p.z))-.018);
      vec2 a=rot(.5+.5*sin(time*.9)+.25*sin(time*2.3))*p.xy;return min(d,max(abs(a.x)*3.2+abs(a.y)-.19,abs(p.z-.06)-.012)*.3)*max(gF,.03)*.9;}
    vec3 floatC(vec3 q,vec3 n,float dif){vec3 p=geQ(q);float r=length(p.xy);vec3 br=mix(vec3(.45,.23,.06),vec3(1.,.78,.32),smoothstep(.1,.85,dif));
      if(r>.225||p.z<.02)return br;vec2 a=rot(.5+.5*sin(time*.9)+.25*sin(time*2.3))*p.xy;GLOSS=.5;
      if(p.z>.052)return length(a)<.028?br:(a.y>0.?vec3(.92,.16,.12):vec3(.2,.26,.36))*(.7+.4*dif+.15*step(0.,a.x));
      vec3 c=mix(vec3(.7,.66,.56),vec3(1.,.98,.9),dif);float an=atan(p.x,p.y),k=abs(fract(an/6.2832*4.+.5)-.5)/4.*6.2832*r,s=abs(fract(an/6.2832*16.+.5)-.5)/16.*6.2832*r;
      c=mix(c,vec3(.2,.16,.2),max(smoothstep(.016,.01,k)*step(.14,r),smoothstep(.008,.004,s)*step(.185,r))*step(r,.215));return c;}`},
});
