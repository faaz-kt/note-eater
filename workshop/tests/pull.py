# Poke and pull with a mouse: art, zoology, cosmology and one mix, with the lines they say.
import asyncio,io
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parent/'out';OUT.mkdir(exist_ok=True)
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); U=(ROOT/'check/index.html').as_uri()
        pg=await b.new_page(viewport={'width':1000,'height':760}); pg.on('pageerror',lambda e:print('ERR',str(e)[:400])); pg.on('console',lambda m:print('LOG',m.text[:300]) if m.type=='error' and 'ERR_' not in m.text else None)
        await pg.goto(U); await pg.wait_for_timeout(500); S=[]
        bub=lambda:pg.inner_text('#bubble')
        async def shot(t): S.append((t,Image.open(io.BytesIO(await pg.locator('#spot').screenshot())).convert('RGB')))
        async def openp(js,name):
            await pg.evaluate("()=>{const b=document.getElementById('box');if(b.open)b.close()}"); await pg.evaluate(js); await pg.wait_for_function("n=>document.getElementById('now').textContent===n",arg=name); await pg.wait_for_timeout(900); print('\n'+name,'| hello:',await bub())
            return await pg.locator('#c').bounding_box()
        async def pull(c,x,y,dx,dy,tag):
            X,Y=c['x']+c['width']*x,c['y']+c['height']*y; await pg.mouse.move(X,Y); await pg.mouse.down(); await pg.wait_for_timeout(120); z=await bub()
            await pg.mouse.move(X+dx,Y+dy,steps=10); await pg.wait_for_timeout(700); await shot(tag); m=await bub(); await pg.mouse.up(); await pg.wait_for_timeout(250); print('  ',tag,'| touch:',z,'| stretched:',m,'| let go:',await bub()); await pg.wait_for_timeout(900)
        for k,n in(('art','Art'),('zoology','Zoology'),('cosmology','Cosmology')):
            c=await openp(f"document.querySelector('#{k} .ph').click()",n); await pull(c,.5,.8,-20,150,n+' down'); await pull(c,.68,.55,190,-30,n+' right'); await pull(c,.5,.33,20,-150,n+' up')
            X,Y=c['x']+c['width']*.59,c['y']+c['height']*.52; await pg.mouse.move(X,Y); await pg.mouse.down(); await pg.wait_for_timeout(150); print('   eye poke:',await bub()); await shot(n+' eye'); await pg.mouse.up(); await pg.wait_for_timeout(500)
            await pg.click('#wrong'); await pg.wait_for_timeout(300); print('   caught:',await bub()); await shot(n+' caught')
        c=await openp("document.querySelector('#mixes .ph').click()",'Biology + Astronomy'); await pull(c,.3,.78,-170,30,'mix arm'); await pull(c,.5,.4,0,-120,'mix up')
        await pg.mouse.move(c['x']+12,c['y']+200); await pg.mouse.down(); await pg.mouse.move(c['x']+160,c['y']+200,steps=8); await pg.wait_for_timeout(500); await shot('turned'); await pull(c,.5,.6,160,0,'turned, pull right') if 0 else None; await pg.mouse.up()
        print('   speed:',await pg.inner_text('#fps'))
        w,h=S[0][1].size; T=Image.new('RGB',(w*6,h*((len(S)+5)//6)))
        from PIL import ImageDraw
        for i,(t,im) in enumerate(S): ImageDraw.Draw(im).text((6,h-14),t,fill='black'); T.paste(im,(i%6*w,i//6*h))
        T.resize((T.width*2//3,T.height*2//3)).save(OUT/'pull-i.png'); print(T.size); await b.close()
asyncio.run(main())
