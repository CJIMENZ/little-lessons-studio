// LL08 A cloud crosses the hill: a soft clay cloud drifts over a green hill and moves on; the hill stays.
import React from 'react';
import { At, Clay, StageProps, track, hump, geo, extrudePx, shapePx, u } from './kit';
import { clamp01, settle, easeInOut } from '../anim';
import { theme } from '../themes';

const GREEN = '#7FA16A', CLOUD = '#E9EEF2';
const HX = 1180, HBASE = 980;

const hillGeo = () => geo('ll08-hill', () => extrudePx(shapePx((s, k) => {
  s.moveTo(k(-520), 0); s.bezierCurveTo(k(-330), k(10), k(-230), k(370), 0, k(372)); s.bezierCurveTo(k(230), k(370), k(330), k(10), k(520), 0); s.lineTo(k(-520), 0);
}), 60, 18, 48));
const PUFFS: [number, number, number][] = [[-120, -6, 66], [-42, 34, 92], [58, 22, 80], [132, -10, 58], [0, -24, 70]];

const Cloud: React.FC<{ op: number; t: number }> = ({ op, t }) => (
  <>
    {PUFFS.map(([x, y, r], i) => (
      <mesh key={i} position={[u(x), u(y + 4 * Math.sin(t * 0.7 + i)), 0]} scale={[1, 0.9, 0.55]} castShadow>
        <sphereGeometry args={[u(r), 40, 24]} />
        <Clay color={CLOUD} op={op} rough={0.95} />
      </mesh>
    ))}
  </>
);

export const LL08Stage: React.FC<StageProps> & { wordY?: number } = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS;
  // slow drift; each line moves the cloud on a little; it leaves the page to the right
  const cx = track(t, [[0, 360], [P(2) - 0.2, 760], [P(3) - 0.4, HX], [P(4) - 0.2, 1560], [P(5) - 0.2, 2280]], 3.6, easeInOut);
  const cy = track(t, [[0, 300], [P(3) - 0.4, 410], [P(4) - 0.2, 320]], 3.4);
  const appear = clamp01((t - S(0)) / 1.2);
  const rise = settle(t, S(1), 1.6);
  const over = hump(t, P(3) - 0.2, 3.0);
  const hillNamed = hump(t, P(1) - 0.1, 1.8), still = hump(t, P(6) - 0.1, 3.0);
  const dark = theme().name === 'dark';
  return (
    <>
      {rise > 0.001 && (
        <At x={HX} y={HBASE + 420 * (1 - rise)} z={10}>
          <mesh geometry={hillGeo()} castShadow receiveShadow><Clay color={GREEN} op={op} rough={0.85} glow={0.35 * hillNamed + 0.45 * still} /></mesh>
        </At>
      )}
      {appear > 0 && cx < 2250 && (
        <At x={cx} y={cy + 6 * Math.sin(t * 0.5)} z={dark ? 260 : 240} s={(0.85 + 0.15 * easeInOut(appear)) * (1 + 0.04 * over)}>
          <Cloud op={op * appear} t={t} />
        </At>
      )}
    </>
  );
};
LL08Stage.wordY = 120;
