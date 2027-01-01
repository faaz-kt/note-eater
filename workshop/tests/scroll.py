# Flick from subject to subject: slowest frame, how soon the pet is alive, and whether it really moves.
import asyncio
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parent/'out';OUT.mkdir(exist_ok=True)
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); U=(ROOT/'check/index.html').as_uri()
        d=await b.new_page(viewport={'width':1240,'height':860}); d.on('pageerror',lambda e:print('ERR',str(e)[:300])); await d.goto(U); await d.wait_for_timeout(1500)
        # scroll like a person: flick, stop and look, flick again
        r=await d.evaluate("""async()=>{const out=[];for(const id of['astronomy','space','biology','chemistry','cosmology','engineering','geography','history','languages']){const e=document.getElementById(id);if(!e)continue;const y0=scrollY,y1=e.getBoundingClientRect().top+scrollY-120;let worst=0,last=performance.now();for(let i=1;i<=24;i++){scrollTo(0,y0+(y1-y0)*i/24);await new Promise(requestAnimationFrame);const t=performance.now();worst=Math.max(worst,t-last);last=t}const t0=performance.now();while(!e.querySelector('.ph.on')&&performance.now()-t0<9000)await new Promise(r=>setTimeout(r,30));out.push(id+': slowest frame '+Math.round(worst)+' ms, alive after '+Math.round(performance.now()-t0)+' ms');await new Promise(r=>setTimeout(r,700))}return out}""")
        print('\n'.join(r))
        # does it really move? compare the picture at different moments
        from PIL import Image,ImageChops; import io
        q=await d.locator('.ph.on').bounding_box(); S=[]
        for i in range(4): S.append(Image.open(io.BytesIO(await d.screenshot(clip=q))).convert('L')); await d.wait_for_timeout(900)
        print('pixels that changed between moments:',[sum(ImageChops.difference(S[i],S[i+1]).histogram()[20:]) for i in range(3)])
        T=Image.new('L',(S[0].width*4,S[0].height)); [T.paste(x,(i*S[0].width,0)) for i,x in enumerate(S)]; T.save(OUT/'scroll-h.png')
        await b.close()
asyncio.run(main())
