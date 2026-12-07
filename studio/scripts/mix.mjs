// Builds the audio from src/data/timeline.json: a voice stem and an SFX stem (separate files),
// then a master mix at about -19 LUFS integrated with true peak under -2 dBTP.
// Usage: node scripts/mix.mjs [picture.mp4]                     rebuild stems + master, then mux (light cut names)
//        node scripts/mix.mjs --mux-only <picture.mp4> <theme>  reuse the existing master unchanged, mux a theme cut
//        (both cuts carry byte-identical audio: the dark cut is muxed from the same out/audio/ll01-v2-mix.wav)
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
// Episode selection (default LL01): TIMELINE=src/data/ll02-timeline.json EPID=ll02 SLUG=count-up-and-back
const tl = JSON.parse(readFileSync(`${root}/${process.env.TIMELINE ?? 'src/data/timeline.json'}`, 'utf8'));
const VER = tl.version ?? JSON.parse(readFileSync(`${root}/src/data/cues.json`, 'utf8')).version; // e.g. v3
const EPID = process.env.EPID ?? 'll01', SLUG = process.env.SLUG ?? 'letters-a-z';
const out = `${root}/out/audio`; mkdirSync(out, { recursive: true });
const total = tl.totalF / tl.fps;
const SFX_GAIN_DB = -9; // sound effects sit well under the voice
// Stereo (v3): voice in the centre; sound effects panned gently toward the object's side (right), constant power.
const SFX_PAN = 0.4; // -1 left … +1 right
const panGains = (p) => { const a = ((p + 1) * Math.PI) / 4; return [Math.cos(a), Math.sin(a)]; };
const sh = (args) => execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...args], { stdio: ['ignore', 'pipe', 'pipe'] });

