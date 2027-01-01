# Builds the catalogue site: reads this folder, writes ../check (blob.js, parts.js, lines.js, index.html).
# Run it after every change here: python build.py. Never edit check/ by hand, the next build overwrites it.
import re,hashlib
from pathlib import Path
C=Path(__file__).resolve().parent;OUT=C.parent/'check'
read=lambda f:(C/f).read_text(encoding='utf-8')
def write(f,s): (OUT/f).write_bytes(s.encode('utf-8'))   # same bytes on Windows and Linux
e=read('engine.js')
def cut(a,b,s=e): i=s.index(a); return s[i:s.index(b,i)]
base=cut("const BASE=`","const SHAPE=`").replace("precision highp float;\nuniform vec2 res,lids,look;","uniform vec2 res,lids,look;")
shape=cut("const SHAPE=`","bool nT,nS,nF;")                       # bodies, anchors and the lazy distance for marching
mapn=cut("bool nT,nS,nF;","vec3 nor(vec3 p)")                     # distance near one spot
face=cut("vec3 face(vec3 col,vec2 p){","void main(){")
main=cut("void main(){","}`;\n\n// ---- building")
source=cut("const part=(s,k)","function shader(type,text)")
def sub(s,a,b):
    assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
# one distance call in a loop gives normal, dents and shadow: far quicker to prepare than many copies
shade=main[main.index("  vec4 c=vec4(0.);"):]
i=shade.index("    nT=LT<.5;") if "    nT=LT<.5;" in shade else None
a=shade.index("    nT=LT"); b=shade.index("    RD=normalize(rd);")
shade=shade[:a]+"""    vec3 p=ro+rd*t,n=vec3(0.),q=local(p),L=vec3(-.5,.8,.65);L.xz=R*L.xz;L=normalize(L);
    nT=HASTOP&&gT>.01;nS=HASSIDES&&gL>.01;nF=HASFLOAT&&gF>.06;
    float lit=1.,ao=1.,hole=0.,w8=1.,ts=.08,r0=1.;int last=fancy>.5?13:5;
    for(int i=zero;i<last;i++){
      vec3 at=p;float s8=0.;
      if(i>0&&i<5){vec3 e=i==1?vec3(1.,-1.,-1.):i==2?vec3(-1.,-1.,1.):i==3?vec3(-1.,1.,-1.):vec3(1.);at+=e*.004;n=i==4?n:n;s8=1.;}
      else if(i>4&&i<8)at+=n*.09*float(i-4);
      else if(i>7)at+=n*.02+L*ts;
      float d=map(at);
      if(i==0){nT=nT&&NT<.3;nS=nS&&NS<.3;nF=nF&&NF<.25;}
      else if(i<5){n+=(i==1?vec3(1.,-1.,-1.):i==2?vec3(-1.,-1.,1.):i==3?vec3(-1.,1.,-1.):vec3(1.))*d;if(i==4)n=normalize(n);}
      else if(i<8){hole+=(.09*float(i-4)-d*1.43)*w8;w8*=.6;}
      else{float h=d*1.43;r0=min(r0,7.*h/ts);ts+=clamp(h,.08,.36);}
    }
    if(fancy>.5){ao=clamp(1.-1.5*hole,.35,1.);lit=smoothstep(-.1,.9,r0);}else ao=mix(.8,1.,smoothstep(-1.05,-.3,p.y));
"""+shade[b:]
a=shade.index("float lit=1.,ao=1.;if(fancy>.5){lit=shadow"); b=shade.index("dif=(dot(n,L)*.5+.5)",a)
shade=shade[:a]+"float "+shade[b:]
shade=sub(shade,"  gl_FragColor=c;","  O=c;")
mapn=mapn.replace("if(nT)d=smin(d,topAt(q,b),TOPK*gT*melt);","if(nT){NT=topAt(q,b);d=smin(d,NT,TOPK*gT*melt);}").replace("if(nS)d=smin(d,sideAt(q,b),SIDEK);","if(nS){NS=sideAt(q,b);d=smin(d,NS,SIDEK);}").replace("if(nF){DB=b;d=min(d,floatD(q));}","if(nF){DB=b;NF=floatD(q);d=min(d,NF);}").replace("bool nT,nS,nF;","bool nT,nS,nF;float NT,NS,NF;",1)
assert mapn.count("NT=topAt")==1 and mapn.count("NF=floatD")==1
cam="""  float unit=max(2.14/res.y,1.86/res.x),cy=.47;
  vec3 ro=vec3(0.,cy,5.);mat2 R=rot(yaw);ro.xz=R*ro.xz;float px=unit/2.6;
"""
assert "max(2.14/res.y,1.86/res.x),cy=.47" in main
head="""// Draws one blob from six parts (see parts.js) on a canvas. Only the chosen parts go into the formula.
// Three quick passes: (1) a tiny picture finds roughly where the pet is, (2) each pixel starts from there and walks the last bit,
// (3) only pixels that hit the pet are coloured. Empty space costs almost nothing.
function blobStage(cv){
const gl=cv.getContext('webgl2',{premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
const still=matchMedia('(prefers-reduced-motion:reduce)'),par=gl&&gl.getExtension('KHR_parallel_shader_compile');
const TILE=8,HEAD='#version 300 es\\nprecision highp float;precision highp int;precision highp sampler2D;\\nout vec4 O;\\nuniform sampler2D tex;uniform int zero;\\n';
"""
geo="""const WALK=`
uniform float tile;
void main(){
"""+cam+"""  vec2 uv=(gl_FragCoord.xy*tile-.5*res)*unit;vec3 rd=normalize(vec3(uv,-2.6));rd.xz=R*rd.xz;
  bool rough=tile>1.5;float t=2.6,wide=px*tile*.75;
  if(!rough){vec4 s=texelFetch(tex,ivec2(gl_FragCoord.xy)/${TILE},0);if(s.a<.5){O=vec4(0.);return;}t=2.+6.*dot(s.rgb,vec3(1.,1./255.,1./65025.));}
  vec3 oc=ro-vec3(0.,.3,0.);float bb=dot(oc,rd);if(dot(oc,oc)-bb*bb>5.4){O=vec4(0.);return;}
  LB=-1.;LT=gT>.01&&HASTOP?-1.:50.;LS=gL>.01&&HASSIDES?-1.:50.;LF=gF>.06&&HASFLOAT?-1.:50.;
  float d=1.,moved=0.,near=1e3,nt=t,back=0.;bool hit=false;int most=rough?44:56;
  for(int i=zero;i<most;i++){d=mapM(ro+rd*t,moved);
    if(rough){if(d<t*wide*1.15){hit=true;break;}moved=d*.92;t+=moved;}
    else{if(d/t<near){near=d/t;nt=t;}moved=d;t+=d;if(d<px*t*.25){hit=true;break;}}
    if(t>7.6)break;}
  float cover=1.;
  if(rough){if(!hit&&t>7.6){O=vec4(0.);return;}t-=t*wide;}
  else if(!hit){cover=clamp(1.25-near/(px*.7),0.,1.);t=nt;if(cover<=.004){O=vec4(0.);return;}}
  float k=clamp((t-2.)/6.,0.,.99999);vec3 e=fract(k*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);O=vec4(e,rough?1.:cover);
}`;
"""
shade="const PAINT=`"+mapn+face+"void main(){\n"+cam+"""  vec2 uv=(gl_FragCoord.xy-.5*res)*unit;vec3 rd=normalize(vec3(uv,-2.6));rd.xz=R*rd.xz;
  vec4 s=texelFetch(tex,ivec2(gl_FragCoord.xy),0);float cover=s.a,t=2.+6.*dot(s.rgb,vec3(1.,1./255.,1./65025.));
"""+shade+"}`;\n"
shape=shape.rstrip()+"\n`;\n"
OUT.mkdir(exist_ok=True)
write('blob.js',head+base+shape+geo+shade+source.replace("  return t+SHAPE}","  return HEAD+t+SHAPE}")+read('tail.js'))
subs=re.findall(r'parts/(\w+)\.js',read('preview.html'))   # the subjects and their order are the script tags in preview.html
write('lines.js',read('lines.js'))
write('parts.js',read('catalogue.js')+'\n'+'\n'.join(read(f'parts/{k}.js') for k in subs))
# each script gets a stamp made from its content, so browsers fetch a file again only when it changed
page=read('page.html')
for f in re.findall(r'<script src="(\w+\.js)"',page):
    page=page.replace(f'src="{f}"',f'src="{f}?v={hashlib.sha1((OUT/f).read_bytes()).hexdigest()[:8]}"')
write('index.html',page)
print(len(subs),'subjects built into',OUT)
