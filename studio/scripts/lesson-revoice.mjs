// Audio-only revision of a remade lesson (Dec 7, teaching voice): keep the picture timeline exactly,
// replace every take with its teaching take, landing each new line on the same speech onset as before.
// Writes src/data/<ep>-timeline-<ver>.json (same scenes/frames, new voices + captions) and out/<slug>-<ver>.en.vtt.
// Usage: node scripts/lesson-revoice.mjs LL03 v3
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const EP = process.argv[2], VER = process.argv[3] ?? 'v3', ep = EP.toLowerCase();
const tl = JSON.parse(readFileSync(`${root}/src/data/${ep}-timeline.json`, 'utf8'));
const doc = JSON.parse(readFileSync(`${root}/series/scripts.json`, 'utf8')).episodes.find((e) => e.code === EP);
const FPS = tl.fps, T = (s) => Math.round(s * FPS);
mkdirSync(`${root}/public/audio/${ep}-teach`, { recursive: true });

function prep(id, src) {
  const wav = `public/audio/${ep}-teach/${id}.wav`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${root}/${src}`, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', `${root}/${wav}`]);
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
const swap = (old, nv) => ({ ...nv, atS: +(old.atS + old.onset - nv.onset).toFixed(3) }); // same onset moment
const problems = [];
for (const s of tl.scenes) {
  if (s.kind === 'title') s.voice = swap(s.voice, prep(`${EP}-TITLE`, `assets/${ep}-takes-teach/${EP}-TITLE.mp3`));
  if (s.kind === 'end') s.voice = swap(s.voice, prep(`${EP}-END`, 'assets/shared-takes/THE-END-teach.mp3'));
  if (s.kind === 'stage') {
    s.lines.forEach((l, i) => {
      l.voice = swap(l.voice, prep(l.id, `assets/${ep}-takes-teach/${l.id}.mp3`));
      const endAt = l.voice.atS + l.voice.offset, next = s.lines[i + 1];
      if (next && endAt > next.speakS - 0.4) problems.push(`${l.id} runs into the next line`);
      l.doneS = +endAt.toFixed(3);
    });
  }
  if (s.voice && s.voice.atS + s.voice.offset > s.durS - 0.2) problems.push(`${s.id} voice runs past its scene`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
const fmt = (x) => { const ms = Math.round(x * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(r).padStart(3, '0')}`; };
const captions = [];
for (const s of tl.scenes) {
  const base = s.absStartF / FPS, at = (v) => base + T(v.atS) / FPS;
  if (s.voice) captions.push({ id: s.id, start: +(at(s.voice) + s.voice.onset).toFixed(3), end: +(at(s.voice) + s.voice.offset + 0.4).toFixed(3), text: s.text, take: s.id });
  for (const l of s.lines ?? []) captions.push({ id: l.id, start: +(at(l.voice) + l.voice.onset).toFixed(3), end: +(at(l.voice) + l.voice.offset + 0.6).toFixed(3), text: l.text, take: l.id });
}
for (let i = 0; i < captions.length - 1; i++) if (captions[i].end > captions[i + 1].start - 0.02) captions[i].end = +(captions[i + 1].start - 0.02).toFixed(3);
const spoken = captions.filter((c) => /-L\d\d$/.test(c.id)).map((c) => c.text);
if (JSON.stringify(spoken) !== JSON.stringify(doc.cues)) throw new Error('caption ledger does not match canonical cues');
tl.version = VER; tl.delivery = 'teaching (audio-only revision of v2; picture unchanged)'; tl.captions = captions;
writeFileSync(`${root}/src/data/${ep}-timeline-${VER}.json`, JSON.stringify(tl, null, 2) + '\n');
writeFileSync(`${root}/out/${tl.slug}-${VER}.en.vtt`, 'WEBVTT\n\n' + captions.map((c) => `${fmt(c.start)} --> ${fmt(c.end)}\n${c.text}\n`).join('\n'));
console.log(EP, VER, 'scenes', tl.scenes.length, 'captions', captions.length, 'total', (tl.totalF / FPS).toFixed(1), 's (unchanged)');
