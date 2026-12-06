import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { theme } from '../themes';

/** Cream paper: flat base, static grain, soft drifting tint blobs (parallax), warm vignette. */
export const Paper: React.FC<{ t: number; tint?: string; drift?: number }> = ({ t, tint = '#E9C9A0', drift = 0 }) => {
  const th = theme();
  const blobs = [
    { x: 18, y: 28, r: 520, a: 0.0 },
    { x: 78, y: 70, r: 620, a: 1.7 },
    { x: 55, y: 12, r: 380, a: 3.1 },
  ];
  return (
    <AbsoluteFill style={{ background: th.paper, overflow: 'hidden' }}>
      {th.lamp && <AbsoluteFill style={{ background: th.lamp }} />}
      {blobs.map((b, i) => (
        <div key={i} style={{
          position: 'absolute', left: `${b.x}%`, top: `${b.y}%`, width: b.r * 2, height: b.r * 2, marginLeft: -b.r, marginTop: -b.r,
          borderRadius: '50%', background: `radial-gradient(circle, ${tint} 0%, transparent 68%)`, opacity: th.blobOpacity,
          transform: `translate(${Math.sin(t * 0.12 + b.a) * 30 + drift * 10}px, ${Math.cos(t * 0.1 + b.a) * 22}px)`,
        }} />
      ))}
      <Img src={staticFile('paper-grain.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: th.grain.blend, opacity: th.grain.opacity }} />
      <AbsoluteFill style={{ background: th.vignette }} />
    </AbsoluteFill>
  );
};
