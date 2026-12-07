// LL03 Red, yellow, blue cloths: three soft cloths, undyed when they arrive, colouring as they are named.
import React from 'react';
import * as THREE from 'three';
import { At, Clay, StageProps, track, on, hump, u, useDynGeo } from './kit';
import { mix } from '../themes';
import { clamp01, settle, lerp } from '../anim';

const RED = '#C8553D', YELLOW = '#E2AE45', BLUE = '#4C7DB8', LINEN = '#E0D0B6';
const SIZE = 290;

/** A soft square of cloth: a fine grid with rounded corners and a gentle travelling ripple. */
const Cloth: React.FC<{ t: number; amp: number; phase: number; color: string; op: number; glow?: number }> = ({ t, amp, phase, color, op, glow = 0 }) => {
  const q = Math.round(t * 30);
  const g = useDynGeo(() => {
    const n = 30, w = u(SIZE), r = u(34);
    const pg = new THREE.PlaneGeometry(w, w, n, n);
    const p = pg.attributes.position as THREE.BufferAttribute;
    const h = w / 2 - r;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i);
      const cx = Math.sign(x) * Math.min(Math.abs(x), h), cy = Math.sign(y) * Math.min(Math.abs(y), h);
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d > r) { x = cx + (dx / d) * r; y = cy + (dy / d) * r; }
      const k = (x + w / 2) / w; // 0 at left edge
      const z = amp * u(16) * Math.sin(2.4 * k * Math.PI + phase) * (0.55 + 0.45 * Math.cos((y / w) * Math.PI)) + u(6) * Math.sin(1.3 * k * Math.PI + phase * 0.6);
      p.setXYZ(i, x, y, z);
    }
    pg.computeVertexNormals();
    return pg;
  }, [q, amp.toFixed(3), phase.toFixed(3)]);
  return <mesh geometry={g} castShadow receiveShadow><Clay color={color} op={op} rough={0.85} glow={glow} side={THREE.DoubleSide} /></mesh>;
};

export const LL03Stage: React.FC<StageProps> = ({ t, b, op }) => {
  const S = (i: number) => b[i].startS, P = (i: number) => b[i].speakS, E = (i: number) => b[i].endS;
  // cloth 0 arrives in the centre, moves left when cloth 1 arrives; cloth 2 arrives on the right
  const xs = [
    track(t, [[0, 960], [S(2), 560]], 1.4),
    960,
    1360,
  ];
  const arrive = [S(0), S(2) + 0.3, S(4)];
  const fills = [on(t, P(1) + 0.35, 1.1), on(t, P(3) + 0.45, 1.1), on(t, P(4) + 0.75, 1.1)];
  const cols = [RED, YELLOW, BLUE];
  // "Red, yellow, blue." each lifts on its word; "Three little cloths." they ripple together
  const say = [0, 0.95, 1.95].map((d, k) => hump(t, P(6) + d - 0.1, 0.9));
  const ripple = hump(t, P(7) - 0.2, 2.6);
  // "The yellow one was in the middle." yellow comes forward, the others rest back
  const middle = track(t, [[0, 0], [P(8) - 0.2, 1], [E(8) - 0.4, 0]], 0.9);
  const again = hump(t, P(9) - 0.2, 2.0);
  const choose = [0, 1, 2].map((k) => hump(t, P(10) + 0.4 + k * 1.0, 1.4));
  const named = [hump(t, P(1) + 0.3, 1.6), hump(t, P(3) + 0.4, 1.6), hump(t, P(5) - 0.1, 1.8)];
  return (
    <>
      {[0, 1, 2].map((k) => {
        const a = settle(t, arrive[k], 1.3);
        const show = clamp01((t - arrive[k]) / 0.4);
        if (show <= 0) return null;
        const lift = 70 * (1 - a) + 28 * say[k] + 18 * again + 40 * named[k] + (k === 1 ? 46 * middle : -6 * middle) + 22 * choose[k];
        const y = 470 - 260 * (1 - a) - 22 * say[k] - 14 * choose[k];
        const amp = 0.75 + 1.1 * (1 - a) + 0.9 * ripple + 0.5 * named[k] + 0.4 * again + 0.5 * choose[k];
        const col = mix(mix(LINEN, cols[k], fills[k]), '#B8AC9C', k === 1 ? 0 : 0.4 * middle);
        const dim = 1;
        return (
          <At key={k} x={xs[k]} y={y} z={70 + lift} rx={lerp(0.45, 0.04, a)} rz={lerp(-0.25 + 0.2 * k, 0, a) + 0.02 * Math.sin(t * 0.7 + k)} s={1 + 0.06 * (k === 1 ? middle : 0)}>
            <Cloth t={t} amp={amp} phase={t * 1.6 + k * 1.3} color={col} op={op * show * dim} glow={0.5 * named[k] + 0.4 * choose[k] + (k === 1 ? 0.4 * middle : 0)} />
          </At>
        );
      })}
    </>
  );
};
