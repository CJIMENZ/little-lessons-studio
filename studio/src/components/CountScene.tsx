import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Letters3D, Tile } from './Letter3D';
import { Word } from './Word';
import { Mark } from './Mark';
import { COUNT_OBJECTS } from '../objects/CountObjects';
import { settle, bump, clamp01, lerp, easeInOut, easeOut } from '../anim';
import { theme } from '../themes';
import { SERIF } from '../fonts';

export type CountSceneData = {
  id: string; n: number; object: string; color: string; word: string;
  voice: { atS: number; offset: number }; counts: { k: number; hitS: number }[]; durS: number; exitS: number;
};

const NUM = { x: 520, y: 400, h: 400 };
const AREA = { x: 1330, y: 500, w: 860, h: 640 };

/** LL02 scene: a 3D numeral for the group, the spoken group word, then N pictures counted one by one. */
export const CountScene: React.FC<{ s: CountSceneData }> = ({ s }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const th = theme();
  const color = th.letterColor(s.color);
  const ex = easeInOut(clamp01((t - (s.durS - s.exitS)) / s.exitS));
  const pan = lerp(-0.45, 0.45, easeInOut(t / s.durS));
  const land = settle(t, 0.05, 1.2);
  const say = bump(t, s.voice.atS - 0.05, 0.6);
  const digits = String(s.n).split('');
  const h = digits.length > 1 ? NUM.h * 0.82 : NUM.h;
  const gap = h * 0.74;
  const tiles: Tile[] = digits.map((ch, i) => ({
    ch, color, x: NUM.x + (i - (digits.length - 1) / 2) * gap, y: NUM.y, heightPx: h,
    lift: lerp(2.0, 0, land) + 0.25 * say + 1.5 * ex, rotX: lerp(0.6, 0, land), rotY: lerp(-0.14, 0.14, easeInOut(t / s.durS)), rotZ: lerp(-0.08, 0, land),
    opacity: clamp01(t / 0.35) * (1 - ex),
  }));

  // layout: one row up to 5, two rows above that
  const rows = s.n <= 5 ? [s.n] : [5, s.n - 5];
  const cell = Math.min(s.n <= 3 ? 250 : 200, AREA.w / Math.max(...rows) - 14);
  const Obj = COUNT_OBJECTS[s.object];
  const items: React.ReactNode[] = [];
  let k = 0;
  rows.forEach((count, r) => {
    const y = AREA.y + (rows.length === 1 ? 0 : (r === 0 ? -1 : 1) * (cell * 0.62));
    for (let c = 0; c < count; c++) {
      k++;
      const x = AREA.x + (c - (count - 1) / 2) * (cell + 14);
      const appearAt = 0.35 + (k - 1) * 0.06;
      const a = settle(t, appearAt, 1.0);
      const hit = s.counts[k - 1]?.hitS ?? 999;
      const hop = bump(t, hit - 0.05, 0.5);
      const counted = t >= hit - 0.05;
      const badge = easeOut(clamp01((t - (hit - 0.05)) / 0.35));
      items.push(
        <div key={k} style={{ position: 'absolute', left: x - cell / 2, top: y - cell / 2 - 26 * hop - 30 * ex, width: cell, height: cell, opacity: clamp01((t - appearAt) / 0.35) * (1 - ex), transform: `scale(${(lerp(0.85, 1, a) * (1 + 0.08 * hop)).toFixed(4)})`, filter: th.object.cssFilter }}>
          <svg width={cell} height={cell} viewBox="0 0 400 400" style={{ overflow: 'visible' }}>
            <ellipse cx="200" cy="372" rx="120" ry="16" fill={th.object.ground.color} opacity={th.object.ground.opacity * (1 - 0.5 * hop)} />
            <g>{Obj ? <Obj /> : null}</g>
          </svg>
          {counted && (
            <div style={{ position: 'absolute', left: '50%', top: -cell * 0.18, transform: `translate(-50%, ${(1 - badge) * 10}px) scale(${(0.7 + 0.3 * badge).toFixed(3)})`, opacity: badge, width: 54, height: 54, borderRadius: 27, background: color, color: th.name === 'dark' ? '#1b1510' : '#FFF8EC', fontFamily: SERIF, fontWeight: 600, fontSize: 32, lineHeight: '54px', textAlign: 'center', boxShadow: '0 3px 8px rgba(60,40,25,0.18)' }}>{k}</div>
          )}
        </div>,
      );
    }
  });

  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: AREA.x - AREA.w / 2 - 40 - pan * 6, top: AREA.y - 300, width: AREA.w + 80, height: 640, borderRadius: '50%', background: th.object.disc(s.color), opacity: clamp01((t - 0.3) / 0.6) * (1 - ex) }} />
      <Letters3D tiles={tiles} camDrift={pan} shadowScale={clamp01(t / 0.4) * (1 - ex)} />
      <Word word={s.word} color={color} t={t} at={s.voice.atS + 0.25} x={NUM.x} y={NUM.y + NUM.h / 2 + 70} size={110} fade={1 - ex} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${-pan * 20}px)` }}>{items}</div>
      <Mark />
    </AbsoluteFill>
  );
};
