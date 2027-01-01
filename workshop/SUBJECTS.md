# How to write or change a subject

Read this before editing anything in `parts/`. If several agents work at once, give each its own subjects and this file.

"Note eater" is a study app. A pet learns from your notes. It starts as one soft jelly blob with a smug, cheeky face and slowly turns into something that fits the subject. 

## What the owner wants (from his own reviews)
- At full growth the BODY ITSELF becomes the subject, still a cute pet with nearly the same face. Not a blob with a hat.
- Anyone must recognise the subject at once, without knowing the science. He rejected ferrofluid hair, bismuth steps, abstract curls, a light ring, an atom, copper jug ears and a steam engine.
- More real depth, not "just a drawing". Small, well-designed details. Nothing oversized.
- Start, middle and end must all look good. It changes slowly.
- NO pink tentacles. Original designs only: nothing that looks like an existing game or film character, brand or logo. No real flags, political, national or religious symbols.
- Keep a part he marked good unless told otherwise; you may polish light and small details.

## Files
- `parts/<subject>.js`: one file per subject. If you were given certain subjects, edit only those files.
- A new subject also needs a script tag in `preview.html` (the build reads the subjects and their order from there), its own lines in `LINES` and a stretch value in `GIVE` in `lines.js` (the rules for lines are at the top of that file), and new pictures from `photos.py`.
- `parts/biology.js` has the reference body (octopus). Read it, and read `engine.js` from `const BASE` to the end of `SHAPE` before writing.
- The GLSL is WebGL 1 (GLSL ES 1.00): floats need a decimal point, loops need constant bounds, no array initialisers, no dynamic indexing except by loop counters. Code sits in JS template strings, so never use a backtick or `${` in it. Name helper functions and globals with a short prefix unique to your subject (for example `tgEar`) because parts of three subjects are compiled together.

## A subject file
    subject('id',{name:'Name',
    body:{name:'octopus', top:{move:[x,y,z],size:s}, sides:{move:[x,y,z],size:s}, face:{move:[x,y],size:s}, shadow:1, code:`
        float shapeD(vec3 q,float d){...}                     // REQUIRED. d = distance to the plain blob. Return the body at growth gB (0 to 1); at gB=0 it must equal d. Usually: mix(d,myShape,gB), then smin limbs whose length depends on gB.
        vec3 shapeC(vec3 col,vec3 q,vec3 n,float dif){...}    // optional: recolour zones (paws, windows, pale belly)
      `},
    colour:{name, glow:'r,g,b' (edge light), ink:'r,g,b' (only for dark bodies, mouth and eyelid colour), code:`return ...;`},   // gets vec3 q, float dif
    skin:{name, allround:1 (also on the back and sides), limbs:1 (also on limbs), code:`vec3 skinC(vec3 col,vec2 f,vec3 n,vec3 q){...}`},
    top:{name, k:'.1' (how widely it melts into the head), keep:1 (keeps the blob's little antenna), code:`float topD(vec3 q){...} vec3 topC(vec3 q,vec3 n,float dif){...}`},
    sides:{name, k:'.03', fade:'.03', outside:1 (for rings), code:`float sideD(vec3 q){...} vec3 sideC(vec3 q,vec3 n,float dif){...}`},
    floating:{name, code:`float floatD(vec3 q){...} vec3 floatC(vec3 q,vec3 n,float dif){...}`},
    });
`dif` is light, 0 to about 1, with shadow already in it: colour = mix(darkColour, lightColour, dif).
Helpers: smin, seg (tapered capsule), rot, hash, noise, fbm, wrap(q), halfArc, ell, blend. Uniforms: time, sway, melt, gB gC gS gT gL gF.
Globals you may use: DB (distance to the body, for parts that hug it), RD (view direction: step from the surface along RD to draw things truly inside the body), and while colouring set GLOSS (1 jelly, .3 rock or paper, 0 cloud), EMIT (light given off, for lava, lamps, lightning), and in shapeD set LIMB (1 on arms, tails, wheels).

## Space and fit
- Plain blob: head top about y=.95, widest about |x|=1.15 near y=-.7, floor y=-1.05, front surface about z=1. Camera looks from +z. Everything must stay within |x|<1.65, y from -1.05 to 2.1, |z|<1.5.
- The face is painted on the front, centred on (0,.1) plus face.move. Keep a smooth, calm, front-facing area about 1.0 wide and .7 high there. Nothing may cover it. No holes or ridges under it.
- Tops are written for a head top at (0,.95,0), sides for the plain blob's sides, and the engine moves them to your body using top/sides move and size. So set those for your body, and write your parts for the PLAIN blob.
- A body is only ever shown with its own subject's colour. Your skin, top, sides and floating parts will appear on OTHER subjects' bodies and colours, so they must read anywhere.
- Parts must be hidden at growth 0 and grow smoothly.

## Speed (it runs on a mid-range phone)
The distance functions run about 60 times per pixel. Keep each one to roughly 10 simple shapes; use symmetry (abs(q.x)) and angle repetition instead of many shapes. Keep noise and fbm OUT of distance functions. Put detail in the colour functions, which run once. If you bend, twist or stretch space, multiply the distance by about .6 to .8 to avoid holes.

## How to work
1. Write, then render and LOOK at the picture with Read. Improve. About 5 to 9 rounds in total, no more. Be a harsh art director: would a stranger name the subject in one second? Is it cute, well proportioned, clean?
2. Render: write a jobs file, then from the repo root `python workshop/shot.py workshop/out/jobs.json workshop/out/shot.png 420 4`. A job is `[[body,colour,skin,top,sides,floating], growth 0-100, turn in radians, time in seconds]`, with "none" for an empty slot. Save both in `workshop/out/` (git ignores it) with your subject's name. At most 12 jobs a run, one run at a time, with a 10 minute timeout. Shader errors are printed.
3. Check the full subject at growth 100, 70 and 45, turned .8 and -.8, at two different times, and each of your parts on the octopus: body "biology", colour "biology".
4. Every subject needs body, colour and skin, plus at least two of top, sides, floating. Leave a slot out rather than fill it with a weak idea.

## Traps already met
- Skin is painted from `f` (flat front) or `q` (3D point). Never use `look` in it: the skin must not move with the cursor, only the face may.
- A part that reads `DB` (hugs the body) switches off one shortcut in the fast drawing (`HUGS` in `engine.js`, set automatically), so use `DB` only when the part really hugs the body.
- Noise in a distance function or stretched space without the .6 to .8 factor gives holes and slow frames.
- Scribbles meant as handwriting must be loops, or they look like misspelt words.
- `preview.html` draws the slow, simple way. The real site uses the fast way from `build.py`, so check the built site too.
