# The Only Witness: the format

Version 3. The first build of Case 1 never asked the viewer for anything, so it got rebuilt. The second build counted the guests out loud and
answered its own question, so it got rebuilt again. These rules now apply to every case, and `witness/engine.js` enforces most of them.

## The one rule that matters

**The film shows the evidence. It never explains it, never points at it and never solves a step.**

No counting, no ticks, no arrows, no glints, no "watch his hands", nobody ruled out, no confession, no knowing look at the right suspect.
Everything the viewer needs is in the picture or in the testimony, once, in plain sight. If somebody has to see it twice, that is what the
loop is for. The cover does not give it away either. The answer goes in a pinned comment a day later, never in the video.

## The order of things

1. **A job in the first line.** "Watch closely. One of these six is a murderer." The viewer is playing before they decide to.
2. **A hook on the screen in the first frame.** A few words, large, with one of them in red.
3. **New places.** At least three real changes of scene, and one of them should be a surprise: a barber's shop, a bolted room, Arles.
4. **Watson gets it wrong, proudly.** Out loud, and before the viewer has decided. People cannot leave a wrong answer alone.
5. **The countdown.** Five seconds, a ring, a watch. The suspects sit there with their numbers on.
6. **The call to comment, spoken and on screen.** "Comment the number. Get it right, you're a Sherlock. Get it wrong, you're a Watson."
   Watson has something to say about that.
7. **The loop is a sentence.** The last line is a question or an order, and the first line of the video answers it.

## Why "a Sherlock or a Watson"

It gives people something to be, it is funny whichever way it goes, and it gives the channel an easy job: like the right answers the next evening. Never answer everybody with the same word: Instagram does not allow the same comment to be posted again and again.

## Always

- One second of air before the first word. Captions in sentence case. No text over a face.
- A calm camera: held frames and slow push-ins.
- Voices well above the music. No hiss, no insects.
- Grown up: night, lamplight, dark colours, dry jokes. No clowns, no slapstick, no silly noises.
- One true thing to take home. It is in the pinned answer, not in the film.
- Holmes never says who did it.
- The butler is in every line-up. He has never done it.
- No made-up numbers ("only 2% can solve this") and no mention of the next video.

## Before a film is rendered

Every one of these was caught late at least once, so look for them early.

- **The comment box.** It types "It was number …" and rolls through the numbers. It must not stop on the real answer. Look at the last
  number that can still be read while the box fades, not at the last one that is drawn. `step` in the film's `comment` moves it.
- **Fair colours.** If somebody says "yellow", the thing on the screen is yellow, not amber. The viewer is checking.
- **Wrists.** Hold a card or a book by its sides. When the forearms point straight at the camera, the round ends of the sleeves show.
- **Captions and film agree.** If somebody shouts in the film, the caption cannot say that nobody screamed.
- **The first and the last frame.** Same light, same hands, same face. The loop is only a loop if nobody can see the join.
- **The cover on the profile grid.** Look at it next to the others, at the size of a thumbnail.

## After a film is rendered

The renderer can lose one big piece of a wall or a floor for a single frame. In the film that is a flash, and a contact sheet
does not show it.

- `python3 film/odd_frames.py s7eN` lists every frame that differs from both its neighbours. Look at the ones it marks,
  next to the frames before and after. A pulsing lamp is fine. A grey corner is not.
- `node film/one_frame.cjs film=s7eN out=/tmp/try 657.06 657.15` draws the same moment a few milliseconds later. Take the first
  one that matches the frames before and after, copy it over the broken one, and run `s7eN/encode.sh` again.
- Do this before the film is sent to anybody, not after.

## The pages

`series7/packages.json` holds the captions, titles, descriptions, tags and pinned comments. `series7/build_pages.py` writes them into
`captions.html` (newest season first, with links to the six newest cases) and `series2/casebook.html` (the answers).
