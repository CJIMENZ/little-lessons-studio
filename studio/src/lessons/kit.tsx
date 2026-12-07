// Shared kit for the LL03+ stages: every actor is a real 3D clay shape in the same lit space as the
// LL01/LL02 letters (extrusions, lathes, soft spheres), placed in screen pixels and driven by keyframe
// tracks that are pure functions of time. One kit, one look, both themes.
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { PX, toWorld } from '../components/Letter3D';
import { theme, mix } from '../themes';
import { clamp01, easeInOut, lerp } from '../anim';

export type Beat = { i: number; startS: number; speakS: number; doneS: number; endS: number; text: string; word: { text: string; color: string } | null };
export type StageProps = { t: number; b: Beat[]; durS: number; op: number };

export const u = (px: number) => px / PX; // pixels at the paper plane -> world units

/** Keyframe track: from each [time, value] the value eases from wherever it is to the new value over `len`. */
export const track = (t: number, keys: [number, number][], len = 1.0, ease = easeInOut) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [kt, kv] = keys[i];
    if (t <= kt) break;
    v = lerp(v, kv, ease((t - kt) / len));
  }
  return v;
};
/** 0 before `a`, eased to 1 over `len` */
export const on = (t: number, a: number, len = 0.8) => easeInOut(clamp01((t - a) / len));
/** soft 0→1→0 over [a, a+len] */
export const hump = (t: number, a: number, len = 0.8) => (t < a || t > a + len ? 0 : Math.sin(Math.PI * ((t - a) / len)) ** 2);

/** Placed in screen pixels (x, y) and lifted z pixels toward the camera. */
export const At: React.FC<{ x: number; y: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number; sx?: number; sy?: number; children?: React.ReactNode }> = ({ x, y, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1, children }) => {
  const [wx, wy] = toWorld(x, y);
  return <group position={[wx, wy, u(z)]} rotation={[rx, ry, rz]} scale={[s * sx, s * sy, s]}>{children}</group>;
};
/** Local offset in pixels (inside an At). */
export const Off: React.FC<{ x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number; children?: React.ReactNode }> = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, children }) => (
  <group position={[u(x), u(y), u(z)]} rotation={[rx, ry, rz]} scale={[s, s, s]}>{children}</group>
);

/** Matte clay, tinted per theme exactly like the LL01 3D objects. `glow` adds a soft self-light for emphasis. */
export const Clay: React.FC<{ color: string; op?: number; rough?: number; glow?: number; side?: THREE.Side }> = ({ color, op = 1, rough = 0.6, glow = 0, side = THREE.FrontSide }) => {
  const th = theme();
  const c = th.object.tint3D(color);
  return (
    <meshPhysicalMaterial color={c} roughness={rough} metalness={0} sheen={0.5} sheenRoughness={0.8} sheenColor={th.three.sheenColor} clearcoat={0.08} clearcoatRoughness={0.6}
      emissive={th.name === 'dark' ? mix(c, '#ffe2b8', 0.35) : c} emissiveIntensity={glow * (th.name === 'dark' ? 0.55 : 0.35)} transparent opacity={op} side={side} />
  );
};

const cache = new Map<string, THREE.BufferGeometry>();
/** Cached static geometry (built once per key). */
export const geo = (key: string, build: () => THREE.BufferGeometry) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const g = build();
  g.computeVertexNormals();
  cache.set(key, g);
  return g;
};
/** Per-frame geometry that is disposed when it changes. */
export const useDynGeo = (build: () => THREE.BufferGeometry, deps: unknown[]) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(build, deps);
  useEffect(() => () => g.dispose(), [g]);
  return g;
};

/** Extrude a shape drawn in pixels (y up), centred on z = 0 .. depth, with a soft clay bevel. */
export const extrudePx = (shape: THREE.Shape | THREE.Shape[], depthPx: number, bevelPx = 10, curve = 32) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: u(depthPx), bevelEnabled: true, bevelThickness: u(bevelPx), bevelSize: u(bevelPx * 0.8), bevelSegments: 8, curveSegments: curve });
  return g;
};
export const shapePx = (draw: (s: THREE.Shape, k: (v: number) => number) => void) => { const s = new THREE.Shape(); draw(s, u); return s; };

