# What If… Sherlock Holmes: 2.5D look

Every image here is drawn by code. Three.js builds the characters and the
backyard set in 3D, a soft toon ramp shades them, and ink outlines finish the
2.5D look. The local headless Chromium renders the frames, and no outside
service generates any image.

## Render

```bash
cd animation
npm install          # three.js only
npm run render       # all images
npm run render:sheets
npm run render:scene
```

The PNG files are written to `out/`:

| File | What it is |
| --- | --- |
| `holmes-character-sheet.png` | Holmes: turnaround (front, 3/4, side, back) and 5 expressions |
| `you-character-sheet.png` | You: turnaround and 5 expressions |
| `scene-backyard-test.png` | 1080x1920 story frame on the backyard set, with a caption |

## Where things live

| Path | Contents |
| --- | --- |
| `src/toon.js` | Toon ramp, outline width, lights, procedural textures (grass, wood, tweed, siding) |
| `src/rig.js` | Joints, tapered limbs, two-bone arm IK |
| `src/face.js` | Faces drawn on a canvas and wrapped onto the 3D head |
| `src/characters.js` | `buildHolmes()` and `buildYou()`: models, expressions, poses |
| `src/backyard.js` | The set: fence, houses, trees, bushes, gnome, hills, sky |
| `pages/sheet.js` | Character sheet layout |
| `pages/scene.js` | Story frame: camera, poses, caption |

To add an expression, add an entry to the `EXPR` table in `src/characters.js`.
To pose a character, use `character.reach(side, target, pole)` and
`character.aimHand(side, fingerDirection, palmDirection)`.

The caption font is Poppins (SIL Open Font License, see
`assets/fonts/OFL.txt`).
