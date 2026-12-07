import React from 'react';
import { At, Clay, StageProps, Stroke, extrudePx, geo, on, shapePx, u } from './kit';

const feather = () => geo('ll18-feather', () => extrudePx(shapePx((s, k) => {
  s.moveTo(k(-12), k(-152));
  s.bezierCurveTo(k(-129), k(-63), k(-83), k(83), k(38), k(171));
  s.bezierCurveTo(k(113), k(120), k(92), k(48), k(55), k(7));
  s.lineTo(k(74), k(16));
  s.bezierCurveTo(k(55), k(-62), k(23), k(-127), k(-12), k(-152));
  s.closePath();
}), 13, 7));

export const LL18Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const arrive = on(t, b[0].startS, 1.4);
  const right = on(t, b[1].speakS, 2.9);
  const left = on(t, b[2].speakS, 2.9);
  const lower = on(t, b[3].startS, b[4].speakS - b[3].startS);
  const settle = on(t, b[4].speakS, 1.4);
  const stone = on(t, b[3].startS, 1.3);

  return <>
    {stone > 0 && <At x={1140 + 750 * (1 - stone)} y={673} z={34} rz={0.1}>
      <mesh scale={[u(142), u(83), u(69)]} castShadow>
        <icosahedronGeometry args={[1, 3]} />
        <Clay color="#859399" op={op} rough={0.88} />
      </mesh>
    </At>}
    {arrive > 0 && <At x={825 + 295 * right - 445 * left + 175 * lower}
      y={417 - 640 * (1 - arrive) + 190 * lower + 38 * settle}
      z={105 - 65 * settle} ry={-0.15 + 0.37 * right - 0.39 * left}
      rz={0.18 - 0.45 * right + 0.57 * left - 0.87 * settle}>
      <mesh geometry={feather()} castShadow><Clay color="#B591AE" op={op} /></mesh>
      <Stroke a={[-19, -151]} b={[35, 128]} p={1} width={10} z={24} color="#E6C9D5" op={op} />
    </At>}
  </>;
};
