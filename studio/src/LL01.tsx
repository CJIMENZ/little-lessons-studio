import React from 'react';
import { AbsoluteFill, Audio, Sequence, Series, staticFile, useCurrentFrame } from 'remotion';
import { Paper } from './components/Paper';
import timeline from './data/timeline.json';
import { LetterScene, LetterSceneData } from './components/LetterScene';
import { TitleCard, EndCard } from './components/Cards';
import { ensureFonts } from './fonts';
import { setTheme, theme, ThemeName } from './themes';

type Scene = (typeof timeline.scenes)[number] & Partial<LetterSceneData> & { sfx?: { name: string; atS: number } | null };
const scenes = timeline.scenes as Scene[];
const fps = timeline.fps;

/** LL01 Letters A–Z, v2. Picture only at render time (--muted); audio here is for Studio preview. The mastered stems come from scripts/mix.mjs. */
export const LL01: React.FC<{ withAudio?: boolean; theme?: ThemeName }> = ({ withAudio = true, theme: themeName = 'light' }) => {
  setTheme(themeName); // one theme per render; every component reads its tokens from here
  ensureFonts();
  const frame = useCurrentFrame();
  let letterIndex = 0;
  return (
    <AbsoluteFill style={{ background: theme().paper }}>
      {/* one steady page for the whole episode; scenes play back to back and never overlap */}
      <Paper t={frame / fps} tint="#E9C9A0" drift={0} />
      <Series>
        {scenes.map((s) => {
          const node = s.kind === 'title' ? <TitleCard durS={s.durS} exitS={(s as { exitS?: number }).exitS ?? 0.5} /> : s.kind === 'end' ? <EndCard durS={s.durS} /> : <LetterScene s={{ ...(s as unknown as LetterSceneData), index: letterIndex++ }} />;
          return <Series.Sequence key={s.id} durationInFrames={s.durF}>{node}</Series.Sequence>;
        })}
      </Series>
      {withAudio && scenes.map((s) => (
        <React.Fragment key={`a-${s.id}`}>
          <Sequence from={s.absStartF + Math.round(s.voice.atS * fps)} layout="none"><Audio src={staticFile(s.voice.wav.replace(/^public\//, ''))} /></Sequence>
          {s.sfx && <Sequence from={s.absStartF + Math.round(s.sfx.atS * fps)} layout="none"><Audio src={staticFile(`audio/sfx/${s.sfx.name}.wav`)} volume={0.5} /></Sequence>}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
