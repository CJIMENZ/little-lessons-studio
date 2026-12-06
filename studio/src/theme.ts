import { theme, Palette } from './themes';
export const W = 1920;
export const H = 1080;
// Object palette resolves against the active theme (see themes.ts).
export const C = new Proxy({} as Palette, { get: (_t, k: string) => theme().object.palette[k as keyof Palette] });
