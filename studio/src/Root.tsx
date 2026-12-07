import React from 'react';
import { Composition } from 'remotion';
import timeline from './data/timeline.json';
import { LL01 } from './LL01';
import { LL02 } from './LL02';
import ll02 from './data/ll02-timeline.json';
import { Lesson } from './Lesson';
import { LESSON_REGISTRY } from './lessons/registry';
import { ThemeName } from './themes';

const lessonComponents = Object.fromEntries(Object.entries(LESSON_REGISTRY).map(([ep, { tl, Stage }]) => {
  const C: React.FC<{ withAudio?: boolean; theme?: ThemeName }> = (p) => <Lesson tl={tl} Stage={Stage} {...p} />;
  C.displayName = ep;
  return [ep, C];
}));

export const Root: React.FC = () => (
  <>
  <Composition id="LL01" component={LL01} durationInFrames={timeline.totalF} fps={timeline.fps} width={1920} height={1080} defaultProps={{ withAudio: true, theme: 'light' as const }} />
  <Composition id="LL02" component={LL02} durationInFrames={ll02.totalF} fps={ll02.fps} width={1920} height={1080} defaultProps={{ withAudio: true, theme: 'light' as const }} />
  {Object.entries(LESSON_REGISTRY).map(([ep, { tl }]) => (
    <Composition key={ep} id={ep} component={lessonComponents[ep]} durationInFrames={tl.totalF} fps={tl.fps} width={1920} height={1080} defaultProps={{ withAudio: true, theme: 'light' as const }} />
  ))}
  </>
);
