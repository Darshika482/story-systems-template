# Season 7: The Only Witness

Every case is a murder, and every case has exactly one witness who is no help at all. You. A liar. A mime. A burglar. A puppet.
A blind man. The dead man.

**How a case is built** (the hook, the countdown, the spoken call to comment, the loop, and the rule that the film never explains itself) is
in `FORMAT.md`. The code all seven cases share is `witness/engine.js` for the picture and `witness/score_lib.py` for the sound.

**The captions, the answers and the traps** live in one file, `series7/packages.json`. After changing it, run `python3 series7/build_pages.py`
from the animation folder. It rewrites the Season 7 cards in `captions.html` and the answers in `series2/casebook.html`.

## The cases

| Case | The only witness is | Where | The last line, which the first line answers | Who did it |
| --- | --- | --- | --- | --- |
| 1 | you | a staircase in a storm | "Look again." | 3, the Colonel |
| 2 | a liar | a card club after midnight | "Listen again." | 2 and 5, together |
| 3 | a mime | an empty theatre | "But how can you be so sure?" | The mime, who has no number |
| 4 | a burglar | a museum with the roof open | "Who drew this?" | 1, the Duchess |
| 5 | a puppet | a workshop full of dummies, a stage, the back stairs | "Ask him one more time." | 4 |
| 6 | blind | a hotel corridor, in the dark and then with the lights on | "You are still not listening." | 3 |
| 7 | the dead man | a studio, a gallery, Arles | "What do we actually know, Watson?" | 5, the other twin |
