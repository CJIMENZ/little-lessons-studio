// LL04 A butterfly visits a flower: a clay butterfly floats across a quiet space and rests on a petal.
import React from 'react';
import * as THREE from 'three';
import { At, Off, Clay, StageProps, track, hump, geo, extrudePx, shapePx, u } from './kit';
import { clamp01, settle, lerp, easeInOut } from '../anim';

const PETAL = '#E19A93', CENTRE = '#E2AE45', STEM = '#6E9A5A', WING = '#9A7AA8', WING2 = '#E2AE45', BODY = '#6B4A3A';
const FX = 1320, FY = 600; // flower head

const petalGeo = () => geo('ll04-petal', () => extrudePx(shapePx((s, k) => {
  s.moveTo(0, 0); s.bezierCurveTo(k(-44), k(30), k(-40), k(100), 0, k(112)); s.bezierCurveTo(k(40), k(100), k(44), k(30), 0, 0);
}), 14, 8));
const leafGeo = () => geo('ll04-leaf', () => extrudePx(shapePx((s, k) => {
  s.moveTo(0, 0); s.quadraticCurveTo(k(50), k(40), k(120), k(10)); s.quadraticCurveTo(k(56), k(-26), 0, 0);
}), 10, 6));
const wingGeo = (upper: boolean) => geo(`ll04-wing-${upper}`, () => extrudePx(shapePx((s, k) => {
  if (upper) { s.moveTo(0, 0); s.bezierCurveTo(k(30), k(70), k(120), k(110), k(130), k(60)); s.bezierCurveTo(k(140), k(20), k(70), k(-10), 0, 0); }
  else { s.moveTo(0, 0); s.bezierCurveTo(k(70), k(0), k(110), k(-40), k(84), k(-80)); s.bezierCurveTo(k(60), k(-110), k(14), k(-60), 0, 0); }
}), 6, 4));
const spotGeo = () => geo('ll04-spot', () => new THREE.CylinderGeometry(u(17), u(17), u(4), 32).rotateX(Math.PI / 2));

const Flower: React.FC<{ t: number; grow: number; op: number; sway: number }> = ({ t, grow, op, sway }) => {
  const stemH = 330 * clamp01(grow * 1.4);
  const bloom = settle(grow * 1.6, 0.55, 0.8);
  return (
    <At x={FX} y={930} z={30} rz={sway}>
      <mesh position={[0, u(stemH / 2), 0]} castShadow><cylinderGeometry args={[u(9), u(11), u(Math.max(1, stemH)), 16]} /><Clay color={STEM} op={op} /></mesh>
      <Off y={110} rz={0.35} s={clamp01(grow * 2 - 0.4)}><mesh geometry={leafGeo()} castShadow><Clay color={STEM} op={op} /></mesh></Off>
      <Off y={170} rz={Math.PI - 0.35} s={clamp01(grow * 2 - 0.6)} ry={Math.PI}><mesh geometry={leafGeo()} castShadow><Clay color={STEM} op={op} /></mesh></Off>
      <Off y={330} z={10} s={bloom} rz={0.05 * Math.sin(t * 0.6)}>
        {Array.from({ length: 6 }, (_, i) => (
          <Off key={i} rz={(i * Math.PI) / 3} rx={0.12}><mesh geometry={petalGeo()} castShadow receiveShadow><Clay color={PETAL} op={op} /></mesh></Off>
        ))}
        <mesh position={[0, 0, u(18)]} scale={[1, 1, 0.6]} castShadow><sphereGeometry args={[u(36), 32, 20]} /><Clay color={CENTRE} op={op} /></mesh>
      </Off>
    </At>
  );
};

const Butterfly: React.FC<{ x: number; y: number; z: number; flap: number; tilt: number; op: number; s: number }> = ({ x, y, z, flap, tilt, op, s }) => (
  <At x={x} y={y} z={z} rz={tilt} rx={0.25} s={s}>
    <mesh castShadow><capsuleGeometry args={[u(10), u(70), 8, 16]} /><Clay color={BODY} op={op} /></mesh>
    <mesh position={[0, u(52), u(2)]} castShadow><sphereGeometry args={[u(12), 20, 14]} /><Clay color={BODY} op={op} /></mesh>
    {[-1, 1].map((side) => (
      <group key={side} scale={[side, 1, 1]} rotation={[0, side * flap, 0]}>
        <Off x={6} y={4}><mesh geometry={wingGeo(true)} castShadow><Clay color={WING} op={op} /></mesh>
          <mesh geometry={spotGeo()} position={[u(84), u(58), u(14)]}><Clay color={WING2} op={op} /></mesh></Off>
        <Off x={6} y={-4}><mesh geometry={wingGeo(false)} castShadow><Clay color={WING} op={op} /></mesh></Off>
      </group>
    ))}
    {[-1, 1].map((side) => (
      <mesh key={`a${side}`} position={[u(side * 12), u(76), 0]} rotation={[0, 0, -side * 0.35]} castShadow><capsuleGeometry args={[u(2.5), u(34), 4, 8]} /><Clay color={BODY} op={op} /></mesh>
    ))}
  </At>
);

export const LL04Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS, E = (i: number) => b[i].endS;
  // path: floats in on the left, comes a little closer, crosses the quiet space, hovers above the flower, comes down, rests
  const bx = track(t, [[0, 330], [S(0), 400], [P(2) - 0.2, 700], [P(3) - 0.2, 1090], [P(4) - 0.3, FX], [P(5) - 0.2, FX]], 2.8);
  const by = track(t, [[0, 360], [S(0), 340], [P(2) - 0.2, 420], [P(3) - 0.2, 330], [P(4) - 0.3, 330], [P(5) - 0.2, FY - 78]], 2.6);
  const rest = clamp01((t - (P(5) + 2.4)) / 1.2);
  const fly = 1 - rest;
  const bob = 14 * Math.sin(t * 2 * Math.PI * 0.5) * fly;
  // wing beat: lively while flying, slow open-and-close once resting (phase continuous)
  const tr = P(5) + 2.4;
  const phase = t < tr ? t * 2 * Math.PI * 1.6 : tr * 2 * Math.PI * 1.6 + (t - tr) * 2 * Math.PI * lerp(1.6, 0.35, clamp01((t - tr) / 1.5));
  const flap = lerp(0.25, 0.15, rest) + lerp(0.75, 0.45, rest) * (0.5 + 0.5 * Math.sin(phase));
  const vx = track(t, [[0, 0], [P(2) - 0.2, 1], [P(4) + 1.6, 0]], 1.2);
  const tilt = -0.12 * vx + 0.05 * Math.sin(t * 0.9) * fly;
  const appear = easeInOut(clamp01((t - S(0)) / 1.0));
  const grow = clamp01((t - S(1)) / 1.8);
  const named = hump(t, P(0) - 0.1, 1.4), flowerNamed = hump(t, P(1), 1.4);
  const sway = 0.02 * Math.sin(t * 0.55) + 0.03 * flowerNamed + (t > P(5) ? 0.025 * Math.sin((t - P(5)) * 1.6) * Math.exp(-(t - P(5)) * 0.5) : 0);
  const together = hump(t, P(7) - 0.1, 2.2);
  return (
    <>
      {grow > 0 && <Flower t={t} grow={grow} op={op} sway={sway} />}
      {appear > 0 && <Butterfly x={bx} y={by + bob - 16 * together} z={120 + 30 * named} flap={flap} tilt={tilt} op={op * appear} s={0.95 + 0.08 * named + 0.04 * together} />}
    </>
  );
};
