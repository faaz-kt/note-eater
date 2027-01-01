# Pull all the pets with a finger on a phone screen and print what they say.
import asyncio,io
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parent/'out';OUT.mkdir(exist_ok=True)
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); U=(ROOT/'check/index.html').as_uri()
        cx=await b.new_context(viewport={'width':360,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2); pg=await cx.new_page(); pg.on('pageerror',lambda e:print('ERR',str(e)[:400])); pg.on('console',lambda m:print('LOG',m.text[:300]) if m.type=='error' and 'ERR_' not in m.text else None)
        cdp=await cx.new_cdp_session(pg); await pg.goto(U); await pg.wait_for_timeout(600); S=[]
        async def t(kind,x=0,y=0): await cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y}]})
        for k in await pg.evaluate("Object.keys(SUBJECTS).filter(k=>k!=='none')"):
            await pg.evaluate("()=>{const b=document.getElementById('box');if(b.open)b.close()}"); await pg.wait_for_timeout(60); await pg.evaluate("k=>document.querySelector('#'+k+' .ph').click()",k); n=await pg.evaluate("k=>SUBJECTS[k]",k)
            await pg.wait_for_function("n=>document.getElementById('now').textContent===n",arg=n); await pg.wait_for_timeout(700); c=await pg.locator('#c').bounding_box()
            X,Y=c['x']+c['width']*.62,c['y']+c['height']*.72; await t('touchStart',X,Y)
            for i in range(1,9): await t('touchMove',X+i*9,Y-i*13); await pg.wait_for_timeout(25)
            await pg.wait_for_timeout(500); S.append(Image.open(io.BytesIO(await pg.locator('#spot').screenshot())).convert('RGB')); m=await pg.inner_text('#bubble'); await t('touchEnd'); await pg.wait_for_timeout(300); print(f'{n:12} pulled: {m:38} let go: {await pg.inner_text("#bubble")}')
        w,h=S[0].size; T=Image.new('RGB',(w*6,h*3)); [T.paste(x,(i%6*w,i//6*h)) for i,x in enumerate(S)]; T.resize((T.width//2,T.height//2)).save(OUT/'touch-j.png')
        await pg.screenshot(path=OUT/'touch-k.png'); await b.close()
asyncio.run(main())
