import React from 'react';
import { At, Clay, StageProps, Stroke, extrudePx, geo, hump, on, roundRect, u } from './kit';

const paper = () => geo('ll19-half', () => extrudePx(roundRect(255, 340, 13), 16, 5));
const PAPER = '#ABBFCA';

export const LL19Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const enter = on(t, b[0].startS, 1.25);
  const split = on(t, b[2].speakS, 1.45) * (1 - on(t, b[6].speakS, 1.5));
  const line = on(t, b[1].speakS, 1) * (1 - on(t, b[2].speakS, 0.6));
  if (enter === 0) return null;

  return <At x={960} y={560 + 725 * (1 - enter)} z={28}>
    {[-1, 1].map((side, i) => {
      const glow = hump(t, b[3 + i].speakS, 1.8) + hump(t, b[5].speakS, 1.8);
      return <group key={side} position={[u(side * (128 + split * 129)), 0, 0]} rotation={[0, 0, -side * split * 0.04]}>
        <mesh geometry={paper()} castShadow>
          <Clay color={PAPER} op={op} glow={glow * 0.8} rough={0.71} />
        </mesh>
      </group>;
    })}
    <Stroke a={[0, 160]} b={[0, -160]} width={10} p={line} z={23} color="#567282" op={op} />
  </At>;
};
