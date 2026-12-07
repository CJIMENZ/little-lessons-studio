import React from 'react';
import { At, Clay, StageProps, on, u } from './kit';

export const LL16Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const arrive = on(t, b[0].startS, 1.3);
  const sweep = on(t, b[4].speakS, b[8].speakS - b[4].speakS);
  const angle = Math.PI * (1 - sweep);
  const sunX = 960 + 590 * Math.cos(angle);
  const sunY = 515 - 260 * Math.sin(angle);
  const shadowX = 960 - 175 * Math.cos(angle);
  const shadowLength = 1 + 0.9 * Math.abs(Math.cos(angle));
  const shadowIn = on(t, b[1].startS, 0.7);
  const sunIn = on(t, b[2].startS, 1);

  return <>
    {shadowIn > 0 && <At x={shadowX} y={635} z={8} sx={shadowLength} sy={0.27}>
      <mesh scale={[u(128), u(105), u(7)]}>
        <sphereGeometry args={[1, 36, 20]} />
        <Clay color="#695857" op={op * shadowIn * 0.62} />
      </mesh>
    </At>}
    {arrive > 0 && <At x={960} y={580 + 600 * (1 - arrive)} z={30} ry={0.32} rz={-0.12}>
      <mesh castShadow scale={[u(135), u(96), u(70)]}>
        <icosahedronGeometry args={[1, 3]} />
        <Clay color="#879098" op={op} rough={0.9} />
      </mesh>
    </At>}
    {sunIn > 0 && <At x={sunX} y={sunY} z={35} s={0.8 + 0.2 * sunIn}>
      <mesh scale={[u(62), u(62), u(27)]}>
        <sphereGeometry args={[1, 36, 24]} />
        <Clay color="#D8A44E" glow={0.6} op={op * sunIn} />
      </mesh>
    </At>}
  </>;
};
