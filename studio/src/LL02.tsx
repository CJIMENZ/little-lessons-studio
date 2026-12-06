import React from 'react';
import { AbsoluteFill, Audio, Sequence, Series, staticFile, useCurrentFrame } from 'remotion';
import { Paper } from './components/Paper';
import timeline from './data/ll02-timeline.json';
import { CountScene, CountSceneData } from './components/CountScene';
import { TitleCard, EndCard } from './components/Cards';
import { ensureFonts } from './fonts';
import { setTheme, theme, ThemeName } from './themes';

type Scene = (typeof timeline.scenes)[number];
const scenes = timeline.scenes as Scene[];
const fps = timeline.fps;

/** LL02 Count up and back. Same template, paper, themes and render path as LL01. */
export const LL02: React.FC<{ withAudio?: boolean; theme?: ThemeName }> = ({ withAudio = true, theme: themeName = 'light' }) => {
  setTheme(themeName);
  ensureFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: theme().paper }}>
      <Paper t={frame / fps} tint="#E9C9A0" drift={0} />
      <Series>
        {scenes.map((s) => (
          <Series.Sequence key={s.id} durationInFrames={s.durF}>
            {s.kind === 'title' ? <TitleCard durS={s.durS} exitS={s.exitS} chars={['1', '2', '3']} title="Count up and back" />
              : s.kind === 'end' ? <EndCard durS={s.durS} left="1" right="10" />
              : <CountScene s={s as unknown as CountSceneData} />}
          </Series.Sequence>
        ))}
      </Series>
      {withAudio && scenes.flatMap((s) => [s.voice, ...((s as { counts?: { voice: typeof s.voice }[] }).counts ?? []).map((c) => c.voice)].map((v, i) => (
        <Sequence key={`${s.id}-${i}`} from={s.absStartF + Math.round(v.atS * fps)} layout="none"><Audio src={staticFile(v.wav.replace(/^public\//, ''))} /></Sequence>
      )))}
    </AbsoluteFill>
  );
};
