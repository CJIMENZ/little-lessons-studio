// Hand-coded vector objects for Little Lessons. No raster or AI imagery.
// Base drawings adapted from the LL01 motion pilot (Dec 6), split into parts so each object
// can do ONE calm signature motion. Coordinates are a 400×400 viewBox.
// mt = seconds since the signature motion started (negative before it), t = seconds since scene start.
import React from 'react';
import { C } from '../theme';
import { theme } from '../themes';
import { bump, wobble, ramp, easeInOut, easeOut, clamp01, lerp } from '../anim';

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
  // one soft snap: jaw opens slowly, closes at ~0.55 s (the snap sound), settles
  const open = mt < 0 ? 0 : mt < 0.45 ? easeInOut(mt / 0.45) : mt < 0.58 ? 1 - easeInOut((mt - 0.45) / 0.13) : -0.12 * wobble(mt, 0.58, 2.2, 5);
  const breathe = Math.sin(t * 1.6) * 1.2;
  return (
    <g transform={tr(0, 14)}>
      <path d="M70 255 L12 300 C45 305 85 295 110 282Z" fill={C.greenD} />
      <rect x="115" y="305" width="34" height="44" rx="14" fill={C.greenD} /><rect x="235" y="305" width="34" height="44" rx="14" fill={C.greenD} />
      <ellipse cx="195" cy={255 - breathe} rx="135" ry={52 + breathe} fill={C.green} />
      <ellipse cx="195" cy="278" rx="105" ry="24" fill="#C9D9A5" />
      {[110, 145, 180, 215, 250].map((x) => <path key={x} d={`M${x} ${212 - breathe} l14 -24 l14 24Z`} fill={C.greenD} />)}
      {/* lower jaw */}
      <rect x="285" y="250" width="105" height="24" rx="12" fill={C.green} />
      <path d="M292 262 Q340 268 384 262" stroke={C.greenD} strokeWidth="3" fill="none" opacity=".5" />
      <circle cx="290" cy="246" r="38" fill={C.green} />
      {/* upper jaw, hinged at the back of the head */}
      <g transform={rot(-15 * open, 292, 250)}>
        <rect x="285" y="224" width="108" height="30" rx="15" fill={C.green} />
        {[312, 334, 356, 376].map((x) => <path key={x} d={`M${x} 252 l6 10 l6 -10Z`} fill="#fff" />)}
        <circle cx="372" cy="234" r="4" fill={C.greenD} />
      </g>
      <circle cx="298" cy="205" r="15" fill="#fff" /><circle cx="301" cy="207" r="7" fill="#3a2a22" />
      <circle cx="303" cy="204" r="2.4" fill="#fff" />
    </g>
  );
};

