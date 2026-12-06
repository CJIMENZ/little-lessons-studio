// Real 3D objects for LL01 v3 (Three.js via @remotion/three). Built from lathes, spheres and
// extruded shapes; lit by the same lights as the letter and casting real shadows on the page.
// Every function is a pure function of time. Local units: the object is about 2 units tall.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { wobble, bump, easeInOut, easeOut, clamp01, lerp, settle } from '../anim';
import { theme } from '../themes';

export type Obj3DProps = { t: number; mt: number; ml: number; enter: number; op: number };

const Mat: React.FC<{ color: string; op: number; rough?: number; clear?: number; emissive?: string; glow?: number; map?: THREE.Texture | null; bump?: THREE.Texture | null; bumpScale?: number }> = ({ color, op, rough = 0.55, clear = 0.1, emissive = '#000000', glow = 0, bump: bmp = null, bumpScale = 0 }) => (
  <meshPhysicalMaterial color={theme().object.tint3D(color)} roughness={rough} metalness={0} clearcoat={clear} clearcoatRoughness={0.6} sheen={0.3} sheenColor={'#fff2dc'}
    emissive={emissive} emissiveIntensity={glow} transparent opacity={op} bumpMap={bmp ?? undefined} bumpScale={bumpScale} />
);

const lathe = (pts: [number, number][], seg = 72) => {
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.LatheGeometry(curve.getPoints(60).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), seg);
  g.computeVertexNormals();
  return g;
};

const leafShape = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.22, 0.12, 0.5, 0.0);
  s.quadraticCurveTo(0.22, -0.14, 0, 0);
  return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
};

const starShape = (outer: number, inner: number) => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? inner : outer;
    const x = r * Math.cos(a), y = r * Math.sin(a);
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  s.closePath();
  return s;
};

// deterministic noise texture for orange-peel dimples
const peel = (() => {
  let cache: THREE.DataTexture | null = null;
  return () => {
    if (cache) return cache;
    const n = 256, data = new Uint8Array(n * n * 4);
    let seed = 7;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    for (let i = 0; i < n * n; i++) { const v = 150 + rnd() * 105; data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = v; data[i * 4 + 3] = 255; }
    cache = new THREE.DataTexture(data, n, n); cache.wrapS = cache.wrapT = THREE.RepeatWrapping; cache.repeat.set(6, 3); cache.needsUpdate = true;
    return cache;
  };
})();

const Leaf: React.FC<{ op: number; angle: number; color?: string }> = ({ op, angle, color = '#7FA16A' }) => {
  const g = useMemo(leafShape, []);
  return <mesh geometry={g} rotation={[0.25, 0, angle]} castShadow><Mat color={color} op={op} rough={0.6} /></mesh>;
};

/** Apple: arrives with a soft drop; signature = the leaf wobbles clearly and the apple rocks once. */
export const Apple3D: React.FC<Obj3DProps> = ({ mt, op, t }) => {
  const body = useMemo(() => lathe([[0, -0.8], [0.24, -0.88], [0.52, -0.86], [0.78, -0.7], [0.94, -0.42], [1.0, -0.05], [0.95, 0.32], [0.8, 0.62], [0.56, 0.82], [0.32, 0.86], [0.15, 0.78], [0, 0.66]]), []);
  const leafA = -0.5 + 0.55 * wobble(mt, 1.0, 1.5) + 0.05 * Math.sin(t * 1.3);
  const rock = 0.09 * wobble(mt, 0.7, 1.8);
  return (
    <group rotation={[0, 0, rock]}>
      <mesh geometry={body} castShadow receiveShadow><Mat color="#C8553D" op={op} rough={0.38} clear={0.45} /></mesh>
      <mesh position={[0.04, 0.84, 0.05]} rotation={[0, 0, -0.25]} castShadow><cylinderGeometry args={[0.04, 0.055, 0.42, 12]} /><Mat color="#7B5442" op={op} rough={0.8} /></mesh>
      <group position={[0.1, 0.96, 0.18]} scale={1.5}><Leaf op={op} angle={leafA + 1.0} /></group>
    </group>
  );
};

/** Egg: arrives growing from a soft spring; signature = one clear rock on its base. */
export const Egg3D: React.FC<Obj3DProps> = ({ mt, op }) => {
  const body = useMemo(() => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 24; i++) { const y = -1 + (2 * i) / 24; pts.push([0.74 * Math.sqrt(Math.max(0, 1 - y * y)) * (1 - 0.13 * y), y]); }
    return lathe(pts);
  }, []);
  const rock = 0.26 * Math.sin(2 * Math.PI * 0.75 * Math.max(0, mt)) * Math.exp(-1.7 * Math.max(0, mt)) * (mt > 0 ? 1 : 0);
  const specks: [number, number, number][] = [[-0.3, 0.1, 0.62], [0.25, 0.35, 0.6], [0.05, -0.35, 0.68], [0.38, -0.15, 0.55], [-0.18, 0.55, 0.45], [-0.42, -0.3, 0.5]];
  return (
    <group position={[0, -1, 0]} rotation={[0, 0, rock]}>
      <group position={[0, 1, 0]}>
        <mesh geometry={body} castShadow receiveShadow><Mat color="#FFF5E4" op={op} rough={0.5} clear={0.12} /></mesh>
        {specks.map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} scale={[1, 1, 0.3]}><sphereGeometry args={[0.035, 10, 8]} /><Mat color="#B79A78" op={op} rough={0.8} /></mesh>)}
      </group>
    </group>
  );
};

