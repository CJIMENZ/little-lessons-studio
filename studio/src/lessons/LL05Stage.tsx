// LL05 Circle, square, triangle: three clay shapes whose outlines are traced as they are described.
import React from 'react';
import { At, Clay, StageProps, hump, on, geo, extrudePx, disc, roundedPoly, polyPts, Outline, Ring, ink, u } from './kit';
import { clamp01, settle, lerp } from '../anim';

const RED = '#C8553D', TEAL = '#4F8F8C', MUSTARD = '#E2AE45';
const X = [540, 960, 1380], Y = 460, D = 46, R = 128;
const SQ: [number, number][] = [[-118, 118], [118, 118], [118, -118], [-118, -118]];
const TRI = polyPts(3, 150);
const TOP = D + 12; // front face (depth + bevel)

const circleGeo = () => geo('ll05-circle', () => extrudePx(disc(R), D, 12, 64));
const squareGeo = () => geo('ll05-square', () => extrudePx(roundedPoly(SQ, 14), D, 12));
const triGeo = () => geo('ll05-tri', () => extrudePx(roundedPoly(TRI, 16), D, 12));

export const LL05Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const P = (i: number) => b[i].speakS, S = (i: number) => b[i].startS, E = (i: number) => b[i].endS;
  const arrive = [S(0), S(2), S(4)];
  const a = arrive.map((at) => settle(t, at, 1.3));
  const show = arrive.map((at) => clamp01((t - at) / 0.4));
  // traces: circle round and round (two laps), square side by side, triangle side by side; then all three at the end
  const circleP = clamp01((t - P(1)) / 2.6), circleLap2 = clamp01((t - P(1) - 2.6) / 2.4);
  const traceOp = (i: number, len: number) => clamp01((t - P(i)) / 0.2) * (1 - clamp01((t - (E(i) - 0.5)) / 0.5)) * (t < E(i) + 0.1 ? 1 : 0) * (len > 0 ? 1 : 0);
  const sqP = clamp01((t - P(3) + 0.1) / 2.6), triP = clamp01((t - P(5) + 0.1) / 2.2);
  const lastP = clamp01((t - P(10) - 0.6) / 3.4);
  const lastOp = clamp01((t - P(10) - 0.4) / 0.3);
  // emphasis
  const sqSides = hump(t, P(6) - 0.1, 2.4), triSides = hump(t, P(7) - 0.1, 2.4);
  const corners = hump(t, P(8) - 0.1, 3.2);
  const roll = on(t, P(8) + 0.1, 2.6);
  const names = [0, 1.1, 2.3].map((d) => hump(t, P(9) + d - 0.15, 0.9));
  const nameNow = [hump(t, P(0) - 0.1, 1.2), hump(t, P(2) - 0.1, 1.2), hump(t, P(4) - 0.1, 1.2)];
  const col = ink();
  const lift = (k: number) => 80 * (1 - a[k]) + 36 * names[k] + 26 * nameNow[k] + (k === 1 ? 40 * sqSides : k === 2 ? 40 * triSides : 30 * corners);
  const hop = (k: number) => 30 * names[k] + 18 * nameNow[k];
  return (
    <>
      {show[0] > 0 && <At x={X[0] + 70 * Math.sin(roll * Math.PI)} y={Y - 260 * (1 - a[0]) - hop(0)} z={30 + lift(0)} rx={lerp(0.5, 0, a[0])} rz={-roll * Math.PI * 2}>
        <mesh geometry={circleGeo()} castShadow receiveShadow><Clay color={RED} op={op * show[0]} /></mesh>
        <Ring r={R + 2} p={circleP} z={TOP} color={col} op={op * traceOp(1, 1) * (1 - 0.4 * circleLap2)} />
        <Ring r={R + 2} p={circleLap2} z={TOP + 2} color={col} op={op * traceOp(1, 1) * 0.6} />
        <Ring r={R + 2} p={lastP} z={TOP} color={col} op={op * lastOp} />
      </At>}
      {show[1] > 0 && <At x={X[1]} y={Y - 260 * (1 - a[1]) - hop(1)} z={30 + lift(1)} rx={lerp(0.5, 0, a[1])} rz={lerp(0.3, 0, a[1])}>
        <mesh geometry={squareGeo()} castShadow receiveShadow><Clay color={TEAL} op={op * show[1]} glow={0.5 * sqSides} /></mesh>
        <Outline pts={SQ} p={sqP} z={TOP} color={col} op={op * traceOp(3, 1)} />
        <Outline pts={SQ} p={1} z={TOP} color={col} op={op * sqSides} />
        <Outline pts={SQ} p={lastP} z={TOP} color={col} op={op * lastOp} />
        {SQ.map(([x, y], i) => <mesh key={i} position={[u(x), u(y), u(TOP + 6)]}><sphereGeometry args={[u(11), 16, 12]} /><Clay color={col} op={op * corners} /></mesh>)}
      </At>}
      {show[2] > 0 && <At x={X[2]} y={Y + 20 - 260 * (1 - a[2]) - hop(2)} z={30 + lift(2)} rx={lerp(0.5, 0, a[2])} rz={lerp(-0.3, 0, a[2])}>
        <mesh geometry={triGeo()} castShadow receiveShadow><Clay color={MUSTARD} op={op * show[2]} glow={0.5 * triSides} /></mesh>
        <Outline pts={TRI} p={triP} z={TOP} color={col} op={op * traceOp(5, 1)} />
        <Outline pts={TRI} p={1} z={TOP} color={col} op={op * triSides} />
        <Outline pts={TRI} p={lastP} z={TOP} color={col} op={op * lastOp} />
        {TRI.map(([x, y], i) => <mesh key={i} position={[u(x), u(y), u(TOP + 6)]}><sphereGeometry args={[u(11), 16, 12]} /><Clay color={col} op={op * corners} /></mesh>)}
      </At>}
    </>
  );
};
