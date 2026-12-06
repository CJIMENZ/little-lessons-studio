// Hand-coded vector objects for Little Lessons. No raster or AI imagery.
// Base drawings adapted from the LL01 motion pilot (Dec 6), split into parts so each object
// can do ONE calm signature motion. Coordinates are a 400×400 viewBox.
// mt = seconds since the signature motion started (negative before it), t = seconds since scene start.
import React from 'react';
import { C } from '../theme';
import { theme } from '../themes';
import { bump, wobble, ramp, easeInOut, easeOut, easeIn, clamp01, lerp, gesture, pulse } from '../anim';

export type ObjProps = { t: number; mt: number; ml: number };
type Obj = React.FC<ObjProps>;
const rot = (a: number, x: number, y: number) => `rotate(${a.toFixed(3)} ${x} ${y})`;
const tr = (x: number, y: number) => `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
const shine = (cx: number, cy: number, rx: number, ry: number, a = 0, o = 0.3) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" opacity={o} transform={rot(a, cx, cy)} />;

const Apple: Obj = ({ mt }) => (
  <g>
    <path d="M200 120 C150 90 80 120 85 205 C90 290 150 345 200 330 C250 345 310 290 315 205 C320 120 250 90 200 120Z" fill={C.red} />
    <path d="M200 122 C240 98 305 125 313 205 C300 150 250 120 200 122Z" fill={C.redD} opacity=".25" />
    <path d="M200 330 C250 345 310 290 315 205 C300 290 250 325 200 318Z" fill={C.redD} opacity=".22" />
    {shine(135, 185, 14, 28, 18)}
    <path d="M200 125 C200 105 205 90 215 72" stroke={C.brown} strokeWidth="11" strokeLinecap="round" fill="none" />
    <g transform={rot(16 * wobble(mt, 1.1, 1.9), 216, 98)}>
      <path d="M218 100 C240 58 288 62 300 78 C284 112 248 122 218 100Z" fill={C.green} />
      <path d="M222 99 C250 86 272 78 296 77" stroke={C.greenD} strokeWidth="3" fill="none" opacity=".6" />
    </g>
  </g>
);

const Alligator: Obj = ({ mt, t }) => {
  // one clear snap: a small anticipation, the jaw opens wide and slowly, then closes once (the snap sound) and settles
  let open = 0;
  if (mt > 0) {
    if (mt < 0.15) open = -0.08 * easeInOut(mt / 0.15);
    else if (mt < 0.62) open = -0.08 + 1.08 * easeInOut((mt - 0.15) / 0.47);
    else if (mt < 0.7) open = 1;
    else if (mt < 0.78) open = 1 - easeIn((mt - 0.7) / 0.08);
    else open = -0.06 * wobble(mt, 0.78, 2.4, 5);
  }
  const lean = 8 * bump(mt, 0.62, 0.45);
  const breathe = Math.sin(t * 1.6) * 1.2;
  return (
    <g transform={tr(lean, 14)}>
      <path d="M70 255 L12 300 C45 305 85 295 110 282Z" fill={C.greenD} />
      <rect x="115" y="305" width="34" height="44" rx="14" fill={C.greenD} /><rect x="235" y="305" width="34" height="44" rx="14" fill={C.greenD} />
      <ellipse cx="195" cy={255 - breathe} rx="135" ry={52 + breathe} fill={C.green} />
      <ellipse cx="195" cy="278" rx="105" ry="24" fill="#C9D9A5" />
      {[110, 145, 180, 215, 250].map((x) => <path key={x} d={`M${x} ${212 - breathe} l14 -24 l14 24Z`} fill={C.greenD} />)}
      <rect x="285" y="250" width="105" height="24" rx="12" fill={C.green} />
      <path d="M300 252 Q340 256 384 252" stroke="#E8A49A" strokeWidth={6 * clamp01(open)} fill="none" strokeLinecap="round" />
      <circle cx="290" cy="246" r="38" fill={C.green} />
      <g transform={rot(-32 * open, 292, 250)}>
        <rect x="285" y="224" width="108" height="30" rx="15" fill={C.green} />
        {[312, 334, 356, 376].map((x) => <path key={x} d={`M${x} 252 l6 10 l6 -10Z`} fill="#fff" />)}
        <circle cx="372" cy="234" r="4" fill={C.greenD} />
        <circle cx="298" cy="205" r="15" fill="#fff" /><circle cx="301" cy="207" r="7" fill="#3a2a22" /><circle cx="303" cy="204" r="2.4" fill="#fff" />
      </g>
    </g>
  );
};

const Boy: Obj = ({ mt, t }) => {
  // a full little boy; signature = raises his arm, waves twice, lowers it
  let arm = 18; // degrees from hanging down (pivot at the shoulder)
  if (mt > 0) {
    if (mt < 0.45) arm = lerp(18, 150, easeInOut(mt / 0.45));
    else if (mt < 1.25) arm = 150 + 16 * Math.sin(((mt - 0.45) / 0.8) * Math.PI * 4);
    else if (mt < 1.65) arm = lerp(150, 18, easeInOut((mt - 1.25) / 0.4));
  }
  const tilt = 4 * bump(mt, 0.3, 1.2) + 1.2 * Math.sin(t * 0.9);
  const blink = 1 - 0.9 * (bump(t, 3.2, 0.2) + bump(mt, 1.5, 0.2));
  const smile = 1 + 0.35 * bump(mt, 0.2, 1.4);
  const sk = C.skin;
  return (
    <g transform={tr(0, 4)}>
      {/* legs and shoes */}
      <rect x="170" y="300" width="24" height="62" rx="10" fill={sk} /><rect x="206" y="300" width="24" height="62" rx="10" fill={sk} />
      <ellipse cx="180" cy="368" rx="22" ry="11" fill={C.brownD} /><ellipse cx="220" cy="368" rx="22" ry="11" fill={C.brownD} />
      {/* shorts */}
      <path d="M156 268 H244 L248 316 H206 L200 296 L194 316 H152Z" fill={C.blue} />
      {/* resting arm */}
      <g transform={rot(-14, 156, 178)}><rect x="144" y="176" width="24" height="98" rx="12" fill={C.teal} /><circle cx="156" cy="278" r="13" fill={sk} /></g>
      {/* waving arm */}
      <g transform={rot(-arm, 244, 178)}><rect x="232" y="176" width="24" height="98" rx="12" fill={C.teal} /><circle cx="244" cy="278" r="14" fill={sk} /></g>
      {/* shirt */}
      <path d="M150 182 C150 166 166 158 200 158 C234 158 250 166 250 182 L248 280 H152Z" fill={C.teal} />
      <path d="M182 160 Q200 176 218 160" stroke={C.tealD} strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* head */}
      <g transform={rot(tilt, 200, 150)}>
        <rect x="188" y="136" width="24" height="24" rx="8" fill={sk} />
        <circle cx="146" cy="100" r="11" fill={sk} /><circle cx="254" cy="100" r="11" fill={sk} />
        <circle cx="200" cy="94" r="56" fill={sk} />
        <path d="M144 92 C138 40 178 30 202 32 C232 30 262 48 256 92 C244 66 224 60 200 60 C176 60 156 68 144 92Z" fill={C.hair} />
        <g transform={`translate(0 100) scale(1 ${blink.toFixed(3)}) translate(0 -100)`}>
          <circle cx="179" cy="100" r="6.5" fill="#2f2019" /><circle cx="221" cy="100" r="6.5" fill="#2f2019" />
        </g>
        <circle cx="168" cy="118" r="9" fill={C.pink} opacity=".55" /><circle cx="232" cy="118" r="9" fill={C.pink} opacity=".55" />
        <path d={`M184 122 Q200 ${122 + 16 * smile} 216 122`} stroke="#2f2019" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

const Banana: Obj = ({ mt }) => {
  // one gentle pretend bite: the banana leans in (anticipation), the bite appears, it bobs and settles
  const bitten = mt >= 0.7;
  const lift = -10 * bump(mt, 0.2, 0.5) + 14 * bump(mt, 0.65, 0.45) - 3 * bump(mt, 1.05, 0.35);
  const lean = -6 * bump(mt, 0.2, 0.55);
  const id = 'biteMask';
  return (
    <g transform={`${tr(0, lift)} ${rot(lean, 200, 220)}`}>
      <defs>
        <mask id={id}>
          <rect x="0" y="0" width="400" height="400" fill="#fff" />
          {bitten && <>
            <circle cx="272" cy="222" r="24" fill="#000" /><circle cx="250" cy="233" r="21" fill="#000" /><circle cx="293" cy="208" r="20" fill="#000" />
          </>}
        </mask>
        <clipPath id="bananaClip"><path d="M78 108 C62 255 170 355 332 218 L318 188 C222 268 140 222 112 96Z" /></clipPath>
      </defs>
      <g mask={`url(#${id})`}>
        <path d="M78 108 C62 255 170 355 332 218 L318 188 C222 268 140 222 112 96Z" fill="#F0C24B" />
        <path d="M112 100 C140 222 222 268 318 188 L322 198 C226 292 120 252 96 100Z" fill={C.mustardD} opacity=".35" />
        <path d="M100 130 C120 220 170 262 240 244" stroke="#fff" strokeWidth="9" opacity=".35" fill="none" strokeLinecap="round" />
        <circle cx="325" cy="203" r="11" fill={C.brown} />
        {bitten && <g clipPath="url(#bananaClip)" fill="none" stroke="#FBEFC8" strokeWidth="9">
          <circle cx="272" cy="222" r="28" /><circle cx="250" cy="233" r="25" /><circle cx="293" cy="208" r="24" />
        </g>}
      </g>
      <path d="M78 108 L112 96 L106 70 L82 76Z" fill={C.brown} />
    </g>
  );
};

