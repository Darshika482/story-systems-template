# Holmes vs. The Machine, Round 1: The Stranger on the Train

About 45 seconds. Two voices:

- **Holmes and the narrator:** the series voice (am_michael, 1.15).
- **Iris, the machine:** a crisp synthetic female voice (af_heart, 1.12, a faint machine sheen with no change of pitch).

Every Iris line is also typed on screen in her HUD. The film lives in `s3e1/`.

**The idea.** Holmes has a new partner: Iris, a small glowing brass lens on his lapel. Iris reads facts. Holmes reads
the story. Each round is a live deduction duel, and the scoreboard at the end keeps count across the series.

**This round.** The night train to Dover. Iris scans the nervous man opposite them and gets every fact right. She
also misses the point. Holmes connects three things:

- a fake watch;
- a real diamond ring stuck at his little finger's knuckle;
- a Brighton ticket on the Dover train, because Dover has the ferry.

The ring belongs to the old lady two seats back. The man bolts. Holmes's cane goes out. The ring rolls to Holmes's
shoe.

## Script

| Time | Who | Line | Picture |
| --- | --- | --- | --- |
| 1–5 s | Iris | Scanning. Male. Forty-one. Accountant. Lives alone. Allergic to cats. | Close on the stranger. Brackets snap round his face; the readout types beside it. |
| 5 s | Holmes | Cute. | Holmes, bored, Iris on his lapel. |
| 6–8 s | Iris | Heart rate 120. He is nervous. | The stranger, a heart trace in the HUD. |
| 8–13 s | Holmes | Not nervous. In a hurry. He's checked his watch four times. And the watch is fake. | Over Holmes's shoulder: the man checks his pocket watch. Insert on the watch. |
| 13–15 s | Iris | Watch: counterfeit. Confirmed. Irrelevant. | The watch, bracketed: COUNTERFEIT · CONFIRMED · RELEVANCE: LOW. |
| 15–20 s | Holmes | Very relevant. A fake watch. A real diamond ring. And a ticket for the wrong train. | Holmes; insert on the ring at his little finger; insert on the BRIGHTON ticket in his breast pocket. |
| 20–23 s | Iris | Ticket: Brighton. This train: Dover. Error? | The ticket, bracketed. ERROR? in red. |
| 23–26 s | Holmes | No error. Dover has the ferry. He's running. | Over the man's shoulder onto Holmes, pleased with himself. |
| 26–28 s | Iris | Lip-reading: "Not yet. Not yet." Running from what? | The man mouthing it. |
| 28–33 s | Holmes | From the woman that ring belongs to. Look. It won't go past his knuckle. | Down the aisle: the man, and the old lady two seats back. Insert: the ring stuck at the knuckle. |
| 33 s | Iris | Recalculating... | Iris's lens goes red; the HUD glitches. Holmes turns to the aisle. |
| 34–36 s | Holmes | Madam. I believe he has your ring. | The old lady. She gasps. |
| 36–38 s | | | He bolts down the aisle. Holmes's cane goes out without his looking. He goes flat. The ring bounces and spins down by Holmes's shoe. |
| 38–39 s | Iris | Rematch. | Holmes holds the ring up to the lamp. |
| 39–45 s | Narrator | Round two: the machine gets a phone. Holmes or machine? Comment. | Smash to the scoreboard: HOLMES 1 · THE MACHINE 0. |

## Notes

- **The hook is the first second:** Iris's scan brackets on a stranger's face under the headline "Can AI beat
  Sherlock?". There is no title card.
- **The comment bait is built in:** "Holmes or machine?" Every round ends on the running score.
- **Iris is fictional.** She is not ChatGPT or any real product, and the film makes no claims about real AI tools.
- **On screen:**
  - No text over a face; `faceCheck` in `s3e1/film.js` passes for the whole film.
  - A calm camera: held frames and slow push-ins.
- **Sound:** a ticking duel groove in D minor and the train under everything. No insects or hiss. The voices sit
  clearly above the bed.
- **Thumbnail:** `__film.thumb()` renders it (1080x1920): HOLMES vs. THE AI, the scanned stranger, and Holmes with the
  ring.
