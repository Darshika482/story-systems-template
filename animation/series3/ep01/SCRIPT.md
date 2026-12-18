# Holmes vs. The Machine, Round 1: The Stranger on the Train

About 59 seconds, built to loop. Three voices:

- **The narrator and Holmes:** the series voice (am_michael, 1.15).
- **Iris, the machine:** a crisp synthetic female voice (af_heart, 1.12, a faint machine sheen with no change of pitch).

Every Iris line is also typed on screen in her HUD. The film lives in `s3e1/`.

**The idea.** Someone has given Sherlock Holmes an AI: Iris, a small glowing brass lens on his lapel. Iris reads facts.
Holmes reads the story. Each round is a live deduction duel, and a scoreboard keeps count across the series.

**This round.** The night train to Dover. Iris scans the nervous man opposite them and gets every fact right. She
also misses the point. Holmes connects three things:

- a fake watch;
- a real diamond ring stuck at his little finger's knuckle;
- a Brighton ticket on the Dover train, because Dover has the ferry.

The ring belongs to the old lady two seats back. The man bolts. Holmes's cane goes out. The ring rolls to Holmes's
shoe.

## v2: what changed after the first cut

The first cut opened cold on Iris's scan, with no hook and no context. This cut:

- **Opens on the payoff.** The chase in slow motion, the ring in the air, a freeze frame, then a rewind to "two
  minutes earlier".
- **Sets up the duel in six seconds.** Who Iris is, what she claims, and the bet: first one to read him wins. A live
  score (HOLMES 0 vs. 0 THE MACHINE) sits in the top bar until Holmes takes the point.
- **Lets Holmes act.**
  - He shakes his head on "Not nervous."
  - He leans in with a finger up on "Very relevant."
  - He tilts his head, pleased, on "No error."
  - He nods on "Go on, then."
  - He points his cane at the ring on "Look."
  - He nods on stressed words throughout.
- **Makes the three clues land.** A hard cut to each thing as he names it, with a counter (CLUE 1 OF 3) and a stamp:
  FAKE, REAL, WRONG TRAIN.

## v3: the ending, and Holmes speaking

The second cut ended on a scoreboard card and "Round two: the machine gets a phone. Holmes or machine? Comment." That
felt flat. This cut:

- **Ends on a loop.**
  - Iris concedes: "Point to you, Sherlock. Show me that again. Slowly."
  - Holmes, straight down the lens: "Watch the ring."
  - He flicks the ring at the camera; it hits the glass in a flash.
  - The film starts again on the slow-motion chase, which is Iris's replay.
  - The score flips to HOLMES 1 in the top bar on "Point to you". There is no scoreboard card and no next-round line.
- **Lip-syncs Holmes to his voice.** His mouth opens with the loudness of his line, syllable by syllable
  (`s3e1/audio/mouth.py` writes `s3e1/mouth.json`). His brows lift on stressed words, and his head moves with the
  phrase. Iris's lens pulses with her voice the same way.
- **Gives Holmes hands.**
  - His free hand comes up and beats on stressed words while he talks.
  - A real index finger goes up on "Very relevant".
  - An open hand goes toward the lady on "Madam".
  - The man's hands ease between his lap, the watch and the ring instead of snapping.

## Script