const Cat: Obj = ({ mt, t }) => {
  // signature = a big slow tail swish, the head tilts, a slow blink
  const swish = -28 * pulse(mt, 1.5) + 3 * Math.sin(t * 1.1);
  const head = 8 * bump(mt, 0.25, 1.2);
  const blink = 1 - 0.9 * bump(mt, 0.85, 0.3);
  return (
    <g>
      <g transform={rot(swish, 262, 330)}>
        <path d="M268 322 C345 325 352 250 318 222" stroke={C.orange} strokeWidth="26" fill="none" strokeLinecap="round" />
      </g>
      <ellipse cx="200" cy="288" rx="80" ry="85" fill="#EDA860" />
      <ellipse cx="200" cy="300" rx="44" ry="56" fill={C.cream} />
      <ellipse cx="165" cy="365" rx="22" ry="12" fill="#EDA860" /><ellipse cx="235" cy="365" rx="22" ry="12" fill="#EDA860" />
      <g transform={rot(head, 200, 250)}>
        <polygon points="135,135 145,70 192,112" fill="#EDA860" /><polygon points="265,135 255,70 208,112" fill="#EDA860" />
        <polygon points="150,115 153,88 176,110" fill={C.pink} /><polygon points="250,115 247,88 224,110" fill={C.pink} />
        <circle cx="200" cy="180" r="72" fill="#EDA860" />
        <path d="M200 112 V135 M178 118 L184 138 M222 118 L216 138" stroke={C.orange} strokeWidth="7" strokeLinecap="round" />
        <g transform={`translate(0 176) scale(1 ${blink.toFixed(3)}) translate(0 -176)`}>
          <circle cx="173" cy="176" r="10" fill="#2f2019" /><circle cx="227" cy="176" r="10" fill="#2f2019" />
        </g>
        <path d="M190 195 h20 l-10 12Z" fill={C.pink} />
        <path d="M200 207 Q188 222 174 214 M200 207 Q212 222 226 214" stroke="#2f2019" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M150 195 L100 185 M150 205 L102 212 M250 195 L300 185 M250 205 L298 212" stroke={C.brownD} strokeWidth="4" strokeLinecap="round" />
      </g>
    </g>
  );
};

const Drum: Obj = ({ mt }) => {
  // one visible tap: the right stick lifts high (anticipation), comes down on the skin at 0.6 s, a ring spreads
  let stick = 0;
  if (mt > 0) {
    if (mt < 0.45) stick = -22 * easeInOut(mt / 0.45);
    else if (mt < 0.6) stick = -22 + 58 * easeIn((mt - 0.45) / 0.15);
    else stick = 36 * (1 - easeOut((mt - 0.6) / 0.7));
  }
  const ring = clamp01((mt - 0.6) / 1.0);
  const squash = 1 - 0.045 * bump(mt, 0.58, 0.22);
  return (
    <g transform={tr(0, 10)}>
      <g transform={`translate(0 322) scale(1 ${squash}) translate(0 -322)`}>
        <rect x="90" y="172" width="220" height="150" fill={C.red} />
        <ellipse cx="200" cy="322" rx="110" ry="34" fill={C.redD} />
        <clipPath id="drumClip"><rect x="90" y="172" width="220" height="150" /></clipPath>
        <polyline points="92,205 132,300 172,205 212,300 252,205 292,300 308,250" stroke={C.cream} strokeWidth="13" fill="none" strokeLinejoin="round" strokeLinecap="round" clipPath="url(#drumClip)" />
        <ellipse cx="200" cy="172" rx="110" ry="34" fill={C.cream} stroke={C.redD} strokeWidth="8" />
        {ring > 0 && ring < 1 && <ellipse cx="215" cy="174" rx={18 + 80 * ring} ry={5 + 24 * ring} fill="none" stroke={C.redD} strokeWidth="4" opacity={0.6 * (1 - ring)} />}
      </g>
      <g transform={rot(-20, 150, 112)}><path d="M150 112 L212 170" stroke={C.brown} strokeWidth="12" strokeLinecap="round" /><circle cx="148" cy="110" r="14" fill={C.cream} stroke={C.brown} strokeWidth="5" /></g>
      <g transform={rot(-30 + stick, 262, 100)}>
        <path d="M262 100 L216 168" stroke={C.brown} strokeWidth="12" strokeLinecap="round" /><circle cx="264" cy="98" r="14" fill={C.cream} stroke={C.brown} strokeWidth="5" />
      </g>
    </g>
  );
};

