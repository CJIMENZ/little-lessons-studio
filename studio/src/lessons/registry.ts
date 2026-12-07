import React from 'react';
import { StageProps } from './kit';
import { Timeline } from '../Lesson';
import { LL03Stage } from './LL03Stage';
import { LL04Stage } from './LL04Stage';
import { LL05Stage } from './LL05Stage';
import { LL06Stage } from './LL06Stage';
import { LL07Stage } from './LL07Stage';
import { LL08Stage } from './LL08Stage';
import { LL09Stage } from './LL09Stage';
import ll03 from '../data/ll03-timeline.json';
import ll04 from '../data/ll04-timeline.json';
import ll05 from '../data/ll05-timeline.json';
import ll06 from '../data/ll06-timeline.json';
import ll07 from '../data/ll07-timeline.json';
import ll08 from '../data/ll08-timeline.json';
import ll09 from '../data/ll09-timeline.json';

/** Every remade lesson: its measured timeline and its stage. */
export const LESSON_REGISTRY: Record<string, { tl: Timeline; Stage: React.FC<StageProps> }> = {
  LL03: { tl: ll03 as unknown as Timeline, Stage: LL03Stage },
  LL04: { tl: ll04 as unknown as Timeline, Stage: LL04Stage },
  LL05: { tl: ll05 as unknown as Timeline, Stage: LL05Stage },
  LL06: { tl: ll06 as unknown as Timeline, Stage: LL06Stage },
  LL07: { tl: ll07 as unknown as Timeline, Stage: LL07Stage },
  LL08: { tl: ll08 as unknown as Timeline, Stage: LL08Stage },
  LL09: { tl: ll09 as unknown as Timeline, Stage: LL09Stage },
};
