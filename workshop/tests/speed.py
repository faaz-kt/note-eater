# Milliseconds per picture for each pet. Add an older blob.js to compare: python speed.py old_blob.js
import asyncio,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parent/'out';OUT.mkdir(exist_ok=True)
from playwright.async_api import async_playwright
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
async def main():
    async with async_playwright() as p:
        R={}
        for name,f in([('old',sys.argv[1])] if len(sys.argv)>1 else [])+[('new',str(ROOT/'check/blob.js'))]:
            b=await p.chromium.launch(args=A); pg=await b.new_page(viewport={'width':420,'height':440},reduced_motion='reduce'); pg.on('pageerror',lambda x:print('ERR',str(x)[:500]))
            await pg.set_content('<canvas id=c style="width:400px;height:420px;display:block">')
            await pg.add_script_tag(path=str(ROOT/'check/parts.js')); await pg.add_script_tag(path=str(ROOT/'check/lines.js')); await pg.add_script_tag(path=f); await pg.evaluate("window.S=blobStage(document.getElementById('c'));S.turn(0);0")
            for k in await pg.evaluate("Object.keys(SUBJECTS).filter(k=>k!=='none')"):
                await pg.evaluate("async k=>{await S.show(SLOTS.map(s=>k in PARTS[s]?k:'none'));S.grow(1);S.at(2);S.play(true)}",k); await pg.wait_for_timeout(400)
                R.setdefault(k,[]).append(await pg.evaluate("n=>S.cost(3,n)",0))
            await b.close()
        for k,v in R.items(): print(f'{k:12}',' -> '.join(f'{x:.0f} ms' for x in v))
        print('average',' -> '.join(f'{sum(c)/len(c):.0f} ms' for c in zip(*R.values())))
asyncio.run(main())
