import React from 'react';
import { At, Clay, StageProps, Stroke, extrudePx, geo, hump, on, roundRect, shapePx, u } from './kit';

const HAT = '#5D86A5';
const SCARF = '#AC5E50';
const MITTEN = '#63927D';
const hat = () => geo('ll15-hat', () => extrudePx(shapePx((s, k) => {
  s.moveTo(k(-127), k(-66));
  s.bezierCurveTo(k(-133), k(155), k(133), k(155), k(127), k(-66));
  s.closePath();
}), 35, 11));
const band = () => geo('ll15-band', () => extrudePx(roundRect(260, 66, 22), 28, 9));
const scarf = () => geo('ll15-scarf', () => extrudePx(roundRect(112, 325, 35), 30, 11));
const mitten = () => geo('ll15-mitten', () => extrudePx(shapePx((s, k) => {
  s.moveTo(k(-53), k(-114));
  s.bezierCurveTo(k(-59), k(-65), k(-110), k(-35), k(-110), k(3));
  s.bezierCurveTo(k(-110), k(38), k(-79), k(47), k(-57), k(21));
  s.bezierCurveTo(k(-61), k(139), k(87), k(150), k(88), k(37));
  s.bezierCurveTo(k(89), k(-17), k(54), k(-63), k(54), k(-114));
  s.closePath();
}), 32, 11));
const cuff = () => geo('ll15-cuff', () => extrudePx(roundRect(114, 46, 15), 28, 8));

export const LL15Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const arrive = (i: number) => on(t, b[i].startS, 1.45);
  const accent = (i: number) => hump(t, b[i].speakS, 1.8);
  const hatIn = arrive(0);
  const scarfIn = arrive(2);
  const mittenIn = arrive(4);
  const hatLift = accent(6);
  const scarfLift = accent(7);
  const thumb = accent(5) + accent(8);

  return <>
    {hatIn > 0 && <At x={535 - 750 * (1 - hatIn)} y={555 - 38 * hatLift} z={50} ry={-0.13} rz={0.12 * hatLift}>
      <mesh geometry={hat()} castShadow><Clay color={HAT} op={op} /></mesh>
      <mesh geometry={band()} position={[0, u(-63), u(22)]} castShadow>
        <Clay color="#779DB6" glow={accent(1)} op={op} />
      </mesh>
    </At>}
    {scarfIn > 0 && <At x={960} y={570 - 780 * (1 - scarfIn) - 32 * scarfLift} z={43} rz={-0.47 + 0.18 * scarfLift}>
      <mesh geometry={scarf()} castShadow><Clay color={SCARF} op={op} /></mesh>
      {[-40, -20, 0, 20, 40].map((x) => <Stroke key={x} a={[x, -152]} b={[x + (x / 5) * accent(3), -199]} p={1} width={10} z={19} color="#D68D76" op={op} />)}
      {[-75, 55, 102].map((y) => <Stroke key={y} a={[-44, y]} b={[44, y]} p={1} width={11} z={29} color="#D68D76" op={op} />)}
    </At>}
    {mittenIn > 0 && <At x={1385 + 700 * (1 - mittenIn)} y={567} z={50} ry={0.14} rz={0.18 - 0.22 * thumb}>
      <mesh geometry={mitten()} castShadow><Clay color={MITTEN} op={op} /></mesh>
      <mesh geometry={cuff()} position={[0, u(-105), u(16)]} castShadow>
        <Clay color="#8EB39E" op={op} />
      </mesh>
      <mesh position={[u(-82), u(9), u(31)]} scale={[u(17), u(23), u(6)]}>
        <sphereGeometry args={[1, 20, 12]} />
        <Clay color={MITTEN} glow={1.25 * thumb} op={op} />
      </mesh>
    </At>}
  </>;
};