const Egg: Obj = ({ mt }) => (
  <g transform={rot(9 * wobble(mt, 0.9, 1.5), 200, 346)}>
    <path d="M200 66 C272 66 312 170 312 245 C312 312 262 348 200 348 C138 348 88 312 88 245 C88 170 128 66 200 66Z" fill="#EBD4AE" />
    <path d="M200 70 C275 70 318 180 308 262 C300 200 260 110 200 70Z" fill={C.brown} opacity=".12" />
    {[[150, 240, 8], [235, 200, 7], [200, 290, 9], [260, 270, 6], [165, 170, 6], [225, 130, 6], [130, 285, 6]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={C.brown} opacity=".3" />)}
    {shine(148, 145, 16, 34, 20, 0.35)}
  </g>
);

const Feather: Obj = ({ mt, ml, t }) => {
  // waits high up, then floats down along a lazy S and lands softly
  const len = ml + 0.6;
  const p = clamp01(mt / len);
  const fall = easeInOut(p);
  const y = lerp(-175, 0, fall) + 3 * Math.sin(t * 1.4) * (1 - fall);
  const x = 70 * Math.sin(p * Math.PI * 2) * (1 - p * 0.6);
  const tilt = -18 * Math.cos(p * Math.PI * 2) * (1 - p) + 4 * Math.sin(t * 0.9) * (1 - p) + (mt <= 0 ? -18 : 0) * 0;
  const vane = 'M120 352 C112 300 104 250 118 200 C130 150 170 100 226 66 C252 50 282 40 306 38 C304 64 296 96 280 128 L262 124 L272 142 C254 180 230 214 206 244 L188 238 L196 258 C176 286 150 314 120 352Z';
  return (
    <g transform={`${tr(x, y)} ${rot(tilt, 200, 200)}`}>
      <path d={vane} fill="#7FB3AF" />
      <path d="M120 352 C112 300 104 250 118 200 C130 150 170 100 226 66 C252 50 282 40 306 38 C230 90 160 200 120 352Z" fill={C.tealD} opacity=".22" />
      {[[150, 300, 112, 262], [166, 262, 122, 214], [186, 222, 140, 168], [210, 182, 168, 122], [238, 140, 204, 88], [264, 100, 246, 62]].map(([a1, b1, c1, d1]) => <path key={`${a1}${b1}`} d={`M${a1} ${b1} Q${(a1 + c1) / 2 + 6} ${(b1 + d1) / 2 - 4} ${c1} ${d1}`} stroke="#fff" strokeWidth="3" opacity=".45" fill="none" strokeLinecap="round" />)}
      <path d="M96 384 C140 300 200 180 304 40" stroke={C.cream} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M96 384 C140 300 200 180 304 40" stroke={C.tealD} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".45" />
      <path d="M96 384 L122 336" stroke="#E9DCC0" strokeWidth="9" strokeLinecap="round" />
    </g>
  );
};

const Gift: Obj = ({ mt }) => {
  // the lid pops up (after a small squash), the bow bounces, the lid settles back
  const lift = pulse(mt, 1.5);
  const squash = 1 - 0.04 * bump(mt, 0, 0.3);
  return (
    <g transform={`translate(0 345) scale(1 ${squash}) translate(0 -345)`}>
      <rect x="88" y="195" width="224" height="150" rx="6" fill={C.mustard} />
      <rect x="88" y="195" width="224" height="20" fill={C.mustardD} opacity=".35" />
      <rect x="178" y="195" width="44" height="150" fill={C.red} />
      <g transform={`${tr(0, -70 * lift)} ${rot(-9 * lift, 120, 200)}`}>
        <rect x="72" y="158" width="256" height="52" rx="8" fill={C.mustardD} />
        <rect x="178" y="158" width="44" height="52" fill={C.redD} />
        <g transform={`translate(200 142) scale(${1 + 0.12 * wobble(mt, 0.55, 2, 2.6)}) translate(-200 -142)`}>
          <ellipse cx="160" cy="128" rx="40" ry="26" fill={C.red} transform={rot(-22, 160, 128)} />
          <ellipse cx="240" cy="128" rx="40" ry="26" fill={C.red} transform={rot(22, 240, 128)} />
          <circle cx="200" cy="142" r="19" fill={C.redD} />
        </g>
      </g>
    </g>
  );
};

const Hat: Obj = ({ mt }) => {
  // a clear, larger sun hat, centred; signature = hops up, tips like a greeting, lands with a little squash
  const hop = pulse(mt, 1.5);
  const land = 1 - 0.05 * bump(mt, 1.3, 0.3);
  return (
    <g transform={`translate(0 290) scale(1 ${land}) translate(0 -290) ${tr(0, -80 * hop)} ${rot(-14 * hop, 200, 260)}`}>
      <ellipse cx="200" cy="268" rx="182" ry="46" fill={C.tealD} />
      <ellipse cx="200" cy="262" rx="176" ry="40" fill={C.teal} />
      <path d="M108 262 C100 150 140 92 200 92 C260 92 300 150 292 262 Z" fill={C.teal} />
      <path d="M108 262 C100 150 140 92 200 92 C160 110 140 170 146 262Z" fill="#fff" opacity=".16" />
      <path d="M112 222 C150 236 250 236 288 222 L291 252 C250 266 150 266 109 252 Z" fill={C.red} />
      <path d="M272 214 C292 180 318 172 332 160 C322 188 300 210 282 226Z" fill={C.mustard} />
      <path d="M40 270 C80 312 320 312 360 270 C320 296 80 296 40 270Z" fill={C.tealD} opacity=".55" />
    </g>
  );
};

