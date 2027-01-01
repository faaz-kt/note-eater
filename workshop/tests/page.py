# Page behaviour on a phone and a laptop size: one live pet, turning, opening, scrolling, motion turned off.
import asyncio
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parent/'out';OUT.mkdir(exist_ok=True)
from playwright.async_api import async_playwright
TAG="[...document.querySelectorAll('.tag')].map(t=>t.textContent+' @ '+(t.closest('section')?.id))+' on:'+document.querySelectorAll('.ph.on').length"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); U=(ROOT/'check/index.html').as_uri()
        def watch(pg): pg.on('pageerror',lambda e:print('ERR',str(e)[:300])); pg.on('console',lambda m:print('LOG',m.text[:300]) if m.type=='error' and 'ERR_' not in m.text else None)
        m=await b.new_page(viewport={'width':360,'height':780}); watch(m); await m.goto(U); await m.wait_for_timeout(2500); print('phone, top:',await m.evaluate(TAG))
        await m.evaluate("document.getElementById('zoology').scrollIntoView()"); await m.wait_for_timeout(2200); print('phone, zoology:',await m.evaluate(TAG)); await m.screenshot(path=OUT/'page-g1.png'); await m.wait_for_timeout(1900); await m.screenshot(path=OUT/'page-g2.png')
        c=await m.locator('.ph.on').bounding_box(); await m.mouse.move(c['x']+40,c['y']+120); await m.mouse.down(); await m.mouse.move(c['x']+150,c['y']+120,steps=6); await m.wait_for_timeout(500); await m.screenshot(path=OUT/'page-g3.png'); await m.mouse.up(); await m.wait_for_timeout(200); print('turning did not open it:',not await m.evaluate("document.getElementById('box').open"))
        await m.mouse.click(c['x']+90,c['y']+120); await m.wait_for_timeout(1500); print('tap opens:',await m.evaluate("document.getElementById('box').open"),await m.inner_text('#now')); await m.click('#close'); await m.wait_for_timeout(1500); print('after closing:',await m.evaluate(TAG))
        d=await b.new_page(viewport={'width':1240,'height':860}); watch(d); await d.goto(U); await d.wait_for_timeout(2500); print('laptop, top:',await d.evaluate(TAG))
        r=await d.evaluate("""async()=>{const H=document.documentElement.scrollHeight;let last=performance.now(),n=0,slow=0,worst=0;for(let y=0;y<H;y+=40){scrollTo(0,y);await new Promise(requestAnimationFrame);const t=performance.now();worst=Math.max(worst,t-last);if(t-last>34)slow++;last=t;n++}return{frames:n,slow,worst:Math.round(worst)}}"""); print('scrolling with live pets on:',r)
        await d.evaluate("document.getElementById('physics').scrollIntoView()"); await d.wait_for_timeout(800); q=await d.locator('#physics .grid .ph').nth(2).bounding_box(); await d.mouse.move(q['x']+50,q['y']+60); await d.wait_for_timeout(1800); print('laptop, pointing at a part:',await d.evaluate(TAG)); await d.screenshot(path=OUT/'page-g4.png')
        s=await b.new_page(viewport={'width':360,'height':780},reduced_motion='reduce'); watch(s); await s.goto(U); await s.wait_for_timeout(1200); print('motion off in Windows or phone settings:',await s.evaluate(TAG)); await s.locator('.ph').nth(0).click(); await s.wait_for_timeout(1000); await s.click('#motion'); await s.wait_for_timeout(1500); print('   after Let it move:',await s.inner_text('#fps'))
        await b.close()
asyncio.run(main())
