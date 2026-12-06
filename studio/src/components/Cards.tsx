import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Paper } from './Paper';
import { Letters3D, Tile } from './Letter3D';
import { SERIF } from '../fonts';
import { theme } from '../themes';
import { settle, clamp01, easeOut, lerp } from '../anim';

const tileAt = (ch: string, color: string, x: number, y: number, h: number, t: number, at: number): Tile => {
  const land = settle(t, at, 1.25);
  return { ch, color, x, y, heightPx: h, lift: lerp(2.4, 0, land), rotZ: lerp(-0.14, 0, land) + 0.01 * Math.sin(t * 0.5 + x), rotY: 0.05 * Math.sin(t * 0.4 + x), opacity: clamp01((t - at) / 0.45) };
};
const fadeUp = (t: number, at: number, len = 0.9) => { const p = easeOut((t - at) / len); return { opacity: clamp01(p * 1.3), transform: `translateY(${(1 - p) * 20}px)` }; };

export const TitleCard: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const th = theme(); const T = th.cardTiles;
  const tiles = [tileAt('A', T.A, 690, 400, 270, t, 0.15), tileAt('B', T.B, 960, 400, 270, t, 0.45), tileAt('C', T.C, 1230, 400, 270, t, 0.75)];
  return (
    <AbsoluteFill>
      <Paper t={t} tint="#E9C9A0" drift={Math.sin(t * 0.3)} />
      <Letters3D tiles={tiles} camDrift={Math.sin(t * 0.3) * 0.3} />
      <div style={{ position: 'absolute', top: 128, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 44, color: th.muted, letterSpacing: 2, ...fadeUp(t, 0.6) }}>Little Lessons</div>
      <div style={{ position: 'absolute', top: 660, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 112, color: th.ink, ...fadeUp(t, 2.6) }}>Letters A to Z</div>
    </AbsoluteFill>
  );
};

export const EndCard: React.FC<{ durS: number }> = ({ durS }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const th = theme(); const T = th.cardTiles;
  const tiles = [tileAt('A', T.A, 720, 420, 300, t, 0.2), tileAt('Z', T.Z, 1200, 420, 300, t, 0.7)];
  const out = 1 - clamp01((t - (durS - 1.6)) / 1.5) * 0.85; // gently quiets the picture, never to black
  return (
    <AbsoluteFill>
      <Paper t={t} tint="#E9C9A0" drift={Math.sin(t * 0.3)} />
      <AbsoluteFill style={{ opacity: out }}>
        <Letters3D tiles={tiles} camDrift={Math.sin(t * 0.3) * 0.3} />
        <div style={{ position: 'absolute', top: 372, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 400, fontSize: 64, color: th.muted, ...fadeUp(t, 1.1) }}>to</div>
        <div style={{ position: 'absolute', top: 668, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 120, color: th.ink, ...fadeUp(t, 2.9) }}>The end</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