const Igloo: Obj = ({ mt, t }) => {
  const glow = 0.25 + 0.65 * ramp(mt, 0, 0.8);
  const flakes = [[90, 0.0], [160, 0.5], [250, 0.2], [320, 0.8], [210, 1.1], [120, 1.4]];
  return (
    <g>
      <ellipse cx="200" cy="318" rx="170" ry="26" fill="#E6F0F0" />
      <path d="M52 312 C52 165 135 92 200 92 C265 92 348 165 348 312Z" fill="#D2E6E8" />
      <path d="M200 92 C265 92 348 165 348 312 L300 312 C300 190 250 110 200 92Z" fill="#9CC0C4" opacity=".25" />
      <path d="M70 255 H330 M88 200 H312 M120 148 H280" stroke="#9CC0C4" strokeWidth="6" fill="none" strokeLinecap="round" />
      {[[150, 255, 200], [250, 255, 200], [200, 200, 148], [140, 200, 148], [260, 200, 148]].map(([x, y1, y2]) => <path key={`${x}${y1}`} d={`M${x} ${y1} V${y2}`} stroke="#9CC0C4" strokeWidth="6" strokeLinecap="round" />)}
      <path d="M150 312 V272 C150 232 250 232 250 272 V312Z" fill={C.blue} />
      <path d="M165 312 V280 C165 255 235 255 235 280 V312Z" fill="#4A6C8A" />
      <path d="M165 312 V280 C165 255 235 255 235 280 V312Z" fill="#F2C46A" opacity={glow} />
      {flakes.map(([x, d], i) => {
        const ft = t - d;
        const y = 20 + ((ft * 34) % 300);
        return <circle key={i} cx={x + Math.sin(ft * 1.3 + i) * 10} cy={y} r={5} fill="#fff" opacity={0.85 * clamp01(ft) * clamp01((300 - y) / 60)} />;
      })}
    </g>
  );
};

const Jar: Obj = ({ mt }) => {
  // the lid turns: it lifts a little, its grip lines roll round (a turn), it settles back
  const lift = 26 * pulse(mt, 1.5);
  const turn = easeInOut(clamp01(mt / 1.3));
  const off = (turn * 90) % 25;
  const tilt = 5 * Math.sin(turn * Math.PI);
  return (
    <g transform={tr(0, 6)}>
      <rect x="140" y="108" width="120" height="22" fill="#6FA9A4" />
      <rect x="102" y="122" width="196" height="232" rx="46" fill="#7FB5B0" />
      <path d="M118 160 C118 140 130 134 140 134 L140 330 C128 325 118 312 118 290Z" fill="#fff" opacity=".28" />
      <rect x="135" y="200" width="130" height="86" rx="14" fill={C.cream} />
      <rect x="152" y="228" width="96" height="9" rx="4" fill={C.brown} opacity=".5" /><rect x="152" y="248" width="66" height="9" rx="4" fill={C.brown} opacity=".35" />
      <g transform={`${tr(0, -lift)} ${rot(tilt, 200, 91)}`}>
        <clipPath id="lidClip"><rect x="125" y="68" width="150" height="46" rx="12" /></clipPath>
        <rect x="125" y="68" width="150" height="46" rx="12" fill={C.mustard} />
        <g clipPath="url(#lidClip)">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={118 + i * 25 + off} y="74" width="7" height="34" rx="3" fill={C.mustardD} opacity=".55" />)}</g>
        <rect x="125" y="68" width="150" height="12" rx="6" fill="#fff" opacity=".18" />
      </g>
    </g>
  );
};

const Kite: Obj = ({ mt, t }) => {
  // waits low, then rises on its string and sways, tail fluttering
  const rise = gesture(mt, 1.6);
  const y = lerp(110, -20, rise);
  const sway = 12 * wobble(mt, 0.7, 1.0) + 3 * Math.sin(t * 0.8);
  const tail = Math.sin(t * 2.4) * 10 + 16 * wobble(mt, 0.9, 1.2);
  const a = (sway * Math.PI) / 180;
  const bx = 200 + Math.sin(-a) * -92 + 0, by = y + 160 + Math.cos(a) * 132;
  return (
    <g>
      <path d={`M${bx.toFixed(1)} ${by.toFixed(1)} Q ${(bx - 60).toFixed(1)} ${(by + 120).toFixed(1)} 40 470`} stroke={C.brown} strokeWidth="3" fill="none" opacity=".8" />
      <g transform={`${tr(0, y)} ${rot(sway, 200, 160)}`}>
        <path d={`M200 290 C${170 + tail} 320 ${230 + tail} 330 200 352 C${175 - tail} 372 ${235 - tail} 380 215 396`} stroke={C.brown} strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse cx={190 + tail * 0.6} cy="326" rx="14" ry="8" fill={C.red} transform={rot(-30, 190, 326)} />
        <ellipse cx={212 - tail * 0.6} cy="352" rx="14" ry="8" fill={C.teal} transform={rot(30, 212, 352)} />
        <polygon points="200,38 200,160 92,160" fill={C.red} /><polygon points="200,38 200,160 308,160" fill={C.mustard} />
        <polygon points="92,160 200,160 200,292" fill={C.mustard} /><polygon points="308,160 200,160 200,292" fill={C.red} />
        <path d="M200 38 V292 M92 160 H308" stroke={C.brown} strokeWidth="6" strokeLinecap="round" />
        <polygon points="200,38 308,160 200,292 92,160" fill="none" stroke={C.brown} strokeWidth="7" strokeLinejoin="round" />
      </g>
    </g>
  );
};

const Leaf: Obj = ({ mt, ml }) => {
  // the leaf lifts and turns over once, showing its paler underside, and settles
  const p = easeInOut(clamp01(mt / ml));
  const sx = Math.cos(p * Math.PI);
  const under = sx < 0;
  const lift = -28 * Math.sin(p * Math.PI);
  return (
    <g transform={`translate(200 ${200 + lift}) scale(${sx.toFixed(4)} 1) rotate(${(10 * Math.sin(p * Math.PI)).toFixed(2)}) translate(-200 -200)`}>
      <path d="M72 332 C60 182 170 72 332 72 C342 222 250 332 72 332Z" fill={under ? '#A9C493' : C.green} />
      <path d="M72 332 C150 240 230 160 322 82 C300 130 200 270 72 332Z" fill={C.greenD} opacity={under ? 0.15 : 0.3} />
      <path d="M72 332 C150 250 230 170 320 80" stroke={C.greenD} strokeWidth="9" fill="none" strokeLinecap="round" />
      {[[130, 275, 118, 205], [175, 232, 180, 162], [222, 188, 252, 130], [150, 258, 215, 270], [196, 214, 270, 235], [244, 168, 310, 176]].map(([a, b, c, d]) => <path key={`${a}${b}`} d={`M${a} ${b} L${c} ${d}`} stroke={C.greenD} strokeWidth="5" strokeLinecap="round" opacity={under ? 0.6 : 1} />)}
      <path d="M72 332 L44 362" stroke={C.greenD} strokeWidth="9" strokeLinecap="round" />
    </g>
  );
};