/** Orange: rolls in from the right on turning peel; signature = a small roll away and back. */
export const Orange3D: React.FC<Obj3DProps> = ({ mt, op, enter }) => {
  const tex = peel();
  const inX = (1 - enter) * 3.2;
  const sig = -0.55 * bump(mt, 0, 1.5);
  const x = inX + sig;
  return (
    <group position={[x, 0, 0]} rotation={[0, 0, -x]}>
      <mesh scale={[1, 0.95, 1]} castShadow receiveShadow><sphereGeometry args={[1, 72, 54]} /><Mat color="#EA8E3B" op={op} rough={0.72} clear={0.15} bump={tex} bumpScale={0.9} /></mesh>
      <mesh position={[0, 0.94, 0.05]} castShadow><cylinderGeometry args={[0.05, 0.07, 0.1, 10]} /><Mat color="#5E8450" op={op} rough={0.7} /></mesh>
      <group position={[0.05, 0.98, 0.05]}><Leaf op={op} angle={-0.25} /></group>
    </group>
  );
};

/** Pear: drops in softly; signature = a clear sway on its base, leaf following. */
export const Pear3D: React.FC<Obj3DProps> = ({ mt, op }) => {
  const body = useMemo(() => lathe([[0, -1], [0.45, -0.97], [0.78, -0.78], [0.86, -0.45], [0.74, -0.06], [0.52, 0.25], [0.41, 0.55], [0.34, 0.8], [0.2, 0.95], [0, 0.98]]), []);
  const sway = 0.2 * wobble(mt, 0.8, 1.4);
  return (
    <group position={[0, -1, 0]} rotation={[0, 0, sway]}>
      <group position={[0, 1, 0]}>
        <mesh geometry={body} castShadow receiveShadow><Mat color="#A8BF7E" op={op} rough={0.55} clear={0.25} /></mesh>
        <mesh position={[0.04, 1.08, 0]} rotation={[0, 0, -0.25]} castShadow><cylinderGeometry args={[0.035, 0.045, 0.3, 10]} /><Mat color="#7B5442" op={op} rough={0.8} /></mesh>
        <group position={[0.1, 1.12, 0.04]}><Leaf op={op} angle={-0.35 + 0.4 * wobble(mt, 0.95, 1.6)} /></group>
      </group>
    </group>
  );
};

/** Star: floats down from above; signature = brightens slowly and turns one point. */
export const Star3D: React.FC<Obj3DProps> = ({ mt, op, t }) => {
  const geo = useMemo(() => { const g = new THREE.ExtrudeGeometry(starShape(1.05, 0.48), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.12, bevelSegments: 8, curveSegments: 4 }); g.center(); return g; }, []);
  const b = bump(mt, 0, 1.7);
  const spin = (Math.PI * 2 / 5) * easeInOut(clamp01(mt / 1.6)) + 0.04 * Math.sin(t * 0.7);
  const glow = (0.08 + 0.55 * b) * theme().object.glow;
  return (
    <group rotation={[0.12 * Math.sin(t * 0.5), 0.15 * Math.sin(t * 0.4), spin]} scale={1 + 0.07 * b}>
      <mesh geometry={geo} castShadow receiveShadow><Mat color="#F3C35E" op={op} rough={0.4} clear={0.35} emissive="#F7B847" glow={glow} /></mesh>
    </group>
  );
};

const crescent = () => {
  const c2 = new THREE.Vector2(0.42, 0.2), r2 = 0.84;
  const phi0 = Math.atan2(c2.y, c2.x);
  const outer: THREE.Vector2[] = [], inner: THREE.Vector2[] = [];
  for (let i = 0; i <= 240; i++) {
    const a = phi0 + (i / 240) * Math.PI * 2;
    const p = new THREE.Vector2(Math.cos(a), Math.sin(a));
    if (p.distanceTo(c2) > r2) outer.push(p);
  }
  for (let i = 0; i <= 240; i++) {
    const a = phi0 + (i / 240) * Math.PI * 2;
    const p = new THREE.Vector2(c2.x + r2 * Math.cos(a), c2.y + r2 * Math.sin(a));
    if (p.length() < 1) inner.push(p);
  }
  const s = new THREE.Shape([...outer, ...inner.reverse()]);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.08, bevelSegments: 8, curveSegments: 4 });
  g.center();
  return g;
};

