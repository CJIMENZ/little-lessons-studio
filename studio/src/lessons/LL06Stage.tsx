// LL06 Two socks make a pair: two blue socks come together as a pair, then two red socks; four socks, two pairs.
import React from 'react';
import { At, Off, Clay, StageProps, track, hump, geo, extrudePx, shapePx, roundRect } from './kit';
import { mix } from '../themes';
import { clamp01, settle, lerp } from '../anim';

const BLUE = '#4C7DB8', RED = '#C8553D', CREAM = '#F3E6CF';

// a sock drawn in pixels, toe pointing right, about 150 wide and 250 tall, origin near the middle
const sockGeo = () => geo('ll06-sock', () => extrudePx(shapePx((s, k) => {
  s.moveTo(k(-52), k(120)); s.lineTo(k(42), k(120)); s.lineTo(k(42), k(-20));
  s.bezierCurveTo(k(48), k(-36), k(70), k(-40), k(96), k(-44));
  s.bezierCurveTo(k(140), k(-50), k(150), k(-118), k(104), k(-126));
  s.lineTo(k(-20), k(-126));
  s.bezierCurveTo(k(-64), k(-126), k(-62), k(-80), k(-56), k(-40));
  s.lineTo(k(-52), k(120));
}), 34, 12));
const cuffGeo = () => geo('ll06-cuff', () => extrudePx(roundRect(106, 34, 10), 10, 6));
const heelGeo = () => geo('ll06-heel', () => extrudePx(shapePx((s, k) => { s.absarc(0, 0, k(26), Math.PI, Math.PI * 1.5, false); s.lineTo(0, 0); s.closePath(); }), 8, 5));

const Sock: React.FC<{ x: number; y: number; z: number; rz: number; color: string; op: number; glow: number }> = ({ x, y, z, rz, color, op, glow }) => (
  <At x={x} y={y} z={z} rz={rz}>
    <mesh geometry={sockGeo()} castShadow receiveShadow><Clay color={color} op={op} glow={glow} rough={0.85} /></mesh>
    <Off x={-5} y={104} z={46}><mesh geometry={cuffGeo()} castShadow><Clay color={mix(color, CREAM, 0.6)} op={op} rough={0.85} /></mesh></Off>
    <Off x={-30} y={-100} z={46}><mesh geometry={heelGeo()}><Clay color={mix(color, CREAM, 0.45)} op={op} rough={0.85} /></mesh></Off>
    <Off x={112} y={-92} z={46} rz={Math.PI}><mesh geometry={heelGeo()}><Clay color={mix(color, CREAM, 0.45)} op={op} rough={0.85} /></mesh></Off>
  </At>
);

export const LL06Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS;
  // blue socks: 0 arrives left-centre, 1 arrives to its right; "These two go together" they nest into a pair
  const arrive = [S(0), S(1), S(5), P(5) + 0.4];
  const x0 = track(t, [[0, 640], [P(3) + 0.2, 560]], 1.6);
  const x1 = track(t, [[0, 900], [P(3) + 0.2, 650]], 1.6);
  const x2 = track(t, [[0, 1180], [P(6) + 0.1, 1290]], 1.6);
  const x3 = track(t, [[0, 1460], [P(6) + 0.1, 1380]], 1.6);
  const xs = [x0, x1, x2, x3];
  const cols = [BLUE, BLUE, RED, RED];
  const zs = [90, 30, 90, 30]; // the front sock of each pair sits a little nearer
  const pairBlue = hump(t, P(4) - 0.1, 1.6) + hump(t, P(7) - 0.1, 1.5) + hump(t, P(10) - 0.1, 1.6);
  const pairRed = hump(t, P(6) + 1.6, 1.4) + hump(t, P(8) - 0.1, 1.5) + hump(t, P(10) - 0.1, 1.6);
  const both = hump(t, P(2) - 0.1, 1.6);
  const each = [0, 1, 2, 3].map((k) => hump(t, P(9) + k * 0.42, 0.8));
  return (
    <>
      {[0, 1, 2, 3].map((k) => {
        const a = settle(t, arrive[k], 1.3);
        const show = clamp01((t - arrive[k]) / 0.4);
        if (show <= 0) return null;
        const pair = k < 2 ? pairBlue : pairRed;
        const hop = 34 * pair + 30 * each[k] + (k < 2 ? 22 * both : 0);
        const y = 440 - 300 * (1 - a) - hop;
        const rz = lerp(k % 2 ? 0.5 : -0.5, 0, a) + (k % 2 ? 0.06 : -0.04) + 0.03 * Math.sin(t * 0.8 + k);
        return <Sock key={k} x={xs[k]} y={y} z={zs[k] + 40 * (1 - a) + 20 * pair} rz={rz} color={cols[k]} op={op * show} glow={0.45 * pair + 0.4 * each[k]} />;
      })}
    </>
  );
};
