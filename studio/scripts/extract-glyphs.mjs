// Extract A–Z outlines from Fraunces (SIL OFL) into y-up SVG path strings in em units.
// Output feeds the Three.js extruded letters, so no font loading happens at render time.
import opentype from 'opentype.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url);
const fontPath = fileURLToPath(new URL('node_modules/@fontsource/fraunces/files/fraunces-latin-700-normal.woff', root));
const buf = readFileSync(fontPath);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const em = font.unitsPerEm;
const f = (n) => +(n / em).toFixed(5);
const out = {};
for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
  const g = font.charToGlyph(ch);
  const parts = [];
  for (const c of g.path.commands) {
    if (c.type === 'M') parts.push(`M${f(c.x)} ${f(c.y)}`);
    else if (c.type === 'L') parts.push(`L${f(c.x)} ${f(c.y)}`);
    else if (c.type === 'Q') parts.push(`Q${f(c.x1)} ${f(c.y1)} ${f(c.x)} ${f(c.y)}`);
    else if (c.type === 'C') parts.push(`C${f(c.x1)} ${f(c.y1)} ${f(c.x2)} ${f(c.y2)} ${f(c.x)} ${f(c.y)}`);
    else if (c.type === 'Z') parts.push('Z');
  }
  const bb = g.getBoundingBox();
  out[ch] = { d: parts.join(''), advance: f(g.advanceWidth), bbox: [f(bb.x1), f(bb.y1), f(bb.x2), f(bb.y2)] };
}
writeFileSync(fileURLToPath(new URL('src/data/glyphs.json', root)), JSON.stringify(out));
console.log('glyphs', Object.keys(out).length, 'unitsPerEm', em);
