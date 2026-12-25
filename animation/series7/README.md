# Season 7: The Only Witness

Every case is a murder, and every case has exactly one witness who is no help at all. You. A liar. A mime. A five-year-old. A puppet.
A blind man. The dead man.

**How a case is built** (the dare, the countdown, the spoken call to comment, the loop) is in `FORMAT.md`. The code all seven cases share is
`witness/engine.js` for the picture and `witness/score_lib.py` for the sound.

**The captions, the answers and the traps** live in one file, `series7/packages.json`. After changing it, run `python3 series7/build_pages.py`
from the animation folder. It rewrites the Season 7 cards in `captions.html` and the answers in `series2/casebook.html`.

## The cases

| Case | The only witness is | The game | The last line, which the first line answers | Who did it |
| --- | --- | --- | --- | --- |
| 1 | you | count the guests | "Not sure?" | 3, the Colonel |
| 2 | a liar | turn the lies round | "Fibb. From the beginning." | 2 and 5, together |
| 3 | a mime | charades | "But how can you be so sure?" | The mime, who has no number |
| 4 | five years old | turn your phone over | "What were you doing up there?" | 5, the lady with the hair |
| 5 | a puppet | watch their mouths | "Ask him one more time." | 4, whose lips match |
| 6 | blind | look at their feet | "Look down." | 3, the one in socks |
| 7 | the dead man | think about the mirror | "What do we actually know, Watson?" | 5, the other twin |
