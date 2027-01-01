# Note eater: the creature

A 3D jelly blob you can poke, pull and teach. It is one web page (`index.html`) with no install and no build step.

## Try it

**Play it here: https://faaz-kt.github.io/note-eater/** (phone or laptop)

- Poke its eyes, belly, head, cheeks and mouth. Each reacts differently.
- Pull its body or its antenna.
- Hold a finger still on it.
- Tap **Start a round**. It makes five claims, some wrong. Catch each mistake, then fix it.
- It grows at the end of a round, more for more right answers. With 4 or more wrong it does not grow. **See its brain** shows how well it knows each one.
- Pick Biology, Astronomy or Both. Both grows into a random mix.
- It is born cheeky, eager or gloomy, and each takes being corrected differently.

## How it works

- **The blob** is a formula drawn on the graphics chip (the `fs` script). Shapes melt into each other, so new parts grow out of the body.
- **The recipe card** (`PURE` and `roll()`) says which subject the colour, skin, limbs and top come from.
- **Personalities** (`PERS`) set the resting face, voice, fidgets and reaction to being corrected.
- **The facts** (`NOTES`) hold each true line, its wrong version, and the question that fixes it. They are written by hand for now.
- **Faces** (`MOODS`), **lines** (`SAY`) and **sounds** (`FX`) can all be edited. Every sound is made by the page, with no audio files.

**Your own notes:** tap **+ My notes**, copy the instructions into an AI app with a photo of your page, and paste the answer back. Delete any bad questions, then play. Each set gets its own colour.

The page does not read photos itself. Your sets and progress are saved only in your browser, and the page sends nothing anywhere. The page only loads its font from Google Fonts.
