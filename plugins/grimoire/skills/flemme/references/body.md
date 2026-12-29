# Body, clothes, hands, movement

## Contents
What is needed · Choosing · Layers of cloth · The head on the body · Hands · Movement · Work with the hands

## What is needed
MPFB (MakeHuman for Blender; the program is GPL, what it makes is CC0) installed for Blender, and its asset packs unpacked as `clothes/ skins/ eyes/ ...`. `doctor.sh` looks in `~/.cache/flemme/blender` and `~/.cache/flemme/assets`; other places through `FLEMME_MPFB` and `FLEMME_ASSETS`, then `doctor.sh --env > .env.sh` in the project. Check the licence of each piece of clothing in its own folder.

## Choosing
`body` in `person.json`: `macro` (gender 0 woman to 1 man, age .46 about thirty, weight, height, muscle, race), `skin`, `clothes` **from the outside in**, `pose` (bone, degrees x y z). A wrong name lists all names there are. The pose is standing at ease; the arms-out pose of the figure is never shown.

## Layers of cloth
`body.py` pushes skin and trousers under what lies above and prints how far. More than 4 cm: the two pieces do not suit each other, choose others. Then look at armpits, hem, heels and the back. In movement, sweater and trousers must hang on the **same bones** at the same place, or the hem tears as soon as the figure sits: copy the weights of the inner piece to the outer one where they overlap.

## The head on the body
1. Drop the figure's own head: keep its skin below the collar only.
2. Scale the new head by the height of the face (chin to eyes), not by the skull with hair. Set `PIVOT` in `src/head.js` on the bone `head` (printed as HEAD JOINT).
3. Neck: `bend()` blends between shoulders and skull. The skin of the neck must reach at least 3 cm down inside the collar all round.
4. Skin of neck, hands and face in one tone: compare them in one picture in the scene's light.
5. Look from behind and from below the chin: that is where one could see into the collar.

## Hands
The base bundle holds realistic hands with fingernails and creases (`GEO-body_female_realistic`, `GEO-body_male_realistic`, `Hand  - Realistic`). If the user has a finished hand project of their own (for example `~/Projects/ban-tay-3d`: skeleton, 100 gestures), use that: scale it, thinner for a woman, and match the tone.
- 17 to 18 cm from wrist to fingertip for a woman, 18 to 19 for a man.
- Relaxed fingers curl a little more towards the little finger. All equally bent is a claw.
- Nails are shapes with an edge, a pale tip and a fold around them, not paint.
- Skin from a photo brings its licence with it: note it in `spec.md`.

## Movement
- **Recorded motion** for walking, standing, turning, sitting: the CMU motion capture database (free to use). Take a calm clip; correct what the recorded person had, such as a bent neck. Fix the foot on the floor while it stands.
- Standing: sways 3-5 cm, never 30. Nothing may be perfectly still: breath, small looks, fingers.
- Walking: 105-115 steps a minute, knee nearly straight at the heel's touch, arms swing behind the body too.
- No gesture without a reason and no pantomime: a cup being drunk from is a real cup in the hand.
- Hair and cloth follow late.

## Work with the hands
A list of steps with real places (handle, button, cup), the arm solved for each; the hand arrives, grips, carries, lets go. Limits: wrist sideways 35 degrees, back and forth 55, elbow 145. Measure every frame of every movement for: hand inside cloth, hand inside the table, foot sliding, jump of the elbow between two frames (under 2 cm). A test that says "smooth" does not say "human": look at strips of pictures from the front, the side and the back as well.
