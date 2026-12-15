# Episode 6: The Piano

Things fall out of the sky into your yard, each bigger than the last. The film
opens on its own last instant (a piano a metre over your head), rewinds, and
plays forward until the piano is back over your head. The last line loops into
the first.

The narration is in `narration.json`, in the same voice as episodes 3 to 5
(`am_fenrir`). Captions follow it word by word.

## Why it is built this way

- **Action in the first second.** Frame one is the piano. No setup.
- **A new, bigger thing every two to four seconds.** Sock, toaster, armchair,
  twelve plates, the fridge, the piano.
- **One question held to the end.** Where is it all coming from? Then a second
  one, never answered: whose piano is that?
- **A loop.** "Which is how you got here" runs straight into "This is you."

## Script

| Narration | Picture |
| --- | --- |
| This is you. That is a piano. | The piano, frozen over your head. Labels: YOU, A PIANO. |
| To explain, we go back one minute. | The whole yard rewinds. |
| Sherlock Holmes lives in your backyard. You were having coffee. | A calm morning. |
| Then a sock fell out of the sky. | It lands in your coffee. |
| Holmes examined it. Wool. Left foot. No sign of the owner. | He leaves it on your head. |
| Then a toaster. | A crater. The toast pops; the dog catches it. |
| Then an armchair. Holmes called it convenient. | It lands behind him. He sits down without looking. |
| Then every plate you own. You caught four. You own twelve. | You run. The count goes up over your head. |
| Then the fridge. | You jump clear. The door swings open; the dog takes the sausages. |
| Holmes had a theory. Someone up there is moving out, in a hurry. | A thought bubble: moving day, on a cloud. |
| You had a better one. That's your sock. Your toaster. Your fridge. | The photo on the fridge door is of you and the dog. |
| So you looked up. | Up, over the lawn, to the roof. |
| Moriarty. Your robot vacuum. On your roof. With a catapult. | |
| He loaded one last thing. | A grand piano. It goes. |
| And Holmes said: that's odd. You don't own a piano. | |
| Which is how you got here. | A shadow round your feet. You look at us. |

## Things to catch on a second watch

- The catapult is on the roof from the first frame.
- The sock stays on your head from the moment Holmes puts it there until you
  take it off to make your point.
- Holmes never leaves the armchair once it arrives.

## Build

```bash
python film/tts.py <kokoro.onnx> <voices.bin> ep6        # narration.wav, timeline.json
node film/probe.cjs film=ep6 'JSON.stringify(F.cues)' > ep6/cues.json
node film/render-film.cjs film=ep6 workers=4             # ep6/frames
python ep6/audio/score.py                                # ep6/audio/bed.wav
ep6/encode.sh                                            # ep6/out/the-piano.mp4
```
