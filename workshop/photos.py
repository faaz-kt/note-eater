# Takes every still picture from the live 3D itself and packs one sheet per subject into ../check, plus photos.js.
# Run build.py first, then this, then build.py again (so the page asks for the new photos.js). Takes several minutes.
import asyncio,io,json
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image
KEPT="colour-biology colour-ocean colour-volcano colour-weather colour-space colour-engineering colour-psychology colour-society colour-languages colour-chemistry skin-psychology skin-space sides-space sides-literature sides-chemistry top-volcano floating-volcano floating-languages floating-society".split()
C=Path(__file__).resolve().parent;OUT=C.parent/'check'
MIXES=json.loads((C/'mixes.json').read_text(encoding='utf-8'))
W,H=400,420
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':500,'height':500},reduced_motion='reduce',device_scale_factor=2)
        pg.on('pageerror',lambda e:print('ERR',e))
        await pg.set_content('<body style="margin:0;background:transparent"><canvas id=c style="width:400px;height:420px;display:block">')
        for f in('parts.js','lines.js','blob.js'): await pg.add_script_tag(path=str(OUT/f))
        await pg.evaluate("window.S=blobStage(document.getElementById('c'));S.turn(0);0")
        subs=await pg.evaluate("Object.keys(SUBJECTS).filter(k=>k!=='none')")
        shots=await pg.evaluate("SLOTS.slice(1).flatMap(s=>Object.keys(PARTS[s]).filter(k=>PARTS[s][k].name).map(k=>s+'-'+k))")
        async def snap(x,g,t=.9):
            r=await pg.evaluate("async([x,g,t])=>{try{await S.show(x);S.grow(g/100);S.at(t);S.play(true)}catch(e){return String(e).slice(0,300)}}",[x,g,t])
            if r: print('BAD',x,r)
            await pg.wait_for_timeout(330)
            return Image.open(io.BytesIO(await pg.locator('#c').screenshot(omit_background=True))).convert('RGBA')
        slots=await pg.evaluate('SLOTS'); has=await pg.evaluate("Object.fromEntries(SLOTS.map(s=>[s,Object.keys(PARTS[s])]))")
        def sheet(ims,cols,w,h,f):
            rows=(len(ims)+cols-1)//cols; S=Image.new('RGBA',(w*cols,h*rows),(0,0,0,0))
            for i,im in enumerate(ims): S.paste(im.resize((w,h),Image.LANCZOS),(i%cols*w,i//cols*h))
            S.save(OUT/f,quality=84,method=6); return {'file':f,'cols':cols,'rows':rows}
        SH={};ORDER={}
        for k in subs:
            ims=[await snap([k if k in has[s] else 'none' for s in slots],g) for g in(25,65,100)];ORDER[k]=[i for i in shots if i.split('-')[1]==k]
            for id in ORDER[k]:
                x=['none']*6; x[1]=k if k in has['colour'] else 'biology'; x[slots.index(id.split('-')[0])]=k; ims.append(await snap(x,100))
            SH[k]=sheet(ims,4,360,378,f'p-{k}.webp')
        mixes=[await snap(m['x'],100) for m in MIXES];SH['mixes']=sheet(mixes,4,360,378,'p-mixes.webp')
        (OUT/'photos.js').write_bytes(('// where each photo sits on its sheet, made by photos.py: start, middle, final form, then the parts in this order\nconst SHEETS='+json.dumps(SH)+',\nSHOTS='+json.dumps(ORDER)+',\nKEPT='+json.dumps(KEPT)+',\nMIXES='+json.dumps(MIXES)+';\n').encode('utf-8'))
        pets=subs;parts=shots
        print(len(pets),len(parts),len(mixes)); await b.close()
asyncio.run(main())
