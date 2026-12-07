import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Letters3D } from '../components/Letter3D';
import { Word } from '../components/Word';
import { Mark } from '../components/Mark';
import { clamp01, easeInOut, lerp } from '../anim';
import { theme } from '../themes';
import { Beat, StageProps } from './kit';

export type StageData = { id: string; lines: Beat[]; durS: number; exitS: number };

/** One continuous stage for a whole lesson: the 3D actors, the key word under them, the quiet mark. */
export const StageScene: React.FC<{ s: StageData; Stage: React.FC<StageProps> & { wordY?: number } }> = ({ s, Stage }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const th = theme();
  const ex = easeInOut(clamp01((t - (s.durS - s.exitS)) / s.exitS));
  const pan = lerp(-0.3, 0.3, easeInOut(t / s.durS));
  // the key word of the current line rises in as it is spoken and leaves before the next line
  const cur = [...s.lines].reverse().find((l) => t >= l.speakS - 0.1);
  const w = cur?.word;
  const wOut = cur ? clamp01((cur.endS - 0.15 - t) / 0.45) : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 260 - pan * 8, top: 120, width: 1400, height: 760, borderRadius: '50%', background: th.object.disc('#E9C9A0'), opacity: clamp01(t / 0.8) * (1 - ex) }} />
      <Letters3D tiles={[]} camDrift={pan} shadowScale={clamp01(t / 0.4) * (1 - ex)}>
        <Stage t={t} b={s.lines} durS={s.durS} op={1 - ex} />
      </Letters3D>
      {w && cur && <Word key={cur.i} word={w.text} color={th.letterColor(w.color)} t={t} at={cur.speakS + 0.1} x={960} y={Stage.wordY ?? 880} size={104} fade={wOut * (1 - ex)} />}
      <Mark />
    </AbsoluteFill>
  );
};
