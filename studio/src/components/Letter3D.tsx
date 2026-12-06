import React, { useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import glyphs from '../data/glyphs.json';
import { W, H } from '../theme';
import { theme } from '../themes';

type Glyph = { d: string; advance: number; bbox: [number, number, number, number] };
const G = glyphs as unknown as Record<string, Glyph>;
const geoCache = new Map<string, THREE.ExtrudeGeometry>();

/** Extruded Fraunces glyph, centred on its bounding box, 1 unit tall (cap height). */
export const glyphGeometry = (ch: string) => {
  const hit = geoCache.get(ch);
  if (hit) return hit;
  const g = G[ch];
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${g.d}"/></svg>`);
  const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
  const [x1, y1, x2, y2] = g.bbox;
  const h = y2 - y1;
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.3 * h, bevelEnabled: true, bevelThickness: 0.06 * h, bevelSize: 0.028 * h, bevelSegments: 8, curveSegments: 22 });
  geo.translate(-(x1 + x2) / 2, -(y1 + y2) / 2, 0);
  geo.scale(1 / h, 1 / h, 1 / h);
  geo.computeVertexNormals();
  geoCache.set(ch, geo);
  return geo;
};
export const glyphAspect = (ch: string) => { const [x1, y1, x2, y2] = G[ch].bbox; return (x2 - x1) / (y2 - y1); };

// Camera: 30° vertical FOV at z = 12. One world unit ≈ 168 px at the paper plane (z = 0).
const FOV = 30, CAM_Z = 12;
export const PX = H / (2 * CAM_Z * Math.tan((FOV / 2) * Math.PI / 180));
export const toWorld = (px: number, py: number) => [(px - W / 2) / PX, (H / 2 - py) / PX] as const;

export type Tile = { ch: string; color: string; x: number; y: number; heightPx: number; lift: number; rotZ: number; rotX?: number; rotY?: number; opacity: number; scale?: number };

const TileMesh: React.FC<{ tile: Tile }> = ({ tile }) => {
  const geo = useMemo(() => glyphGeometry(tile.ch), [tile.ch]);
  const [wx, wy] = toWorld(tile.x, tile.y);
  const s = (tile.heightPx / PX) * (tile.scale ?? 1);
  return (
    <group position={[wx, wy, 0.06 + tile.lift]} rotation={[tile.rotX ?? 0, tile.rotY ?? 0, tile.rotZ]} scale={[s, s, s]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshPhysicalMaterial color={tile.color} roughness={0.58} metalness={0} sheen={0.6} sheenRoughness={0.8} sheenColor={theme().three.sheenColor} clearcoat={0.08} transparent opacity={tile.opacity} />
      </mesh>
    </group>
  );
};

/** Moves the camera every frame (the Canvas camera prop is only read once, at creation). */
const CameraRig: React.FC<{ drift: number }> = ({ drift }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(drift * 0.9, -0.25 + drift * 0.2, CAM_Z);
    camera.lookAt(drift * 0.25, 0, 0);
    camera.updateMatrixWorld();
  }, [camera, drift]);
  return null;
};

/** Transparent WebGL layer: soft-lit extruded letters casting real shadows onto an invisible paper plane. */
export const Letters3D: React.FC<{ tiles: Tile[]; camDrift: number; shadowScale?: number; children?: React.ReactNode }> = ({ tiles, camDrift, shadowScale = 1, children }) => {
  const L = theme().three;
  return (
  <ThreeCanvas width={W} height={H} shadows="soft" flat linear={false} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
    camera={{ fov: FOV, position: [camDrift * 0.5, -0.25 + camDrift * 0.12, CAM_Z], near: 0.1, far: 100 }}
    style={{ position: 'absolute', inset: 0 }}>
    <ambientLight intensity={L.ambient} color={L.ambientColor} />
    <hemisphereLight args={L.hemi} />
    <directionalLight position={[-4.5, 6, 9]} intensity={L.key} color={L.keyColor} castShadow
      shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004} shadow-radius={8}
      shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-near={1} shadow-camera-far={30} />
    <directionalLight position={[5, -2, 6]} intensity={L.fill} color={L.fillColor} />
    {L.rim > 0 && <directionalLight position={[4, 6, -1.5]} intensity={L.rim} color={L.rimColor} />}
    <mesh position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 24]} />
      <shadowMaterial color={L.shadowColor} opacity={L.shadowOpacity * shadowScale} transparent />
    </mesh>
    {tiles.map((tile, i) => <TileMesh key={i} tile={tile} />)}
    {children}
    <CameraRig drift={camDrift} />
  </ThreeCanvas>
  );
};
