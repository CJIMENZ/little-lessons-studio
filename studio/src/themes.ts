// One token set per theme. Every colour, light, shadow and glow the episode uses comes from here,
// so the light and dark cuts render from the same composition, timeline, cue map and audio.
// LIGHT is exactly the published v2 look (Dec 6); DARK is the bedtime variant.

const BASE_PALETTE = {
  red: '#C8553D', redD: '#A8402D', green: '#7FA16A', greenD: '#5E8450', mustard: '#E8B04B', mustardD: '#C98F2E',
  teal: '#5B9A98', tealD: '#427676', brown: '#7B5442', brownD: '#5A3D2F', cream: '#F8EBD3', pink: '#E6A5A0',
  skin: '#B98259', orange: '#EA8E3B', blue: '#6C8EAD', purple: '#9A7AA8', purpleD: '#7A5C89', sage: '#A8BF7E',
  hair: '#4B3228',
};
export type Palette = typeof BASE_PALETTE;

export type Theme = {
  name: 'light' | 'dark';
  paper: string;                       // page colour
  grain: { opacity: number; blend: 'multiply' | 'screen' };
  blobOpacity: number;                 // drifting tint blobs
  lamp: string | null;                 // soft pool of light (dark only)
  vignette: string;
  ink: string;                         // word / title text
  muted: string;                       // small "Little Lessons" mark
  letterColor: (c: string) => string;  // per-letter colour as shown (3D letter and the word's first letter)
  three: {
    ambient: number; ambientColor: string; hemi: [string, string, number];
    key: number; keyColor: string; fill: number; fillColor: string;
    rim: number; rimColor: string;     // light from behind/above that edges the letter on dark
    shadowColor: string; shadowOpacity: number; sheenColor: string;
  };
  object: {
    palette: Palette;
    cssFilter: string;                 // gentle overall saturation/brightness trim
    disc: (c: string) => string;       // soft tint disc behind the object
    drop: { color: string; opacity: number; dx: number; dy: number; blur: number }; // shadow (light) or glow (dark)
    ground: { color: string; opacity: number; floatOpacity: number };              // contact shadow (light) or ground glow (dark)
    specular: number;
    glow: number;                      // strength of halos (moon, star)
    halo: { color: string; stops: [number, number][] } | null; // dark: softer, warmer halo falloff
    tint3D: (c: string) => string;     // colour adjustment for real 3D objects
  };
  cardTiles: { A: string; B: string; C: string; Z: string };
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (v: number[]) => '#' + v.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, p: number) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * p)); };

export const LIGHT: Theme = {
  name: 'light',
  paper: '#F4EADA',
  grain: { opacity: 0.075, blend: 'multiply' },
  blobOpacity: 0.16,
  lamp: null,
  vignette: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 58%, rgba(110,80,50,0.13) 100%)',
  ink: '#3F3129',
  muted: '#8A6F5A',
  letterColor: (c) => c,
  three: {
    ambient: 0.55, ambientColor: '#fff1de', hemi: ['#fff6e8', '#c9a27a', 0.35],
    key: 1.45, keyColor: '#fff4e2', fill: 0.35, fillColor: '#ffe0c0', rim: 0, rimColor: '#ffd9a8',
    shadowColor: '#5a3d2a', shadowOpacity: 0.2, sheenColor: '#fff3e0',
  },
  object: {
    palette: BASE_PALETTE,
    cssFilter: 'none',
    disc: (c) => `radial-gradient(circle, ${c}22 0%, ${c}10 45%, transparent 70%)`,
    drop: { color: '#5a3d2a', opacity: 0.16, dx: 9, dy: 13, blur: 6 },
    ground: { color: '#5a3d2a', opacity: 0.17, floatOpacity: 0.09 },
    specular: 0.35,
    glow: 1,
    halo: null,
    tint3D: (c) => c,
  },
  cardTiles: { A: '#B9503C', B: '#3E7F7C', C: '#B98322', Z: '#3E7F7C' },
};

// Dark: warm near-black page (not blue), letters lifted toward warm cream so they read,
// a warm rim light instead of relying on shadows, a faint ground glow under objects,
// gently reduced saturation, warm off-white text, never pure white.
const WARM = '#F3E3C8';
const lift = (c: string) => mix(c, WARM, 0.26);
export const DARK: Theme = {
  name: 'dark',
  paper: '#16120F',
  grain: { opacity: 0.05, blend: 'screen' },
  blobOpacity: 0.07,
  lamp: 'radial-gradient(ellipse 70% 60% at 42% 48%, rgba(255,214,160,0.075) 0%, rgba(255,214,160,0.03) 45%, rgba(0,0,0,0) 75%)',
  vignette: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)',
  ink: '#EADFCB',
  muted: '#9C8A74',
  letterColor: lift,
  three: {
    ambient: 0.42, ambientColor: '#ffe9cc', hemi: ['#ffeed6', '#3a2a1e', 0.3],
    key: 1.35, keyColor: '#ffeed8', fill: 0.22, fillColor: '#ffd6a8', rim: 0.9, rimColor: '#ffd9a8',
    shadowColor: '#000000', shadowOpacity: 0.45, sheenColor: '#ffe7c4',
  },
  object: {
    palette: {
      ...BASE_PALETTE,
      // dark parts that would sink into the page are lifted; nothing becomes bright
      brown: '#A47B62', brownD: '#8A6550', tealD: '#4F8784', redD: '#B4523F', purpleD: '#8C6E9A', greenD: '#6C9160', hair: '#6E4E3E',
      cream: '#EEE0C6',
    },
    cssFilter: 'saturate(0.88) brightness(0.94)',
    disc: () => 'radial-gradient(circle, rgba(255,222,176,0.075) 0%, rgba(255,222,176,0.03) 45%, transparent 70%)',
    drop: { color: '#FFE2B8', opacity: 0.10, dx: 0, dy: 0, blur: 14 },
    ground: { color: '#FFDDB0', opacity: 0.10, floatOpacity: 0.06 },
    specular: 0.28,
    glow: 0.55,
    halo: { color: '#E8C27E', stops: [[0, 0.7], [0.3, 0.32], [0.62, 0.08], [1, 0]] },
    tint3D: (c) => mix(c, '#3a2c20', 0.2),
  },
  cardTiles: { A: lift('#B9503C'), B: lift('#3E7F7C'), C: lift('#B98322'), Z: lift('#3E7F7C') },
};

export const THEMES = { light: LIGHT, dark: DARK } as const;
export type ThemeName = keyof typeof THEMES;

// The active theme is set once at the top of the composition (one theme per render).
let active: Theme = LIGHT;
export const setTheme = (name: ThemeName) => { active = THEMES[name] ?? LIGHT; };
export const theme = () => active;
