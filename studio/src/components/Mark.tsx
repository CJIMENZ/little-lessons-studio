import React from 'react';
import { SERIF } from '../fonts';
import { theme } from '../themes';

export const Mark: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{ position: 'absolute', left: 64, top: 52, fontFamily: SERIF, fontWeight: 600, fontSize: 30, color: theme().muted, letterSpacing: 0.5, opacity }}>
    Little Lessons
    <div style={{ width: 54, height: 3, borderRadius: 2, background: theme().muted, opacity: 0.5, marginTop: 8 }} />
  </div>
);
