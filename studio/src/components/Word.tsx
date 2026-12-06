import React from 'react';
import { SERIF } from '../fonts';
import { INK } from '../theme';
import { easeOut, clamp01 } from '../anim';

/** The spoken word, first letter tinted to match the big letter. Rises in gently as it is spoken. */
export const Word: React.FC<{ word: string; color: string; t: number; at: number; x: number; y: number; size?: number }> = ({ word, color, t, at, x, y, size = 132 }) => {
  const p = easeOut((t - at) / 0.7);
  const fontSize = word.length > 7 ? size * 0.86 : size;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 22}px)`, opacity: clamp01(p * 1.4), fontFamily: SERIF, fontWeight: 600, fontSize, letterSpacing: 1, color: INK, whiteSpace: 'nowrap', lineHeight: 1 }}>
      <span style={{ color }}>{word[0]}</span>{word.slice(1)}
    </div>
  );
};
