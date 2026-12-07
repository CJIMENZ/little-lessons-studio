import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Letters3D, Tile } from './Letter3D';
import { SERIF } from '../fonts';
import { theme } from '../themes';
import { settle, clamp01, easeOut, easeInOut, lerp } from '../anim';

const tileAt = (ch: string, color: string, x: number, y: number, h: number, t: number, at: number, ex = 0): Tile => {
  const land = settle(t, at, 1.25);
  return { ch, color, x, y, heightPx: h, lift: lerp(2.2, 0, land) + 1.4 * ex, rotX: lerp(0.6, 0, land), rotZ: lerp(-0.12, 0, land) + 0.01 * Math.sin(t * 0.5 + x), rotY: 0.12 * Math.sin(t * 0.35 + x / 300), opacity: clamp01((t - at) / 0.4) * (1 - ex) };
};
const fadeUp = (t: number, at: number, len = 0.9) => { const p = easeOut((t - at) / len); return { opacity: clamp01(p * 1.3), transform: `translateY(${(1 - p) * 20}px)` }; };

export const TitleCard: React.FC<{ durS: number; exitS: number; chars?: string[]; title?: string; colors?: string[] }> = ({ durS, exitS, chars = ['A', 'B', 'C'], title = 'Letters A to Z', colors }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const th = theme(); const T = th.cardTiles;
  const ex = easeInOut(clamp01((t - (durS - exitS)) / exitS));
  const cols = colors ? colors.map(th.letterColor) : [T.A, T.B, T.C];
  const tiles = chars.map((ch, i) => tileAt(ch, cols[i % cols.length], 960 + (i - (chars.length - 1) / 2) * 320, 400, 240, t, 0.15 + 0.3 * i, ex));
  return (
    <AbsoluteFill>
      <Letters3D tiles={tiles} camDrift={Math.sin(t * 0.3) * 0.3} shadowScale={1 - ex} />
      <div style={{ position: 'absolute', top: 128, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 44, color: th.muted, letterSpacing: 2, ...fadeUp(t, 0.6), ...(ex > 0 ? { opacity: 1 - ex } : {}) }}>Little Lessons</div>
      <div style={{ position: 'absolute', top: 660, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 112, color: th.ink, ...fadeUp(t, 2.6), ...(ex > 0 ? { opacity: 1 - ex } : {}) }}>{title}</div>
    </AbsoluteFill>
  );
};

export const EndCard: React.FC<{ durS: number; left?: string; right?: string; chars?: string[]; colors?: string[] }> = ({ durS, left = 'A', right = 'Z', chars, colors }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const th = theme(); const T = th.cardTiles;
  const side = (word: string, cx: number, col: string, at: number) => word.split('').map((ch, i) => tileAt(ch, col, cx + (i - (word.length - 1) / 2) * 190, 420, 300, t, at));
  const row = chars && colors ? chars.map((ch, i) => tileAt(ch, th.letterColor(colors[i % colors.length]), 960 + (i - (chars.length - 1) / 2) * 290, 420, 280, t, 0.2 + 0.25 * i)) : null;
  const tiles = row ?? [...side(left, 720, T.A, 0.2), ...side(right, 1200, T.Z, 0.7)];
  const out = 1 - clamp01((t - (durS - 1.6)) / 1.5) * 0.85; // gently quiets the picture, never to black
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: out }}>
        <Letters3D tiles={tiles} camDrift={Math.sin(t * 0.3) * 0.3} />
        {!row && <div style={{ position: 'absolute', top: 372, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 400, fontSize: 64, color: th.muted, ...fadeUp(t, 1.1) }}>to</div>}
        <div style={{ position: 'absolute', top: 668, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 120, color: th.ink, ...fadeUp(t, 2.9) }}>The end</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
