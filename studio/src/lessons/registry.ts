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
import { LL10Stage } from './LL10Stage';
import { LL11Stage } from './LL11Stage';
import { LL12Stage } from './LL12Stage';
import { LL13Stage } from './LL13Stage';
import { LL14Stage } from './LL14Stage';
import { LL15Stage } from './LL15Stage';
import { LL16Stage } from './LL16Stage';
import { LL17Stage } from './LL17Stage';
import { LL18Stage } from './LL18Stage';
import { LL19Stage } from './LL19Stage';
import { LL20Stage } from './LL20Stage';
import ll03 from '../data/ll03-timeline.json';
import ll04 from '../data/ll04-timeline.json';
import ll05 from '../data/ll05-timeline.json';
import ll06 from '../data/ll06-timeline.json';
import ll07 from '../data/ll07-timeline.json';
import ll08 from '../data/ll08-timeline.json';
import ll09 from '../data/ll09-timeline.json';
import ll10 from '../data/ll10-timeline.json';
import ll11 from '../data/ll11-timeline.json';
import ll12 from '../data/ll12-timeline.json';
import ll13 from '../data/ll13-timeline.json';
import ll14 from '../data/ll14-timeline.json';
import ll15 from '../data/ll15-timeline.json';
import ll16 from '../data/ll16-timeline.json';
import ll17 from '../data/ll17-timeline.json';
import ll18 from '../data/ll18-timeline.json';
import ll19 from '../data/ll19-timeline.json';
import ll20 from '../data/ll20-timeline.json';

/** Every remade lesson: its measured timeline and its stage. */
export const LESSON_REGISTRY: Record<string, { tl: Timeline; Stage: React.FC<StageProps> }> = {
  LL03: { tl: ll03 as unknown as Timeline, Stage: LL03Stage },
  LL04: { tl: ll04 as unknown as Timeline, Stage: LL04Stage },
  LL05: { tl: ll05 as unknown as Timeline, Stage: LL05Stage },
  LL06: { tl: ll06 as unknown as Timeline, Stage: LL06Stage },
  LL07: { tl: ll07 as unknown as Timeline, Stage: LL07Stage },
  LL08: { tl: ll08 as unknown as Timeline, Stage: LL08Stage },
  LL09: { tl: ll09 as unknown as Timeline, Stage: LL09Stage },
  LL10: { tl: ll10 as unknown as Timeline, Stage: LL10Stage },
  LL11: { tl: ll11 as unknown as Timeline, Stage: LL11Stage },
  LL12: { tl: ll12 as unknown as Timeline, Stage: LL12Stage },
  LL13: { tl: ll13 as unknown as Timeline, Stage: LL13Stage },
  LL14: { tl: ll14 as unknown as Timeline, Stage: LL14Stage },
  LL15: { tl: ll15 as unknown as Timeline, Stage: LL15Stage },
  LL16: { tl: ll16 as unknown as Timeline, Stage: LL16Stage },
  LL17: { tl: ll17 as unknown as Timeline, Stage: LL17Stage },
  LL18: { tl: ll18 as unknown as Timeline, Stage: LL18Stage },
  LL19: { tl: ll19 as unknown as Timeline, Stage: LL19Stage },
  LL20: { tl: ll20 as unknown as Timeline, Stage: LL20Stage },
};
