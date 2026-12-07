// Authoring source for LL01 v2. Text and order follow the v1 captions exactly.
// wordStart = start (s) of the object word inside its ElevenLabs take (from the take's alignment data).
import { writeFileSync, readFileSync } from 'node:fs';
// v4 (Dec 6, owner): exactly one scene and one narrated cue per letter, A–Z in order.
// The second A (alligator) and second B (banana) scenes from v1–v3 are removed with their snap/bite sounds.
const rows = [
  // id, letter, word, text, object, color, wordStart, sfx
  ['LL01-AB-01', 'A', 'apple', 'A is for apple.', 'apple', '#B9503C', 1.04],
  ['LL01-AB-03', 'B', 'boy', 'B is for boy.', 'boy', '#3E7F7C', 1.12],
  ['LL01-AZ-C', 'C', 'cat', 'C is for a cat.', 'cat', '#C0702E', 1.2],
  ['LL01-AZ-D', 'D', 'drum', 'D is for a drum.', 'drum', '#B4473A', 1.52, 'drum'],
  ['LL01-AZ-E', 'E', 'egg', 'E is for an egg.', 'egg', '#8C6A4A', 1.52],
  ['LL01-AZ-F', 'F', 'feather', 'F is for a feather.', 'feather', '#3E7F7C', 1.44],
  ['LL01-AZ-G', 'G', 'gift', 'G is for a gift.', 'gift', '#B4473A', 1.52],
  ['LL01-AZ-H', 'H', 'hat', 'H is for a hat.', 'hat', '#3E6F8C', 1.36],
  ['LL01-AZ-I', 'I', 'igloo', 'I is for an igloo.', 'igloo', '#4C7896', 1.52],
  ['LL01-AZ-J', 'J', 'jar', 'J is for a jar.', 'jar', '#3E7F7C', 1.6],
  ['LL01-AZ-K', 'K', 'kite', 'K is for a kite.', 'kite', '#B4473A', 1.44],
  ['LL01-AZ-L', 'L', 'leaf', 'L is for a leaf.', 'leaf', '#5E8A52', 1.44],
  ['LL01-AZ-M', 'M', 'moon', 'M is for a moon.', 'moon', '#9A7624', 1.44],
  ['LL01-AZ-N', 'N', 'nest', 'N is for a nest.', 'nest', '#7B5442', 1.36],
  ['LL01-AZ-O', 'O', 'orange', 'O is for an orange.', 'orange', '#C0702E', 1.52],
  ['LL01-AZ-P', 'P', 'pear', 'P is for a pear.', 'pear', '#6E8A3E', 1.36],
  ['LL01-AZ-Q', 'Q', 'quilt', 'Q is for a quilt.', 'quilt', '#8A5E8C', 1.6],
  ['LL01-AZ-R', 'R', 'rocket', 'R is for a rocket.', 'rocket', '#B4473A', 1.52],
  ['LL01-AZ-S', 'S', 'star', 'S is for a star.', 'star', '#A9781E', 1.12],
  ['LL01-AZ-T', 'T', 'train', 'T is for a train.', 'train', '#3E7F7C', 1.36],
  ['LL01-AZ-U', 'U', 'umbrella', 'U is for an umbrella.', 'umbrella', '#7E5C8C', 1.52],
  ['LL01-AZ-V', 'V', 'vase', 'V is for a vase.', 'vase', '#3E7F7C', 1.52],
  ['LL01-AZ-W', 'W', 'wagon', 'W is for a wagon.', 'wagon', '#B4473A', 1.52],
  ['LL01-AZ-X', 'X', 'xylophone', 'X is for a xylophone.', 'xylophone', '#4C7896', 1.36, 'xylophone'],
  ['LL01-AZ-Y', 'Y', 'yarn', 'Y is for yarn.', 'yarn', '#B9503C', 1.2],
  ['LL01-AZ-Z', 'Z', 'zipper', 'Z is for a zipper.', 'zipper', '#3E7F7C', 1.44],
];
// v3: slower re-recorded takes for the rushed lines (same voice and model; prompt "[slowly] [warmly] X… is for …",
// with IPA letter names for N and S after their first takes sounded the letter instead of naming it).
// F keeps its v2 take: both v3 attempts said "fff" instead of "eff". wordStart values come from each take's alignment.
const V3 = {
  'LL01-AB-01': 2.08, 'LL01-AZ-C': 2.0, 'LL01-AZ-E': 2.32, 'LL01-AZ-H': 2.08, 'LL01-AZ-I': 2.52, 'LL01-AZ-K': 2.0,
  'LL01-AZ-L': 2.08, 'LL01-AZ-M': 2.16, 'LL01-AZ-N': 2.08, 'LL01-AZ-P': 2.08, 'LL01-AZ-S': 2.0, 'LL01-AZ-T': 1.92, 'LL01-AZ-Z': 2.96,
};
// Local trims (seconds cut from the start of a take): the v3 Z take opens with a soft sigh before the letter.
const TRIM = { 'LL01-AZ-Z': 1.2 };
// v5 (Dec 7, owner): "less sleepy, more like teaching". Same Gabriella voice, new delivery "[cheerful] [clearly] X is for a WORD."
// (object word stressed), one take per letter in assets/teach-takes/ll01/. wordStart = keyword start from each take's alignment.
const TEACH = process.env.TEACH === '1';
const TW = TEACH ? JSON.parse(readFileSync(new URL('../assets/teach-takes/ll01/wordstarts.json', import.meta.url), 'utf8')) : null;
const TEACH_TRIM = { G: 1.2, Y: 1.0 }; // breath / soft laugh before the letter
const cues = TEACH ? rows.map(([id, letter, word, text, object, color, , sfx]) => ({
  id, letter, word, text, object, color, sfx: sfx ?? null,
  wordStart: +(TW[letter] - (TEACH_TRIM[letter] ?? 0)).toFixed(3),
  trimStart: TEACH_TRIM[letter] ?? 0,
  take: `assets/teach-takes/ll01/LL01-${letter}.mp3`,
})) : rows.map(([id, letter, word, text, object, color, wordStart, sfx]) => ({
  id, letter, word, text, object, color, sfx: sfx ?? null,
  wordStart: +((V3[id] ?? wordStart) - (TRIM[id] ?? 0)).toFixed(3),
  trimStart: TRIM[id] ?? 0,
  take: V3[id] !== undefined ? `assets/voice-takes-v3/${id}.mp3` : `assets/voice-takes/${id}.mp3`,
}));
const doc = {
  episode: 'LL01', title: 'Letters A–Z', version: TEACH ? 'v5' : 'v4', delivery: TEACH ? 'teaching: [cheerful] [clearly], keyword stressed' : 'warm slow',
  voice: { provider: 'ElevenLabs', name: 'Gabriella - Warm Narrator', voice_id: 'vYcEaGsdNl4URUaHv1FH', model: 'eleven_v4', flow_id: 'Pai39O2670zOhSNuEN5R' },
  title_card: { id: 'LL01-TITLE', text: 'Little Lessons. Letters, A to Z.', take: TEACH ? 'assets/teach-takes/ll01/LL01-TITLE.mp3' : 'assets/voice-takes/LL01-TITLE.mp3' },
  end_card: { id: 'LL01-END', text: 'From A to Z. The end.', take: TEACH ? 'assets/teach-takes/ll01/LL01-END.mp3' : 'assets/voice-takes/LL01-END.mp3' },
  cues,
};
writeFileSync(new URL('../src/data/cues.json', import.meta.url), JSON.stringify(doc, null, 2) + '\n');
console.log('cues', cues.length);
