import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Letters3D, PX, toWorld } from './Letter3D';
import { Word } from './Word';
import { Mark } from './Mark';
import { OBJECTS } from '../objects/Objects';
import { OBJECTS_3D, entrance3D } from '../objects/Objects3D';
import { settle, bump, clamp01, lerp, easeInOut, easeOut } from '../anim';
import { theme } from '../themes';

export type LetterSceneData = {
  id: string; letter: string; word: string; color: string; object: string; index: number;
  voice: { atS: number }; wordAtS: number; motionAtS: number; motionLenS: number; durS: number; exitS: number;
};

// Layout (1920×1080): letter + word on the left, object on the right. The paper is drawn once, outside the scenes.
const LETTER = { x: 560, y: 420, h: 450 };
const WORD_Y = 730;
const OBJ = { x: 1335, y: 520, size: 660 };
const OBJ_R = 245; // 3D objects: half-height in px

export const LetterScene: React.FC<{ s: LetterSceneData }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const th = theme();
  const color = th.letterColor(s.color);
  const O = th.object;

  // Exit: the last `exitS` seconds, everything lifts away and fades; nothing overlaps the next scene.
  const exitAt = s.durS - s.exitS;
  const ex = easeInOut(clamp01((t - exitAt) / s.exitS));
  // Slow camera pan through the whole scene, so parallax reveals the depth (light stays fixed in world space).
  const pan = lerp(-0.55, 0.55, easeInOut(t / s.durS));

  // Letter: tilts down onto the page from a lifted, leaning pose; its shadow tightens as it lands.
  const land = settle(t, 0.05, 1.25);
  const say = bump(t, s.voice.atS - 0.05, 0.6);
  const tile = {
    ch: s.letter, color, x: LETTER.x, y: LETTER.y, heightPx: LETTER.h,
    lift: lerp(2.1, 0, land) + 0.28 * say + 1.6 * ex,
    rotX: lerp(0.62, 0, land) + 0.03 * Math.sin(t * 0.45 + 1),
    rotY: lerp(-0.16, 0.16, easeInOut(t / s.durS)),
    rotZ: lerp(-0.08, 0, land) + 0.01 * Math.sin(t * 0.5),
    opacity: clamp01(t / 0.35) * (1 - ex),
  };

  const mt = t - s.motionAtS;
  const spec3 = OBJECTS_3D[s.object];
  const spec2 = OBJECTS[s.object];

  // 3D object (apple, egg, orange, pear, star, moon, yarn)
  let obj3D: React.ReactNode = null;
  if (spec3) {
    const raw = clamp01((t - 0.3) / 1.0);
    const p = settle(t, 0.3, 1.3);
    const enter = spec3.entrance === 'roll' ? easeOut(raw) : p;
    const E = entrance3D(spec3.entrance, p, raw);
    const [wx, wy] = toWorld(OBJ.x, OBJ.y);
    const R = (OBJ_R / PX) * spec3.size;
    const Obj = spec3.C;
    obj3D = (
      <group position={[wx, wy + E.y * R, R * 0.8 + (E.z + 1.2 * ex) * R]} scale={[R * E.s, R * E.s, R * 0.8 * E.s]}>
        <Obj t={t} mt={mt} ml={s.motionLenS} enter={enter} op={E.op * (1 - ex)} />
      </group>
    );
  }

  // 2D object with an arrival of its own character and three parallax layers (pool, contact shadow, object)
  let obj2D: React.ReactNode = null;
  if (!spec3 && spec2) {
    const Obj = spec2.C;
    const k = spec2.scale ?? 1;
    const a = settle(t, 0.3, 1.3);
    const raw = clamp01((t - 0.3) / 1.0);
    let dx = 0, dy = 0, sc = 1, op = clamp01((t - 0.3) / 0.5);
    if (spec2.entrance === 'grow') sc = lerp(0.9, 1, a);
    if (spec2.entrance === 'slide') { dx = lerp(190, 0, a); op = clamp01((t - 0.3) / 0.35); }
    if (spec2.entrance === 'float') { dy = lerp(-130, 0, easeOut(raw)); sc = lerp(0.95, 1, a); }
    op *= 1 - ex;
    const float = spec2.float ? 7 * Math.sin(t * 0.85) : 0;
    const breathe = 1 + 0.006 * Math.sin(t * 1.1);
    const lift = -34 * ex;
    const size = OBJ.size * k;
    const shadowOp = (spec2.float ? O.ground.floatOpacity : O.ground.opacity) * op * (spec2.entrance === 'float' ? clamp01(raw * 1.5) : 1);
    obj2D = (
      <>
        {/* layer 2: contact shadow (moves less than the object) */}
        <svg width={size} height={size} viewBox="0 0 400 400" style={{ position: 'absolute', left: OBJ.x - size / 2 - pan * 10 + dx * 0.9, top: OBJ.y - size / 2, overflow: 'visible' }}>
          <defs><filter id="softShadow" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="9" /></filter></defs>
          <ellipse cx="200" cy={spec2.shadowY + (spec2.float ? 26 : 4)} rx={spec2.shadowRx * (spec2.float ? 1.05 - float / 140 : 1) * sc} ry={spec2.float ? 14 : 16} fill={O.ground.color} opacity={shadowOp} filter="url(#softShadow)" />
        </svg>
        {/* layer 3: the object, tilted slightly with the camera so it sits in the same space as the 3D letter */}
        <div style={{ position: 'absolute', left: OBJ.x - size / 2 - pan * 26 + dx, top: OBJ.y - size / 2 + dy + lift, width: size, height: size, perspective: 1600, opacity: op, filter: O.cssFilter }}>
          <svg width={size} height={size} viewBox="0 0 400 400" style={{ overflow: 'visible', transform: `rotateY(${(-pan * 7).toFixed(2)}deg) rotateX(${(2 * Math.sin(t * 0.3)).toFixed(2)}deg)` }}>
            <defs>
              <filter id="clay" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b" />
                <feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1" lightingColor="#fff" result="l"><feDistantLight azimuth="225" elevation="50" /></feDiffuseLighting>
                <feComponentTransfer in="l" result="l2"><feFuncR type="linear" slope="1.3" /><feFuncG type="linear" slope="1.3" /><feFuncB type="linear" slope="1.3" /></feComponentTransfer>
                <feComposite in="l2" in2="SourceAlpha" operator="in" result="l3" />
                <feBlend in="SourceGraphic" in2="l3" mode="multiply" result="lit" />
                <feSpecularLighting in="b" surfaceScale="5" specularConstant={O.specular} specularExponent="18" lightingColor="#fff6e6" result="sp"><feDistantLight azimuth="225" elevation="50" /></feSpecularLighting>
                <feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2" />
                <feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3="0.5" k4="0" result="final" />
                <feGaussianBlur in="SourceAlpha" stdDeviation={O.drop.blur} result="sb" />
                <feOffset in="sb" dx={O.drop.dx} dy={O.drop.dy} result="so" />
                <feComponentTransfer in="so" result="so2"><feFuncA type="linear" slope={O.drop.opacity} /></feComponentTransfer>
                <feFlood floodColor={O.drop.color} result="sc" /><feComposite in="sc" in2="so2" operator="in" result="shadow" />
                <feMerge><feMergeNode in="shadow" /><feMergeNode in="final" /></feMerge>
              </filter>
            </defs>
            <g filter="url(#clay)" transform={`translate(200 ${200 + float}) scale(${(sc * breathe).toFixed(4)}) translate(-200 -200)`}>
              <Obj t={t} mt={mt} ml={s.motionLenS} />
            </g>
          </svg>
        </div>
      </>
    );
  }

  const objIn = clamp01((t - 0.3) / 0.6) * (1 - ex);
  return (
    <AbsoluteFill>
      {/* layer 1: a faint, steady pool of light under the object (moves least) */}
      <div style={{ position: 'absolute', left: OBJ.x - 360 - pan * 6, top: OBJ.y - 120, width: 720, height: 520, borderRadius: '50%', background: O.disc(s.color), opacity: objIn }} />
      <Letters3D tiles={[tile]} camDrift={pan} shadowScale={clamp01(t / 0.4) * (1 - ex)}>{obj3D}</Letters3D>
      <Word word={s.word} color={color} t={t} at={s.wordAtS} x={LETTER.x} y={WORD_Y} fade={1 - ex} />
      {obj2D}
      <Mark />
    </AbsoluteFill>
  );
};