const Boy: Obj = ({ mt, t }) => {
  const tilt = 6 * wobble(mt, 0.9, 1.6) + 1.5 * Math.sin(t * 0.9);
  const blink = 1 - 0.9 * (bump(mt, 0.15, 0.22) + bump(t, 4.6, 0.22));
  const smile = 1 + 0.25 * bump(mt, 0.1, 1.2);
  return (
    <g>
      <path d="M85 400 C85 335 135 305 200 305 C265 305 315 335 315 400Z" fill={C.teal} />
      <path d="M170 312 Q200 330 230 312" stroke={C.tealD} strokeWidth="8" fill="none" strokeLinecap="round" />
      <rect x="178" y="270" width="44" height="50" rx="14" fill={C.skin} />
      <g transform={rot(tilt, 200, 290)}>
        <circle cx="112" cy="215" r="17" fill={C.skin} /><circle cx="288" cy="215" r="17" fill={C.skin} />
        <circle cx="200" cy="205" r="90" fill={C.skin} />
        <path d="M108 200 C100 112 160 92 205 96 C255 92 303 120 292 200 C272 158 240 148 200 148 C160 148 130 162 108 200Z" fill={C.hair} />
        <g transform={`translate(0 215) scale(1 ${blink.toFixed(3)}) translate(0 -215)`}>
          <circle cx="165" cy="215" r="10" fill="#2f2019" /><circle cx="235" cy="215" r="10" fill="#2f2019" />
        </g>
        <circle cx="150" cy="245" r="14" fill={C.pink} opacity=".55" /><circle cx="250" cy="245" r="14" fill={C.pink} opacity=".55" />
        <path d={`M168 250 Q200 ${250 + 32 * smile} 232 250`} stroke="#2f2019" strokeWidth="8" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

const Banana: Obj = ({ mt }) => {
  // one gentle pretend bite at ~0.6 s: a soft bite shape appears at the tip, banana dips a little
  const bitten = mt >= 0.6;
  const dip = 5 * bump(mt, 0.45, 0.5);
  const id = 'biteMask';
  return (
    <g transform={tr(0, dip)}>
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
  const swish = 14 * wobble(mt, 0.8, 1.4) + 3 * Math.sin(t * 1.1);
  const blink = 1 - 0.9 * bump(mt, 0.7, 0.22);
  return (
    <g>
      <g transform={rot(swish, 262, 330)}>
        <path d="M268 322 C345 325 352 250 318 222" stroke={C.orange} strokeWidth="26" fill="none" strokeLinecap="round" />
      </g>
      <ellipse cx="200" cy="288" rx="80" ry="85" fill="#EDA860" />
      <ellipse cx="200" cy="300" rx="44" ry="56" fill={C.cream} />
      <ellipse cx="165" cy="365" rx="22" ry="12" fill="#EDA860" /><ellipse cx="235" cy="365" rx="22" ry="12" fill="#EDA860" />
      <g transform={rot(3 * wobble(mt, 0.2, 0.9, 2), 200, 250)}>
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
  // one soft tap at 0.45 s: right stick lowers onto the skin, a ring spreads
  const stick = mt < 0 ? 0 : mt < 0.45 ? easeInOut(mt / 0.45) : 1 - easeOut((mt - 0.45) / 0.6);
  const ring = clamp01((mt - 0.45) / 0.9);
  const squash = 1 - 0.02 * bump(mt, 0.42, 0.25);
  return (
    <g>
      <g transform={`translate(0 322) scale(1 ${squash}) translate(0 -322)`}>
        <rect x="90" y="172" width="220" height="150" fill={C.red} />
        <ellipse cx="200" cy="322" rx="110" ry="34" fill={C.redD} />
        <clipPath id="drumClip"><rect x="90" y="172" width="220" height="150" /></clipPath>
        <polyline points="92,205 132,300 172,205 212,300 252,205 292,300 308,250" stroke={C.cream} strokeWidth="13" fill="none" strokeLinejoin="round" strokeLinecap="round" clipPath="url(#drumClip)" />
        <ellipse cx="200" cy="172" rx="110" ry="34" fill={C.cream} stroke={C.redD} strokeWidth="8" />
        {ring > 0 && ring < 1 && <ellipse cx="210" cy="174" rx={20 + 70 * ring} ry={6 + 21 * ring} fill="none" stroke={C.redD} strokeWidth="3" opacity={0.45 * (1 - ring)} />}
      </g>
      <g transform={rot(-20 + 3 * Math.sin(mt * 2), 150, 112)}><path d="M150 112 L212 170" stroke={C.brown} strokeWidth="12" strokeLinecap="round" /><circle cx="148" cy="110" r="14" fill={C.cream} stroke={C.brown} strokeWidth="5" /></g>
      <g transform={rot(-22 + 26 * stick, 262, 100)}>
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

const Feather: Obj = ({ mt, ml }) => {
  // drifts down from above, swaying side to side, and comes to rest
  const p = clamp01(mt / (ml + 0.6));
  const fall = easeInOut(p);
  const y = lerp(-70, 0, mt < 0 ? 0 : fall);
  const sway = Math.sin(p * Math.PI * 2.2) * (1 - fall);
  // vane: soft outline with two small splits, like a real feather
  const vane = 'M120 352 C112 300 104 250 118 200 C130 150 170 100 226 66 C252 50 282 40 306 38 C304 64 296 96 280 128 L262 124 L272 142 C254 180 230 214 206 244 L188 238 L196 258 C176 286 150 314 120 352Z';
  return (
    <g transform={`${tr(34 * sway, y)} ${rot(-12 * sway, 200, 200)}`}>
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
  const lift = bump(mt, 0.05, 1.3);
  return (
    <g>
      <rect x="88" y="195" width="224" height="150" rx="6" fill={C.mustard} />
      <rect x="88" y="195" width="224" height="20" fill={C.mustardD} opacity=".35" />
      <rect x="178" y="195" width="44" height="150" fill={C.red} />
      <g transform={`${tr(0, -30 * lift)} ${rot(-5 * lift, 120, 200)}`}>
        <rect x="72" y="158" width="256" height="52" rx="8" fill={C.mustardD} />
        <rect x="178" y="158" width="44" height="52" fill={C.redD} />
        <g transform={`translate(200 142) scale(${1 + 0.06 * wobble(mt, 0.5, 2, 3)}) translate(-200 -142)`}>
          <ellipse cx="160" cy="128" rx="40" ry="26" fill={C.red} transform={rot(-22, 160, 128)} />
          <ellipse cx="240" cy="128" rx="40" ry="26" fill={C.red} transform={rot(22, 240, 128)} />
          <circle cx="200" cy="142" r="19" fill={C.redD} />
        </g>
      </g>
    </g>
  );
};

const Hat: Obj = ({ mt }) => {
  const lift = bump(mt, 0.05, 1.35);
  return (
    <g transform={`${tr(0, -42 * lift + 20)} ${rot(-9 * lift, 200, 250)}`}>
      <ellipse cx="200" cy="250" rx="160" ry="38" fill={C.tealD} />
      <path d="M122 245 C118 130 282 130 278 245Z" fill={C.teal} />
      <path d="M122 245 C120 190 140 160 170 148 C140 180 150 215 160 245Z" fill="#fff" opacity=".18" />
      <rect x="120" y="208" width="160" height="30" fill={C.red} />
      <path d="M60 250 C70 285 330 285 340 250 C320 272 80 272 60 250Z" fill={C.tealD} />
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
  const twist = 9 * wobble(mt, 0.7, 1.7);
  const lift = 8 * bump(mt, 0.05, 1.2);
  return (
    <g>
      <rect x="140" y="108" width="120" height="22" fill="#6FA9A4" />
      <rect x="102" y="122" width="196" height="232" rx="46" fill="#7FB5B0" />
      <path d="M118 160 C118 140 130 134 140 134 L140 330 C128 325 118 312 118 290Z" fill="#fff" opacity=".28" />
      <rect x="135" y="200" width="130" height="86" rx="14" fill={C.cream} />
      <rect x="152" y="228" width="96" height="9" rx="4" fill={C.brown} opacity=".5" /><rect x="152" y="248" width="66" height="9" rx="4" fill={C.brown} opacity=".35" />
      <g transform={`${tr(0, -lift)} ${rot(twist, 200, 91)}`}>
        <rect x="125" y="68" width="150" height="46" rx="12" fill={C.mustard} />
        {[145, 170, 195, 220, 245].map((x) => <rect key={x} x={x} y="74" width="6" height="34" rx="3" fill={C.mustardD} opacity=".5" />)}
      </g>
    </g>
  );
};

const Kite: Obj = ({ mt, t }) => {
  const sway = 8 * wobble(mt, 0.7, 1.2) + 3 * Math.sin(t * 0.8);
  const tail = Math.sin(t * 2.2) * 10 + 14 * wobble(mt, 0.9, 1.2);
  return (
    <g transform={rot(sway, 200, 380)}>
      <path d={`M200 290 C${170 + tail} 320 ${230 + tail} 330 200 352 C${175 - tail} 372 ${235 - tail} 380 215 396`} stroke={C.brown} strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx={190 + tail * 0.6} cy="326" rx="14" ry="8" fill={C.red} transform={rot(-30, 190, 326)} />
      <ellipse cx={212 - tail * 0.6} cy="352" rx="14" ry="8" fill={C.teal} transform={rot(30, 212, 352)} />
      <polygon points="200,38 200,160 92,160" fill={C.red} /><polygon points="200,38 200,160 308,160" fill={C.mustard} />
      <polygon points="92,160 200,160 200,292" fill={C.mustard} /><polygon points="308,160 200,160 200,292" fill={C.red} />
      <path d="M200 38 V292 M92 160 H308" stroke={C.brown} strokeWidth="6" strokeLinecap="round" />
      <polygon points="200,38 308,160 200,292 92,160" fill="none" stroke={C.brown} strokeWidth="7" strokeLinejoin="round" />
    </g>
  );
};

const Leaf: Obj = ({ mt, ml }) => {
  // the leaf turns over once, slowly, like it caught a breeze
  const p = easeInOut(clamp01(mt / ml));
  const sx = Math.cos(p * Math.PI * 2);
  const under = sx < 0;
  return (
    <g transform={`translate(200 200) scale(${sx.toFixed(4)} 1) rotate(${(6 * Math.sin(p * Math.PI)).toFixed(2)}) translate(-200 -200)`}>
      <path d="M72 332 C60 182 170 72 332 72 C342 222 250 332 72 332Z" fill={under ? '#93B27E' : C.green} />
      <path d="M72 332 C150 240 230 160 322 82 C300 130 200 270 72 332Z" fill={C.greenD} opacity=".3" />
      <path d="M72 332 C150 250 230 170 320 80" stroke={C.greenD} strokeWidth="9" fill="none" strokeLinecap="round" />
      {[[130, 275, 118, 205], [175, 232, 180, 162], [222, 188, 252, 130], [150, 258, 215, 270], [196, 214, 270, 235], [244, 168, 310, 176]].map(([a, b, c, d]) => <path key={`${a}${b}`} d={`M${a} ${b} L${c} ${d}`} stroke={C.greenD} strokeWidth="5" strokeLinecap="round" />)}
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
      <g key={i} transform={rot(8 * wobble(mt, 0.25 * i, 1.6, 2.4), x, y + 38)}>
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
  const cols = [C.red, C.cream, C.mustard, C.sage, C.pink, C.teal];
  const amp = bump(mt, 0, 1.5);
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const col = cols[(r * 2 + c * 3 + (r > 1 ? 1 : 0)) % cols.length];
    const x = 62 + c * 69, y = 62 + r * 69;
    const dy = -7 * amp * Math.sin(mt * 5 - (c + r) * 0.8);
    cells.push(<g key={`${r}${c}`} transform={tr(0, dy)}>
      <rect x={x} y={y} width="66" height="66" rx="4" fill={col} />
      {(r + c) % 2 === 1 && <polygon points={`${x},${y + 66} ${x + 66},${y + 66} ${x + 66},${y}`} fill="#fff" opacity=".22" />}
    </g>);
  }
  return (
    <g transform={`translate(200 200) skewX(${(2 * amp * Math.sin(mt * 3)).toFixed(3)}) translate(-200 -200)`}>
      <rect x="46" y="46" width="308" height="308" rx="12" fill={C.redD} />
      {cells}
      <rect x="58" y="58" width="284" height="284" rx="8" fill="none" stroke={C.cream} strokeWidth="3" strokeDasharray="9 7" />
    </g>
  );
};

const Rocket: Obj = ({ mt, t }) => {
  const lift = 46 * bump(mt, 0, 1.5);
  const flame = 0.8 + 0.5 * bump(mt, 0, 1.5) + 0.06 * Math.sin(t * 9);
  const puffs = [0, 0.25, 0.5];
  return (
    <g transform={tr(0, 12)}>
      {puffs.map((d, i) => {
        const k = clamp01((mt - d) / 1.1);
        return k > 0 && k < 1 ? <circle key={i} cx={180 + i * 20} cy={350 + 20 * k} r={10 + 18 * k} fill="#fff" opacity={0.7 * (1 - k)} /> : null;
      })}
      <g transform={tr(0, -lift)}>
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
  const p = easeInOut(clamp01(mt / 1.5));
  const dx = lerp(-28, 28, p) * (mt < 0 ? 0 : 1) + (mt < 0 ? -28 : 0);
  const ang = (dx / 36) * (180 / Math.PI);
  const puffs = [0, 0.4, 0.8];
  return (
    <g transform={tr(dx, 0)}>
      {puffs.map((d, i) => {
        const k = clamp01((mt - d) / 1.4);
        return k > 0 && k < 1 ? <circle key={i} cx={105 - 30 * k} cy={118 - 80 * k} r={14 + 16 * k} fill="#fff" opacity={0.75 * (1 - k)} /> : null;
      })}
      <circle cx="105" cy="112" r={12 + Math.sin(t * 1.5) * 1.5} fill="#fff" opacity=".5" />
      <rect x="86" y="138" width="38" height="66" rx="6" fill={C.brownD} /><rect x="78" y="128" width="54" height="18" rx="7" fill={C.brownD} />
      <rect x="48" y="198" width="190" height="98" rx="22" fill={C.teal} />
      <rect x="228" y="140" width="106" height="156" rx="10" fill={C.red} />
      <rect x="216" y="128" width="130" height="20" rx="8" fill={C.brown} />
      <rect x="252" y="166" width="56" height="52" rx="8" fill={C.cream} />
      <rect x="36" y="290" width="312" height="22" rx="8" fill={C.brown} />
      {[100, 190, 290].map((x) => <Wheel key={x} x={x} y={318} r={36} ang={ang} rim={C.redD} hub={C.cream} />)}
    </g>
  );
};

const Umbrella: Obj = ({ mt, t }) => {
  const sway = 8 * wobble(mt, 0.8, 1.5) + 2 * Math.sin(t * 0.8);
  const drops = [[70, 0], [130, 0.45], [270, 0.2], [330, 0.7], [100, 0.95], [300, 1.2]];
  return (
    <g>
      {drops.map(([x, d], i) => {
        const k = clamp01((mt - d) / 0.7);
        return k > 0 && k < 1 ? <path key={i} d={`M${x} ${-20 + 150 * k} q6 10 0 14 q-6 -4 0 -14Z`} fill={C.blue} opacity={0.6 * Math.sin(Math.PI * k)} /> : null;
      })}
      <g transform={rot(sway, 200, 330)}>
        <path d="M200 205 V318 C200 356 150 356 150 318" stroke={C.brown} strokeWidth="13" fill="none" strokeLinecap="round" />
        <path d="M200 40 V58" stroke={C.brown} strokeWidth="10" strokeLinecap="round" />
        <path d="M44 210 C44 108 126 56 200 56 C274 56 356 108 356 210 C330 188 304 188 278 210 C252 188 226 188 200 210 C174 188 148 188 122 210 C96 188 70 188 44 210Z" fill={C.purple} />
        <path d="M200 56 C150 90 128 150 122 210 M200 56 C250 90 272 150 278 210 M200 56 V210" stroke={C.purpleD} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M70 160 C90 110 140 76 180 66" stroke="#fff" strokeWidth="9" opacity=".3" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

const Vase: Obj = ({ mt, t }) => {
  const f = (k: number) => 0.62 + 0.38 * easeOut(clamp01((mt - k * 0.25) / 0.8));
  const sw = 3 * Math.sin(t * 0.9);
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
  const dx = 44 * bump(mt, 0, 1.5);
  const ang = (dx / 44) * (180 / Math.PI);
  const jig = 3 * Math.sin(mt * 9) * bump(mt, 0, 1.5);
  return (
    <g transform={tr(dx - 12, 0)}>
      <g transform={tr(0, jig)}>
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
  // three soft taps, matching three quiet synthesized notes (0.2, 0.55, 0.9 s after the motion starts)
  const cols = [C.red, C.orange, C.mustard, C.sage, C.teal, C.blue, C.purple];
  const taps = [[0.2, 1], [0.55, 3], [0.9, 5]] as const;
  const bars = cols.map((col, i) => {
    const h = 200 - i * 17, x = 58 + i * 42;
    const dip = taps.reduce((a, [at, bi]) => a + (bi === i ? 5 * bump(mt, at - 0.05, 0.3) : 0), 0);
    return <g key={i} transform={tr(0, dip)}>
      <rect x={x} y={221 - h / 2} width="36" height={h} rx="10" fill={col} />
      <circle cx={x + 18} cy={221 - h / 2 + 16} r="4" fill="#fff" opacity=".6" /><circle cx={x + 18} cy={221 + h / 2 - 16} r="4" fill="#fff" opacity=".6" />
    </g>;
  });
  // mallet path: hover over the tapped bar, dip at each tap
  let mx = 0, my = 0;
  if (mt >= 0) {
    const seg = taps.findIndex(([at]) => mt < at + 0.3);
    const [at, bi] = taps[seg === -1 ? taps.length - 1 : seg];
    const prev = seg > 0 ? taps[seg - 1][1] : bi;
    const go = easeInOut(clamp01((mt - (at - 0.35)) / 0.3));
    mx = ((seg === -1 ? bi : lerp(prev, bi, go)) - 3) * 42;
    my = 34 * bump(mt, at - 0.12, 0.3) + (seg === -1 ? -20 * easeInOut(clamp01((mt - 1.2) / 0.5)) : 0);
  }
  return (
    <g transform={tr(0, 20)}>
      <rect x="46" y="168" width="310" height="12" rx="6" fill={C.brown} /><rect x="46" y="262" width="310" height="12" rx="6" fill={C.brown} />
      {bars}
      <g transform={tr(mx, my)}>
        <path d="M290 30 L196 96" stroke={C.brown} strokeWidth="10" strokeLinecap="round" /><circle cx="192" cy="100" r="16" fill={C.red} />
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
  const pull = 120 * bump(mt, 0, 1.5);
  return (
    <g>
      <rect x="128" y="28" width="72" height="344" rx="8" fill={C.teal} /><rect x="200" y="28" width="72" height="344" rx="8" fill="#6AA7A4" />
      <path d="M142 38 V362 M258 38 V362" stroke={C.cream} strokeWidth="4" strokeDasharray="10 9" opacity=".6" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i % 2 ? 200 : 178} y={86 + i * 21} width="22" height="13" rx="3" fill={C.mustard} />)}
      <g transform={tr(0, pull)}>
        <path d="M178 96 H222 L214 150 H186Z" fill={C.mustardD} />
        <rect x="182" y="64" width="36" height="46" rx="14" fill={C.mustard} />
        <rect x="188" y="126" width="24" height="52" rx="10" fill={C.mustard} /><circle cx="200" cy="150" r="7" fill={C.mustardD} />
      </g>
    </g>
  );
};

/** shadow: y of the contact shadow in viewBox units, width, and whether the object floats (fainter, wider shadow) */
export const OBJECTS: Record<string, { C: Obj; shadowY: number; shadowRx: number; float?: boolean }> = {
  apple: { C: Apple, shadowY: 346, shadowRx: 110 },
  alligator: { C: Alligator, shadowY: 365, shadowRx: 170 },
  boy: { C: Boy, shadowY: 400, shadowRx: 120 },
  banana: { C: Banana, shadowY: 330, shadowRx: 130 },
  cat: { C: Cat, shadowY: 380, shadowRx: 100 },
  drum: { C: Drum, shadowY: 352, shadowRx: 120 },
  egg: { C: Egg, shadowY: 352, shadowRx: 95 },
  feather: { C: Feather, shadowY: 368, shadowRx: 110, float: true },
  gift: { C: Gift, shadowY: 350, shadowRx: 130 },
  hat: { C: Hat, shadowY: 300, shadowRx: 160 },
  igloo: { C: Igloo, shadowY: 330, shadowRx: 170 },
  jar: { C: Jar, shadowY: 358, shadowRx: 100 },
  kite: { C: Kite, shadowY: 395, shadowRx: 100, float: true },
  leaf: { C: Leaf, shadowY: 366, shadowRx: 130, float: true },
  moon: { C: Moon, shadowY: 395, shadowRx: 110, float: true },
  nest: { C: Nest, shadowY: 352, shadowRx: 150 },
  orange: { C: Orange, shadowY: 350, shadowRx: 115 },
  pear: { C: Pear, shadowY: 342, shadowRx: 105 },
  quilt: { C: Quilt, shadowY: 362, shadowRx: 150 },
  rocket: { C: Rocket, shadowY: 395, shadowRx: 90 },
  star: { C: Star, shadowY: 395, shadowRx: 110, float: true },
  train: { C: Train, shadowY: 356, shadowRx: 170 },
  umbrella: { C: Umbrella, shadowY: 366, shadowRx: 140 },
  vase: { C: Vase, shadowY: 370, shadowRx: 110 },
  wagon: { C: Wagon, shadowY: 342, shadowRx: 150 },
  xylophone: { C: Xylophone, shadowY: 300, shadowRx: 165 },
  yarn: { C: Yarn, shadowY: 340, shadowRx: 120 },
  zipper: { C: Zipper, shadowY: 378, shadowRx: 80 },
};
