# Note eater: the creature

A 3D jelly blob you can poke, pull and teach. It is one web page (`index.html`) with no install and no build step.

## Try it

**Play it here: https://faaz-kt.github.io/note-eater/** (phone or laptop)

- Poke its eyes, belly, head, cheeks and mouth. Each reacts differently.
- Pull its body or its antenna.
- Hold a finger still on it.
- Pick Biology, Astronomy or Both, then keep tapping **Teach it**. Both grows into a random mix.
- It is born cheeky, eager or gloomy. Tap **Correct it** to see how each one takes being wrong.

## How it works

- **The blob** is a formula drawn on the graphics chip (the `fs` script). Shapes melt into each other, so new parts grow out of the body.
- **The recipe card** (`PURE` and `roll()`) says which subject the colour, skin, limbs and top come from.
- **Personalities** (`PERS`) set the resting face, voice, fidgets and reaction to being corrected.
- **Faces** (`MOODS`), **lines** (`SAY`) and **sounds** (`VOICE`) are plain lists you can edit.

No notes are read yet, and nothing you do is sent anywhere. The page only loads its font from Google Fonts.
