# Note eater

A study app. A smug, cheeky jelly-blob pet learns from your notes, gets some things wrong, you catch and fix it, and it grows. Its look comes from the subjects in the notes.

## Talking to the owner
He is a beginner at coding. Use plain words and short answers, say what changed and what to look at, and give him the live link, not code. Say plainly what you did not test.

## What is where
| Path | What it is |
|---|---|
| `index.html` | The game. One file, no build step. Live at https://faaz-kt.github.io/note-eater/ |
| `check/` | The Blob Catalog, a live 3D site where looks are reviewed. **Built, never edit by hand.** Live at https://faaz-kt.github.io/note-eater/check/ |
| `workshop/` | The source of `check/`. Edit here, then build |
| `workshop/SUBJECTS.md` | How to write or change a subject's look. Read it before touching `workshop/parts/` |
| `workshop/DECISIONS.md` | What the owner liked, rejected and still has to decide. Read it before any design work |

The game and the catalogue are separate. The catalogue's looks are **not** in the game yet. Do not change `index.html` for catalogue work.

## Branches
- All work is on **`creature`**. GitHub Pages publishes that branch. `main` holds only a README: if you see almost no files, you are on `main`, so switch to `creature`.
- A change is live only once it is on `creature`. If you work on another branch, say so, and say that the link still shows the old version.
- The repo is public. No personal details, keys or private links in it.
- The owner shares the live links with other people, so keep the addresses the same.

## Build and check the catalogue
```
python workshop/build.py          # workshop/ -> check/. Run after every change
python workshop/shot.py workshop/out/jobs.json workshop/out/shot.png 420 4    # preview pictures
python workshop/tests/page.py     # page behaviour, phone and laptop
python workshop/tests/scroll.py   # slowest frame while scrolling, and whether pets really move
python workshop/tests/pull.py     # poke and pull with a mouse, with the lines
python workshop/tests/touch.py    # pull every pet by touch
python workshop/tests/speed.py    # time per picture for each pet, optionally against an older blob.js
```
`build.py` needs only Python. The rest need `pip install -r workshop/requirements.txt` and `python -m playwright install chromium`. They draw without a graphics chip, so they are slow and their frame rates are far below a real device. Run one at a time. Test pictures land in `workshop/tests/out/`; look at them.

If a look or a mix changed, its still picture is out of date: run `build.py`, then `photos.py`, then `build.py` again.

To see the site on a computer, open `check/index.html` in Chrome.

## How the catalogue works
- Each pet is a maths formula (a distance field in GLSL), not a picture or a 3D model. Only the chosen parts are put into the formula.
- Six slots: body, colour, skin, top, sides, floating. `catalogue.js` collects the files in `parts/`. Tops, sides and face follow the body through `move` and `size`.
- Mixes have at most 3 subjects. 1 subject gives all 6 parts, 2 give 4 + 2, 3 give 3 + 2 + 1. The biggest gives body shape and colour. With more than 3 subjects, only the biggest 3 show.
- Growth runs 0 to 100. The body itself changes shape, slowly, from about half grown.
- `engine.js` holds the shared shader code and the simple preview. `build.py` cuts it up and adds the fast drawing: a rough 1/8-size pass, an exact pass from there, then colour only where the pet is. It matches exact text in `engine.js`, so if the build stops with an assertion, a line it looks for was changed.
- `tail.js` is the JavaScript side: preparing, drawing, poke and pull. `page.html` is the page. `lines.js` holds what pets say and how stretchy each one is (`GIVE`).
- One live pet at a time. It moves into the picture in view, and drawing pauses while scrolling.
- For a new review round, change `ROUND` and `ROUNDNAME` in `page.html`. Answers stay on each visitor's device until they tap Send or Copy.

## Rules that must not break
1. **No lag.** The owner's strongest complaint so far. Run `scroll.py` and `speed.py` before showing anything new.
2. **Live 3D, never flat pictures only.** It must feel like code, not generated images.
3. **Skin and paint never move with the cursor.** Only the eyes and face may.
4. **A stranger must name the subject at once**, without knowing the science.
5. Start, middle and final form all look good, with nearly the same face throughout.
6. Original designs only. Nothing that looks like an existing character, brand or logo.
7. No pink tentacles.
8. Pet lines are reactions, never facts. The game is about catching wrong claims, so a joke must not sound like one.
