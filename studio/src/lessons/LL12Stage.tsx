// LL12 A line through a leaf: one large clay leaf; the stem, the middle line and the smaller veins are traced.
import React from 'react';
import { At, Clay, StageProps, hump, on, geo, extrudePx, shapePx, Stroke, u } from './kit';
import { clamp01, settle } from '../anim';
import { theme } from '../themes';

const LEAF = '#7FA16A', VEIN = '#4F7343', STEM = '#7B6A3E';
const leafGeo = () => geo('ll12-leaf', () => extrudePx(shapePx((s, k) => {
  s.moveTo(k(-380), 0); s.bezierCurveTo(k(-260), k(230), k(240), k(240), k(400), 0); s.bezierCurveTo(k(240), k(-240), k(-260), k(-230), k(-380), 0);
}), 22, 12, 48));
const VEINS: [number, number, number][] = [[-230, 120, 1], [-80, 150, 1], [70, 140, 1], [210, 100, 1], [-230, -120, -1], [-80, -150, -1], [70, -140, -1], [210, -100, -1]];

export const LL12Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS;
  const a = settle(t, S(0), 1.4);
  const stem = on(t, P(1) - 0.1, 1.2), stemGlow = hump(t, P(1), 2.0) + hump(t, P(4) - 0.1, 1.4);
  const mid = clamp01((t - P(2) + 0.1) / 2.2);
  const veins = VEINS.map((_, i) => clamp01((t - P(3) - 0.1 - (i % 4) * 0.35) / 0.9));
  // "From the stem to the tip": a small bright bead travels along the middle line
  const travel = clamp01((t - P(4) - 0.1) / 2.4);
  const travelOp = hump(t, P(4) - 0.1, 3.2);
  const tipGlow = hump(t, P(4) + 1.9, 1.4);
  const whole = hump(t, P(5) - 0.1, 2.2);
  const dark = theme().name === 'dark';
  const vein = dark ? '#9BC08A' : VEIN;
  if (a <= 0.001) return null;
  return (
    <At x={960 + 30} y={470 - 30 * whole - 820 * (1 - a)} z={60 + 30 * whole} rx={0.18} rz={-0.08 + 0.02 * Math.sin(t * 0.5)}>
      <mesh geometry={leafGeo()} castShadow receiveShadow><Clay color={LEAF} op={op} glow={0.3 * whole} rough={0.7} /></mesh>
      {/* stem at the left end */}
      <mesh position={[u(-380 - 70 * stem), 0, u(18)]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[u(10), u(Math.max(1, 150 * stem)), 6, 10]} /><Clay color={STEM} op={op * (stem > 0.01 ? 1 : 0)} glow={0.5 * stemGlow} /></mesh>
      <Stroke a={[-370, 0]} b={[390, 0]} p={mid} z={36} width={12} color={vein} op={op} />
      {VEINS.map(([x, dy, sd], i) => (
        <Stroke key={i} a={[x, 0]} b={[x + 110, dy * 0.85]} p={veins[i]} z={34} width={8} color={vein} op={op} />
      ))}
      {travelOp > 0.01 && (
        <mesh position={[u(-370 + 760 * travel), 0, u(48)]}><sphereGeometry args={[u(14), 16, 12]} /><Clay color={'#F3E6CF'} op={op * travelOp} glow={1} /></mesh>
      )}
      {tipGlow > 0.01 && <mesh position={[u(392), 0, u(40)]}><sphereGeometry args={[u(16), 16, 12]} /><Clay color={LEAF} op={op * tipGlow} glow={1} /></mesh>}
    </At>
  );
};
