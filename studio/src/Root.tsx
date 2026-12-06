import React from 'react';
import { Composition } from 'remotion';
import timeline from './data/timeline.json';
import { LL01 } from './LL01';
import { LL02 } from './LL02';
import ll02 from './data/ll02-timeline.json';

export const Root: React.FC = () => (
  <>
  <Composition id="LL01" component={LL01} durationInFrames={timeline.totalF} fps={timeline.fps} width={1920} height={1080} defaultProps={{ withAudio: true, theme: 'light' as const }} />
  <Composition id="LL02" component={LL02} durationInFrames={ll02.totalF} fps={ll02.fps} width={1920} height={1080} defaultProps={{ withAudio: true, theme: 'light' as const }} />
  </>
);
