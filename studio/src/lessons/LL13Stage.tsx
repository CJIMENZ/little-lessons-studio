// LL13 Chair, table, rug: three clay furniture pieces, each shown for its part, then set together into a little room.
import React from 'react';
import { At, Clay, StageProps, track, hump, geo, extrudePx, roundRect, u } from './kit';
import { settle } from '../anim';

const CHAIR = '#4F8F8C', TABLE = '#D9A23A', RUG = '#C8553D', FRINGE = '#F3E6CF';
const FLOOR = 760;
const Box: React.FC<{ w: number; h: number; d: number; x?: number; y?: number; z?: number; color: string; op: number; glow?: number }> = ({ w, h, d, x = 0, y = 0, z = 0, color, op, glow = 0 }) => (
  <mesh position={[u(x), u(y), u(z)]} castShadow receiveShadow><boxGeometry args={[u(w), u(h), u(d)]} /><Clay color={color} op={op} glow={glow} /></mesh>
);
const rugGeo = () => geo('ll13-rug', () => extrudePx(roundRect(760, 180, 40), 12, 6));

const Chair: React.FC<{ op: number; seat: number }> = ({ op, seat }) => (
  <>
    {[[-60, -50], [60, -50], [-60, 50], [60, 50]].map(([x, z], i) => <Box key={i} w={18} h={150} d={18} x={x} y={75} z={z} color={CHAIR} op={op} />)}
    <Box w={160} h={24} d={140} y={160} color={CHAIR} op={op} glow={0.8 * seat} />
    <Box w={160} h={170} d={20} y={255} z={-62} color={CHAIR} op={op} />
  </>
);
const Table: React.FC<{ op: number; top: number }> = ({ op, top }) => (
  <>
    {[[-140, -70], [140, -70], [-140, 70], [140, 70]].map(([x, z], i) => <Box key={i} w={22} h={200} d={22} x={x} y={100} z={z} color={TABLE} op={op} />)}
    <Box w={340} h={26} d={190} y={212} color={TABLE} op={op} glow={0.8 * top} />
  </>
);

export const LL13Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS;
  const ac = settle(t, S(0), 1.3), at = settle(t, S(2) + 0.2, 1.3), ar = settle(t, S(4) + 0.2, 1.3);
  // positions: each new piece makes room; "A chair beside a table" they come together; "A rug on the floor" it slides under
  const chairX = track(t, [[0, 960], [S(2), 600], [S(4), 520], [P(6) - 0.2, 780]], 1.6);
  const tableX = track(t, [[0, 1300], [S(4), 1060], [P(6) - 0.2, 1080]], 1.6);
  const rugX = track(t, [[0, 1560], [P(7) - 0.2, 960]], 1.8);
  const rugS = track(t, [[0, 0.55], [P(7) - 0.2, 1]], 1.8);
  const rugY = track(t, [[0, FLOOR - 100], [P(7) - 0.2, FLOOR + 10]], 1.8);
  const rugTilt = 0.72;
  const seat = hump(t, P(1), 2.0), top = hump(t, P(3), 2.0), fringe = hump(t, P(5), 2.2);
  const names = [0, 0.8, 1.6].map((d) => hump(t, P(8) + d - 0.15, 0.9));
  const quiet = hump(t, P(9) - 0.1, 3.0);
  return (
    <>
      {ar > 0.001 && (
        <At x={rugX} y={rugY + 640 * (1 - ar) - 20 * names[2]} z={6} rx={rugTilt} s={rugS}>
          <mesh geometry={rugGeo()} castShadow receiveShadow><Clay color={RUG} op={op} rough={0.9} glow={0.2 * quiet} /></mesh>
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={i} position={[u(-345 + i * 53), u(-96), u(4)]} castShadow><capsuleGeometry args={[u(5), u(26), 4, 8]} /><Clay color={FRINGE} op={op} glow={0.9 * fringe} /></mesh>
          ))}
        </At>
      )}
      {ac > 0.001 && (
        <At x={chairX} y={FLOOR - 1000 * (1 - ac) - 26 * names[0]} z={80} rx={0.32} ry={0.5}>
          <Chair op={op} seat={seat} />
        </At>
      )}
      {at > 0.001 && (
        <At x={tableX} y={FLOOR - 1000 * (1 - at) - 26 * names[1]} z={80} rx={0.32} ry={0.2}>
          <Table op={op} top={top} />
        </At>
      )}
    </>
  );
};
