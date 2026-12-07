import React from 'react';
import { AbsoluteFill, Audio, Sequence, Series, staticFile, useCurrentFrame } from 'remotion';
import { Paper } from './components/Paper';
import { TitleCard, EndCard } from './components/Cards';
import { StageScene, StageData } from './lessons/StageScene';
import { StageProps } from './lessons/kit';
import { ensureFonts } from './fonts';
import { setTheme, theme, ThemeName } from './themes';

type V = { wav: string; atS: number };
type Scene = { kind: string; id: string; durF: number; absStartF: number; durS: number; exitS: number; voice?: V; lines?: { voice: V }[]; chars?: string[]; colors?: string[]; title?: string };
export type Timeline = { fps: number; totalF: number; scenes: Scene[] };

/** LL03+ lessons: title card, one continuous 3D stage, end card. Same paper, themes and render path as LL01/LL02. */
export const Lesson: React.FC<{ tl: Timeline; Stage: React.FC<StageProps>; withAudio?: boolean; theme?: ThemeName }> = ({ tl, Stage, withAudio = true, theme: themeName = 'light' }) => {
  setTheme(themeName);
  ensureFonts();
  const frame = useCurrentFrame();
  const fps = tl.fps;
  return (
    <AbsoluteFill style={{ background: theme().paper }}>
      <Paper t={frame / fps} tint="#E9C9A0" drift={0} />
      <Series>
        {tl.scenes.map((s) => (
          <Series.Sequence key={s.id} durationInFrames={s.durF}>
            {s.kind === 'title' ? <TitleCard durS={s.durS} exitS={s.exitS} chars={s.chars} colors={s.colors} title={s.title} />
              : s.kind === 'end' ? <EndCard durS={s.durS} chars={s.chars} colors={s.colors} />
              : <StageScene s={s as unknown as StageData} Stage={Stage} />}
          </Series.Sequence>
        ))}
      </Series>
      {withAudio && tl.scenes.flatMap((s) => [s.voice, ...(s.lines ?? []).map((l) => l.voice)].filter((v): v is V => !!v).map((v, i) => (
        <Sequence key={`${s.id}-${i}`} from={s.absStartF + Math.round(v.atS * fps)} layout="none"><Audio src={staticFile(v.wav.replace(/^public\//, ''))} /></Sequence>
      )))}
    </AbsoluteFill>
  );
};
