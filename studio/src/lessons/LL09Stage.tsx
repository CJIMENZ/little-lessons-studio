// LL09 In, beside, above: one red block and a wooden tray; the block hops in, beside (either side) and above.
import React from 'react';
import * as THREE from 'three';
import { At, Off, Clay, StageProps, track, hump, geo, extrudePx, shapePx, roundRect, u } from './kit';
import { clamp01, settle } from '../anim';

const RED = '#C8553D', WOOD = '#C08A52';
const TX = 960, TY = 650;           // tray centre on screen
const TW = 400, TH = 100, WALL = 22, TD = 170; // tray outer width/height, wall, depth (toward camera)
const BS = 116;                      // block size

// the tray is a U profile extruded toward the camera: we look down into it a little
const trayGeo = () => geo('ll09-tray', () => extrudePx(shapePx((s, k) => {
  const w = TW / 2, h = TH / 2;
  s.moveTo(k(-w), k(h)); s.lineTo(k(-w + WALL), k(h)); s.lineTo(k(-w + WALL), k(-h + WALL)); s.lineTo(k(w - WALL), k(-h + WALL));
  s.lineTo(k(w - WALL), k(h)); s.lineTo(k(w), k(h)); s.lineTo(k(w), k(-h)); s.lineTo(k(-w), k(-h)); s.closePath();
}), TD, 8));
const blockGeo = () => geo('ll09-block', () => extrudePx(roundRect(BS - 20, BS - 20, 16), BS - 20, 10));

// block centre positions (screen px)
const FLOOR = TY + TH / 2 - WALL; // top of the tray floor
const IN: [number, number] = [TX, FLOOR - BS / 2 + 4];
const GROUND = TY + TH / 2 + 24;       // where the tray stands
const RIGHT: [number, number] = [TX + TW / 2 + 140, GROUND - BS / 2];
const LEFT: [number, number] = [TX - TW / 2 - 140, GROUND - BS / 2];
const ABOVE: [number, number] = [TX, TY - 250];

export const LL09Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS;
  // moves land as the line says them; each move is a gentle hop
  const moves: [number, [number, number]][] = [[0, IN], [P(2) + 0.3, RIGHT], [P(4) + 0.4, ABOVE], [P(6) + 0.1, IN], [P(7) + 0.1, RIGHT], [P(8) + 0.1, LEFT], [P(9) + 0.2, ABOVE]];
  const LEN = 1.3;
  const bx = track(t, moves.map(([k, p]) => [k, p[0]] as [number, number]), LEN);
  const by = track(t, moves.map(([k, p]) => [k, p[1]] as [number, number]), LEN);
  const hop = moves.slice(1).reduce((acc, [k, p], i) => {
    const prev = moves[i][1];
    const lift = p[1] < prev[1] - 100 ? 40 : 120; // a real hop sideways, a gentle rise upward
    return acc + lift * hump(t, k, LEN);
  }, 0);
  const drop = settle(t, S(0) + 0.6, 1.2); // the block drops into the tray at the start
  const trayIn = settle(t, S(0), 1.2);
  const say = [1, 3, 5, 8].reduce((acc, i) => acc + hump(t, P(i) - 0.1, 1.0), 0);
  const ours = hump(t, P(10) - 0.1, 2.0);
  const spin = clamp01((t - P(10)) / 2.0);
  const z = 45 + TD * 0.5;
  return (
    <>
      <At x={TX} y={TY + 260 * (1 - trayIn)} z={45} rx={0.42}>
        <mesh geometry={trayGeo()} castShadow receiveShadow><Clay color={WOOD} op={op * clamp01(trayIn * 3)} rough={0.75} side={THREE.DoubleSide} /></mesh>
      </At>
      {drop > 0.001 && (
        <At x={bx} y={by - 420 * (1 - drop) - hop - 22 * say} z={z + 20 * say} rx={0.42} ry={0.35 * Math.sin(spin * Math.PI)}>
          <Off x={0} y={0} z={0}>
            <mesh geometry={blockGeo()} position={[-0, 0, u(-(BS - 20) / 2)]} castShadow receiveShadow><Clay color={RED} op={op * clamp01(drop * 3)} glow={0.4 * say + 0.4 * ours} /></mesh>
          </Off>
        </At>
      )}
    </>
  );
};
