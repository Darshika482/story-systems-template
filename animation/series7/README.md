# Season 7: The Only Witness

Every case is a murder, and every case has exactly one witness who is no help at all. You. A liar. A mime. A burglar. A puppet.
A blind man. The dead man. A woman who speaks no English. A guard who saw nobody. A goldfish. Six wax figures. A mummy. A photograph.
A machine that agrees with everybody. A blackboard. A butler who gave his word. A voice from New York. A librarian. A piano.

**How a case is built** (the hook, the countdown, the spoken call to comment, the loop, and the rule that the film never explains itself) is
in `FORMAT.md`. The code every case shares is `witness/engine.js` for the picture and `witness/score_lib.py` for the sound.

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
| 8 | a woman who speaks no English | a hotel suite on the fifth floor, a wardrobe, a lift with horses in it | "There is just one problem, Watson." | 3, the interpreter's wife |
| 9 | a guard who saw nobody | one door, a study, a ledge in the rain, the roof | "Then look again." | 6, the maid |
| 10 | a goldfish | a courtroom, a study, the inside of the bowl | "Sorry. Who was the witness?" | 4, the lawyer |
| 11 | a night guard who can count | a hall of wax figures, the workshop, a banquet with six wives | "Holmes. They are all staring at me." | 5, Shakespeare |
| 12 | a mummy, who went to dinner instead | the Egyptian rooms, a banquet, a tomb | "Holmes. Why is he ticking?" | 2, the photographer |
| 13 | a photograph | a table in the dark, a darkroom, a cellar | "From the beginning, Watson." | 5, the doctor |
