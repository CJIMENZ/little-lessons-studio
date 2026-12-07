import React from 'react';
import * as THREE from 'three';
import { At, Clay, Off, StageProps, Stroke, extrudePx, geo, hump, on, roundRect, roundedPoly, shapePx } from './kit';

const windowFrame = () => geo('ll20-window-frame', () => extrudePx(roundRect(755, 443, 46), 20, 11));
const glass = () => geo('ll20-window-glass', () => extrudePx(roundRect(691, 379, 32), 12, 6));
const moon = () => geo('ll20-moon', () => extrudePx(shapePx((s, k) => {
  s.moveTo(k(33), k(86));
  s.bezierCurveTo(k(-113), k(92), k(-122), k(-97), k(35), k(-85));
  s.bezierCurveTo(k(-58), k(-59), k(-55), k(65), k(33), k(86));
  s.closePath();
}), 14, 5));
const star = () => geo('ll20-star', () => extrudePx(roundedPoly(Array.from({ length: 10 }, (_, i): [number, number] => {
  const a = Math.PI / 2 + i * Math.PI / 5;
  const r = i % 2 === 0 ? 37 : 18;
  return [r * Math.cos(a), r * Math.sin(a)];
}), 4), 8, 4));

export const LL20Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const frameIn = on(t, b[0].startS, 1.35);
  const moonIn = on(t, b[1].startS, 1.7);
  if (frameIn === 0) return null;

  return <At x={960} y={555 + 820 * (1 - frameIn)} z={30}>
    <mesh geometry={windowFrame()} receiveShadow><Clay color="#907463" op={op} /></mesh>
    <Off z={24}><mesh geometry={glass()}>
      <Clay color="#515570" op={op} rough={0.43} side={THREE.DoubleSide} />
    </mesh></Off>
    {moonIn > 0 && <Off x={-153} y={40 - 40 * (1 - moonIn)} z={43} s={0.8 + 0.2 * moonIn} rz={-0.24}>
      <mesh geometry={moon()}>
        <Clay color="#E9C584" op={op * moonIn} glow={0.52 + 0.3 * hump(t, b[2].speakS, 2.2)} />
      </mesh>
    </Off>}
    {[3, 4].map((beat, i) => {
      const appears = on(t, b[beat].speakS, 1.2);
      return appears > 0 && <Off key={beat} x={123 + 95 * i} y={83 - 130 * i} z={45} s={0.7 + 0.3 * appears}>
        <mesh geometry={star()}>
          <Clay color="#E6BF7B" op={op * appears} glow={0.43 + 0.35 * hump(t, b[5].speakS + i * 0.2, 2)} />
        </mesh>
      </Off>;
    })}
    <Stroke a={[-350, -115]} b={[350, -115]} p={1} z={54} width={21} color="#907463" op={op} />
  </At>;
};
