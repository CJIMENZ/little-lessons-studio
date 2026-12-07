// LL10 A snail passes a leaf: a clay snail with a curled shell slides slowly past a resting leaf.
import React from 'react';
import { At, Off, Clay, StageProps, track, hump, on, geo, extrudePx, shapePx, u, ink } from './kit';
import { clamp01, settle, easeInOut } from '../anim';

const SHELL = '#C98F2E', BODY = '#B98259', LEAF = '#6E9A5A', LEAFD = '#5E8450';
const GROUND = 640;

const shellGeo = () => geo('ll10-shell', () => extrudePx(shapePx((s, k) => { s.absarc(0, 0, k(92), 0, Math.PI * 2, false); }), 60, 22, 64));
const bodyGeo = () => geo('ll10-body', () => extrudePx(shapePx((s, k) => {
  s.moveTo(k(-150), k(-30)); s.lineTo(k(120), k(-30)); s.quadraticCurveTo(k(190), k(-30), k(196), k(40));
  s.quadraticCurveTo(k(200), k(80), k(150), k(70)); s.quadraticCurveTo(k(110), k(20), k(40), k(22)); s.lineTo(k(-170), k(10));
  s.quadraticCurveTo(k(-200), k(-20), k(-150), k(-30));
}), 46, 16));
const leafGeo = () => geo('ll10-leaf', () => extrudePx(shapePx((s, k) => {
  s.moveTo(k(-170), 0); s.bezierCurveTo(k(-90), k(110), k(110), k(110), k(180), 0); s.bezierCurveTo(k(110), k(-90), k(-90), k(-90), k(-170), 0);
}), 14, 8));
// the curl: a spiral drawn as small beads, revealed in order
const SPIRAL = Array.from({ length: 34 }, (_, i) => { const a = i * 0.42, r = 10 + i * 2.2; return [r * Math.cos(-a), r * Math.sin(-a)] as [number, number]; });

const Snail: React.FC<{ t: number; op: number; curl: number; curlGlow: number; stretch: number }> = ({ t, op, curl, curlGlow, stretch }) => (
  <>
    <Off s={1} y={0}><group scale={[1 + 0.06 * stretch, 1 - 0.04 * stretch, 1]}><mesh geometry={bodyGeo()} castShadow receiveShadow><Clay color={BODY} op={op} rough={0.7} /></mesh></group></Off>
    {[-1, 1].map((sd) => (
      <Off key={sd} x={170 + sd * 6} y={70} z={30 + sd * 10} rz={0.35 + 0.08 * Math.sin(t * 1.3 + sd)}>
        <mesh position={[0, u(34), 0]} castShadow><capsuleGeometry args={[u(5), u(60), 4, 8]} /><Clay color={BODY} op={op} /></mesh>
        <mesh position={[0, u(70), 0]} castShadow><sphereGeometry args={[u(9), 14, 10]} /><Clay color={BODY} op={op} /></mesh>
      </Off>
    ))}
    <Off x={-20} y={84} z={14} rz={-0.1}>
      <mesh geometry={shellGeo()} castShadow receiveShadow><Clay color={SHELL} op={op} glow={0.35 * curlGlow} /></mesh>
      {SPIRAL.map(([x, y], i) => (i / SPIRAL.length < curl ? (
        <mesh key={i} position={[u(x), u(y), u(84)]}><sphereGeometry args={[u(6), 10, 8]} /><Clay color={ink()} op={op} /></mesh>
      ) : null))}
    </Off>
  </>
);

export const LL10Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS, E = (i: number) => b[i].endS;
  const appear = settle(t, S(0), 1.3);
  // the snail creeps: a slow continuous slide in steps that follow the lines
  const x = track(t, [[0, 360], [P(3) - 0.3, 760], [P(4) - 0.2, 1020], [P(5) - 0.2, 1420], [P(7) - 0.4, 1520]], 3.2, easeInOut);
  const moving = clamp01(hump(t, P(3) - 0.3, 3.4) + hump(t, P(4) - 0.2, 3.4) + hump(t, P(5) - 0.2, 3.4));
  const stretch = moving * (0.5 + 0.5 * Math.sin(t * 3.2));
  const curl = on(t, P(1) + 0.1, 2.0) + (t < P(1) ? 0 : 0);
  const curlGlow = hump(t, P(1), 2.4);
  const leafIn = settle(t, S(2), 1.3);
  const leafNamed = hump(t, P(2) - 0.1, 1.6), leafStays = hump(t, P(6) - 0.1, 2.0);
  const snailNamed = hump(t, P(0) - 0.1, 1.4), other = hump(t, P(7) - 0.1, 1.8);
  const leafX = 1180;
  return (
    <>
      {leafIn > 0.001 && (
        <At x={leafX} y={GROUND + 40 + 640 * (1 - leafIn)} z={12} rx={0.55} rz={0.06 + 0.02 * Math.sin(t * 0.6)}>
          <mesh geometry={leafGeo()} castShadow receiveShadow><Clay color={LEAF} op={op} glow={0.4 * leafNamed + 0.45 * leafStays} rough={0.7} /></mesh>
          <mesh position={[0, 0, u(24)]} rotation={[0, 0, 0]}><boxGeometry args={[u(300), u(5), u(4)]} /><Clay color={LEAFD} op={op} /></mesh>
        </At>
      )}
      {appear > 0.001 && (
        <At x={x - 720 * (1 - appear)} y={GROUND - 20 - 14 * snailNamed - 18 * other} z={90} rx={0.25} s={0.95}>
          <Snail t={t} op={op} curl={curl} curlGlow={curlGlow} stretch={stretch} />
        </At>
      )}
    </>
  );
};
