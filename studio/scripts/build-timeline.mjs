// Builds src/data/timeline.json from src/data/cues.json and the measured voice takes.
// Every scene length, sound placement and caption time comes from here, so the picture
// (Remotion), the audio stems (mix.mjs) and the captions can never drift apart.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const FPS = 30;
const T = (s) => Math.round(s * FPS);
const doc = JSON.parse(readFileSync(`${root}/src/data/cues.json`, 'utf8'));
mkdirSync(`${root}/public/audio/voice`, { recursive: true });

function prepTake(id, take) {
  const wav = `public/audio/voice/${id}.wav`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${root}/${take}`, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', `${root}/${wav}`]);
  const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `${root}/${wav}`]).toString().trim();
  // Speech onset/offset: silencedetect at -45 dB, 80 ms minimum.
  const err = execFileSync('sh', ['-c', `ffmpeg -hide_banner -i "${root}/${wav}" -af silencedetect=noise=-45dB:d=0.08 -f null - 2>&1`]).toString();
  const starts = [...err.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const ends = [...err.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  let onset = 0, offset = dur;
  if (starts.length && starts[0] <= 0.01 && ends.length) onset = ends[0];
  const lastStart = starts[starts.length - 1];
  if (lastStart !== undefined && lastStart > onset + 0.2 && (ends.length < starts.length || ends[ends.length - 1] >= dur - 0.02)) offset = lastStart;
  return { wav, dur: +dur.toFixed(3), onset: +onset.toFixed(3), offset: +offset.toFixed(3) };
}

// Pacing (seconds)
const XF = 0.9;          // cross-dissolve between scenes
const VOICE_AT = 1.05;   // voice starts after the letter has settled
const MOTION_GAP = 0.3;  // pause between the spoken word and the signature motion
const MOTION_LEN = 1.5;  // signature motion
const HOLD = 2.0;        // calm hold for the child to say the word

const scenes = [];
let cursor = 0; // absolute start (s) of the next scene
const push = (scene) => { scene.startS = +cursor.toFixed(3); scenes.push(scene); cursor += scene.durS - XF; };

const t = prepTake(doc.title_card.id, doc.title_card.take);
push({ kind: 'title', id: doc.title_card.id, text: doc.title_card.text, voice: { ...t, atS: 1.2 }, durS: +(1.2 + t.dur + 2.2).toFixed(3) });

for (const c of doc.cues) {
  const v = prepTake(c.id, c.take);
  const motionAt = VOICE_AT + v.offset + MOTION_GAP;
  const extra = c.sfx === 'xylophone' ? 0.5 : 0;
  const durS = +(motionAt + MOTION_LEN + extra + HOLD).toFixed(3);
  const sfxAt = { snap: 0.55, bite: 0.6, drum: 0.45, xylophone: 0.2 }[c.sfx];
  push({ kind: 'letter', ...c, voice: { ...v, atS: VOICE_AT }, wordAtS: +(VOICE_AT + c.wordStart - 0.08).toFixed(3), motionAtS: +motionAt.toFixed(3), motionLenS: MOTION_LEN + extra, sfx: c.sfx ? { name: c.sfx, atS: +(motionAt + sfxAt).toFixed(3) } : null, durS });
}

const e = prepTake(doc.end_card.id, doc.end_card.take);
push({ kind: 'end', id: doc.end_card.id, text: doc.end_card.text, voice: { ...e, atS: 1.4 }, durS: +(1.4 + e.dur + 3.6).toFixed(3) });

const totalS = +(cursor + XF).toFixed(3);
for (const s of scenes) { s.startF = T(s.startS); s.durF = T(s.durS); }
// Frame-exact total: sum of durations minus overlaps, as TransitionSeries computes it.
const totalF = scenes.reduce((a, s) => a + s.durF, 0) - (scenes.length - 1) * T(XF);

// Captions measured from the decoded audio (onset/offset), placed on the absolute timeline.
const fmt = (s) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(r).padStart(3, '0')}`; };
const sceneStartF = []; { let f = 0; for (const s of scenes) { sceneStartF.push(f); f += s.durF - T(XF); } }
const captions = [];
scenes.forEach((s, i) => {
  const base = sceneStartF[i] / FPS;
  const vs = base + T(s.voice.atS) / FPS;
  captions.push({ id: s.id, start: +(vs + s.voice.onset).toFixed(3), end: +(vs + s.voice.offset + 0.35).toFixed(3), text: s.text });
  if (s.sfx && (s.sfx.name === 'snap' || s.sfx.name === 'bite')) {
    const a = base + T(s.sfx.atS) / FPS;
    captions.push({ id: `${s.id}-sfx`, start: +a.toFixed(3), end: +(a + 1.1).toFixed(3), text: s.sfx.name === 'snap' ? '[soft snap]' : '[soft pretend bite]' });
  }
});
const vtt = 'WEBVTT\n\n' + captions.map((c) => `${fmt(c.start)} --> ${fmt(c.end)}\n${c.text}\n`).join('\n');
mkdirSync(`${root}/out`, { recursive: true });
writeFileSync(`${root}/out/letters-a-z-v2.en.vtt`, vtt);
writeFileSync(`${root}/src/data/timeline.json`, JSON.stringify({ fps: FPS, xfadeF: T(XF), totalF, totalS: +(totalF / FPS).toFixed(3), scenes: scenes.map((s, i) => ({ ...s, absStartF: sceneStartF[i] })), captions }, null, 2) + '\n');
console.log('scenes', scenes.length, 'total', (totalF / FPS).toFixed(2), 's', `(${Math.floor(totalF / FPS / 60)}:${String(Math.round(totalF / FPS % 60)).padStart(2, '0')})`, 'captions', captions.length);
