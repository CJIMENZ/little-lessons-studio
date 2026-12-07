import React from 'react';
import { At, Clay, Off, StageProps, Stroke, extrudePx, geo, hump, on, roundRect, u } from './kit';

const STRIPE = '#BB7159';
const DOT = '#588D91';
const tile = () => geo('ll17-tile', () => extrudePx(roundRect(185, 185, 31), 33, 9));

export const LL17Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const build = on(t, b[6].startS, 1.4);
  const question = hump(t, b[4].speakS, 2.3);
  const point = (i: number) => hump(t, b[7].speakS + i * 0.22, 0.7)
    + hump(t, b[8].speakS + i * 0.22, 0.7);
  const third = on(t, b[3].startS, 1.1);
  const fourth = on(t, b[5].startS, 1.1);

  return <>
    {fourth === 0 && question > 0 && <At x={1390} y={585} z={20}>
      <mesh geometry={tile()}><Clay color="#A49782" op={op * 0.20 * question} /></mesh>
    </At>}
    {[0, 1, 2, 3].map((i) => {
      const enter = i < 2 ? on(t, b[i].startS, 1.2) : i === 2 ? third : fourth;
      if (enter === 0) return null;
      const isStripe = i % 2 === 0;
      const lift = point(i);
      return <At key={i} x={530 + 287 * i} y={585 + 620 * (1 - enter) - 22 * lift} z={32}
        ry={(isStripe ? -0.1 : 0.1) * (1 - build) + 0.12 * lift} rz={(isStripe ? 0.09 : -0.09) * (1 - build)}>
        <mesh geometry={tile()} castShadow><Clay color={isStripe ? STRIPE : DOT} op={op} glow={0.45 * lift} /></mesh>
        {isStripe ? [-45, 0, 45].map((y) => <Stroke key={y} a={[-59, y]} b={[59, y]} p={1} z={46} color="#F0CB9C" op={op} width={16} />)
          : <Off z={36}><mesh scale={[u(41), u(41), u(11)]}>
            <sphereGeometry args={[1, 24, 16]} />
            <Clay color="#F0CB9C" op={op} />
          </mesh></Off>}
      </At>;
    })}
  </>;
};