function stem(name, items) {
  if (!items.length) { sh(['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', total.toFixed(3), '-c:a', 'pcm_s24le', `${out}/${EPID}-${VER}-${name}-raw.wav`]); return; }
  const inputs = items.flatMap((it) => ['-i', `${root}/${it.file}`]);
  const chains = items.map((it, i) => {
    const [l, rr] = it.pan === undefined ? [Math.SQRT1_2, Math.SQRT1_2] : panGains(it.pan);
    return `[${i}]aresample=48000,pan=stereo|c0=${l.toFixed(4)}*c0|c1=${rr.toFixed(4)}*c0,volume=${it.gainDb}dB,adelay=${Math.round(it.at * 1000)}:all=1[a${i}]`;
  });
  const graph = `${chains.join(';')};${items.map((_, i) => `[a${i}]`).join('')}amix=inputs=${items.length}:normalize=0:dropout_transition=0,apad=whole_dur=${total.toFixed(3)},atrim=0:${total.toFixed(3)}[o]`;
  sh([...inputs, '-filter_complex', graph, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s24le', `${out}/${EPID}-${VER}-${name}-raw.wav`]);
}
const muxOnly = process.argv[2] === '--mux-only';
const voice = [], sfx = [];
for (const s of tl.scenes) {
  const base = s.absStartF / tl.fps;
  for (const v of [s.voice, ...(s.counts ?? []).map((c) => c.voice), ...(s.lines ?? []).map((l) => l.voice)].filter(Boolean)) voice.push({ file: v.wav, at: base + Math.round(v.atS * tl.fps) / tl.fps, gainDb: 0 });
  if (s.sfx) sfx.push({ file: `public/audio/sfx/${s.sfx.name}.wav`, at: base + Math.round(s.sfx.atS * tl.fps) / tl.fps, gainDb: SFX_GAIN_DB, pan: SFX_PAN });
  for (const x of s.sfxList ?? []) sfx.push({ file: `public/audio/sfx/${x.name}.wav`, at: base + Math.round(x.atS * tl.fps) / tl.fps, gainDb: x.gainDb, pan: SFX_PAN });
  for (const c of s.counts ?? []) sfx.push({ file: 'public/audio/sfx/tick.wav', at: base + Math.round(c.hitS * tl.fps) / tl.fps, gainDb: -16, pan: SFX_PAN });
}
if (!muxOnly) { stem('voice', voice); stem('sfx', sfx); }

const loud = (file) => {
  const log = execFileSync('sh', ['-c', `ffmpeg -hide_banner -nostats -i "${file}" -af ebur128=peak=true -f null - 2>&1`]).toString();
  const sum = log.slice(log.lastIndexOf('Summary:'));
  // a silent stem (a lesson with no sound effects) measures -inf: report it as null instead of failing
  const num = (re) => { const m = sum.match(re); return m && m[1] !== '-inf' ? +m[1] : null; };
  return { I: num(/I:\s+(-?[\d.]+|-inf) LUFS/), TP: num(/Peak:\s+(-?[\d.]+|-inf) dBFS/) };
};
if (!muxOnly) {
// voice clean-up: gentle high-pass and a light, slow compressor so every take sits at the same level
sh(['-i', `${out}/${EPID}-${VER}-voice-raw.wav`, '-af', 'highpass=f=70,acompressor=threshold=-24dB:ratio=2:attack=15:release=250:makeup=2', '-c:a', 'pcm_s24le', `${out}/${EPID}-${VER}-voice-proc.wav`]);
sh(['-i', `${out}/${EPID}-${VER}-voice-proc.wav`, '-i', `${out}/${EPID}-${VER}-sfx-raw.wav`, '-filter_complex', '[0][1]amix=inputs=2:normalize=0', '-c:a', 'pcm_s24le', `${out}/${EPID}-${VER}-premix.wav`]);
const pre = loud(`${out}/${EPID}-${VER}-premix.wav`);
const gain = +(-19 - pre.I).toFixed(2);
// same gain on both stems, so stems sum to the master
for (const n of ['voice-proc', 'sfx-raw']) sh(['-i', `${out}/${EPID}-${VER}-${n}.wav`, '-af', `volume=${gain}dB${n.startsWith('voice') ? ',alimiter=limit=0.70:attack=5:release=80:level=false' : ''}`, '-c:a', 'pcm_s24le', `${out}/${n.startsWith('voice') ? `${EPID}-${VER}-voice-stem` : `${EPID}-${VER}-sfx-stem`}.wav`]);
sh(['-i', `${out}/${EPID}-${VER}-voice-stem.wav`, '-i', `${out}/${EPID}-${VER}-sfx-stem.wav`, '-filter_complex', '[0][1]amix=inputs=2:normalize=0,alimiter=limit=0.70:attack=5:release=80:level=false', '-c:a', 'pcm_s24le', `${out}/${EPID}-${VER}-mix.wav`]);
const fin = loud(`${out}/${EPID}-${VER}-mix.wav`);
console.log(JSON.stringify({ premix: pre, gainDb: gain, master: fin, voiceStem: loud(`${out}/${EPID}-${VER}-voice-stem.wav`), sfxStem: loud(`${out}/${EPID}-${VER}-sfx-stem.wav`) }));

}
const pic = muxOnly ? process.argv[3] : process.argv[2];
const variant = muxOnly ? process.argv[4] : null; // e.g. "dark"
if (pic) {
  const tag = variant ? `-${variant}` : '';
  const fin1080 = `${root}/out/${SLUG}-${VER}${tag}-1080p.mp4`, fin720 = `${root}/out/${SLUG}-${VER}${tag}-720p.mp4`;
  const enc = (scale, kbps, file) => {
    const v = ['-i', pic, '-i', `${out}/${EPID}-${VER}-mix.wav`, '-map', '0:v', '-map', '1:a', ...(scale ? ['-vf', `scale=${scale}:flags=lanczos`] : []), '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-b:v', `${kbps}k`, '-maxrate', `${Math.round(kbps * 1.8)}k`, '-bufsize', `${kbps * 4}k`, '-g', '60', '-movflags', '+faststart'];
    sh([...v, '-pass', '1', '-passlogfile', `${out}/x264-${EPID}${tag}`, '-an', '-f', 'mp4', '/dev/null']);
    sh([...v, '-pass', '2', '-passlogfile', `${out}/x264-${EPID}${tag}`, '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-shortest', file]);
  };
  enc(null, 780, fin1080); // v3: keeps the 1080p file under 25 MB at 3:29
  enc('1280:720', 600, fin720);
  console.log('muxed', fin1080, fin720);
}
