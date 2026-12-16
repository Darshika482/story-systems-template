# Series 2: Beat Holmes

One whodunit per episode, about 70 to 75 seconds. Holmes works the case on
screen, the viewer gets every clue, and the video stops before the answer.
The answer goes in the pinned comment, so the comments do the work.

The format is modelled on the shape of a popular whodunit short. Its name,
characters, cases and wording are not reused.

## Shape of every episode

| Part | Time | What happens |
| --- | --- | --- |
| Hook | 0 to 6 s | An ego dare: "Think you're smarter than Sherlock Holmes? He solved this in one look. Let's see how long you take." |
| Setup | 5 to 18 s | A time stamp, the place, the crime, and a rule that traps the suspects (gates locked, snowed in, power cut). |
| Holmes arrives | 18 to 24 s | A time stamp. He asks three questions. "By the third answer, he knew. Will you?" |
| Three suspects | 22 to 55 s | Each gets a title card (SUSPECT 1 · THE POOL), a close-up and a two-line alibi in their own words. One alibi breaks against something shown on screen. The other two each carry a red herring. |
| Challenge | 55 to 66 s | The three suspects in a stacked grid with name tags. "Who did it?" An 8-second countdown ring: COMMENT YOUR ANSWER. |
| Call to comment | 66 to 74 s | Make it public: "Get it right, and you're as sharp as Holmes. Get it wrong, and everyone will know." Answer pinned. |
| End card | 72 to 75 s | "New case every day. Follow and keep score." |

## Screen layout (1080 x 1920)

- **Top band:** a small line with the series and case (BEAT HOLMES · CASE 01),
  a smaller line with the place and time (ASHBY HOUSE · 3:00 PM), then a big
  two- or three-word headline with one word in yellow (*the watch is* **gone**).
  The headline changes on every beat.
- **Middle:** the scene, in the same 3D toon style as series 1.
- **Bottom:** word-by-word captions with the key words boxed in yellow.
- Suspect shots carry a name tag over the head.
- **No text over a face, ever.** Headline, captions and name tags must never
  cover any character's face (or the dog's). Frame faces between the top band
  and the caption line; a name tag sits above the head, or below the chin if
  that would run into the top band. `__dbg.faceCheck(t)` in film.js checks every
  frame; run it over the whole film before rendering.
- Time stamps (3:00 PM, 3:30 PM) appear under the series line.

## Rules for a case

1. **One clue breaks one alibi**, and it is a physical, visual thing a viewer
   can check: ice that should have melted, a candle that hasn't burned down,
   dry shoes in the rain, a shadow pointing the wrong way.
2. **The clue is on screen twice:** once in the suspect's own shot and once in
   the grid during the countdown.
3. **The rule from the setup is what makes the clue work** (the heat, the
   blackout, the snow). Say it out loud in the setup.
4. **Every suspect looks a bit guilty.** Each innocent suspect has a red
   herring that the pinned answer explains.
5. **The answer is never in the video.** It goes in the pinned comment, in
   Holmes's voice, in three or four sentences.
6. **Narration stays short.** Lines are five to twelve words. The suspects
   speak in quotes ("He said: ..."), read by the narrator voice (`am_michael`,
   speed 1.15, the episode 1 narrator).
7. **Escalate across the series:** "Tomorrow's case is harder" has to be true.
   Start with one strong clue, and later add cases that need two clues put
   together.

## Production notes

- **Calm camera:** no handheld float, no wandering. Locked-off frames and slow,
  eased push-ins only, so the viewer can read every clue.
- Mostly held shots with slow push-ins: one set per suspect plus the setup set.
  That is far less animation per episode than series 1, which makes a case
  every day or two realistic.
- New faces each case. Holmes is the only regular. The dog can cameo.
- Music: a low pulse under the setup, a tick under the countdown, and a sting
  on "Who did it?".
- The voice sits well above the bed: the bed is sidechain-ducked under the
  narration in encode.sh. No insect sounds, no hiss or buzz in the beds.
- One second of silence before the first word, so the first caption reads.
- Captions and headlines are in sentence case, with names capitalised.

## The ego line

Every episode keeps the viewer competing with Holmes: dare them in the hook,
remind them he is ahead of them at the arrival and at the challenge, and make
their guess public in the comments. Never use made-up statistics ("only 2%
get this right"); the dare carries it without them.

## Casebook

Every case's answer, pinned comment and captions live in `casebook.html`,
published as the "Beat Holmes casebook" artifact
(slug `ec29842d-5c31-44ad-b594-66a9ef30de3d`). Add each new case there when its
script is written, and republish.
