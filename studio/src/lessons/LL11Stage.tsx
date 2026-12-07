// LL11 Tall and short towers: a short stack and a tall stack of clay blocks, side by side; they swap places.
import React from 'react';
import { At, Clay, StageProps, track, hump, geo, extrudePx, roundRect, Stroke, ink, u } from './kit';
import { clamp01, settle } from '../anim';

const SHORTC = '#C8553D', TALLC = '#4F8F8C';
const BASE = 720, BLK = 110, GAP = 4;
const blockGeo = () => geo('ll11-block', () => extrudePx(roundRect(BLK - 10, BLK - 10, 14), BLK - 20, 10));

const Tower: React.FC<{ n: number; t: number; at: number; color: string; op: number; glow: number; topGlow?: number }> = ({ n, t, at, color, op, glow, topGlow = 0 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const a = settle(t, at + i * 0.32, 0.9);
      if (a <= 0.001) return null;
      const y = (i + 0.5) * (BLK + GAP) + 1300 * (1 - a);
      return (
        <mesh key={i} geometry={blockGeo()} position={[0, u(y), 0]} castShadow receiveShadow>
          <Clay color={color} op={op} glow={glow + (i === n - 1 ? topGlow : 0)} />
        </mesh>
      );
    })}
  </>
);

export const LL11Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS;
  // short starts on the left, tall on the right; "Where is the tall one now?" they trade places
  const swap = track(t, [[0, 0], [P(6) + 0.2, 1]], 2.4);
  const lift = hump(t, P(6) + 0.2, 2.4);
  const shortX = 640 + 640 * swap, tallX = 1280 - 640 * swap;
  const shortGlow = 0.5 * hump(t, P(2) - 0.1, 1.8) + 0.5 * hump(t, P(8) - 0.1, 1.8) + 0.3 * hump(t, P(0), 1.4);
  const tallGlow = 0.5 * hump(t, P(3) - 0.1, 1.8) + 0.5 * hump(t, P(7) - 0.1, 1.8) + 0.3 * hump(t, P(1), 1.4);
  const baseLine = clamp01((t - P(4)) / 1.4) * (1 - clamp01((t - (P(5) + 1.5)) / 0.6));
  const higher = hump(t, P(5) - 0.1, 2.6);
  return (
    <>
      <At x={shortX} y={BASE - 60 * lift} z={60 + 80 * lift} rx={0.28}>
        <Tower n={2} t={t} at={S(0) + 0.1} color={SHORTC} op={op} glow={shortGlow} />
      </At>
      <At x={tallX} y={BASE + 40 * lift} z={60} rx={0.28}>
        <Tower n={4} t={t} at={S(1) + 0.1} color={TALLC} op={op} glow={tallGlow} topGlow={0.6 * higher} />
      </At>
      {/* "They start down here together": one line along both bases */}
      <At x={0} y={BASE + 8} z={130}>
        <Stroke a={[520, 0]} b={[1400, 0]} p={baseLine} z={0} width={10} color={ink()} op={op * Math.min(1, baseLine * 2)} />
      </At>
    </>
  );
};
