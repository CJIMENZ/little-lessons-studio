// Small counting pictures for LL02 (SVG, 400×400 viewBox). Reuses the LL01 drawings where they exist
// and adds a car and a puppy. Each is drawn at rest; the counting hop is applied by CountScene.
import React from 'react';
import { C } from '../theme';
import { OBJECTS, DRAWINGS_2D } from './Objects';

const Car: React.FC = () => (
  <g transform="translate(0 30)">
    <path d="M70 230 C70 190 100 180 130 178 L160 128 C168 114 182 108 198 108 L262 108 C280 108 292 118 300 132 L326 180 C350 186 352 200 352 230 Z" fill={C.teal} />
    <path d="M176 134 C180 126 188 122 198 122 L226 122 L226 176 L150 176 Z" fill={C.cream} />
    <path d="M240 122 L262 122 C272 122 280 128 286 138 L306 176 L240 176 Z" fill={C.cream} />
    <rect x="64" y="222" width="292" height="26" rx="12" fill={C.tealD} />
    <rect x="320" y="200" width="22" height="12" rx="5" fill={C.mustard} />
    {[130, 290].map((x) => <g key={x}><circle cx={x} cy="252" r="38" fill={C.brownD} /><circle cx={x} cy="252" r="16" fill={C.cream} /></g>)}
  </g>
);

const Puppy: React.FC = () => (
  <g transform="translate(0 20)">
    <ellipse cx="210" cy="268" rx="104" ry="62" fill="#D9B48A" />
    <path d="M306 236 C340 214 346 186 332 176" stroke="#D9B48A" strokeWidth="18" fill="none" strokeLinecap="round" />
    {[140, 186, 238, 280].map((x) => <rect key={x} x={x - 14} y="300" width="28" height="56" rx="12" fill="#C9A274" />)}
    <circle cx="140" cy="186" r="70" fill="#D9B48A" />
    <path d="M82 150 C60 160 58 220 84 236 C98 216 100 176 96 156Z" fill={C.brown} />
    <path d="M196 150 C218 160 222 220 196 236 C182 216 180 176 184 156Z" fill={C.brown} />
    <circle cx="120" cy="180" r="8" fill="#2f2019" /><circle cx="162" cy="180" r="8" fill="#2f2019" />
    <ellipse cx="141" cy="206" rx="14" ry="10" fill="#2f2019" />
    <path d="M141 216 Q141 228 128 230 M141 216 Q141 228 154 230" stroke="#2f2019" strokeWidth="4" fill="none" strokeLinecap="round" />
    <ellipse cx="220" cy="260" rx="26" ry="20" fill={C.cream} opacity=".55" />
  </g>
);

const from2D = (name: string): React.FC => () => { const O = OBJECTS[name]?.C ?? DRAWINGS_2D[name]; return O ? <O t={0} mt={-1} ml={1} /> : null; };

export const COUNT_OBJECTS: Record<string, React.FC> = {
  car: Car, puppy: Puppy, cat: from2D('cat'), leaf: from2D('leaf'),
  apple: from2D('apple'), star: from2D('star'), pear: from2D('pear'), orange: from2D('orange'), egg: from2D('egg'), moon: from2D('moon'),
};