export const roundRect = (w: number, h: number, r: number) => shapePx((s, k) => {
  const x = -w / 2, y = -h / 2;
  s.moveTo(k(x + r), k(y)); s.lineTo(k(x + w - r), k(y)); s.quadraticCurveTo(k(x + w), k(y), k(x + w), k(y + r));
  s.lineTo(k(x + w), k(y + h - r)); s.quadraticCurveTo(k(x + w), k(y + h), k(x + w - r), k(y + h));
  s.lineTo(k(x + r), k(y + h)); s.quadraticCurveTo(k(x), k(y + h), k(x), k(y + h - r));
  s.lineTo(k(x), k(y + r)); s.quadraticCurveTo(k(x), k(y), k(x + r), k(y));
});
export const disc = (r: number) => shapePx((s, k) => { s.absarc(0, 0, k(r), 0, Math.PI * 2, false); });
/** regular polygon with softly rounded corners; pts returned for outlines */
export const polyPts = (n: number, r: number, rot = Math.PI / 2) => Array.from({ length: n }, (_, i) => [r * Math.cos(rot + (i * 2 * Math.PI) / n), r * Math.sin(rot + (i * 2 * Math.PI) / n)] as [number, number]);
export const roundedPoly = (pts: [number, number][], rr: number) => shapePx((s, k) => {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], c = pts[(i + 1) % n];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), dc = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const p1 = [p[0] + ((a[0] - p[0]) / da) * rr, p[1] + ((a[1] - p[1]) / da) * rr], p2 = [p[0] + ((c[0] - p[0]) / dc) * rr, p[1] + ((c[1] - p[1]) / dc) * rr];
    if (i === 0) s.moveTo(k(p1[0]), k(p1[1])); else s.lineTo(k(p1[0]), k(p1[1]));
    s.quadraticCurveTo(k(p[0]), k(p[1]), k(p2[0]), k(p2[1]));
  }
  s.closePath();
});

/** A soft ink line from a to b (pixels, local), drawn to fraction p. */
export const Stroke: React.FC<{ a: [number, number]; b: [number, number]; p: number; z: number; width?: number; color: string; op?: number }> = ({ a, b, p, z, width = 12, color, op = 1 }) => {
  if (p <= 0.001 || op <= 0.001) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) * clamp01(p);
  const ang = Math.atan2(dy, dx);
  return (
    <group position={[u(a[0]), u(a[1]), u(z)]} rotation={[0, 0, ang]}>
      <mesh position={[u(len / 2), 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[u(width / 2), Math.max(0.0001, u(len)), 6, 12]} />
        <Clay color={color} op={op} rough={0.5} />
      </mesh>
    </group>
  );
};
/** Polygon outline traced in order up to fraction p of its perimeter. */
export const Outline: React.FC<{ pts: [number, number][]; p: number; z: number; color: string; op?: number; width?: number }> = ({ pts, p, z, color, op = 1, width }) => {
  const n = pts.length;
  return <>{pts.map((a, i) => <Stroke key={i} a={a} b={pts[(i + 1) % n]} p={clamp01(p * n - i)} z={z} color={color} op={op} width={width} />)}</>;
};
/** Circle outline traced to fraction p. */
export const Ring: React.FC<{ r: number; p: number; z: number; color: string; op?: number; width?: number; start?: number }> = ({ r, p, z, color, op = 1, width = 12, start = Math.PI / 2 }) => {
  const q = Math.round(clamp01(p) * 120) / 120;
  const g = useMemo(() => new THREE.TorusGeometry(u(r), u(width / 2), 10, 160, Math.max(0.001, q * Math.PI * 2)), [r, width, q]);
  useEffect(() => () => g.dispose(), [g]);
  if (q <= 0.001 || op <= 0.001) return null;
  return <mesh geometry={g} position={[0, 0, u(z)]} rotation={[0, 0, start]} castShadow><Clay color={color} op={op} rough={0.5} /></mesh>;
};

export const ink = () => (theme().name === 'dark' ? '#EADFCB' : '#4A3A30');
