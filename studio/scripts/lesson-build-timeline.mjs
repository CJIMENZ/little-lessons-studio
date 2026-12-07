// LL03+ timeline, captions and cue ledger from the measured Gabriella takes.
// Usage: node scripts/lesson-build-timeline.mjs LL03
// Lines come verbatim from series/scripts.json; one take per line in assets/<ep>-takes/<EP>-Lnn.mp3,
// the title take <EP>-TITLE.mp3 and the shared "The end." take in assets/shared-takes/THE-END.mp3.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LESSONS } from './lessons.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const EP = process.argv[2];
// TEACH=1: the "teaching" delivery (Dec 7): takes from assets/<ep>-takes-teach/ and the shared teaching "The end."
const TEACHD = process.env.TEACH === '1';
const VERSION = process.env.VERSION ?? 'v2';
const ep = EP.toLowerCase();
const doc = JSON.parse(readFileSync(`${root}/series/scripts.json`, 'utf8')).episodes.find((e) => e.code === EP);
const cfg = LESSONS[EP];
if (!doc || !cfg) throw new Error(`no script/config for ${EP}`);
const FPS = 30, T = (s) => Math.round(s * FPS);
mkdirSync(`${root}/public/audio/${ep}`, { recursive: true });

function prep(id, src) {
  const wav = `public/audio/${ep}/${id}.wav`;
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

const LEAD = 0.6, HOLD = 1.7, START = 1.0, TAIL = 1.4, EXIT = 0.55;
const TK = TEACHD ? `${ep}-takes-teach` : `${ep}-takes`;
const title = prep(`${EP}-TITLE`, `assets/${TK}/${EP}-TITLE.mp3`);
const end = prep(`${EP}-END`, TEACHD ? 'assets/shared-takes/THE-END-teach.mp3' : 'assets/shared-takes/THE-END.mp3');
const scenes = [];
scenes.push({ kind: 'title', id: `${EP}-TITLE`, text: `Little Lessons. ${cfg.title}.`, chars: cfg.titleChars, colors: cfg.titleColors, title: cfg.title, voice: { ...title, atS: 1.4 }, exitS: EXIT, durS: +(1.4 + title.dur + 1.6 + EXIT).toFixed(3) });

// the stage is one continuous scene: each line is a beat; motion for beat i starts at beats[i].startS,
// the voice onset lands LEAD seconds later, and the beat holds for HOLD (+ any extra) after the line ends
let t = START;
const lines = doc.cues.map((text, i) => {
  const id = `${EP}-L${String(i + 1).padStart(2, '0')}`;
  const v = prep(id, `assets/${TK}/${id}.mp3`);
  const startS = t, speakS = t + LEAD, atS = speakS - v.onset, doneS = atS + v.offset;
  t = doneS + HOLD + (cfg.hold?.[i] ?? 0);
  const w = cfg.words?.[i];
  return { i, id, text, word: w ? { text: w[0], color: w[1] } : null, startS: +startS.toFixed(3), speakS: +speakS.toFixed(3), doneS: +doneS.toFixed(3), endS: +t.toFixed(3), voice: { ...v, atS: +atS.toFixed(3) } };
});
const stageDur = +(t + TAIL + EXIT).toFixed(3);
const sfxList = (cfg.sfx ?? []).map(([b, dt, name, gainDb]) => ({ name, gainDb, atS: +(lines[b].speakS + dt).toFixed(3) }));
scenes.push({ kind: 'stage', id: `${EP}-STAGE`, lines, sfxList, exitS: EXIT, durS: stageDur });
scenes.push({ kind: 'end', id: `${EP}-END`, text: 'The end.', chars: cfg.endChars, colors: cfg.endColors, voice: { ...end, atS: 1.4 }, exitS: 0, durS: +(1.4 + end.dur + 3.6).toFixed(3) });

let f = 0;
for (const s of scenes) { s.durF = T(s.durS); s.absStartF = f; f += s.durF; }
const totalF = f;

const fmt = (s) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(r).padStart(3, '0')}`; };
const captions = [];
for (const s of scenes) {
  const base = s.absStartF / FPS;
  const at = (v) => base + T(v.atS) / FPS;
  if (s.voice) captions.push({ id: s.id, start: +(at(s.voice) + s.voice.onset).toFixed(3), end: +(at(s.voice) + s.voice.offset + 0.4).toFixed(3), text: s.text, take: s.id });
  for (const l of s.lines ?? []) captions.push({ id: l.id, start: +(at(l.voice) + l.voice.onset).toFixed(3), end: +(at(l.voice) + l.voice.offset + 0.6).toFixed(3), text: l.text, take: l.id });
}
for (let i = 0; i < captions.length - 1; i++) if (captions[i].end > captions[i + 1].start - 0.02) captions[i].end = +(captions[i + 1].start - 0.02).toFixed(3);
// the ledger must carry the canonical lines verbatim and in order
const spoken = captions.filter((c) => /-L\d\d$/.test(c.id)).map((c) => c.text);
if (JSON.stringify(spoken) !== JSON.stringify(doc.cues)) throw new Error('caption ledger does not match canonical cues');
mkdirSync(`${root}/out`, { recursive: true });
writeFileSync(`${root}/out/${doc.slug}-${VERSION}.en.vtt`, 'WEBVTT\n\n' + captions.map((c) => `${fmt(c.start)} --> ${fmt(c.end)}\n${c.text}\n`).join('\n'));
writeFileSync(`${root}/src/data/${ep}-timeline.json`, JSON.stringify({ episode: EP, slug: doc.slug, version: VERSION, delivery: TEACHD ? 'teaching' : 'warm slow', fps: FPS, totalF, scenes, captions }, null, 2) + '\n');
console.log(EP, 'lines', lines.length, 'cues', captions.length, 'total', (totalF / FPS).toFixed(1), 's');