/** Moon: floats down; signature = it glows warmly and slowly, two little stars twinkle. */
export const Moon3D: React.FC<Obj3DProps> = ({ mt, op, t }) => {
  const geo = useMemo(crescent, []);
  const small = useMemo(() => { const g = new THREE.ExtrudeGeometry(starShape(0.13, 0.06), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2 }); g.center(); return g; }, []);
  const b = bump(mt, 0, 1.8);
  const g = theme().object.glow;
  const glow = (0.06 + 0.6 * b) * g;
  const tw = (k: number) => 0.85 + 0.35 * bump(mt, 0.2 + k * 0.4, 0.9);
  return (
    <group rotation={[0, 0.12 * Math.sin(t * 0.4), -0.35 + 0.04 * Math.sin(t * 0.5)]}>
      <mesh geometry={geo} castShadow receiveShadow><Mat color="#F0C560" op={op} rough={0.55} clear={0.2} emissive="#F5C56A" glow={glow} /></mesh>
      {[[0.95, 0.75, 0], [1.15, -0.35, 1], [0.35, 1.05, 2]].map(([x, y, k]) => (
        <mesh key={k} geometry={small} position={[x, y, 0.15]} scale={tw(k)} castShadow><Mat color="#F3C35E" op={op} rough={0.4} emissive="#F7B847" glow={(0.1 + 0.6 * bump(mt, 0.2 + k * 0.4, 0.9)) * g} /></mesh>
      ))}
    </group>
  );
};

/** Yarn: rolls in; signature = rolls a little further and unwinds a loose strand. */
export const Yarn3D: React.FC<Obj3DProps> = ({ mt, op, enter }) => {
  const rings = useMemo(() => [0, 1, 2, 3, 4, 5, 6].map((i) => ({ rx: 0.35 + i * 0.47, ry: i * 0.83, rz: i * 0.29 })), []);
  const inX = (1 - enter) * 3.0;
  const p = easeInOut(clamp01(mt / 1.5));
  const x = inX - 0.45 * p;
  const unwind = 0.18 + 0.82 * p;
  const thread = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.6, -0.78, 0.25), new THREE.Vector3(1.05, -0.95, 0.12), new THREE.Vector3(1.5, -0.85, 0.08), new THREE.Vector3(1.85, -0.55, 0.06),
    new THREE.Vector3(1.7, -0.2, 0.06), new THREE.Vector3(1.4, -0.35, 0.06), new THREE.Vector3(1.55, -0.75, 0.06), new THREE.Vector3(2.05, -0.95, 0.05),
  ]), []);
  const tube = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) pts.push(thread.getPointAt((i / 40) * unwind));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.035, 8, false);
  }, [thread, unwind]);
  return (
    <group>
      <group position={[x, 0, 0]} rotation={[0, 0, -x * 0.9]}>
        <mesh castShadow receiveShadow><sphereGeometry args={[1, 64, 48]} /><Mat color="#D9695A" op={op} rough={0.85} clear={0} /></mesh>
        {rings.map((r, i) => (
          <mesh key={i} rotation={[r.rx, r.ry, r.rz]}><torusGeometry args={[1.0, 0.035, 8, 120]} /><Mat color={i % 3 === 0 ? '#F3A090' : '#B8503F'} op={op} rough={0.9} clear={0} /></mesh>
        ))}
      </group>
      <group position={[x, 0, 0]}><mesh geometry={tube} castShadow><Mat color="#D9695A" op={op * clamp01(enter * 2 - 1)} rough={0.85} clear={0} /></mesh></group>
    </group>
  );
};

export type Entrance3D = 'drop' | 'roll' | 'float' | 'grow';
export const OBJECTS_3D: Record<string, { C: React.FC<Obj3DProps>; entrance: Entrance3D; size: number }> = {
  apple: { C: Apple3D, entrance: 'drop', size: 1.0 },
  egg: { C: Egg3D, entrance: 'grow', size: 1.02 },
  orange: { C: Orange3D, entrance: 'roll', size: 0.95 },
  pear: { C: Pear3D, entrance: 'drop', size: 1.02 },
  star: { C: Star3D, entrance: 'float', size: 1.0 },
  moon: { C: Moon3D, entrance: 'float', size: 1.02 },
  yarn: { C: Yarn3D, entrance: 'roll', size: 0.92 },
};

/** Entrance transform for a 3D object (local units). p = entrance progress 0..1 (settle curve). */
export const entrance3D = (kind: Entrance3D, p: number, raw: number) => {
  switch (kind) {
    case 'drop': return { y: 0, z: lerp(1.6, 0, p), s: lerp(0.9, 1, p), op: clamp01(raw * 2.2) };
    case 'float': return { y: lerp(1.4, 0, easeOut(raw)), z: 0.3 * (1 - p), s: lerp(0.92, 1, p), op: clamp01(raw * 1.8) };
    case 'grow': return { y: 0, z: lerp(0.4, 0, p), s: lerp(0.9, 1, p), op: clamp01(raw * 2.2) };
    case 'roll': default: return { y: 0, z: 0, s: 1, op: clamp01(raw * 2.5) };
  }
};
export { settle };
