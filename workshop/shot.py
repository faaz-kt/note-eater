# Takes preview pictures: python shot.py jobs.json out.png [width] [columns]
# A job is [[body,colour,skin,top,sides,floating], growth 0-100, turn in radians, time in seconds], "none" for an empty slot.
import sys,json,asyncio
from pathlib import Path
from playwright.async_api import async_playwright
jobs=json.loads(Path(sys.argv[1]).read_text(encoding='utf-8')); out=sys.argv[2]; W=int(sys.argv[3]) if len(sys.argv)>3 else 420
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':W,'height':820},reduced_motion='reduce')
        pg.on('console',lambda m:print('LOG',m.type,m.text[:900]) if m.type in('error','warning') and 'ERR_' not in m.text else None)
        pg.on('pageerror',lambda e:print('ERR',e))
        await pg.goto(Path(__file__).resolve().with_name('preview.html').as_uri())
        await pg.wait_for_timeout(600)
        from PIL import Image,ImageDraw; import io
        ims=[]
        for j in jobs:
            await pg.evaluate("([x,g,a,t])=>{blob.set(x,g,45);blob.turn(a||0);blob.at(t||0)}",j)
            await pg.wait_for_timeout(500)
            im=Image.open(io.BytesIO(await pg.locator('#stage').screenshot())); ImageDraw.Draw(im).text((6,6),' '.join(map(str,j)),fill='black'); ims.append(im)
        c=int(sys.argv[4]) if len(sys.argv)>4 else 4
        w,h=ims[0].size; S=Image.new('RGB',(w*c,h*((len(ims)+c-1)//c)))
        for i,im in enumerate(ims): S.paste(im,(i%c*w,i//c*h))
        S.save(out); print(S.size); await b.close()
asyncio.run(main())   # run one at a time: it draws without a graphics chip and uses the whole processor