| Time | Who | Line | Picture |
| --- | --- | --- | --- |
| 0–2 s | | | Slow motion, low in the aisle: the man runs at us; a cane takes his shins; he flies. |
| 1–3 s | Narrator | This man stole a diamond ring. | Freeze on the ring in the air. A yellow circle: DIAMOND RING. |
| 3–6 s | Narrator | The AI sitting across from him never noticed. | Still frozen: Holmes, and the lens on his lapel. A cyan circle: THE AI. A red stamp: NEVER NOTICED. |
| 6 s | | | Rewind: tape lines, everything runs backwards. TWO MINUTES EARLIER. |
| 7–10 s | Narrator | Someone gave Sherlock Holmes an AI. Her name is Iris. | Holmes, bored. The lens wakes: IRIS · ONLINE. |
| 10–13 s | Iris | Hello, Sherlock. I can read a stranger in four seconds. | The lens, her readout typing. Holmes raises one eyebrow. |
| 13–14 s | Holmes | Go on, then. | A nod, an open hand toward the stranger. |
| 15–16 s | Narrator | First one to read him wins. | Over Holmes's shoulder onto the man. The score pops up: 0 vs. 0. |
| 16–20 s | Iris | Scanning. Male. Forty-one. Accountant. Lives alone. Allergic to cats. | Close on the stranger. Brackets snap round his face; the readout types beside it. |
| 21 s | Holmes | Cute. | Holmes, bored, Iris on his lapel. |
| 22–24 s | Iris | Heart rate 120. He is nervous. | The stranger, a heart trace in the HUD. |
| 24–28 s | Holmes | Not nervous. In a hurry. He's checked his watch four times. And the watch is fake. | Holmes shakes his head. Over his shoulder: the man checks his pocket watch. Insert on the watch. |
| 28–31 s | Iris | Watch: counterfeit. Confirmed. Irrelevant. | The watch, bracketed: COUNTERFEIT · CONFIRMED · RELEVANCE: LOW. |
| 31–32 s | Holmes | Very relevant. | Holmes leans in, a finger up. |
| 32–33 s | Holmes | A fake watch. | Hard cut: the watch. CLUE 1 OF 3. Stamp: FAKE. |
| 33–34 s | Holmes | A real diamond ring. | Hard cut: the ring at his little finger. CLUE 2 OF 3. Stamp: REAL. |
| 35–36 s | Holmes | And a ticket for the wrong train. | Hard cut: the BRIGHTON ticket in his breast pocket. CLUE 3 OF 3. Stamp: WRONG TRAIN. |
| 37–39 s | Iris | Ticket: Brighton. This train: Dover. Error? | The ticket, bracketed. ERROR? in red. |
| 39–41 s | Holmes | No error. Dover has the ferry. He's running. | Over the man's shoulder onto Holmes, head on one side, pleased with himself. |
| 42–44 s | Iris | Lip-reading: "Not yet. Not yet." Running from what? | The man mouthing it. |
| 44–48 s | Holmes | From the woman that ring belongs to. Look. It won't go past his knuckle. | Down the aisle to the old lady. Holmes points his cane across at the man's hand. Insert: the ring stuck at the knuckle, the cane's tip beside it. |
| 49 s | Iris | Recalculating... | Iris's lens goes red; the HUD glitches. Holmes turns to the aisle. |
| 50–52 s | Holmes | Madam. I believe he has your ring. | The old lady. She gasps. |
| 52–54 s | | | He bolts down the aisle. Holmes's cane goes out without his looking. He goes flat. The ring bounces and spins down by Holmes's shoe. |
| 55–56 s | Iris | Point to you, Sherlock. | Holmes holds the ring up to the lamp. The top bar flips: HOLMES 1. |
| 56–57 s | Iris | Show me that again. Slowly. | The lens on his lapel. |
| 58–59 s | Holmes | Watch the ring. | Holmes, straight down the lens, the ring up by his face. A flick: the ring flies at the camera and hits the glass. White. The film loops to the slow-motion open. |

## Notes

- **The hook is the first two seconds:** a man flying through a train carriage in slow motion, then a freeze on the
  ring. The question it plants is "how did the AI miss that?", and the rewind promises the answer.
- **The loop:** the last line, "Watch the ring.", runs straight into the first: "This man stole a diamond ring." The
  bed's tail is folded onto its start, so the sound has no seam either.
- **The score** lives in the top bar and flips when Holmes takes the point. Every round keeps that running count.
- **Iris is fictional.** She is not ChatGPT or any real product, and the film makes no claims about real AI tools.
- **On screen:**
  - No text over a face; `faceCheck` in `s3e1/film.js` passes for the whole film.
  - A calm camera: held frames and slow push-ins. The cold open's motion is in the action, not the camera.
- **Sound:**
  - The cold open has a slowed heartbeat, a shutter and bass hit on each freeze, a scratch and a tape spin-back on
    the rewind, and a hit on "two minutes earlier".
  - After that: a ticking duel groove in D minor with the train underneath, and a stamp on each clue.
  - The end: the groove returns as he holds the ring up, a riser under "Watch the ring", and the ring's hit on the
    lens rings on into the open.
  - No insects or hiss. The voices sit clearly above the bed.
- **Thumbnail:** `__film.thumb()` renders it (1080x1920): HOLMES vs. THE AI, the scanned stranger, and Holmes with the
  ring.