/** Halo gradient: light theme keeps its original two stops; dark uses the theme's softer warm falloff. */
const Halo: React.FC<{ id: string; color: string }> = ({ id, color }) => {
  const h = theme().object.halo;
  return (
    <radialGradient id={id}>
      {h ? h.stops.map(([o, a]) => <stop key={o} offset={o} stopColor={h.color} stopOpacity={a} />)
        : <><stop offset="0" stopColor={color} stopOpacity="1" /><stop offset="1" stopColor={color} stopOpacity="0" /></>}
    </radialGradient>
  );
};

const Moon: Obj = ({ mt, t }) => {
  const glow = 0.18 + 0.5 * bump(mt, 0, 1.6) + 0.05 * Math.sin(t * 1.2);
  const tw = (k: number) => 0.4 + 0.5 * bump(mt, 0.2 + k * 0.35, 0.8);
  return (
    <g>
      <defs><Halo id="moonGlow" color="#FCE7A8" /></defs>
      <circle cx="215" cy="200" r="190" fill="url(#moonGlow)" opacity={glow * theme().object.glow} />
      <path d="M262 62 A140 140 0 1 0 340 282 A112 112 0 1 1 262 62Z" fill="#F0C560" />
      <path d="M262 62 A140 140 0 0 0 150 330 A140 140 0 0 1 262 62Z" fill="#fff" opacity=".18" />
      <circle cx="150" cy="195" r="11" fill={C.mustardD} opacity=".25" /><circle cx="185" cy="268" r="8" fill={C.mustardD} opacity=".25" /><circle cx="125" cy="262" r="6" fill={C.mustardD} opacity=".25" />
      {[[330, 110, 0], [300, 330, 1], [360, 220, 2]].map(([x, y, k]) => <path key={k} d={`M${x} ${y - 14} l5 9 l9 5 l-9 5 l-5 9 l-5 -9 l-9 -5 l9 -5Z`} fill={C.mustard} opacity={tw(k)} />)}
    </g>
  );
};

const Nest: Obj = ({ mt }) => (
  <g transform={tr(0, 10)}>
    <ellipse cx="200" cy="262" rx="150" ry="62" fill={C.brownD} />
    {[[158, 232], [205, 218], [250, 236]].map(([x, y], i) => (
      <g key={i} transform={`${tr(0, -10 * bump(mt, 0.3 * i, 0.6))} ${rot(16 * wobble(mt, 0.3 * i, 1.5, 2.2), x, y + 38)}`}>
        <ellipse cx={x} cy={y} rx="31" ry="40" fill="#BFDCDD" />
        <circle cx={x - 8} cy={y - 6} r="4" fill={C.tealD} opacity=".4" /><circle cx={x + 9} cy={y + 10} r="3" fill={C.tealD} opacity=".4" />
        {shine(x - 12, y - 16, 6, 11, 15, 0.4)}
      </g>
    ))}
    <path d="M52 255 C62 345 338 345 348 255 C300 305 100 305 52 255Z" fill="#B3865D" />
    <path d="M70 290 Q200 330 330 290 M62 268 Q200 318 338 268 M95 315 Q200 345 305 315" stroke={C.brown} strokeWidth="7" fill="none" strokeLinecap="round" />
    <path d="M80 300 L118 262 M300 300 L262 270 M160 325 L190 285" stroke="#D2A97F" strokeWidth="6" strokeLinecap="round" />
  </g>
);

const Orange: Obj = ({ mt }) => {
  const dx = 46 * bump(mt, 0, 1.5);
  const ang = (dx / 128) * (180 / Math.PI);
  return (
    <g transform={tr(dx - 10, 0)}>
      <g transform={rot(ang, 200, 218)}>
        <circle cx="200" cy="218" r="128" fill={C.orange} />
        <path d="M200 92 C290 92 340 160 325 250 C310 175 260 120 200 92Z" fill={C.redD} opacity=".18" />
        {[[150, 190], [230, 160], [260, 240], [175, 270], [120, 245], [215, 215], [290, 190]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill="#B8601A" opacity=".5" />)}
        <path d="M200 92 C200 80 205 74 212 68" stroke={C.brown} strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M214 82 C235 50 282 52 292 66 C278 98 242 104 214 82Z" fill={C.green} />
      </g>
      {shine(145, 165, 20, 36, 35, 0.28)}
    </g>
  );
};

const Pear: Obj = ({ mt }) => (
  <g transform={rot(7 * wobble(mt, 0.85, 1.6), 200, 340)}>
    <path d="M200 76 C232 76 236 116 241 146 C300 184 332 252 302 304 C272 352 128 352 98 304 C68 252 100 184 159 146 C164 116 168 76 200 76Z" fill={C.sage} />
    <path d="M241 146 C300 184 332 252 302 304 C290 330 260 345 225 348 C290 320 300 240 241 146Z" fill={C.greenD} opacity=".25" />
    {shine(148, 248, 14, 42, 18, 0.28)}
    <path d="M200 80 C200 62 208 50 220 40" stroke={C.brown} strokeWidth="9" strokeLinecap="round" fill="none" />
    <g transform={rot(10 * wobble(mt, 0.3, 1.4), 222, 62)}><path d="M224 64 C246 30 292 36 300 52 C288 86 250 90 224 64Z" fill={C.green} /></g>
  </g>
);

const Quilt: Obj = ({ mt }) => {
  // a soft wave rolls across the quilt, like it was shaken out and laid down
  const cols = [C.red, C.cream, C.mustard, C.sage, C.pink, C.teal];
  const amp = bump(mt, 0, 1.5);
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const col = cols[(r * 2 + c * 3 + (r > 1 ? 1 : 0)) % cols.length];
    const x = 62 + c * 69, y = 62 + r * 69;
    const dy = -14 * amp * Math.sin(mt * 5 - (c + r) * 0.8);
    cells.push(<g key={`${r}${c}`} transform={tr(0, dy)}>
      <rect x={x} y={y} width="66" height="66" rx="4" fill={col} />
      {(r + c) % 2 === 1 && <polygon points={`${x},${y + 66} ${x + 66},${y + 66} ${x + 66},${y}`} fill="#fff" opacity=".22" />}
    </g>);
  }
  return (
    <g transform={`translate(200 200) skewX(${(4 * amp * Math.sin(mt * 3)).toFixed(3)}) translate(-200 -200)`}>
      <rect x="46" y="46" width="308" height="308" rx="12" fill={C.redD} />
      {cells}
      <rect x="58" y="58" width="284" height="284" rx="8" fill="none" stroke={C.cream} strokeWidth="3" strokeDasharray="9 7" />
    </g>
  );
};

