# Little Lessons · motion studio

Code-built source for Little Lessons episodes. **LL01 Letters A–Z, v2** is the first episode made here.
Everything on screen is drawn in code: no AI images or video, no stock footage, fictional characters only.

## What it uses

- **Remotion 4** is the timeline and deterministic renderer (React, one frame = one pure function of time).
- **Three.js** via `@remotion/three` (react-three-fiber) for the big letter: real Fraunces glyph outlines
  (`scripts/extract-glyphs.mjs`, SIL OFL font) extruded with a soft bevel, lit from the upper left,
  casting a real soft shadow onto the paper. The letter is set down onto the page and lifts slightly when its name is spoken.
- **SVG** for the 28 objects (`src/objects/Objects.tsx`), each with one calm signature motion, and a "clay"
  lighting filter so they share the letter's light direction.
- **ElevenLabs** narration: one take per cue in `assets/voice-takes/` (voice and model recorded in `src/data/cues.json`).
- Sound effects are synthesised locally by `scripts/synth-sfx.mjs` (snap, bite, drum tap, three xylophone notes).

## Rebuild

```sh
npm install
node scripts/build-timeline.mjs      # measures every take, lays out scenes, writes timeline.json + captions
node scripts/synth-sfx.mjs           # only if the sound effects change
npx remotion studio src/index.ts     # preview with audio
npx remotion render src/index.ts LL01 out/ll01-v2-picture.mp4 --muted --gl=angle --crf=16 --props='{"withAudio":false,"theme":"light"}'
node scripts/mix.mjs out/ll01-v2-picture.mp4   # voice + sfx stems, -19 LUFS master, final 1080p and 720p MP4s
# dark cut: same composition, timeline, captions and audio, only the theme prop changes
npx remotion render src/index.ts LL01 out/ll01-v2-dark-picture.mp4 --muted --gl=angle --crf=16 --props='{"withAudio":false,"theme":"dark"}'
node scripts/mix.mjs --mux-only out/ll01-v2-dark-picture.mp4 dark   # reuses the same master WAV unchanged
```

## Themes

`src/themes.ts` holds one token set per theme (`light`, `dark`): paper, grain, vignette, text colours,
per-letter colour lift, Three.js lights (including a warm rim light on dark), shadow vs. glow for objects,
object palette adjustments (dark browns lifted so hats, nests and hair don't sink into the page), halo strength,
and title/end card tiles. The composition takes a single `theme` prop; no scene is duplicated.
The light tokens reproduce the first published v2 cut pixel for pixel.

## Changing things for v3

- **Replace one line of narration:** drop a new `assets/voice-takes/<cue id>.mp3`, update `wordStart`
  in `scripts/write-cues.mjs` (start of the object word in the take), run `node scripts/write-cues.mjs`
  then the rebuild steps. Scene length and captions follow the new take automatically.
- **Pacing:** the constants at the top of `scripts/build-timeline.mjs` (cross-fade, pause, motion, hold).
- **Look:** `src/components/LetterScene.tsx` (layout), `Letter3D.tsx` (light, material), `Paper.tsx` (paper).
- **Other episodes:** reuse `Paper`, `Letters3D`, `Word`, `Mark`, `Cards` and the timeline/mix scripts with a new cue map.

Audio stems (full-length WAVs) are too large for the repo and live in the episode's Drive "Versions" folder.

## v3 (Dec 6, after the first review)

- Scenes play back to back (`Series`), each with its own entrance and exit; the paper is drawn once for the
  whole episode, so two letters are never on screen together.
- Letters: deeper extrusion and bevel, tilt down onto the page as they land, slow turn and camera pan
  (`CameraRig` in `Letter3D.tsx` moves the camera every frame).
- Real 3D objects in `src/objects/Objects3D.tsx` (apple, egg, orange, pear, star, moon, yarn); the rest stay SVG
  with stronger gestures (`gesture()` / `pulse()` in `anim.ts`: anticipation, action, soft settle) and entrances
  (`entrance` in the `OBJECTS` registry).
- Narration: 13 slower takes in `assets/voice-takes-v3/` (see `scripts/write-cues.mjs` for which, and the Z trim).
- Stereo mix: voice centred, sound effects panned toward the picture (`SFX_PAN` in `scripts/mix.mjs`).
- The v2 source is tagged `ll01-v2` in git.

```sh
node scripts/write-cues.mjs && node scripts/build-timeline.mjs && node scripts/mix.mjs
npx remotion render src/index.ts LL01 out/ll01-v3-light-picture.mp4 --muted --gl=angle --crf=16 --props='{"withAudio":false,"theme":"light"}'
npx remotion render src/index.ts LL01 out/ll01-v3-dark-picture.mp4 --muted --gl=angle --crf=16 --props='{"withAudio":false,"theme":"dark"}'
node scripts/mix.mjs --mux-only out/ll01-v3-light-picture.mp4 light
node scripts/mix.mjs --mux-only out/ll01-v3-dark-picture.mp4 dark
```
