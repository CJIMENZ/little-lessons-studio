// LL02 "Count up and back": timeline, captions and cue ledger from the measured Gabriella takes.
// Script and order follow the canonical captions: 1..10 then 9..1; each group line is followed by a count from one.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
// TEACH=1 (Dec 7): the teaching delivery, takes in assets/ll02-takes-teach/, written as v3
const TEACH = process.env.TEACH === '1', VER = TEACH ? 'v3' : 'v2', TK = TEACH ? 'll02-takes-teach' : 'll02-takes';
const FPS = 30, T = (s) => Math.round(s * FPS);
const GROUPS = [
  [1, 'apple', 'One apple.', '#B9503C'], [2, 'cat', 'Two cats.', '#C0702E'], [3, 'car', 'Three cars.', '#3E7F7C'],
  [4, 'puppy', 'Four puppies.', '#8C6A4A'], [5, 'star', 'Five stars.', '#A9781E'], [6, 'pear', 'Six pears.', '#6E8A3E'],
  [7, 'leaf', 'Seven leaves.', '#5E8A52'], [8, 'orange', 'Eight oranges.', '#C0702E'], [9, 'egg', 'Nine eggs.', '#8C6A4A'],
  [10, 'moon', 'Ten moons.', '#9A7624'],
];
const WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const order = [...GROUPS, ...GROUPS.slice(0, 9).reverse()];
mkdirSync(`${root}/public/audio/ll02`, { recursive: true });

function prep(id) {
  const wav = `public/audio/ll02/${id}.wav`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${root}/assets/${TK}/${id}.mp3`, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', `${root}/${wav}`]);
  const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `${root}/${wav}`]).toString().trim();
  const log = execFileSync('sh', ['-c', `ffmpeg -hide_banner -i "${root}/${wav}" -af silencedetect=noise=-45dB:d=0.08 -f null - 2>&1`]).toString();
  const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  let onset = 0, offset = dur;
  if (starts.length && starts[0] <= 0.01 && ends.length) {
    onset = ends[0];
    for (let i = 0; i < ends.length; i++) { const ns = starts[i + 1] ?? dur; if (ns - ends[i] >= 0.15) { onset = ends[i]; break; } }
  }
  const last = starts[starts.length - 1];
  if (last !== undefined && last > onset + 0.2 && (ends.length < starts.length || ends[ends.length - 1] >= dur - 0.02)) offset = last;
  return { wav, dur: +dur.toFixed(3), onset: +onset.toFixed(3), offset: +offset.toFixed(3) };
}
const takes = {};
for (const id of ['LL02-TITLE', 'LL02-END', ...GROUPS.map(([n]) => `LL02-G${String(n).padStart(2, '0')}`), ...WORDS.map((_, i) => `LL02-N${String(i + 1).padStart(2, '0')}`)]) takes[id] = prep(id);

const ENTER = 1.1, AFTER_LINE = 0.55, COUNT_GAP = 0.32, HOLD = 1.3, EXIT = 0.55;
const scenes = [];
const title = takes['LL02-TITLE'];
scenes.push({ kind: 'title', id: 'LL02-TITLE', text: 'Little Lessons. Count up and back.', voice: { ...title, atS: 1.4 }, exitS: EXIT, durS: +(1.4 + title.dur + 1.6 + EXIT).toFixed(3) });
order.forEach(([n, object, line, color], gi) => {
  const g = takes[`LL02-G${String(n).padStart(2, '0')}`];
  const voiceAt = ENTER;
  let t = voiceAt + g.offset + AFTER_LINE;
  const counts = [];
  for (let k = 1; k <= n; k++) {
    const c = takes[`LL02-N${String(k).padStart(2, '0')}`];
    const at = t - c.onset;                       // the spoken number lands exactly on the slot
    counts.push({ k, word: `${WORDS[k - 1]}.`, id: `LL02-N${String(k).padStart(2, '0')}`, voice: { ...c, atS: +at.toFixed(3) }, hitS: +t.toFixed(3) });
    t += (c.offset - c.onset) + COUNT_GAP;
  }
  const durS = +(t - COUNT_GAP + HOLD + EXIT).toFixed(3);
  scenes.push({ kind: 'count', id: `LL02-${gi < 10 ? 'UP' : 'DOWN'}-${String(n).padStart(2, '0')}`, n, object, color, line, word: line.replace('.', '').toLowerCase(), voice: { ...g, atS: voiceAt }, counts, exitS: EXIT, durS });
});
const end = takes['LL02-END'];
scenes.push({ kind: 'end', id: 'LL02-END', text: 'Up to ten, and back to one. The end.', voice: { ...end, atS: 1.4 }, exitS: 0, durS: +(1.4 + end.dur + 3.6).toFixed(3) });

let f = 0;
for (const s of scenes) { s.durF = T(s.durS); s.absStartF = f; f += s.durF; }
const totalF = f;

// captions measured from the takes; ledger = every spoken cue in order
const fmt = (s) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(r).padStart(3, '0')}`; };
const captions = [];
for (const s of scenes) {
  const base = s.absStartF / FPS;
  const at = (v) => base + T(v.atS) / FPS;
  captions.push({ id: s.id, start: +(at(s.voice) + s.voice.onset).toFixed(3), end: +(at(s.voice) + s.voice.offset + 0.3).toFixed(3), text: s.kind === 'count' ? s.line : s.text, take: s.kind === 'count' ? `LL02-G${String(s.n).padStart(2, '0')}` : s.id });
  for (const c of s.counts ?? []) captions.push({ id: `${s.id}-${c.k}`, start: +(at(c.voice) + c.voice.onset).toFixed(3), end: +(at(c.voice) + c.voice.offset + 0.15).toFixed(3), text: c.word, take: c.id });
}
for (let i = 0; i < captions.length - 1; i++) if (captions[i].end > captions[i + 1].start - 0.02) captions[i].end = +(captions[i + 1].start - 0.02).toFixed(3);
mkdirSync(`${root}/out`, { recursive: true });
writeFileSync(`${root}/out/count-up-and-back-${VER}.en.vtt`, 'WEBVTT\n\n' + captions.map((c) => `${fmt(c.start)} --> ${fmt(c.end)}\n${c.text}\n`).join('\n'));
writeFileSync(`${root}/src/data/ll02-timeline.json`, JSON.stringify({ episode: 'LL02', slug: 'count-up-and-back', version: VER, fps: FPS, totalF, scenes, captions }, null, 2) + '\n');
console.log('LL02 scenes', scenes.length, 'cues', captions.length, 'total', (totalF / FPS).toFixed(1), 's');