const Rocket: Obj = ({ mt, t }) => {
  // a small squat (anticipation), lifts on a soft puff, hovers, settles back down
  const squat = 1 - 0.05 * bump(mt, 0, 0.3);
  const lift = 115 * pulse(mt, 1.5);
  const flame = 0.7 + 0.9 * bump(mt, 0.15, 1.2) + 0.06 * Math.sin(t * 9);
  const puffs = [0.15, 0.3, 0.45, 0.6];
  return (
    <g transform={tr(0, 12)}>
      {puffs.map((d, i) => {
        const k = clamp01((mt - d) / 1.2);
        return k > 0 && k < 1 ? <circle key={i} cx={160 + i * 26} cy={352 + 18 * k} r={12 + 26 * k} fill="#fff" opacity={0.75 * (1 - k)} /> : null;
      })}
      <g transform={`${tr(0, -lift)} translate(0 284) scale(1 ${squat}) translate(0 -284)`}>
        <g transform={`translate(200 280) scale(1 ${flame.toFixed(3)}) translate(-200 -280)`}>
          <path d="M168 280 Q200 372 232 280Z" fill={C.mustard} /><path d="M184 280 Q200 335 216 280Z" fill={C.orange} />
        </g>
        <path d="M142 208 L84 296 L146 272Z" fill={C.red} /><path d="M258 208 L316 296 L254 272Z" fill={C.red} />
        <path d="M200 36 C268 96 282 200 270 278 L130 278 C118 200 132 96 200 36Z" fill={C.cream} />
        <path d="M200 36 C226 62 244 94 254 128 L146 128 C156 94 174 62 200 36Z" fill={C.red} />
        <path d="M232 70 C262 120 275 200 270 278 L250 278 C256 200 250 120 232 70Z" fill="#000" opacity=".06" />
        <circle cx="200" cy="190" r="36" fill={C.brown} opacity=".85" /><circle cx="200" cy="190" r="28" fill={C.teal} />
        <ellipse cx="190" cy="180" rx="8" ry="11" fill="#fff" opacity=".45" />
        <rect x="130" y="268" width="140" height="16" rx="6" fill={C.redD} />
      </g>
    </g>
  );
};

