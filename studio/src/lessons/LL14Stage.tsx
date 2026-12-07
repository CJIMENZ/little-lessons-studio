// LL14 A raindrop makes a ring: a still clay puddle; one drop falls, a ring spreads and fades, the puddle is still again.
import React from 'react';
import * as THREE from 'three';
import { At, Clay, StageProps, hump, geo, extrudePx, disc, u } from './kit';
import { clamp01, settle, easeOut, easeIn } from '../anim';
import { theme } from '../themes';

const WATER = '#6F93BF', DROP = '#9FB8CF';
const PX = 960, PY = 600;
const puddleGeo = () => geo('ll14-puddle', () => extrudePx(disc(300), 10, 8, 96));
const dropGeo = () => geo('ll14-drop', () => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; const r = Math.sin(a) * (1 - 0.55 * Math.max(0, Math.cos(a))); pts.push(new THREE.Vector2(u(34) * r, u(-44) * Math.cos(a) + u(10))); }
  return new THREE.LatheGeometry(pts, 32);
});

export const LL14Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS;
  const a = settle(t, S(0), 1.4);
  const still = hump(t, P(1), 2.2) + hump(t, P(6), 2.4);
  // the drop falls during line 3 and lands 1.1 s after it is spoken
  const land = P(2) + 1.1;
  const fall = clamp01((t - (land - 1.0)) / 1.0);
  const dropY = -40 + (PY - 10 + 40) * easeIn(fall);
  const showDrop = t > land - 1.0 && t < land;
  // the ring: small where it landed, then spreads wider, then gone
  const r = t < land ? 0 : t < P(4) ? 30 + 50 * easeOut((t - land) / 1.2) : 80 + 200 * easeOut((t - P(4)) / 2.4);
  const ringOp = (t < land ? 0 : clamp01((t - land) / 0.2)) * (1 - clamp01((t - P(5)) / 1.2));
  const ringName = hump(t, P(3) - 0.1, 1.6);
  const dark = theme().name === 'dark';
  if (a <= 0.001) return null;
  return (
    <>
      <At x={PX} y={PY + 640 * (1 - a)} z={10} sx={1.35} sy={0.42}>
        <mesh geometry={puddleGeo()} receiveShadow><Clay color={WATER} op={op} rough={0.25} glow={0.25 * still} /></mesh>
        {ringOp > 0.005 && r > 1 && (
          <mesh position={[0, 0, u(24)]}><torusGeometry args={[u(r), u(7), 10, 96]} /><Clay color={dark ? '#CFE0EE' : '#E9F1F7'} op={op * ringOp} glow={0.4 + 0.4 * ringName} rough={0.3} /></mesh>
        )}
      </At>
      {showDrop && (
        <At x={PX} y={dropY} z={140}>
          <mesh geometry={dropGeo()} castShadow><Clay color={DROP} op={op} rough={0.25} /></mesh>
        </At>
      )}
    </>
  );
};
