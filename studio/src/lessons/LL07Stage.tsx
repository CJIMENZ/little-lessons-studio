// LL07 Cup, bowl, spoon: three clay table things, each shown for what makes it itself, then a place set on a mat.
import React from 'react';
import * as THREE from 'three';
import { At, Clay, StageProps, track, hump, geo, extrudePx, roundRect, u } from './kit';
import { clamp01, settle, lerp } from '../anim';

const TEAL = '#4F8F8C', MUSTARD = '#E2AE45', LILAC = '#9A7AA8', MAT = '#C98F6B';

const lathePx = (pts: [number, number][]) => { const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(u(x), u(y))), 72); return g; };
const cupGeo = () => geo('ll07-cup', () => lathePx([[0, -92], [64, -92], [72, -84], [82, 80], [86, 92], [76, 92], [70, -72], [0, -72]]));
const handleGeo = () => geo('ll07-handle', () => new THREE.TorusGeometry(u(40), u(11), 16, 48, Math.PI * 1.15));
const bowlGeo = () => geo('ll07-bowl', () => lathePx([[0, -62], [58, -62], [104, -30], [140, 26], [150, 54], [140, 56], [128, 28], [96, -18], [54, -46], [0, -46]]));
const scoopGeo = () => geo('ll07-scoop', () => new THREE.SphereGeometry(u(44), 40, 24));
const matGeo = () => geo('ll07-mat', () => extrudePx(roundRect(1320, 300, 46), 10, 6));

const Cup: React.FC<{ op: number; handleGlow: number }> = ({ op, handleGlow }) => (
  <>
    <mesh geometry={cupGeo()} castShadow receiveShadow><Clay color={TEAL} op={op} side={THREE.DoubleSide} /></mesh>
    <mesh geometry={handleGeo()} position={[u(80), u(4), 0]} rotation={[0, 0, -Math.PI * 0.575]} castShadow><Clay color={TEAL} op={op} glow={handleGlow} /></mesh>
  </>
);
const Bowl: React.FC<{ op: number; glow: number }> = ({ op, glow }) => (
  <mesh geometry={bowlGeo()} castShadow receiveShadow><Clay color={MUSTARD} op={op} glow={glow} side={THREE.DoubleSide} /></mesh>
);
const Spoon: React.FC<{ op: number; handleGlow: number; scoopGlow: number }> = ({ op, handleGlow, scoopGlow }) => (
  <>
    <mesh position={[0, u(-40), 0]} castShadow><capsuleGeometry args={[u(11), u(230), 8, 16]} /><Clay color={LILAC} op={op} glow={handleGlow} /></mesh>
    <mesh geometry={scoopGeo()} position={[0, u(118), u(4)]} scale={[0.8, 1.1, 0.34]} castShadow><Clay color={LILAC} op={op} glow={scoopGlow} /></mesh>
  </>
);

export const LL07Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS, E = (i: number) => b[i].endS;
  const arrive = [S(0), S(2) + 0.2, S(4) + 0.2];
  const a = arrive.map((at) => settle(t, at, 1.3));
  const show = arrive.map((at) => clamp01((t - at) / 0.4));
  // positions shift to make room as each thing arrives, then into a place setting at the end
  const setAt = P(10) - 0.3;
  const cupX = track(t, [[0, 960], [S(2), 640], [S(4), 520], [setAt, 1330]], 1.5);
  const cupY = track(t, [[0, 470], [setAt, 470]], 1.5);
  const bowlX = track(t, [[0, 1260], [S(4), 960], [setAt, 960]], 1.5);
  const bowlY = track(t, [[0, 500], [setAt, 510]], 1.5);
  // "A bowl and a spoon": the spoon leans into the bowl; it stays there until the table is set beside the bowl
  const spoonX = track(t, [[0, 1400], [P(6) - 0.1, 1035], [setAt, 650]], 1.6);
  const spoonY = track(t, [[0, 470], [P(6) - 0.1, 400], [setAt, 470]], 1.6);
  const spoonRz = track(t, [[0, -0.35], [P(6) - 0.1, -0.55], [setAt, 0]], 1.6);
  const spoonZ = track(t, [[0, 60], [P(6) - 0.1, 150], [setAt, 60]], 1.6);
  // emphasis
  const handleTurn = track(t, [[0, 0], [P(1) - 0.1, 1], [E(1) - 0.5, 0]], 1.0);
  const handleGlow = hump(t, P(1) + 0.2, 2.0) + hump(t, P(7) + 0.2, 2.2) + hump(t, P(7) + 1.4, 1.6) * 0.6;
  const openTop = track(t, [[0, 0], [P(3) - 0.1, 1], [E(3) - 0.5, 0]], 1.0);
  const bowlGlow = hump(t, P(3) + 0.3, 2.2) * 0.6;
  const spoonHandle = hump(t, P(5) + 0.1, 1.6), spoonScoop = hump(t, P(5) + 1.6, 1.6);
  const cupHop = hump(t, P(8) - 0.1, 1.0);
  const names = [0, 0.8, 1.7].map((d) => hump(t, P(9) + d - 0.15, 0.9));
  const named = [hump(t, P(0) - 0.1, 1.2), hump(t, P(2) - 0.1, 1.2), hump(t, P(4) - 0.1, 1.2)];
  const dimOthers = track(t, [[0, 0], [P(7) - 0.1, 1], [P(8) + 1.2, 0]], 0.8);
  const mat = settle(t, setAt + 0.2, 1.4);
  return (
    <>
      {mat > 0.001 && <At x={960} y={590 + 40 * (1 - mat)} z={2}><mesh geometry={matGeo()} receiveShadow scale={[lerp(0.6, 1, mat), 1, 1]}><Clay color={MAT} op={op * clamp01(mat * 2)} rough={0.9} /></mesh></At>}
      {show[0] > 0 && (
        <At x={cupX} y={cupY - 300 * (1 - a[0]) - 36 * cupHop - 28 * names[0] - 18 * named[0]} z={130 + 40 * cupHop} rx={0.32} ry={-0.95 * handleTurn}>
          <Cup op={op * show[0]} handleGlow={0.9 * handleGlow} />
        </At>
      )}
      {show[1] > 0 && (
        <At x={bowlX} y={bowlY - 300 * (1 - a[1]) - 28 * names[1] - 18 * named[1]} z={170} rx={0.38 + 0.5 * openTop}>
          <Bowl op={op * show[1] * (1 - 0.35 * dimOthers)} glow={bowlGlow} />
        </At>
      )}
      {show[2] > 0 && (
        <At x={spoonX} y={spoonY - 300 * (1 - a[2]) - 28 * names[2] - 18 * named[2]} z={spoonZ} rz={spoonRz + 0.25 * (1 - a[2])} rx={0.2}>
          <Spoon op={op * show[2] * (1 - 0.35 * dimOthers)} handleGlow={0.9 * spoonHandle} scoopGlow={0.9 * spoonScoop} />
        </At>
      )}
    </>
  );
};
