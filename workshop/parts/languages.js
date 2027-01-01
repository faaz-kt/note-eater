{
// Letters are lists of strokes, traced from real fonts (Devanagari and Malayalam: FreeSans, Arabic and Greek: DejaVu, Chinese and Japanese: Noto CJK), so they are written the way a reader expects.
const LET={
  A:[[-.095,-.115,0,.118,.095,-.115],[-.06,-.035,.06,-.035]],
  hi:[[-.092,.066,-.075,.083,-.053,.092,-.028,.09,-.011,.075,-.008,.051,-.014,.032,-.028,.018,-.055,.014],[-.028,.018,-.006,.01,.008,-.01,.012,-.032,.006,-.056,-.008,-.071,-.03,-.076,-.055,-.068,-.08,-.046,-.104,-.01],[.006,-.006,.03,-.012,.074,-.002],[.074,.095,.074,-.1],[.032,.095,.112,.095]],
  zh:[[-.006,.122,.008,.078],[-.116,.07,.116,.07],[.07,.07,.058,.034,.038,-.006,.006,-.046,-.034,-.078,-.072,-.099,-.113,-.115],[-.07,.07,-.056,.03,-.034,-.012,0,-.052,.036,-.08,.074,-.101,.113,-.115]],
  ar:[[.016,.112,-.012,.109,-.036,.098,-.051,.079,-.055,.058,-.048,.038,-.027,.027,.008,.032,.05,.05],[-.027,.027,-.05,.006,-.066,-.022,-.071,-.05,-.064,-.076,-.044,-.096,-.014,-.107,.022,-.109,.056,-.104,.082,-.09]],
  el:[[-.1,-.105,-.046,-.105,-.046,-.096,-.074,-.064,-.09,-.026,-.093,.02,-.082,.06,-.058,.09,-.026,.106,0,.109,.026,.106,.058,.09,.082,.06,.093,.02,.09,-.026,.074,-.064,.046,-.096,.046,-.105,.1,-.105]],
  ja:[[-.101,.08,-.04,.076,.02,.079,.076,.088],[-.02,.122,-.029,.078,-.034,.02,-.033,-.03,-.027,-.07,-.018,-.1],[.05,.05,.036,.012,.012,-.033,-.02,-.066,-.056,-.092,-.086,-.097,-.105,-.078,-.101,-.044,-.085,-.018,-.06,.004,-.03,.02,.01,.031,.046,.031,.076,.021,.096,0,.106,-.03,.102,-.058,.086,-.082,.06,-.1,.022,-.113]],
  ml:[[.003,.102,.02,.086,.026,.056,.018,.008,-.006,-.036,-.051,-.1],[-.051,-.1,-.1,-.1,-.1,-.02,-.095,.04,-.08,.076,-.055,.096,-.026,.103,.003,.102,.03,.102,.056,.094,.078,.074,.09,.045,.096,-.02,.098,-.1,-.051,-.1]],
};
// turns a letter into GLSL: the distance to its nearest stroke
const ink=(ln,l)=>'d=9.;'+LET[l].map(s=>{let o='';for(let i=0;i+3<s.length;i+=2)o+='d=min(d,'+ln+'(p,vec2('+s.slice(i,i+2).map(n=>n.toFixed(3))+'),vec2('+s.slice(i+2,i+4).map(n=>n.toFixed(3))+')));';return o}).join('')+'return d;';
const letters=(pre,list)=>'float '+pre+'L(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}\nfloat '+pre+'G(vec2 p,float k){float d;'+list.map((l,i)=>(i<list.length-1?'if(k<'+i+'.5)':'')+'{'+ink(pre+'L',l)+'}').join('\n')+'}\n';
subject('languages',{name:'Languages',
// The pet itself is a plump speech bubble standing on its tail.
body:{name:'speech bubble',top:{move:[0,-.05,0],size:.95},sides:{move:[0,-.02,0],size:1},face:{move:[0,.1],size:1},shadow:.62,code:`
  float shapeD(vec3 q,float d){
    vec3 e=abs(q-vec3(0.,.15,0.))-vec3(.62,.27,.14);float b=length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-.48;
    float t=seg(q,vec3(-.42,-.3,.04),vec3(-.62,-.72,.1),.3,.15);t=smin(t,seg(q,vec3(-.62,-.72,.1),vec3(-.9,-1.02,.16),.15,.035),.08);
    LIMB=gB*smoothstep(.0,.06,b-t);return mix(d,smin(b,t,.16),gB);}
  vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){   // a soft fold shadow where the tail leaves the bubble
    return col*(1.-.12*smoothstep(-.5,-.62,q.y));}`},
colour:{name:"notebook paper",glow:"1.,.97,.85",code:`vec3 c=mix(vec3(.66,.53,.4),vec3(1.,.96,.86),dif);vec2 v=wrap(q);
    c*=.965+.05*noise(v*vec2(52.,40.))-.04*smoothstep(.5,.72,fbm(v*2.4));
    float ln=abs(fract((q.y+.03)*5.5)-.5);c=mix(c,vec3(.42,.6,.86),.55*smoothstep(.07,.03,ln));GLOSS=.45;
    return mix(c,vec3(.9,.35,.38),.65*smoothstep(.016,.007,abs(v.x+.86)));`},
skin:{name:"letter stamps",code:letters('lak',['A','hi','zh','ar','el','ja','ml'])+`
    float lakB(vec2 p){vec2 e=abs(p)-.088;return length(max(e,0.))+min(max(e.x,e.y),0.)-.05;}
    vec3 lakT(float i){           // where each stamp sits, and how it leans
      if(i<.5)return vec3(-.34,-.44,.1);if(i<1.5)return vec3(0.,-.47,-.07);if(i<2.5)return vec3(-.68,-.35,-.16);if(i<3.5)return vec3(.34,-.44,.12);
      if(i<4.5)return vec3(.85,.04,-.14);if(i<5.5)return vec3(-.85,.05,.16);if(i<6.5)return vec3(.68,-.34,-.12);
      if(i<7.5)return vec3(.18,-.82,.12);if(i<8.5)return vec3(-.17,-.84,-.1);if(i<9.5)return vec3(.52,-.77,-.16);return vec3(-.5,-.78,.18);}
    vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){float b=9.,k=0.;vec2 P=vec2(9.);
      for(int i=0;i<11;i++){vec3 t=lakT(float(i));vec2 p=rot(t.z)*(f-t.xy);float d=lakB(p);if(d<b){b=d;P=p;k=float(i);}}
      if(b>.06)return col;
      float s=lakB(P+vec2(-.018,.024));vec3 c=mix(col,col*.62,.8*smoothstep(.03,-.03,s));            // soft shadow, so the stamp lifts off the skin
      float m=k<6.5?k:k<7.5?4.:k<8.5?5.:k<9.5?1.:3.,h=mod(k,5.);
      vec3 t=h<.5?vec3(.9,.27,.24):h<1.5?vec3(.16,.36,.78):h<2.5?vec3(.1,.55,.42):h<3.5?vec3(.52,.3,.72):vec3(.93,.58,.14);
      float li=dot(n,normalize(vec3(-.4,.7,.6)))*.3+.78;t*=li;
      t=mix(t,t*1.35+.08,smoothstep(-.028,-.008,b)*smoothstep(-.3,.3,dot(P,vec2(-.7,.7))*8.));       // raised edge that catches the light
      t=mix(t,t*.72,smoothstep(-.03,-.008,b)*smoothstep(.3,-.3,dot(P,vec2(-.7,.7))*8.));
      float g=lakG(P*1.16,m);t=mix(t,t*.6,.7*smoothstep(.026,.014,lakG((P+vec2(-.007,.009))*1.16,m)));t=mix(t,vec3(1.,.97,.88)*min(li+.08,1.),smoothstep(.021,.012,g));
      GLOSS=.8;return mix(c,t,smoothstep(.006,-.006,b));}`},
top:{name:'signpost of letters',k:'.06',code:letters('lat',['A','hi'])+`
    vec3 latP;float latK;
    float latB(vec3 p,float s){p.x*=s;float y=abs(p.y),e=max(max(y-.1,(p.x+y*.9-.36)*.743),-.24-p.x);vec2 w=vec2(e+.02,abs(p.z)-.012);return length(max(w,0.))+min(max(w.x,w.y),0.)-.02;}
    float topD(vec3 q){float g=gT+.001;vec3 p=(q-vec3(0.,.9,0.))/g;p.x-=sway*.25*max(p.y,0.);p.xy=rot(-.05)*p.xy;
      float d=seg(p,vec3(0.,-.1,0.),vec3(0.,.84,0.),.045,.035);d=min(d,length(p-vec3(0.,.87,0.))-.06);latK=0.;latP=p;
      vec3 a=p-vec3(.06,.66,.05);a.xz=rot(-.22)*a.xz;a.xy=rot(-.06)*a.xy;float b=latB(a,1.);if(b<d){d=b;latK=1.;latP=a;}
      a=p-vec3(-.05,.38,.05);a.xz=rot(.25)*a.xz;a.xy=rot(-.07)*a.xy;b=latB(a,-1.);if(b<d){d=b;latK=2.;latP=a;}
      return d*g;}
    vec3 topC(vec3 q,vec3 n,float dif){topD(q);vec3 p=latP;float w=noise(vec2(p.x*5.,p.y*50.));GLOSS=.5;
      if(latK<.5)return p.y>.8?mix(vec3(.6,.36,.06),vec3(1.,.83,.36),dif):mix(vec3(.32,.17,.09),vec3(.82,.57,.34),dif)*(.84+.3*noise(vec2(p.x*40.,p.y*6.)));
      vec3 c=latK<1.5?mix(vec3(.5,.06,.08),vec3(.96,.34,.29),dif):mix(vec3(.04,.17,.45),vec3(.24,.52,.93),dif);c*=.93+.12*w;
      float s=latK<1.5?1.:-1.,y=abs(p.y),e=max(max(y-.1,(p.x*s+y*.9-.36)*.743),-.24-p.x*s);c=mix(c,vec3(1.,.96,.86)*(.45+.6*dif),.9*smoothstep(.006,.002,abs(e+.022)-.004));
      if(p.z>0.)c=mix(c,vec3(1.,.97,.88)*(.45+.6*dif),smoothstep(.026,.014,latG((p.xy-vec2(.03*s,0.))*1.75,latK-1.)));return c;}`},
floating:{name:"speech bubbles",code:letters('laf',['A','hi','zh'])+`
    vec3 lafP;float lafO(vec3 q,vec3 c,float s,float side,float k,float d){vec3 p=(q-c-vec3(0.,.03*sin(time*1.4+k*2.),0.))/(s*gF+.001);vec3 e=abs(p)-vec3(.17,.11,.02);
      float b=length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-.1;b=smin(b,seg(p,vec3(-.1*side,-.14,0.),vec3(-.24*side,-.34,0.),.06,.012),.03);b*=s*gF+.001;if(b<d){lafP=vec3(p.xy,k);return b;}return d;}
    float floatD(vec3 q){float d=lafO(q,vec3(1.25,.93,.3),.95,1.,0.,9.);d=lafO(q,vec3(1.17,1.52,.2),1.2,1.,1.,d);return lafO(q,vec3(-1.14,1.2,.25),1.12,-1.,2.,d);}
    vec3 floatC(vec3 q,vec3 n,float dif){floatD(q);vec3 c=mix(vec3(.72,.74,.86),vec3(1.),smoothstep(.1,.75,dif));
      vec3 ink=lafP.z<.5?vec3(.86,.2,.25):lafP.z<1.5?vec3(.14,.3,.72):vec3(.06,.46,.36);return n.z>.3?mix(c,ink,smoothstep(.024,.014,lafG(lafP.xy,lafP.z))):c;}`},
});
}