const starPts = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 66 : 150;
    pts.push(`${(200 + r * Math.cos(a)).toFixed(1)},${(212 + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
})();
const Star: Obj = ({ mt, t }) => {
  const b = bump(mt, 0, 1.5);
  const s = 1 + 0.07 * b;
  return (
    <g>
      <defs><Halo id="starGlow" color="#FBE3A0" /></defs>
      <circle cx="200" cy="212" r="200" fill="url(#starGlow)" opacity={(0.15 + 0.5 * b) * theme().object.glow} />
      <g transform={`translate(200 212) rotate(${(10 * easeInOut(clamp01(mt / 1.5)) + 2 * Math.sin(t * 0.7)).toFixed(2)}) scale(${s.toFixed(4)}) translate(-200 -212)`}>
        <polygon points={starPts} fill={C.mustard} stroke={C.mustard} strokeWidth="22" strokeLinejoin="round" />
        <polygon points={starPts} fill="#F3C35E" stroke="#F3C35E" strokeWidth="8" strokeLinejoin="round" />
        {shine(170, 190, 18, 34, -25, 0.3)}
      </g>
      {[[70, 90, 0.2], [335, 330, 0.5], [340, 70, 0.8]].map(([x, y, d], i) => <path key={i} d={`M${x} ${y - 12} l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4Z`} fill={C.mustardD} opacity={0.75 * bump(mt, d, 0.9)} />)}
    </g>
  );
};

const Wheel: React.FC<{ x: number; y: number; r: number; ang: number; rim: string; hub: string }> = ({ x, y, r, ang, rim, hub }) => (
  <g transform={rot(ang, x, y)}>
    <circle cx={x} cy={y} r={r} fill={rim} /><circle cx={x} cy={y} r={r * 0.68} fill={hub} />
    <path d={`M${x - r * 0.62} ${y} H${x + r * 0.62} M${x} ${y - r * 0.62} V${y + r * 0.62}`} stroke={rim} strokeWidth="6" strokeLinecap="round" />
    <circle cx={x} cy={y} r={r * 0.22} fill={rim} />
  </g>
);

const Train: Obj = ({ mt, t }) => {
  // waits at the left, then rolls in on turning wheels, chugging, and stops with a soft settle
  const g = gesture(mt, 1.6);
  const dx = lerp(-95, 0, g);
  const ang = (dx / 36) * (180 / Math.PI);
  const bob = 3 * Math.sin(mt * 14) * bump(mt, 0.2, 1.2);
  const puffs = [0.2, 0.55, 0.9];
  return (
    <g transform={tr(dx, 0)}>
      {puffs.map((d, i) => {
        const k = clamp01((mt - d) / 1.4);
        return k > 0 && k < 1 ? <circle key={i} cx={105 - 40 * k} cy={118 - 90 * k} r={14 + 20 * k} fill="#fff" opacity={0.8 * (1 - k)} /> : null;
      })}
      <circle cx="105" cy="112" r={12 + Math.sin(t * 1.5) * 1.5} fill="#fff" opacity=".5" />
      <g transform={tr(0, bob)}>
        <rect x="86" y="138" width="38" height="66" rx="6" fill={C.brownD} /><rect x="78" y="128" width="54" height="18" rx="7" fill={C.brownD} />
        <rect x="48" y="198" width="190" height="98" rx="22" fill={C.teal} />
        <rect x="228" y="140" width="106" height="156" rx="10" fill={C.red} />
        <rect x="216" y="128" width="130" height="20" rx="8" fill={C.brown} />
        <rect x="252" y="166" width="56" height="52" rx="8" fill={C.cream} />
        <rect x="36" y="290" width="312" height="22" rx="8" fill={C.brown} />
      </g>
      {[100, 190, 290].map((x) => <Wheel key={x} x={x} y={318} r={36} ang={ang} rim={C.redD} hub={C.cream} />)}
    </g>
  );
};

const Umbrella: Obj = ({ mt, t }) => {
  // starts closed; signature = it opens (a small dip first), overshoots a touch and settles; a few drops fall
  const open = lerp(0.2, 1, gesture(mt, 1.3));
  const sway = 4 * wobble(mt, 1.3, 1.2) + 2 * Math.sin(t * 0.8);
  const drops = [[70, 1.0], [130, 1.3], [270, 1.15], [330, 1.45], [100, 1.6], [300, 1.8]];
  const rib = (x: number) => 200 + (x - 200) * open;
  return (
    <g>
      {drops.map(([x, d], i) => {
        const k = clamp01((mt - d) / 0.7);
        return k > 0 && k < 1 ? <path key={i} d={`M${x} ${-20 + 150 * k} q6 10 0 14 q-6 -4 0 -14Z`} fill={C.blue} opacity={0.6 * Math.sin(Math.PI * k)} /> : null;
      })}
      <g transform={rot(sway, 200, 330)}>
        <path d="M200 205 V318 C200 356 150 356 150 318" stroke={C.brown} strokeWidth="13" fill="none" strokeLinecap="round" />
        <path d="M200 40 V58" stroke={C.brown} strokeWidth="10" strokeLinecap="round" />
        <g transform={`translate(200 0) scale(${open.toFixed(4)} ${(1 + (1 - open) * 0.25).toFixed(4)}) translate(-200 0)`}>
          <path d="M44 210 C44 108 126 56 200 56 C274 56 356 108 356 210 C330 188 304 188 278 210 C252 188 226 188 200 210 C174 188 148 188 122 210 C96 188 70 188 44 210Z" fill={C.purple} />
          <path d="M70 160 C90 110 140 76 180 66" stroke="#fff" strokeWidth="9" opacity=".3" fill="none" strokeLinecap="round" />
        </g>
        <path d={`M200 56 C${rib(150)} 90 ${rib(128)} 150 ${rib(122)} 210 M200 56 C${rib(250)} 90 ${rib(272)} 150 ${rib(278)} 210 M200 56 V210`} stroke={C.purpleD} strokeWidth="7" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

const Vase: Obj = ({ mt, t }) => {
  // the flowers start as buds and bloom one after another
  const f = (k: number) => 0.32 + 0.68 * gesture(mt - k * 0.25, 1.0);
  const sw = 3 * Math.sin(t * 0.9) + 6 * wobble(mt, 0.2, 1.2);
  const flowers: [number, number, string, string, number][] = [[150, 40, C.pink, C.mustard, 0], [200, 24, C.mustard, C.red, 1], [254, 42, C.pink, C.mustard, 2]];
  return (
    <g transform={tr(0, 20)}>
      <g transform={rot(sw, 200, 92)}>
        <path d="M200 90 C200 60 170 52 152 36 M200 90 C200 50 200 40 200 22 M200 90 C206 60 238 52 252 40" stroke={C.greenD} strokeWidth="7" fill="none" strokeLinecap="round" />
        {flowers.map(([x, y, petal, mid, k]) => (
          <g key={k} transform={`translate(${x} ${y}) scale(${f(k).toFixed(4)}) translate(${-x} ${-y})`}>
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y - 14} rx="10" ry="15" fill={petal} transform={rot(a, x, y)} />)}
            <circle cx={x} cy={y} r="9" fill={mid} />
          </g>
        ))}
      </g>
      <path d="M160 88 H240 C240 130 226 146 258 186 C304 238 304 332 252 348 H148 C96 332 96 238 142 186 C174 146 160 130 160 88Z" fill={C.teal} />
      <path d="M115 262 Q200 285 285 262 M110 292 Q200 316 290 292" stroke={C.cream} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M128 230 C140 205 150 195 160 186 C150 215 140 250 138 300 C120 285 118 255 128 230Z" fill="#fff" opacity=".2" />
    </g>
  );
};

const Wagon: Obj = ({ mt }) => {
  // waits at the left, rolls in on turning wheels and stops; the blocks jiggle as it stops
  const g = gesture(mt, 1.6);
  const dx = lerp(-95, 0, g);
  const ang = (dx / 44) * (180 / Math.PI);
  const jig = 5 * wobble(mt, 1.15, 2.4, 3);
  return (
    <g transform={tr(dx, 0)}>
      <g transform={`${tr(0, -Math.abs(jig))} ${rot(jig * 0.8, 190, 180)}`}>
        <rect x="130" y="130" width="50" height="50" rx="6" fill={C.mustard} /><rect x="190" y="145" width="44" height="44" rx="6" fill={C.teal} />
      </g>
      <path d="M285 235 L350 140" stroke={C.brown} strokeWidth="13" strokeLinecap="round" /><rect x="332" y="126" width="46" height="14" rx="7" fill={C.brown} transform={rot(-54, 355, 133)} />
      <rect x="66" y="172" width="236" height="104" rx="12" fill={C.red} />
      <rect x="66" y="172" width="236" height="22" rx="10" fill={C.redD} />
      {[116, 252].map((x) => <Wheel key={x} x={x} y={296} r={44} ang={ang} rim={C.brown} hub={C.cream} />)}
    </g>
  );
};

const Xylophone: Obj = ({ mt }) => {
  // three clear taps (the mallet lifts high before each), matching three quiet notes
  const cols = [C.red, C.orange, C.mustard, C.sage, C.teal, C.blue, C.purple];
  const taps = [[0.25, 1], [0.6, 3], [0.95, 5]] as const;
  const bars = cols.map((col, i) => {
    const h = 200 - i * 17, x = 58 + i * 42;
    const dip = taps.reduce((a, [at, bi]) => a + (bi === i ? 9 * bump(mt, at - 0.03, 0.3) : 0), 0);
    return <g key={i} transform={tr(0, dip)}>
      <rect x={x} y={221 - h / 2} width="36" height={h} rx="10" fill={col} />
      <circle cx={x + 18} cy={221 - h / 2 + 16} r="4" fill="#fff" opacity=".6" /><circle cx={x + 18} cy={221 + h / 2 - 16} r="4" fill="#fff" opacity=".6" />
    </g>;
  });
  let mx = 0, my = -10;
  if (mt >= 0) {
    const seg = taps.findIndex(([at]) => mt < at + 0.12);
    const [at, bi] = taps[seg === -1 ? taps.length - 1 : seg];
    const prev = seg > 0 ? taps[seg - 1][1] : bi;
    const go = easeInOut(clamp01((mt - (at - 0.33)) / 0.22));
    mx = ((seg === -1 ? bi : lerp(prev, bi, go)) - 3) * 42;
    const k = mt - at;
    my = k < -0.12 ? -34 * clamp01((mt - (at - 0.35)) / 0.2) : k < 0 ? lerp(-34, 30, easeIn((k + 0.12) / 0.12)) : lerp(30, -10, easeOut(clamp01(k / 0.25)));
    if (seg === -1) my = lerp(-10, -30, easeInOut(clamp01((mt - 1.2) / 0.5)));
  }
  return (
    <g transform={tr(0, 20)}>
      <rect x="46" y="168" width="310" height="12" rx="6" fill={C.brown} /><rect x="46" y="262" width="310" height="12" rx="6" fill={C.brown} />
      {bars}
      <g transform={tr(mx, my)}>
        <path d="M290 30 L196 96" stroke={C.brown} strokeWidth="10" strokeLinecap="round" /><circle cx="192" cy="100" r="17" fill={C.red} />
      </g>
    </g>
  );
};

const Yarn: Obj = ({ mt, t }) => {
  const roll = 30 * bump(mt, 0, 1.5);
  const ang = -(roll / 124) * (180 / Math.PI) + 2 * Math.sin(t * 0.6);
  const curl = 1 + 0.25 * bump(mt, 0, 1.5);
  return (
    <g>
      <path d={`M${276 - roll} 280 C${340 * curl - roll * 0.3} 330 385 300 352 346 C330 372 278 352 305 330`} stroke="#D9695A" strokeWidth="9" fill="none" strokeLinecap="round" />
      <g transform={`${tr(-roll, 0)} ${rot(ang, 190, 212)}`}>
        <clipPath id="yarnClip"><circle cx="190" cy="212" r="124" /></clipPath>
        <circle cx="190" cy="212" r="124" fill="#D9695A" />
        <g clipPath="url(#yarnClip)" stroke="#B8503F" strokeWidth="9" fill="none" strokeLinecap="round" opacity=".75">
          <path d="M40 150 C120 210 220 120 340 190" /><path d="M40 205 C120 265 230 175 340 245" /><path d="M60 270 C140 320 240 235 330 300" />
          <path d="M95 70 C170 140 100 230 200 330" /><path d="M165 60 C240 130 170 220 270 330" />
        </g>
        <g clipPath="url(#yarnClip)" stroke="#F3A090" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".55"><path d="M70 120 C120 160 190 105 300 150" /><path d="M60 235 C120 270 200 220 310 265" /></g>
      </g>
    </g>
  );
};

const Zipper: Obj = ({ mt }) => {
  // the pull slides all the way down and back up (a zip), wider tape so it reads
  const pull = 210 * pulse(mt, 1.5);
  return (
    <g>
      <rect x="112" y="28" width="88" height="344" rx="10" fill={C.teal} /><rect x="200" y="28" width="88" height="344" rx="10" fill="#6AA7A4" />
      <path d="M128 38 V362 M272 38 V362" stroke={C.cream} strokeWidth="4" strokeDasharray="10 9" opacity=".6" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i % 2 ? 200 : 176} y={86 + i * 21} width="24" height="13" rx="3" fill={C.mustard} />)}
      <g transform={tr(0, pull)}>
        <path d="M176 96 H224 L215 150 H185Z" fill={C.mustardD} />
        <rect x="180" y="62" width="40" height="48" rx="14" fill={C.mustard} />
        <rect x="187" y="126" width="26" height="56" rx="11" fill={C.mustard} /><circle cx="200" cy="152" r="7" fill={C.mustardD} />
      </g>
    </g>
  );
};

/** shadowY/shadowRx: contact shadow (viewBox units); float: hovers (fainter shadow);
 *  entrance: how it arrives (grow = soft spring 0.9→1, slide = slides in on its own shadow, float = drifts down from above,
 *  own = the object's own animation handles arrival, e.g. the train waiting at the left); scale: drawing size. */
export type Entrance2D = 'grow' | 'slide' | 'float' | 'own';
export const OBJECTS: Record<string, { C: Obj; shadowY: number; shadowRx: number; float?: boolean; entrance: Entrance2D; scale?: number }> = {
  alligator: { C: Alligator, shadowY: 365, shadowRx: 170, entrance: 'slide' },
  boy: { C: Boy, shadowY: 378, shadowRx: 80, entrance: 'grow', scale: 1.32 },
  banana: { C: Banana, shadowY: 330, shadowRx: 130, entrance: 'float' },
  cat: { C: Cat, shadowY: 380, shadowRx: 100, entrance: 'grow' },
  drum: { C: Drum, shadowY: 362, shadowRx: 120, entrance: 'grow' },
  feather: { C: Feather, shadowY: 368, shadowRx: 110, float: true, entrance: 'own' },
  gift: { C: Gift, shadowY: 350, shadowRx: 130, entrance: 'grow' },
  hat: { C: Hat, shadowY: 310, shadowRx: 175, entrance: 'float', scale: 1.08 },
  igloo: { C: Igloo, shadowY: 330, shadowRx: 170, entrance: 'grow' },
  jar: { C: Jar, shadowY: 362, shadowRx: 100, entrance: 'grow', scale: 1.05 },
  kite: { C: Kite, shadowY: 395, shadowRx: 100, float: true, entrance: 'own' },
  leaf: { C: Leaf, shadowY: 366, shadowRx: 130, float: true, entrance: 'float' },
  nest: { C: Nest, shadowY: 352, shadowRx: 150, entrance: 'grow' },
  quilt: { C: Quilt, shadowY: 362, shadowRx: 150, entrance: 'slide' },
  rocket: { C: Rocket, shadowY: 395, shadowRx: 90, entrance: 'grow' },
  train: { C: Train, shadowY: 356, shadowRx: 170, entrance: 'own' },
  umbrella: { C: Umbrella, shadowY: 366, shadowRx: 140, entrance: 'grow' },
  vase: { C: Vase, shadowY: 370, shadowRx: 110, entrance: 'grow' },
  wagon: { C: Wagon, shadowY: 342, shadowRx: 150, entrance: 'own' },
  xylophone: { C: Xylophone, shadowY: 300, shadowRx: 175, entrance: 'slide', scale: 1.28 },
  zipper: { C: Zipper, shadowY: 378, shadowRx: 100, entrance: 'slide', scale: 1.18 },
};

/** The 2D drawings of objects that LL01 v3+ shows in 3D; LL02 uses them small, for counting. */
export const DRAWINGS_2D: Record<string, Obj> = { apple: Apple, egg: Egg, moon: Moon, orange: Orange, pear: Pear, star: Star };
