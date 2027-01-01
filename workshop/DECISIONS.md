# Design decisions so far

Last updated 1 January 2027. "Decided" is the owner's own word. "Suggested" was Claude's idea and is not agreed yet.

## Where it stands
Round 3 of the Blob Catalog is live: 17 subjects, 94 parts, 12 named mixes. Every subject and every named mix now has its own lines. The owner has not reviewed round 3 yet.

| Subject (file) | Final body |
|---|---|
| Biology (`biology`) | octopus |
| Zoology (`zoology`) | tiger cub |
| Ocean (`ocean`) | whale |
| Volcanoes (`volcano`) | mountain |
| Weather (`weather`) | cloud |
| Geography (`geography`) | desk globe |
| Astronomy (`space`) | planet |
| Cosmology (`cosmology`) | black hole |
| Physics (`physics`) | blue energy flame |
| Chemistry (`chemistry`) | flask |
| Engineering (`engineering`) | tower being built, with hard hat, gears and crane |
| Psychology (`psychology`) | brain-like head |
| Society (`society`) | group of friends |
| History (`history`) | stone ruin |
| Languages (`languages`) | speech bubble |
| Literature (`literature`) | book |
| Art (`art`) | canvas on an easel |

## Decided
- At full growth the body itself becomes something else, like an evolution, still a pet with nearly the same face.
- Mixes have at most 3 subjects, chosen by the AI from the notes.
- Several designs per root subject (geography, ocean and volcanoes are separate, not one "Earth").
- Parts may melt together slightly.
- Pets speak lines from their subject, and mixes speak lines from both sides. He agreed to a trial, and on 1 January asked for the rest to be done like the finished ones.
- Later: a more realistic look, and custom designs for common combinations.

## He liked
- "Really good": the bubbling flasks.
- Keep as they are: inkblot belly, starry skin, planet ring and moon, paper collar, speech bubbles, little crowd, smoke with embers, crater.
- Colours to keep: sea, midnight purple, dark rock, sky, steel, lilac, patchwork, notebook paper, orange, green.
- Biology: the game's green octopus arms, the simple two-leaf top, and insides that are translucent, truly 3D and not all green.

## Rejected, do not bring back
- Ferrofluid hair, bismuth stairs, abstract talk curls, the bird flock: nobody could tell what they were.
- Physics as plain yellow. It must not be yellow.
- The atom, and the light halo for cosmology.
- Jug ears and old copper for history. He wanted something more historic.
- The steam engine for engineering. A building works better.
- Cheetah spots for zoology.
- Rainbow seams, sand song.
- Flat pictures without movement, and a page that looks like generated art.

## Maybe later
Mushroom ring (ecology), stone arch (geography, lighter than brick red), two-tailed comet (astronomy), string crown (maths), glowing ring net (computing). Nothing convincing yet for politics, botany or quantum.

## Waiting for him
1. Round 3 marks and comments.
2. The frames-per-second line on his phone and tablet. Only his laptop has been measured (1 January, hidden browser, its own graphics chip): about 60 frames a second at full sharpness, but in a fresh browser a pet needs 1 to 4.5 seconds to come alive after the page stops moving.
3. Whether the tone of the pet lines is right. He has not read the ones written last: all subjects except art, zoology, cosmology, biology and astronomy, and all named mixes except biology + astronomy.

## Next jobs
1. Apply his round 3 comments, and change any lines he does not like (`lines.js`).
2. Later: bring the approved looks into the game.

## Known weak spots
- Psychology's inkblot can look like an open mouth on the head.
- Octopus arms hide part of the cell inside.
- Floating things appear only from about 70% growth.
- Voice comments depend on the browser and were never tried with a real microphone.

## The app around it
- Works now: 5-claim rounds, biology and astronomy facts, growth at the end of a round, and "+ My notes" (copy instructions into an AI app, paste the answer back).
- "+ My notes" has not been tried with a real AI answer yet. In the finished app an AI inside it reads the notes directly.
- From a hand test: AI-written "wrong" versions were sometimes true, answer choices were too easy, and symbols got lost. So wrong versions need a second check, and the user approves each question.
- Wanted later: folders (one note can be in several), more question types, choosable round length, rising difficulty, photos inside the app, a home or island for the pets.
- Undecided: one creature per subject or per folder (suggested: per subject).
- Suggested flow: home, creature, play, round end, back to creature. No bottom menu bar.
