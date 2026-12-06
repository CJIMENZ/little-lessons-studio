import { continueRender, delayRender, staticFile } from 'remotion';

export const SERIF = 'Fraunces LL';
let loaded = false;
export const ensureFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('fonts');
  const faces = [
    new FontFace(SERIF, `url(${staticFile('fonts/fraunces-latin-600-normal.woff2')}) format('woff2')`, { weight: '600' }),
    new FontFace(SERIF, `url(${staticFile('fonts/fraunces-latin-400-normal.woff2')}) format('woff2')`, { weight: '400' }),
  ];
  Promise.all(faces.map((f) => f.load())).then((fs) => { fs.forEach((f) => (document.fonts as unknown as { add: (x: FontFace) => void }).add(f)); continueRender(handle); });
};
