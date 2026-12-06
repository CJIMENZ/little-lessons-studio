import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Paper } from './Paper';
import { Letters3D } from './Letter3D';
import { Word } from './Word';
import { Mark } from './Mark';
import { OBJECTS } from '../objects/Objects';
import { settle, bump, clamp01, lerp } from '../anim';

export type LetterSceneData = {
  id: string; letter: string; word: string; color: string; object: string; index: number;
  voice: { atS: number }; wordAtS: number; motionAtS: number; motionLenS: number;
};

// Layout (1920×1080): letter + word on the left, object on the right.
const LETTER = { x: 560, y: 430, h: 470 };
const WORD_Y = 735;
const OBJ = { x: 1335, y: 520, size: 660 };

export const LetterScene: React.FC<{ s: LetterSceneData }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const drift = Math.sin(t * 0.28 + s.index * 1.3);

  // Letter: set down gently onto the page, then a small lift-and-settle when its name is spoken.
  const land = settle(t, 0.05, 1.25);
  const say = bump(t, s.voice.atS - 0.05, 0.55);
  const tile = {
    ch: s.letter, color: s.color, x: LETTER.x, y: LETTER.y, heightPx: LETTER.h,
    lift: lerp(2.4, 0, land) + 0.22 * say,
    rotZ: lerp(-0.12, 0, land) + 0.012 * Math.sin(t * 0.5),
    rotX: 0.035 * Math.sin(t * 0.45 + 1),
    rotY: 0.06 * Math.sin(t * 0.37),
    opacity: clamp01(t / 0.45),
  };

  // Object: appears softly, then its one signature motion.
  const spec = OBJECTS[s.object];
  const Obj = spec.C;
  const appear = settle(t, 0.45, 1.3);
  const objOpacity = clamp01((t - 0.4) / 0.6);
  const float = spec.float ? 7 * Math.sin(t * 0.85) : 0;
  const breathe = 1 + 0.006 * Math.sin(t * 1.1);
  const scale = lerp(0.84, 1, appear) * breathe;
  const mt = t - s.motionAtS;

  return (
    <AbsoluteFill>
      <Paper t={t} tint={s.color} drift={drift} />
      <div style={{ position: 'absolute', left: OBJ.x - 330, top: OBJ.y - 330, width: 660, height: 660, borderRadius: '50%', background: `radial-gradient(circle, ${s.color}22 0%, ${s.color}10 45%, transparent 70%)`, opacity: objOpacity, transform: `translateX(${-drift * 6}px)` }} />
      <Letters3D tiles={[tile]} camDrift={drift * 0.35} />
      <Word word={s.word} color={s.color} t={t} at={s.wordAtS} x={LETTER.x} y={WORD_Y} />
      <svg width={OBJ.size} height={OBJ.size} viewBox="0 0 400 400" style={{ position: 'absolute', left: OBJ.x - OBJ.size / 2 - drift * 10, top: OBJ.y - OBJ.size / 2, overflow: 'visible', opacity: objOpacity }}>
        <defs>
          <filter id="softShadow" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="9" /></filter>
          {/* "clay" relief: lights the object's own silhouette from the upper left, like the 3D letter, plus a soft drop shadow */}
          <filter id="clay" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b" />
            <feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1" lightingColor="#fff" result="l"><feDistantLight azimuth="225" elevation="50" /></feDiffuseLighting>
            <feComponentTransfer in="l" result="l2"><feFuncR type="linear" slope="1.3" /><feFuncG type="linear" slope="1.3" /><feFuncB type="linear" slope="1.3" /></feComponentTransfer>
            <feComposite in="l2" in2="SourceAlpha" operator="in" result="l3" />
            <feBlend in="SourceGraphic" in2="l3" mode="multiply" result="lit" />
            <feSpecularLighting in="b" surfaceScale="5" specularConstant="0.35" specularExponent="18" lightingColor="#fff6e6" result="sp"><feDistantLight azimuth="225" elevation="50" /></feSpecularLighting>
            <feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2" />
            <feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3="0.5" k4="0" result="final" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="sb" />
            <feOffset in="sb" dx="9" dy="13" result="so" />
            <feComponentTransfer in="so" result="so2"><feFuncA type="linear" slope="0.16" /></feComponentTransfer>
            <feFlood floodColor="#5a3d2a" result="sc" /><feComposite in="sc" in2="so2" operator="in" result="shadow" />
            <feMerge><feMergeNode in="shadow" /><feMergeNode in="final" /></feMerge>
          </filter>
        </defs>
        <ellipse cx="200" cy={spec.shadowY + (spec.float ? 26 : 4)} rx={spec.shadowRx * (spec.float ? 1.05 - float / 140 : 1)} ry={spec.float ? 14 : 16} fill="#5a3d2a" opacity={spec.float ? 0.09 : 0.17} filter="url(#softShadow)" />
        <g filter="url(#clay)" transform={`translate(200 ${200 + float + (1 - appear) * 26}) scale(${scale.toFixed(4)}) translate(-200 -200)`}>
          <Obj t={t} mt={mt} ml={s.motionLenS} />
        </g>
      </svg>
      <Mark />
    </AbsoluteFill>
  );
};
