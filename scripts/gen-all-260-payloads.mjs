// gen-all-260-payloads.mjs
// Compiles & validates all 260 physically grounded MengTo 3D Isometric illustrations
// and outputs 14 compact, self-contained Figma Plugin API scripts (one per category, all < 48 KB).

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'scripts', 'cat-payloads');
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1. Strip comments, unused helpers, & redundant whitespace from teal3d.mjs + zerodha-artist.mjs
const strip = s => s
  .replace(/^import[\s\S]*?;\s*/gm, '')
  .replace(/export\s+\{[\s\S]*?\};\s*/gm, '')
  .replace(/\bexport\s+/g, '')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1')
  .replace(/\n\s*\n+/g, '\n')
  .replace(/^\s+/gm, '')
  .replace(/[ \t]+/g, ' ')
  .replace(/, /g, ',')
  .replace(/ => /g, '=>')
  .replace(/ = /g, '=')
  .replace(/ \+ /g, '+')
  .replace(/ - /g, '-')
  .replace(/ \* /g, '*')
  .replace(/ \/ /g, '/')
  .replace(/ \? /g, '?')
  .replace(/ : /g, ':')
  .replace(/ === /g, '===')
  .replace(/ !== /g, '!==')
  .replace(/ <= /g, '<=')
  .replace(/ >= /g, '>=')
  .replace(/ < /g, '<')
  .replace(/ > /g, '>')
  .replace(/ && /g, '&&')
  .replace(/ \|\| /g, '||')
  .replace(/ \{/g, '{')
  .replace(/\{ /g, '{')
  .replace(/ \}/g, '}')
  .replace(/; /g, ';')
  .trim();

const tealSrc = strip(fs.readFileSync(path.join(ROOT, '.claude/skills/illustration-teal-spot/scripts/teal3d.mjs'), 'utf8'))
  .replace(/function makeCam\(/, 'function baseMakeCam(')
  .replace(/\bconst (LW|SHD|FSH|MAT)\b/g, 'var $1')
  .replace(/function torus\([\s\S]*?function recess\(/, 'function torus(){}\nconst floorShadow=(ring,k,z=0)=>keep(hull([...ring,...ring.map(([x,y])=>[x+SHD[0]*k,y+SHD[1]*k])]).map(([x,y])=>pr([x,y,z]))),castShadow=()=>[],groundEllipse=()=>"",liftShadow=(h,d=FSH)=>`<path d="${poly(h.map(q=>[q[0]+d[0],q[1]+d[1]]))}" fill="${C.deep}"/>`;\nfunction coin(){}\nfunction recess(')
  .replace(/function scoop\([\s\S]*?return\{V,pr/, 'function scoop(){}\nconst streak=()=>"";\nreturn{V,pr')
  .replace(/const spark=[\s\S]*?const bbox=/, 'const bbox=')
  .replace(/function card\([\s\S]*$/, '');
const artistSrc = strip(fs.readFileSync(path.join(ROOT, 'scripts/zerodha-artist.mjs'), 'utf8'))
  .replace(/\bconst (LW|SHD|FSH|MAT)\b/g, 'var $1')
  .replace(/function torus\(o\)\{[\s\S]*?function recess\(o\)\{/, 'function torus(){}\nfunction recess(o){')
  .replace(/function faceStripes\([\s\S]*?function faceDots\(/, 'function faceStripes(){return"";}\nfunction faceDots(');

// 2. Shared 3D Grounded Architectural Kit (pure functions using makeArtistCam, Z, MAT, etc.)
const KIT_SRC = strip(`
// Extended vector glyphs for minted coins / seals / badges (zero <text> reliance)
const GPATH = {
  '₹': 'M-7,-9 H8 M-7,-3.5 H8 M-4.5,-9 C1.5,-9 4.5,-5.5 4.5,-2 C4.5,1.5 1,3.5 -5.5,3.5 L5.5,12',
  '✓': 'M-7.5,0.5 L-2,6.5 L8.5,-5.5',
  '✕': 'M-6,-6 L6,6 M6,-6 L-6,6',
  '!': 'M0,-8 V2.5 M0,7.5 V8',
  '?': 'M-4.5,-5.5 C-4.5,-9 4.5,-9 4.5,-4.5 C4.5,-1.5 0,-1 0,2.5 M0,7.5 V8',
  '+': 'M0,-7 V7 M-7,0 H7',
  '-': 'M-7,0 H7',
  '↗': 'M-6.5,6.5 L6.5,-6.5 M-1,-6.5 H6.5 V1',
  '↘': 'M-6.5,-6.5 L6.5,6.5 M-1,6.5 H6.5 V-1',
  '↑': 'M0,7 V-7 M-5.5,-1.5 L0,-7 L5.5,-1.5',
  '↓': 'M0,-7 V7 M-5.5,1.5 L0,7 L5.5,1.5',
  '%': 'M-6,6 L6,-6 M-5,-5 A2.2,2.2 0 1,0 -5.01,-5 Z M5,5 A2.2,2.2 0 1,0 4.99,5 Z',
  '★': 'M0,-8 L2.4,-2.6 L8,-2 L3.8,1.8 L5,7.4 L0,4.5 L-5,7.4 L-3.8,1.8 L-8,-2 L-2.4,-2.6 Z',
  'clock': 'M0,-6.5 V0 L4.5,3',
  'pause': 'M-3.5,-6 V6 M3.5,-6 V6',
  'play': 'M-4,-6.5 L6,0 L-4,6.5 Z',
  'loop': 'M-6,-2 A6.5,6.5 0 0,1 5,-4 M6,2 A6.5,6.5 0 0,1 -5,4 M4,-7 L6,-3.5 L2,-3 M-4,7 L-6,3.5 L-2,3',
  'lock': 'M-4.5,-1 V-4.5 A4.5,4.5 0 0,1 4.5,-4.5 V-1 M-6,-1 H6 V7 H-6 Z',
  'wifi': 'M-7,-2 A10,10 0 0,1 7,-2 M-4.5,1.5 A6.5,6.5 0 0,1 4.5,1.5 M0,5.5 V6',
  'eye': 'M-8,0 C-4,-5.5 4,-5.5 8,0 C4,5.5 -4,5.5 -8,0 Z M0,-2 A2,2 0 1,0 0.01,-2 Z',
  'pin': 'M0,8 C-5.5,2 -6.5,-2 -6.5,-4.5 A6.5,6.5 0 1,1 6.5,-4.5 C6.5,-2 5.5,2 0,8 Z M0,-4.5 A2,2 0 1,0 0.01,-4.5 Z',
  'user': 'M0,-7.5 A3.5,3.5 0 1,0 0.01,-7.5 Z M-7,7 C-7,2 7,2 7,7',
  'bolt': 'M1,-8 L-6,1 H0 L-1,8 L6,-1 H0 Z',
  'heart': 'M0,6.5 C-7,1 -8,-4 -4.5,-6.5 C-2,-8 0,-5.5 0,-4 C0,-5.5 2,-8 4.5,-6.5 C8,-4 7,1 0,6.5 Z',
  'flag': 'M-5,8 V-8 H6 L3,-4 L6,0 H-5',
  'bell': 'M-6,4 H6 M-4.5,4 V-1 A4.5,4.5 0 0,1 4.5,-1 V4 M-1.5,6.5 A1.5,1.5 0 0,0 1.5,6.5',
  'crown': 'M-7,5 L-7,-3 L-3,1 L0,-5 L3,1 L7,-3 L7,5 Z',
  'key': 'M-3,-2 A4,4 0 1,1 1,2 L7,8 M4,5 L6.5,2.5',
  'bull': 'M-7,-5 C-5,-1 -2,0 0,-1 C2,0 5,-1 7,-5 M-4,-1 L-2,6 L0,7 L2,6 L4,-1',
  'bear': 'M-6,-5 A2.5,2.5 0 1,1 -3,-3 M6,-5 A2.5,2.5 0 1,0 3,-3 M-5,0 C-5,-5 5,-5 5,0 C5,5 2,7 0,7 C-2,7 -5,5 -5,0 Z',
  'target': 'M0,-7 A7,7 0 1,0 0.01,-7 Z M0,-3.5 A3.5,3.5 0 1,0 0.01,-3.5 Z',
};

function drawGlyph(g, col = Z.white, sc = 1) {
  const d = GPATH[g];
  if (!d) return '';
  return '<g transform="scale(' + f(sc) + ')">' +
    '<path d="' + d + '" transform="translate(1.2 1.4)" fill="none" stroke="' + Z.ink + '" stroke-opacity="0.48" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</g>';
}

function uFrame(p) { return frame(p, uprightFrame); }

function pipe(cam, sp, r, top = Z.skyLight, side = Z.blueMid) {
  const m = sp.length - 1;
  const cen = s => {
    const u = Math.max(0, Math.min(m - 1e-6, s));
    const i = Math.floor(u), t = u - i;
    return add(sp[i], mul(sub(sp[i + 1], sp[i]), t));
  };
  const frm = s => {
    const i = Math.max(0, Math.min(m - 1, Math.floor(s)));
    const T = norm(sub(sp[i + 1], sp[i]));
    const ref = Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const N = norm(cross(ref, T));
    const B = cross(T, N);
    return { N, B };
  };
  return cam.tube({ cen, frm, r, s0: 0, s1: m, n: Math.max(20, m * 3), top, side }).svg;
}

// Sculptural fluted isometric plinth / deck (monumental hero proportions, never a flat thin tray!)
function deck(cam, w = 122, d = 78, h = 14, mat = MAT.white, well = false, wellFloor = Z.ice) {
  const pw = Math.min(w, 128), pd = Math.min(d, 82), ph = Math.max(h, 13);
  const fr = frame([0, 0, 0]);
  const r = rrect(0, 0, pw, pd, 10, 5);
  let s = cam.floorShadow(r, ph * 0.9, 0, Z.shadow);
  s += cam.solid({ fr, r0: r, z0: 0, r1: r, z1: ph, col: mat }).svg;
  // Architectural vertical flutes on front wall + specular top edge streak + halftone corner dots
  s += cam.wallFlutes(fr, -pw * 0.36, pw * 0.36, -pd / 2, 2.5, ph - 2.5, { step: 7.5, col: mat === MAT.blue || mat === MAT.navy ? Z.white : Z.ink, opacity: 0.24, w: 0.9 });
  s += cam.streak(fr.at([-pw * 0.38, -pd * 0.44, ph]), fr.at([pw * 0.32, -pd * 0.44, ph]), Z.white, 1.9);
  if (well) {
    const rw = rrect(0, 0, pw - 20, pd - 18, 6, 5);
    s += cam.recess({ fr, ring: rw, z: ph, depth: 5.5, wall: mat === MAT.blue ? Z.blueDeep : Z.sky, floor: wellFloor, id: 'w' + Math.round(pw * pd) }).svg;
  } else {
    s += cam.faceDots(fr, ph + 0.3, -pw * 0.38, -pw * 0.14, pd * 0.14, pd * 0.34, { step: 6.5, r: 1.05, col: mat === MAT.blue || mat === MAT.navy ? Z.white : Z.blue, opacity: 0.28 });
  }
  return s;
}

// Grounded stanchion / vertical post with collar socket
function post(cam, x, y, z0, z1, r = 2.6, mat = MAT.navy) {
  const fr = frame([x, y, 0]);
  const b = circle(0, 0, r * 1.6, 14), p = circle(0, 0, r, 12);
  let s = cam.solid({ fr, r0: b, z0, r1: b, z1: z0 + 2.8, col: mat, creases: false, lw: 0.9 }).svg;
  if (z1 > z0 + 2.2) s += cam.solid({ fr, r0: p, z0: z0 + 2, r1: p, z1, col: mat, creases: false, lw: 0.9 }).svg;
  return s;
}

// Grounded upright medallion/badge mounted on a vertical post (NEVER floating!)
function postBadge(cam, x, y, zBase, postH, glyph, mat = MAT.emerald, R = 15, id = 'pb') {
  let s = post(cam, x, y, zBase, zBase + postH, 2.5, MAT.navy);
  const fr = frame([x, y, zBase + postH + R - 2], rotFrame(78 * deg, -14 * deg, 0));
  const ring = circle(0, 0, R, 28);
  const face = mat.cap;
  const gCol = (mat === MAT.white || mat === MAT.ice || mat === MAT.slate) ? Z.blue : Z.white;
  const art = '<g transform="' + cam.mat(fr, 5.5) + '">' +
    '<path d="M' + f(-R * 0.8) + ',' + f(R * 0.3) + ' L' + f(R * 0.3) + ',' + f(-R * 0.8) + ' L' + f(R * 0.7) + ',' + f(-R * 0.4) + ' L' + f(-R * 0.4) + ',' + f(R * 0.7) + ' Z" fill="' + Z.white + '" fill-opacity="0.16"/>' +
    '<circle r="' + f(R - 2.6) + '" fill="none" stroke="' + (gCol === Z.white ? Z.white : Z.blue) + '" stroke-width="1.4" stroke-opacity="0.85"/>' +
    drawGlyph(glyph, gCol, R / 18) + '</g>';
  s += cam.solid({ fr, r0: ring, z0: 0, r1: ring, z1: 5.5, col: { ...mat, cap: face }, creases: false, extra: art }).svg;
  return s;
}

// Socketed 3D candlestick
function candle(cam, x, y, z0, b0, b1, wTop, rBody, mat) {
  const fr = frame([x, y, 0]);
  const sr = circle(0, 0, 3.4, 14), wr = circle(0, 0, 1.6, 10), br = rrect(0, 0, rBody * 2, rBody * 2, 1.5, 4);
  let s = cam.solid({ fr, r0: sr, z0, r1: sr, z1: z0 + 2.4, col: MAT.navy, creases: false, lw: 0.9 }).svg;
  if (b0 > z0 + 2) s += cam.solid({ fr, r0: wr, z0: z0 + 1.8, r1: wr, z1: b0 + 1, col: MAT.navy, creases: false, lw: 0.9 }).svg;
  s += cam.solid({ fr, r0: br, z0: b0, r1: br, z1: b1, col: mat, creases: true, lw: 1.05 }).svg;
  if (wTop > b1 + 1) s += cam.solid({ fr, r0: wr, z0: b1 - 0.5, r1: wr, z1: wTop, col: MAT.navy, creases: false, lw: 0.9 }).svg;
  return s;
}

// Upright 3D document/card seated inside a recessed slot + optional flush-riveted corner seal
function docCard(cam, x, y, zBase, w = 68, h = 50, mat = MAT.white, barCol = Z.blue, seal = null, sealMat = MAT.emerald, lines = 3) {
  let s = '';
  const frSlot = frame([x, y, 0]);
  const slotR = rrect(0, 0, w + 8, 10, 3, 4);
  s += cam.solid({ fr: frSlot, r0: slotR, z0: zBase, r1: slotR, z1: zBase + 2.5, col: MAT.navy, creases: false, lw: 0.9 }).svg;
  const frD = uFrame([x, y, zBase + h / 2 + 1]);
  const dRing = rrect(0, 0, w, h, 5, 4);
  const edgeCol = mat === MAT.white ? Z.skyLight : mat.front;
  const faceCol = mat === MAT.white ? Z.white : mat.cap;
  s += cam.slab({ fr: frD, pts: dRing, depth: 4.5, face: faceCol, side: edgeCol }).svg;
  let art = '';
  const topY = -h / 2 + 10;
  for (let i = 0; i < lines; i++) {
    const lw2 = i === 0 ? w * 0.52 : (i === 1 ? w * 0.72 : w * 0.58);
    const col = i === 0 ? barCol : Z.skyLight;
    art += '<rect x="' + f(-w / 2 + 8) + '" y="' + f(topY + i * 10) + '" width="' + f(lw2) + '" height="' + (i === 0 ? 5.5 : 4) + '" rx="2" fill="' + col + '"/>';
  }
  s += '<g transform="' + cam.mat(frD, 0) + '">' + art + '</g>';
  if (seal) {
    const frS = frame([x + w * 0.38, y - 3, zBase + h - 4], rotFrame(90 * deg, 0, 0));
    const sRing = circle(0, 0, 12.5, 24);
    const gCol = (sealMat === MAT.white || sealMat === MAT.ice || sealMat === MAT.slate) ? Z.blue : Z.white;
    const sArt = '<g transform="' + cam.mat(frS, 4.5) + '"><circle r="10.2" fill="none" stroke="' + (gCol === Z.white ? Z.white : Z.blue) + '" stroke-width="1.3" stroke-opacity="0.85"/>' + drawGlyph(seal, gCol, 0.72) + '</g>';
    s += cam.solid({ fr: frS, r0: sRing, z0: 0, r1: sRing, z1: 4.5, col: { ...sealMat, cap: sealMat.cap }, creases: false, extra: sArt }).svg;
  }
  return s;
}

// 3D Grounded Shield on Dark-Navy Plinth
function shieldObj(cam, x, y, zBase = 0, sc = 1, mat = MAT.emerald, glyph = '✓') {
  let s = '';
  const frP = frame([x, y, zBase]);
  const rP = rrect(0, 0, 32 * sc, 16 * sc, 4 * sc, 4);
  if (zBase === 0) s += cam.floorShadow(rrect(x, y, 32 * sc, 16 * sc, 4 * sc, 4), 16 * sc, 0, Z.shadow);
  s += cam.solid({ fr: frP, r0: rP, z0: 0, r1: rrect(0, 0, 26 * sc, 12 * sc, 3 * sc, 4), z1: 6 * sc, col: MAT.navy }).svg;
  const frS = uFrame([x, y, zBase + 26 * sc]);
  const pts = [[0, -21], [17, -14], [15, 4], [0, 20], [-15, 4], [-17, -14]].map(([px, py]) => [px * sc, py * sc]);
  s += cam.slab({ fr: frS, pts, depth: 6.5 * sc, face: mat.cap, side: mat.right }).svg;
  if (glyph) {
    s += '<g transform="' + cam.mat(frS, 0) + '">' + drawGlyph(glyph, mat === MAT.white ? Z.blue : Z.white, 0.95 * sc) + '</g>';
  }
  return s;
}

// 3D Grounded Padlock with Twin Collar Sockets + Solid U-Shackle
function padlockObj(cam, x, y, zBase = 0, sc = 1, mat = MAT.blue) {
  let s = '';
  const fr = frame([x, y, zBase]);
  const w = 66 * sc, d = 28 * sc, h = 50 * sc;
  if (zBase === 0) s += cam.floorShadow(rrect(x, y, w, d, 9 * sc, 5), h * 0.65, 0, Z.shadow);
  const ring = rrect(0, 0, w, d, 9 * sc, 5);
  s += cam.solid({ fr, r0: ring, z0: 0, r1: ring, z1: h, col: mat }).svg;
  s += cam.streak(fr.at([-w * 0.4, -d * 0.44, h]), fr.at([w * 0.3, -d * 0.44, h]), Z.white, 1.9);
  const frF = uFrame([x, y - d / 2 - 0.5, zBase + h * 0.48]);
  s += '<g transform="' + cam.mat(frF, 0) + '"><circle cx="0" cy="' + f(-4.5 * sc) + '" r="' + f(6.5 * sc) + '" fill="' + Z.ink + '"/><polygon points="' + f(-3.5 * sc) + ',' + f(-1.5 * sc) + ' ' + f(3.5 * sc) + ',' + f(-1.5 * sc) + ' ' + f(5.8 * sc) + ',' + f(11 * sc) + ' ' + f(-5.8 * sc) + ',' + f(11 * sc) + '" fill="' + Z.ink + '"/></g>';
  const sockR = circle(0, 0, 8.2 * sc, 18);
  for (const sx of [-18 * sc, 18 * sc]) {
    s += cam.solid({ fr: frame([x + sx, y, zBase]), r0: sockR, z0: h - 0.5, r1: sockR, z1: h + 4 * sc, col: MAT.navy, creases: false }).svg;
  }
  const sp = [];
  for (let i = 0; i <= 8; i++) sp.push([x - 18 * sc, y, zBase + h + (2 + 12 * (i / 8)) * sc]);
  for (let i = 1; i <= 20; i++) {
    const a = Math.PI - (Math.PI * i) / 20;
    sp.push([x + 18 * sc * Math.cos(a), y, zBase + h + (14 + 18 * Math.sin(a)) * sc]);
  }
  for (let i = 1; i <= 8; i++) sp.push([x + 18 * sc, y, zBase + h + (14 - 12 * (i / 8)) * sc]);
  s += pipe(cam, sp, 5.5 * sc, Z.skyLight, Z.blueMid);
  return s;
}

// Grounded 3D Coin Stack seated inside a docking ring
function coinStack(cam, x, y, zBase = 0, count = 2, R = 16, mat = MAT.blue, glyph = '₹', id = 'cs', ringBase = true) {
  let s = '';
  const fr = frame([x, y, zBase]);
  if (zBase === 0) s += cam.floorShadow(circle(x, y, R + 3, 20), 10 + count * 6, 0, Z.shadow);
  if (ringBase) {
    s += cam.solid({ fr, r0: circle(0, 0, R + 3.2, 20), z0: 0, r1: circle(0, 0, R + 1.5, 20), z1: 4.5, col: MAT.navy, creases: false }).svg;
  }
  const startZ = ringBase ? 4.5 : 0;
  for (let i = 0; i < count; i++) {
    s += cam.milledCoin({
      pos: [x, y, zBase + startZ + i * 6.5],
      rot: [0, 0, 0],
      R, depth: 5.8,
      mat, face: mat.cap,
      glyph: i === count - 1 ? glyph : '',
      teeth: 16,
      id: id + '_' + i,
    }).svg;
  }
  return s;
}

// 3D Donut Wedge
function donutWedge(cam, cx, cy, z0, z1, rIn, rOut, a0Deg, a1Deg, mat, seg = 16) {
  const fr = frame([cx, cy, 0]);
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const a = (a0Deg + (a1Deg - a0Deg) * (i / seg)) * deg;
    pts.push([rOut * Math.cos(a), rOut * Math.sin(a)]);
  }
  for (let i = seg; i >= 0; i--) {
    const a = (a0Deg + (a1Deg - a0Deg) * (i / seg)) * deg;
    pts.push([rIn * Math.cos(a), rIn * Math.sin(a)]);
  }
  const B = pts.map(p => fr.at([p[0], p[1], z0]));
  const T = pts.map(p => fr.at([p[0], p[1], z1]));
  const N = pts.length;
  let o = '';
  const walls = [];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    const mid = mul(add(B[i], T[j]), 0.5);
    const depth = -(mid[0] * cam.V[0] + mid[1] * cam.V[1] + mid[2] * cam.V[2]);
    const e1 = sub(B[j], B[i]), e2 = [0, 0, z1 - z0];
    const nx = e1[1] * e2[2], ny = -e1[0] * e2[2];
    const col = nx > 0 ? mat.right : (ny < 0 ? mat.front : mat.left);
    walls.push({ q: [B[i], B[j], T[j], T[i]].map(cam.pr), depth, col });
  }
  walls.sort((a, b) => b.depth - a.depth);
  for (const w of walls) o += '<path d="' + poly(w.q) + '" fill="' + w.col + '" stroke="' + w.col + '" stroke-width="0.4" stroke-linejoin="round"/>';
  cam.keep([...B, ...T].map(cam.pr));
  o += '<path d="' + poly(T.map(cam.pr)) + '" fill="' + mat.cap + '" stroke="' + Z.ink + '" stroke-width="' + LW + '" stroke-linejoin="round"/>';
  const botOut = [];
  for (let i = 0; i <= seg; i++) botOut.push(cam.pr(B[i]));
  o += '<path d="' + line(botOut) + '" fill="none" stroke="' + Z.ink + '" stroke-width="' + LW + '" stroke-linecap="round"/>';
  for (const idx of [0, seg, seg + 1, N - 1]) o += '<path d="' + line([cam.pr(B[idx]), cam.pr(T[idx])]) + '" fill="none" stroke="' + Z.ink + '" stroke-width="' + LW + '" stroke-linecap="round"/>';
  return o;
}

// 3D Upright Smartphone seated on a grounded dock base
function phoneObj(cam, x, y, zBase = 0, sc = 1, mode = 'chart', accent = Z.blue) {
  let s = '';
  const frDock = frame([x, y, zBase]);
  const dRing = rrect(0, 0, 56 * sc, 24 * sc, 6 * sc, 4);
  if (zBase === 0) s += cam.floorShadow(rrect(x, y, 56 * sc, 24 * sc, 6 * sc, 4), 20 * sc, 0, Z.shadow);
  s += cam.solid({ fr: frDock, r0: dRing, z0: 0, r1: rrect(0, 0, 50 * sc, 18 * sc, 4 * sc, 4), z1: 7 * sc, col: MAT.navy }).svg;
  const frP = uFrame([x, y, zBase + 46 * sc]);
  const pRing = rrect(0, 0, 48 * sc, 80 * sc, 8 * sc, 5);
  s += cam.slab({ fr: frP, pts: pRing, depth: 7 * sc, face: Z.white, side: Z.blue }).svg;
  let art = '<rect x="' + f(-20 * sc) + '" y="' + f(-33 * sc) + '" width="' + f(40 * sc) + '" height="' + f(62 * sc) + '" rx="' + f(4 * sc) + '" fill="' + Z.ice + '" stroke="' + Z.ink + '" stroke-width="1"/>';
  if (mode === 'chart') {
    art += '<path d="M-15,12 L-5,2 L4,7 L15,-12" transform="scale(' + f(sc) + ')" fill="none" stroke="' + accent + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    art += '<rect x="' + f(-14 * sc) + '" y="' + f(-24 * sc) + '" width="' + f(22 * sc) + '" height="' + f(4.5 * sc) + '" rx="2" fill="' + accent + '"/>';
  } else if (mode === 'otp') {
    for (let i = 0; i < 4; i++) {
      const bx = (-15 + i * 8.2) * sc;
      art += '<rect x="' + f(bx) + '" y="' + f(-8 * sc) + '" width="' + f(6.5 * sc) + '" height="' + f(10 * sc) + '" rx="1.8" fill="' + (i === 3 && accent === Z.coral ? Z.coral : Z.white) + '" stroke="' + accent + '" stroke-width="1.2"/>';
    }
    art += '<rect x="' + f(-12 * sc) + '" y="' + f(10 * sc) + '" width="' + f(24 * sc) + '" height="' + f(6 * sc) + '" rx="3" fill="' + accent + '"/>';
  } else if (mode === 'glyph') {
    art += drawGlyph(accent, Z.blue, 1.15 * sc);
  } else if (mode === 'mpin') {
    for (let i = 0; i < 4; i++) art += '<circle cx="' + f((-12 + i * 8) * sc) + '" cy="' + f(-4 * sc) + '" r="' + f(2.6 * sc) + '" fill="' + accent + '"/>';
    art += '<rect x="' + f(-13 * sc) + '" y="' + f(8 * sc) + '" width="' + f(26 * sc) + '" height="' + f(6 * sc) + '" rx="3" fill="' + accent + '"/>';
  }
  s += '<g transform="' + cam.mat(frP, 0) + '">' + art + '</g>';
  return s;
}

// 3D Grounded Magnifying Loupe resting on a surface at zBase
function loupeObj(cam, x, y, zBase = 12, glyph = '₹', accent = Z.blue) {
  let s = '';
  const frH = frame([x - 30, y - 24, zBase], rotFrame(0, 0, 32 * deg));
  s += cam.solid({ fr: frH, r0: rrect(0, 0, 36, 9, 4, 4), z0: 0, r1: rrect(0, 0, 36, 9, 4, 4), z1: 7.5, col: MAT.navy }).svg;
  const frF = frame([x - 16, y - 14, zBase], rotFrame(0, 0, 32 * deg));
  s += cam.solid({ fr: frF, r0: rrect(0, 0, 9, 10, 2, 4), z0: 0, r1: rrect(0, 0, 9, 10, 2, 4), z1: 7.5, col: MAT.ice }).svg;
  const frL = frame([x + 6, y + 6, zBase + 3], rotFrame(16 * deg, -14 * deg, 0));
  const lensArt = '<g transform="' + cam.mat(frL, 8) + '"><circle r="21" fill="' + Z.white + '" fill-opacity="0.94" stroke="' + Z.ink + '" stroke-width="1.3"/>' +
    '<path d="M-13,-8 L8,-15 L12,-10 L-9,-3 Z" fill="' + Z.skyLight + '" fill-opacity="0.55"/>' +
    (glyph ? drawGlyph(glyph, accent, 0.95) : '') + '</g>';
  s += cam.solid({ fr: frL, r0: circle(0, 0, 26, 32), z0: 0, r1: circle(0, 0, 26, 32), z1: 8, col: MAT.blue, creases: false, extra: lensArt }).svg;
  return s;
}

// 3D Grounded Wallet
function walletObj(cam, x, y, zBase = 0, mat = MAT.blue, hasCoin = true, coinMat = MAT.gold, badge = null, badgeMat = MAT.emerald) {
  let s = '';
  const fr = frame([x, y, zBase]);
  const r = rrect(0, 0, 82, 54, 10, 5);
  if (zBase === 0) s += cam.floorShadow(rrect(x, y, 82, 54, 10, 5), 26, 0, Z.shadow);
  s += cam.solid({ fr, r0: r, z0: 0, r1: r, z1: 30, col: mat }).svg;
  s += cam.wallFlutes(fr, -32, 16, -27, 4, 26, { step: 7, col: Z.white, opacity: 0.22 });
  s += cam.streak(fr.at([-34, -24, 30]), fr.at([22, -24, 30]), Z.white, 1.8);
  // Leather/clasp strap on front-right
  const frC = frame([x + 28, y - 22, zBase]);
  s += cam.solid({ fr: frC, r0: rrect(0, 0, 22, 14, 4, 4), z0: 10, r1: rrect(0, 0, 22, 14, 4, 4), z1: 22, col: MAT.navy }).svg;
  // Recessed interior slot
  s += cam.recess({ fr, ring: rrect(0, 2, 66, 30, 5, 4), z: 30, depth: 6, wall: Z.blueDeep, floor: Z.ink, id: 'wal' + Math.round(x + y) }).svg;
  if (hasCoin) {
    s += cam.milledCoin({ pos: [x - 8, y + 2, zBase + 36], rot: [76, -14, 0], R: 17, depth: 5.5, mat: coinMat, face: coinMat.cap, glyph: '₹', teeth: 20, id: 'wc' + Math.round(x) }).svg;
  }
  if (badge) s += postBadge(cam, x + 30, y + 18, zBase + 30, 10, badge, badgeMat, 14, 'wb');
  return s;
}

// 3D Grounded Bank / Exchange / Corporate Building
function buildingObj(cam, x, y, zBase = 0, sc = 1, mat = MAT.white, cols = 3, roofMat = MAT.blue) {
  let s = '';
  const fr = frame([x, y, zBase]);
  const bw = 76 * sc, bd = 52 * sc;
  if (zBase === 0) s += cam.floorShadow(rrect(x, y, bw, bd, 5 * sc, 4), 40 * sc, 0, Z.shadow);
  s += cam.solid({ fr, r0: rrect(0, 0, bw, bd, 5 * sc, 4), z0: 0, r1: rrect(0, 0, bw - 6 * sc, bd - 6 * sc, 4 * sc, 4), z1: 9 * sc, col: MAT.navy }).svg;
  // Core back body
  s += cam.solid({ fr, r0: rrect(0, 4 * sc, bw - 14 * sc, bd - 18 * sc, 3 * sc, 4), z0: 9 * sc, r1: rrect(0, 4 * sc, bw - 14 * sc, bd - 18 * sc, 3 * sc, 4), z1: 42 * sc, col: mat }).svg;
  // Columns along front
  for (let i = 0; i < cols; i++) {
    const cx = (-bw * 0.34 + (bw * 0.68 * i) / Math.max(1, cols - 1));
    s += cam.solid({ fr: frame([x + cx, y - bd * 0.32, zBase]), r0: circle(0, 0, 4.5 * sc, 12), z0: 9 * sc, r1: circle(0, 0, 4.2 * sc, 12), z1: 42 * sc, col: MAT.ice, creases: false }).svg;
  }
  // Roof pediment
  s += cam.solid({ fr, r0: rrect(0, 0, bw + 4 * sc, bd + 2 * sc, 4 * sc, 4), z0: 42 * sc, r1: rrect(0, 0, bw - 14 * sc, bd - 12 * sc, 3 * sc, 4), z1: 54 * sc, col: roofMat }).svg;
  return s;
}

// 3D Grounded Calendar Block
function calendarObj(cam, x, y, zBase = 0, mat = MAT.white, headMat = MAT.blue, badge = null, badgeMat = MAT.emerald) {
  let s = '';
  const fr = frame([x, y, zBase]);
  const r = rrect(0, 0, 86, 74, 9, 5);
  if (zBase === 0) s += cam.floorShadow(rrect(x, y, 86, 74, 9, 5), 18, 0, Z.shadow);
  s += cam.solid({ fr, r0: r, z0: 0, r1: r, z1: 16, col: mat }).svg;
  s += cam.wallFlutes(fr, -34, 34, -37, 3, 13, { step: 7.5, col: Z.ink, opacity: 0.22 });
  s += cam.streak(fr.at([-34, -33, 16]), fr.at([30, -33, 16]), Z.white, 1.8);
  // Header strip on top-back edge
  const frH = frame([x, y + 24, zBase]);
  s += cam.solid({ fr: frH, r0: rrect(0, 0, 86, 22, 6, 4), z0: 15.5, r1: rrect(0, 0, 86, 22, 6, 4), z1: 21, col: headMat }).svg;
  // Twin binding rings
  for (const bx of [-22, 22]) {
    s += cam.solid({ fr: frame([x + bx, y + 32, zBase]), r0: circle(0, 0, 4.2, 12), z0: 20, r1: circle(0, 0, 4.2, 12), z1: 27, col: MAT.navy, creases: false }).svg;
  }
  // Grid date dots on top surface
  s += cam.faceDots(fr, 16.5, -28, 28, -22, 6, { step: 14, r: 3.2, col: headMat === MAT.slate ? Z.slate : Z.blue, opacity: 0.72 });
  if (badge) s += postBadge(cam, x + 32, y - 24, zBase + 16, 12, badge, badgeMat, 14, 'calb');
  return s;
}

// 3D Conduit Pipe connecting two floor coordinates
function conduit(cam, p0, p1, z = 4.5, r = 3.2) {
  const sp = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    sp.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, z]);
  }
  return pipe(cam, sp, r, Z.sky, Z.blueMid);
}

// 3D Bar Chart on Deck
function barsScene(cam, heights, mats, badgeGlyph = null, badgeMat = MAT.emerald) {
  let s = deck(cam, 144, 88, 10, MAT.white, false);
  const n = heights.length;
  for (let i = n - 1; i >= 0; i--) {
    const x = -42 + (84 * i) / Math.max(1, n - 1);
    const fr = frame([x, 0, 10]);
    const r = rrect(0, 0, 22, 22, 3.5, 4);
    s += cam.solid({ fr, r0: r, z0: 0, r1: r, z1: heights[i], col: mats[i] }).svg;
    s += cam.streak(fr.at([-7, -9, heights[i]]), fr.at([7, -9, heights[i]]), Z.white, 1.5);
  }
  if (badgeGlyph) s += postBadge(cam, 46, -24, 10, 16, badgeGlyph, badgeMat, 15, 'bb');
  return s;
}

// 3D Bull / Bear Pedestal + 3 Socketed Candles
function bullBearScene(cam, isBull) {
  let s = deck(cam, 148, 92, 10, MAT.white, false);
  const emMat = isBull ? MAT.emerald : MAT.coral;
  const frP = frame([-34, 4, 10]);
  s += cam.solid({ fr: frP, r0: rrect(0, 0, 44, 44, 7, 5), z0: 0, r1: rrect(0, 0, 40, 40, 6, 5), z1: 12, col: MAT.navy }).svg;
  const frE = uFrame([-34, 4, 42]);
  s += cam.slab({ fr: frE, pts: circle(0, 0, 22, 24), depth: 6, face: emMat.cap, side: emMat.right }).svg;
  s += '<g transform="' + cam.mat(frE, 0) + '">' + drawGlyph(isBull ? 'bull' : 'bear', Z.white, 1.45) + '</g>';
  if (isBull) {
    s += candle(cam, 10, 4, 10, 18, 36, 44, 6.5, MAT.ice);
    s += candle(cam, 30, 4, 10, 24, 52, 62, 6.5, MAT.blue);
    s += candle(cam, 50, 4, 10, 32, 68, 78, 6.5, MAT.emerald);
  } else {
    s += candle(cam, 10, 4, 10, 32, 68, 78, 6.5, MAT.blue);
    s += candle(cam, 30, 4, 10, 22, 50, 60, 6.5, MAT.coral);
    s += candle(cam, 50, 4, 10, 15, 34, 42, 6.5, MAT.coral);
  }
  return s;
}

// 3D Rail Chart (Stop-Loss / Target / Limit / Volatility)
function railScene(cam, railZ, railMat, badgeGlyph, cMats) {
  let s = deck(cam, 148, 92, 10, MAT.white, false);
  s += candle(cam, -32, 8, 10, 22, 54, 64, 6.5, cMats[0]);
  s += candle(cam, -6, 8, 10, 18, 46, 56, 6.5, cMats[1]);
  s += candle(cam, 20, 8, 10, 26, 62, 72, 6.5, cMats[2]);
  // Twin stanchions supporting horizontal rail
  s += post(cam, -54, -20, 10, railZ, 2.8, MAT.navy);
  s += post(cam, 42, -20, 10, railZ, 2.8, MAT.navy);
  const frR = frame([-6, -20, railZ]);
  s += cam.solid({ fr: frR, r0: rrect(0, 0, 106, 7, 2.5, 4), z0: 0, r1: rrect(0, 0, 106, 7, 2.5, 4), z1: 6, col: railMat }).svg;
  s += postBadge(cam, 42, -20, railZ + 6, 4, badgeGlyph, railMat, 15, 'rb');
  return s;
}

// 3D Donut Scene
function donutScene(cam, slices, badgeGlyph = null, badgeMat = MAT.emerald, exploded = false) {
  let s = cam.floorShadow(circle(0, 0, 56, 28), 16, 0, Z.shadow);
  for (const sl of slices) {
    const dx = exploded && sl.pop ? 8 : 0, dy = exploded && sl.pop ? -4 : 0;
    s += donutWedge(cam, dx, dy, 0, sl.h || 18, 22, 52, sl.a0, sl.a1, sl.mat, 16);
  }
  s += cam.streak([ -24, -46, 18 ], [ 14, -48, 18 ], Z.white, 1.8);
  s += cam.faceDots(frame([0, 0, 0]), 0.3, -12, 12, -12, 12, { step: 6, r: 1.1, col: Z.blue, opacity: 0.25 });
  if (badgeGlyph) s += postBadge(cam, 38, -18, 18, 14, badgeGlyph, badgeMat, 15, 'db');
  return s;
}

// 3D Speech Bubbles / Help Support
function bubblesScene(cam, mat1 = MAT.blue, mat2 = MAT.white, glyph1 = '?', glyph2 = null) {
  let s = deck(cam, 140, 86, 10, MAT.ice, false);
  const fr1 = uFrame([-18, 8, 44]);
  s += cam.slab({ fr: fr1, pts: rrect(0, 0, 62, 44, 10, 5), depth: 6, face: mat1.cap, side: mat1.front }).svg;
  s += post(cam, -18, 8, 10, 22, 2.6, MAT.navy);
  if (glyph1) s += '<g transform="' + cam.mat(fr1, 0) + '">' + drawGlyph(glyph1, mat1 === MAT.white ? Z.blue : Z.white, 1.25) + '</g>';
  const fr2 = uFrame([28, -12, 34]);
  s += post(cam, 28, -12, 10, 18, 2.4, MAT.navy);
  s += cam.slab({ fr: fr2, pts: rrect(0, 0, 48, 34, 8, 5), depth: 5, face: mat2.cap, side: mat2.front }).svg;
  if (glyph2) s += '<g transform="' + cam.mat(fr2, 0) + '">' + drawGlyph(glyph2, mat2 === MAT.white ? Z.blue : Z.white, 1.0) + '</g>';
  else s += '<g transform="' + cam.mat(fr2, 0) + '"><circle cx="-10" cy="0" r="3" fill="' + Z.blue + '"/><circle cx="0" cy="0" r="3" fill="' + Z.blue + '"/><circle cx="10" cy="0" r="3" fill="' + Z.blue + '"/></g>';
  return s;
}

// 3D Open Education Book
function bookScene(cam, badgeGlyph = '₹', badgeMat = MAT.blue) {
  let s = cam.floorShadow(rrect(0, 0, 126, 84, 8, 4), 14, 0, Z.shadow);
  const frL = frame([-30, 0, 0], rotFrame(0, -10 * deg, 0));
  const frR = frame([30, 0, 0], rotFrame(0, 10 * deg, 0));
  s += cam.solid({ fr: frame([0, 0, 0]), r0: rrect(0, 0, 16, 80, 3, 4), z0: 0, r1: rrect(0, 0, 16, 80, 3, 4), z1: 12, col: MAT.navy }).svg;
  s += cam.solid({ fr: frL, r0: rrect(0, 0, 58, 76, 4, 4), z0: 2, r1: rrect(0, 0, 58, 76, 4, 4), z1: 14, col: MAT.white }).svg;
  s += cam.solid({ fr: frR, r0: rrect(0, 0, 58, 76, 4, 4), z0: 2, r1: rrect(0, 0, 58, 76, 4, 4), z1: 14, col: MAT.ice }).svg;
  s += cam.faceDots(frL, 14.4, -20, 18, -24, 24, { step: 8, r: 1.15, col: Z.blue, opacity: 0.28 });
  s += cam.streak(frL.at([-22, -34, 14]), frL.at([20, -34, 14]), Z.white, 1.8);
  s += postBadge(cam, 0, 0, 12, 16, badgeGlyph, badgeMat, 18, 'bkb');
  return s;
}

// 3D Gift Box
function giftScene(cam, mat = MAT.blue, open = false, coinMat = MAT.gold) {
  let s = '';
  const fr = frame([0, 0, 0]);
  const r = rrect(0, 0, 74, 74, 8, 5);
  s += cam.floorShadow(r, 34, 0, Z.shadow);
  s += cam.solid({ fr, r0: r, z0: 0, r1: r, z1: 38, col: mat }).svg;
  s += cam.wallFlutes(fr, -30, 30, -37, 4, 34, { step: 7, col: Z.white, opacity: 0.24 });
  s += cam.streak(fr.at([-30, -34, 38]), fr.at([26, -34, 38]), Z.white, 1.8);
  // Ribbon bands
  s += cam.solid({ fr, r0: rrect(0, 0, 16, 76, 2, 4), z0: 0, r1: rrect(0, 0, 16, 76, 2, 4), z1: 39, col: MAT.gold }).svg;
  s += cam.solid({ fr, r0: rrect(0, 0, 76, 16, 2, 4), z0: 0, r1: rrect(0, 0, 76, 16, 2, 4), z1: 39, col: MAT.gold }).svg;
  if (!open) {
    s += cam.solid({ fr, r0: rrect(0, 0, 82, 82, 8, 5), z0: 38, r1: rrect(0, 0, 82, 82, 8, 5), z1: 50, col: mat === MAT.slate ? MAT.white : MAT.ice }).svg;
  } else {
    s += postBadge(cam, 0, 0, 38, 12, '₹', coinMat, 18, 'gb');
  }
  return s;
}

// 3D Hub + Conduits + Nodes (Dividends / Diversification / Active Sessions / Link Bank)
function hubScene(cam, centerMat = MAT.blue, centerGlyph = '₹', nodes = []) {
  let s = '';
  s += cam.floorShadow(circle(0, 14, 30, 24), 16, 0, Z.shadow);
  for (const nd of nodes) s += cam.floorShadow(circle(nd.x, nd.y, 18, 20), 12, 0, Z.shadow);
  for (const nd of nodes) s += conduit(cam, [0, 14], [nd.x, nd.y], 4.5, nd.broken ? 2.2 : 3.2);
  // Central hub pedestal + coin
  const frC = frame([0, 14, 0]);
  s += cam.solid({ fr: frC, r0: circle(0, 0, 28, 24), z0: 0, r1: circle(0, 0, 24, 24), z1: 12, col: MAT.navy, creases: false }).svg;
  s += cam.milledCoin({ pos: [0, 14, 12], rot: [0, 0, 0], R: 22, depth: 7, mat: centerMat, face: centerMat.cap, glyph: centerGlyph, teeth: 24, id: 'hc' }).svg;
  for (let i = 0; i < nodes.length; i++) {
    const nd = nodes[i];
    s += coinStack(cam, nd.x, nd.y, 0, nd.cnt || 2, 14, nd.mat || MAT.emerald, nd.g || '₹', 'hn' + i, true);
  }
  return s;
}

// 3D Steps Scene
function stepsScene(cam, mats = [MAT.white, MAT.ice, MAT.white, MAT.blue], badgeGlyph = '↗', badgeMat = MAT.emerald, frontCoin = true) {
  let s = '';
  const hs = [18, 38, 60, 82];
  for (let i = 0; i < 4; i++) s += cam.floorShadow(rrect(-42 + i * 32, 14 - i * 8, 30, 38, 4, 4), hs[i] * 0.45, 0, Z.shadow);
  for (let i = 3; i >= 0; i--) {
    const fr = frame([-42 + i * 32, 14 - i * 8, 0]);
    const r = rrect(0, 0, 30, 38, 4, 4);
    s += cam.solid({ fr, r0: r, z0: 0, r1: r, z1: hs[i], col: mats[i] }).svg;
    s += cam.wallFlutes(fr, -11, 11, -19, 4, hs[i] - 4, { step: 5, col: i === 3 ? Z.white : Z.blue, opacity: 0.22 });
  }
  s += postBadge(cam, 54, -10, 82, 12, badgeGlyph, badgeMat, 15, 'stb');
  if (frontCoin) {
    s += cam.floorShadow(rrect(-56, -16, 30, 20, 4, 4), 10, 0, Z.shadow);
    s += cam.solid({ fr: frame([-56, -16, 0]), r0: rrect(0, 0, 30, 20, 4, 4), z0: 0, r1: rrect(0, 0, 30, 20, 4, 4), z1: 7, col: MAT.navy }).svg;
    s += cam.milledCoin({ pos: [-56, -16, 28], rot: [76, -12, 0], R: 22, depth: 7, mat: MAT.blue, face: Z.blue, glyph: '₹', id: 'stc' }).svg;
  }
  return s;
}

// 3D Gold Ingots + Seated Coin
function goldScene(cam) {
  let s = '';
  const ingot = (cx, cy, z0, h, ang) => {
    const fr = frame([cx, cy, z0], rotFrame(0, 0, ang * deg));
    const bR = rrect(0, 0, 68, 34, 4.5, 4), tR = rrect(0, 0, 52, 22, 3, 4);
    let o = z0 === 0 ? cam.floorShadow(bR.map(([px, py]) => { const p = fr.at([px, py, 0]); return [p[0], p[1]]; }), h * 0.85, 0, Z.shadow) : '';
    o += cam.solid({ fr, r0: bR, z0: 0, r1: tR, z1: h, col: MAT.gold }).svg;
    return o;
  };
  s += ingot(10, 12, 0, 20, -8);
  s += ingot(-12, -10, 0, 20, 6);
  s += ingot(-2, 2, 20, 20, -12);
  s += cam.floorShadow(circle(38, -22, 18, 20), 16, 0, Z.shadow);
  s += cam.milledCoin({ pos: [38, -22, 22], rot: [78, -22, 6], R: 22, depth: 7, mat: MAT.gold, face: Z.gold, rim: Z.goldLight, glyph: '₹', id: 'gc' }).svg;
  return s;
}

// 3D Commodities: Barrel + Gold Ingot + Grounded Energy Cell
function commoditiesScene(cam) {
  let s = deck(cam, 144, 92, 10, MAT.white, false);
  const frB = frame([-34, 8, 10]);
  s += cam.solid({ fr: frB, r0: circle(0, 0, 20, 24), z0: 0, r1: circle(0, 0, 20, 24), z1: 52, col: MAT.blue, creases: false }).svg;
  for (const rz of [14, 34]) s += cam.solid({ fr: frB, r0: circle(0, 0, 22, 24), z0: rz, r1: circle(0, 0, 22, 24), z1: rz + 4, col: MAT.navy, creases: false }).svg;
  const frI = frame([14, 18, 10]);
  s += cam.solid({ fr: frI, r0: rrect(0, 0, 44, 24, 3.5, 4), z0: 0, r1: rrect(0, 0, 34, 16, 2.5, 4), z1: 16, col: MAT.gold }).svg;
  const frE = frame([32, -16, 10]);
  s += cam.solid({ fr: frE, r0: rrect(0, 0, 30, 30, 5, 4), z0: 0, r1: rrect(0, 0, 30, 30, 5, 4), z1: 36, col: MAT.navy }).svg;
  s += cam.solid({ fr: frE, r0: circle(0, 0, 8, 14), z0: 36, r1: circle(0, 0, 8, 14), z1: 42, col: MAT.emerald, creases: false }).svg;
  s += postBadge(cam, 32, -16, 42, 4, 'bolt', MAT.gold, 13, 'cmeb');
  return s;
}
`);

// 3. All 260 tailored 3D scene recipes grouped into the 14 categories!
// Each recipe is a compact JS expression `(cam) => ...` that returns the grounded 3D SVG scene string.
const CATEGORIES = [
  {
    num: '01', secId: '149:3', title: '01. ONBOARDING & WELCOME (01–10)',
    items: [
      [1,  'Start Investing', `stepsScene(cam,[MAT.white,MAT.ice,MAT.white,MAT.blue],'↗',MAT.emerald,true)`],
      [2,  'Trade Smarter', `deck(cam,144,90,10,MAT.white,true)+candle(cam,-34,6,10,18,46,56,7,MAT.ice)+candle(cam,-6,6,10,24,60,70,7,MAT.blue)+candle(cam,22,6,10,16,42,50,7,MAT.emerald)+loupeObj(cam,30,-16,10,'↗',MAT.blue)`],
      [3,  'Build Your Portfolio', `donutScene(cam,[{a0:20,a1:150,mat:MAT.blue,h:20},{a0:155,a1:240,mat:MAT.ice,h:15},{a0:245,a1:320,mat:MAT.gold,h:17},{a0:325,a1:375,mat:MAT.emerald,h:24,pop:true}],'₹',MAT.blue,true)`],
      [4,  'Invest with Confidence', `deck(cam,144,88,10,MAT.white,false)+candle(cam,-34,12,10,18,46,54,6.5,MAT.blue)+candle(cam,-12,12,10,24,58,66,6.5,MAT.emerald)+shieldObj(cam,24,-10,10,1.05,MAT.emerald,'✓')`],
      [5,  'Discover Opportunities', `deck(cam,148,92,10,MAT.ice,false)+docCard(cam,-36,14,10,36,34,MAT.white,Z.sky)+docCard(cam,6,14,10,36,42,MAT.white,Z.blue,'★',MAT.gold,2)+loupeObj(cam,30,-18,10,'₹',MAT.blue)`],
      [6,  'Financial Freedom', `stepsScene(cam,[MAT.ice,MAT.white,MAT.ice,MAT.blue],'flag',MAT.emerald,true)`],
      [7,  'All Markets in One Place', `deck(cam,148,94,10,MAT.white,false)+phoneObj(cam,0,8,10,0.88,'chart',Z.blue)+coinStack(cam,-46,-16,10,2,13,MAT.gold,'₹','m7a')+coinStack(cam,46,-16,10,2,13,MAT.emerald,'↗','m7b')`],
      [8,  'Real-Time Market Insights', `deck(cam,148,90,10,MAT.white,true)+candle(cam,-36,6,10,18,44,52,6,MAT.blue)+candle(cam,-14,6,10,24,58,66,6,MAT.emerald)+candle(cam,8,6,10,20,50,58,6,MAT.ice)+postBadge(cam,44,-14,10,18,'bell',MAT.gold,15,'b8')`],
      [9,  'Welcome to the Platform', `deck(cam,136,88,10,MAT.ice,false)+phoneObj(cam,-8,6,10,0.95,'chart',Z.emerald)+postBadge(cam,40,-16,10,16,'✓',MAT.emerald,15,'b9')`],
      [10, 'Personalised Investing', `deck(cam,146,90,10,MAT.white,false)+docCard(cam,-16,12,10,64,46,MAT.white,Z.blue,'user',MAT.blue,3)+coinStack(cam,44,-18,10,3,14,MAT.emerald,'↗','c10')`],
    ]
  },
  {
    num: '02', secId: '149:654', title: '02. ACCOUNT CREATION & KYC (11–30)',
    items: [
      [11, 'Create Account', `deck(cam,140,88,10,MAT.white,false)+docCard(cam,-6,8,10,72,50,MAT.white,Z.blue,'+',MAT.emerald,3)`],
      [12, 'Mobile Verification', `deck(cam,144,88,10,MAT.ice,false)+phoneObj(cam,-16,6,10,0.92,'otp',Z.blue)+shieldObj(cam,36,-14,10,0.82,MAT.emerald,'✓')`],
      [13, 'Email Verification', `deck(cam,144,90,10,MAT.blue,true,Z.ice)+docCard(cam,-4,6,10,76,48,MAT.white,Z.blue,'✓',MAT.emerald,3)`],
      [14, 'PAN Card Verification', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,-10,14,10,74,48,MAT.ice,Z.blue,null,MAT.blue,3)+loupeObj(cam,24,-18,10,'user',MAT.blue)`],
      [15, 'Identity Verification', `deck(cam,144,90,10,MAT.navy,true,Z.ice)+docCard(cam,0,4,10,72,48,MAT.white,Z.blue,'user',MAT.blue,3)`],
      [16, 'Aadhaar Verification', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,-18,12,10,66,46,MAT.white,Z.gold,null,MAT.gold,3)+shieldObj(cam,34,-14,10,0.88,MAT.emerald,'✓')`],
      [17, 'Upload Documents', `deck(cam,140,88,10,MAT.ice,true)+docCard(cam,-8,8,10,68,48,MAT.white,Z.blue,'↑',MAT.blue,3)`],
      [18, 'Face Verification', `deck(cam,140,88,10,MAT.navy,true,Z.ice)+postBadge(cam,0,0,10,20,'user',MAT.blue,22,'f18')+postBadge(cam,42,-18,10,12,'✓',MAT.emerald,13,'f18c')`],
      [19, 'Signature Verification', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,-4,8,10,78,50,MAT.white,Z.blue,'✓',MAT.blue,3)`],
      [20, 'Address Verification', `deck(cam,144,90,10,MAT.ice,false)+docCard(cam,-14,10,10,68,46,MAT.white,Z.blue,null,MAT.blue,3)+postBadge(cam,38,-14,10,16,'pin',MAT.blue,16,'p20')`],
      [21, 'Link Bank Account', `deck(cam,150,94,10,MAT.white,false)+buildingObj(cam,-34,8,10,0.72,MAT.white,3,MAT.blue)+conduit(cam,[-8,0],[24,-6],13,3)+walletObj(cam,32,-12,10,MAT.blue,false)`],
      [22, 'Add Nominee', `deck(cam,144,90,10,MAT.ice,false)+docCard(cam,-24,14,10,56,42,MAT.white,Z.blue,null,MAT.blue,2)+docCard(cam,14,-6,10,56,42,MAT.white,Z.emerald,'heart',MAT.emerald,2)`],
      [23, 'Set MPIN', `deck(cam,144,88,10,MAT.white,false)+phoneObj(cam,-20,6,10,0.9,'mpin',Z.blue)+padlockObj(cam,34,-12,10,0.58,MAT.blue)`],
      [24, 'Enable Biometrics', `deck(cam,144,88,10,MAT.ice,false)+phoneObj(cam,-16,6,10,0.9,'glyph',Z.blue)+shieldObj(cam,36,-12,10,0.82,MAT.blue,'lock')`],
      [25, 'KYC Under Review', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,-12,10,10,70,50,MAT.white,Z.gold,'clock',MAT.gold,3)+loupeObj(cam,32,-20,10,'?',MAT.blue)`],
      [26, 'KYC Verification Successful', `deck(cam,144,90,10,MAT.emerald,true,Z.white)+docCard(cam,0,4,10,74,50,MAT.white,Z.emerald,'✓',MAT.emerald,3)`],
      [27, 'KYC Verification Failed', `deck(cam,144,90,10,MAT.coral,true,Z.white)+docCard(cam,0,4,10,74,50,MAT.white,Z.coral,'!',MAT.coral,3)`],
      [28, 'Account Activated', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,-20,12,10,64,46,MAT.white,Z.blue,null,MAT.blue,3)+shieldObj(cam,28,-12,10,0.95,MAT.emerald,'✓')`],
      [29, 'E-Sign Agreement', `deck(cam,144,90,10,MAT.ice,false)+docCard(cam,-18,14,10,64,46,MAT.ice,Z.sky,null,MAT.blue,2)+docCard(cam,8,-6,10,66,46,MAT.white,Z.blue,'✓',MAT.emerald,3)`],
      [30, 'Additional Information Required', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,0,6,10,74,50,MAT.white,Z.gold,'!',MAT.gold,3)`],
    ]
  },
  {
    num: '03', secId: '150:2', title: '03. INVESTMENT PRODUCTS (31–50)',
    items: [
      [31, 'Stocks / Equity', `deck(cam,144,90,10,MAT.white,false)+candle(cam,-34,6,10,18,46,56,7,MAT.ice)+candle(cam,-8,6,10,24,62,72,7,MAT.blue)+candle(cam,18,6,10,20,52,60,7,MAT.emerald)+coinStack(cam,46,-16,10,2,14,MAT.blue,'₹','s31')`],
      [32, 'Mutual Funds', `deck(cam,144,90,10,MAT.ice,true)+coinStack(cam,-34,6,10,2,15,MAT.blue,'₹','m32a')+coinStack(cam,0,-8,10,3,15,MAT.emerald,'₹','m32b')+coinStack(cam,34,6,10,2,15,MAT.gold,'₹','m32c')`],
      [33, 'IPO', `deck(cam,148,92,10,MAT.white,false)+buildingObj(cam,-22,8,10,0.82,MAT.white,3,MAT.blue)+docCard(cam,34,-12,10,50,42,MAT.white,Z.emerald,'↑',MAT.emerald,2)`],
      [34, 'Futures & Options', `deck(cam,148,90,10,MAT.ice,false)+docCard(cam,-24,10,10,56,44,MAT.white,Z.emerald,'↗',MAT.emerald,2)+docCard(cam,24,-10,10,56,44,MAT.white,Z.coral,'↘',MAT.coral,2)`],
      [35, 'ETFs', `deck(cam,148,92,10,MAT.blue,true,Z.ice)+coinStack(cam,-34,2,10,2,13,MAT.emerald,'↗','e35a')+coinStack(cam,0,2,10,3,13,MAT.gold,'₹','e35b')+coinStack(cam,34,2,10,2,13,MAT.white,'%','e35c')`],
      [36, 'Digital Gold', `goldScene(cam)`],
      [37, 'Government Bonds', `deck(cam,148,92,10,MAT.white,false)+buildingObj(cam,-26,8,10,0.8,MAT.white,4,MAT.gold)+docCard(cam,30,-10,10,54,44,MAT.white,Z.gold,'✓',MAT.gold,3)`],
      [38, 'Corporate Bonds', `deck(cam,148,92,10,MAT.ice,false)+buildingObj(cam,-28,8,10,0.78,MAT.ice,3,MAT.blue)+docCard(cam,28,-10,10,56,44,MAT.white,Z.blue,'%',MAT.blue,3)`],
      [39, 'Commodities', `commoditiesScene(cam)`],
      [40, 'Currency Trading', `hubScene(cam,MAT.blue,'₹',[{x:-44,y:-16,mat:MAT.emerald,g:'loop',cnt:2},{x:44,y:-16,mat:MAT.gold,g:'₹',cnt:2}])`],
      [41, 'SIP Investment', `calendarObj(cam,-16,6,0,MAT.white,MAT.blue)+coinStack(cam,42,-16,0,3,15,MAT.emerald,'₹','s41')`],
      [42, 'Dividends', `hubScene(cam,MAT.blue,'₹',[{x:-48,y:-14,mat:MAT.emerald,g:'₹',cnt:2},{x:-10,y:-36,mat:MAT.blue,g:'₹',cnt:2},{x:40,y:-24,mat:MAT.gold,g:'₹',cnt:2}])`],
      [43, 'Index Funds', `donutScene(cam,[{a0:0,a1:90,mat:MAT.blue,h:18},{a0:95,a1:180,mat:MAT.emerald,h:22},{a0:185,a1:270,mat:MAT.ice,h:16},{a0:275,a1:355,mat:MAT.gold,h:20}],'↗',MAT.blue,false)`],
      [44, 'Basket Investment', `deck(cam,146,92,10,MAT.navy,true,Z.ice)+coinStack(cam,-34,4,10,2,14,MAT.blue,'₹','b44a')+coinStack(cam,0,4,10,2,14,MAT.emerald,'↗','b44b')+coinStack(cam,34,4,10,2,14,MAT.gold,'★','b44c')`],
      [45, 'Fixed Income', `deck(cam,144,88,12,MAT.white,false)+coinStack(cam,-26,0,12,4,18,MAT.blue,'₹','f45')+postBadge(cam,34,-6,12,18,'%',MAT.emerald,17,'f45b')`],
      [46, 'Margin Trading', `deck(cam,148,90,10,MAT.white,false)+barsScene(cam,[26,64],[MAT.ice,MAT.blue],'↗',MAT.emerald)`],
      [47, 'Intraday Trading', `deck(cam,146,90,10,MAT.white,false)+candle(cam,-34,6,10,18,48,58,6.5,MAT.emerald)+candle(cam,-10,6,10,24,58,68,6.5,MAT.coral)+candle(cam,14,6,10,20,52,62,6.5,MAT.blue)+postBadge(cam,44,-14,10,16,'clock',MAT.blue,15,'i47')`],
      [48, 'Delivery Trading', `deck(cam,146,90,10,MAT.blue,true,Z.ice)+docCard(cam,-4,4,10,74,50,MAT.white,Z.emerald,'✓',MAT.emerald,3)`],
      [49, 'Long-Term Investment', `deck(cam,150,90,10,MAT.white,false)+coinStack(cam,-42,4,10,1,13,MAT.ice,'₹','l49a')+coinStack(cam,-8,0,10,2,14,MAT.blue,'₹','l49b')+coinStack(cam,30,-4,10,4,16,MAT.emerald,'↗','l49c')`],
      [50, 'Thematic Investment', `hubScene(cam,MAT.emerald,'★',[{x:-46,y:-16,mat:MAT.blue,g:'bolt',cnt:2},{x:0,y:-34,mat:MAT.gold,g:'₹',cnt:2},{x:46,y:-16,mat:MAT.ice,g:'↗',cnt:2}])`],
    ]
  },
  {
    num: '04', secId: '150:985', title: '04. MARKET DISCOVERY & RESEARCH (51–70)',
    items: [
      [51, 'Bull Market', `bullBearScene(cam,true)`],
      [52, 'Bear Market', `bullBearScene(cam,false)`],
      [53, 'Top Gainers', `barsScene(cam,[24,44,68],[MAT.ice,MAT.blue,MAT.emerald],'↗',MAT.emerald)`],
      [54, 'Top Losers', `barsScene(cam,[64,42,22],[MAT.ice,MAT.coral,MAT.coral],'↘',MAT.coral)`],
      [55, 'Most Active Stocks', `deck(cam,148,92,10,MAT.white,false)+candle(cam,-42,6,10,16,44,54,6,MAT.emerald)+candle(cam,-18,6,10,24,62,72,6,MAT.blue)+candle(cam,6,6,10,18,50,60,6,MAT.coral)+candle(cam,30,6,10,26,66,76,6,MAT.emerald)+postBadge(cam,50,-22,10,12,'bolt',MAT.gold,13,'m55')`],
      [56, 'Market Overview', `deck(cam,148,92,10,MAT.ice,true)+docCard(cam,-32,12,10,44,36,MAT.white,Z.blue,null,MAT.blue,2)+docCard(cam,24,12,10,44,36,MAT.white,Z.emerald,null,MAT.emerald,2)+candle(cam,0,-16,10,16,42,50,6,MAT.blue)`],
      [57, 'Stock Screener', `deck(cam,146,92,10,MAT.white,true)+cam.faceDots(frame([0,0,10]),1,-42,42,-22,22,{step:16,r:3.5,col:Z.blue,opacity:0.45})+loupeObj(cam,10,-4,10,'✓',MAT.blue)`],
      [58, 'Market News', `deck(cam,144,90,10,MAT.ice,false)+docCard(cam,0,4,10,82,54,MAT.white,Z.blue,'↗',MAT.blue,4)`],
      [59, 'Market Sentiment', `donutScene(cam,[{a0:180,a1:240,mat:MAT.coral,h:18},{a0:242,a1:298,mat:MAT.gold,h:18},{a0:300,a1:360,mat:MAT.emerald,h:22}],'↗',MAT.emerald,false)`],
      [60, 'Market Volatility', `railScene(cam,36,MAT.gold,'bolt',[MAT.emerald,MAT.coral,MAT.emerald])`],
      [61, 'Sector Performance', `donutScene(cam,[{a0:0,a1:85,mat:MAT.blue,h:22},{a0:90,a1:175,mat:MAT.emerald,h:18},{a0:180,a1:265,mat:MAT.gold,h:16},{a0:270,a1:355,mat:MAT.coral,h:14}],'bolt',MAT.blue,false)`],
      [62, 'Compare Stocks', `deck(cam,150,90,10,MAT.ice,false)+docCard(cam,-32,6,10,54,48,MAT.white,Z.blue,'↗',MAT.blue,3)+docCard(cam,32,6,10,54,48,MAT.white,Z.emerald,'↗',MAT.emerald,3)`],
      [63, 'Company Fundamentals', `deck(cam,148,92,10,MAT.white,false)+buildingObj(cam,-24,10,10,0.78,MAT.white,3,MAT.blue)+docCard(cam,30,-10,10,52,44,MAT.ice,Z.blue,'%',MAT.emerald,3)`],
      [64, 'Technical Analysis', `railScene(cam,44,MAT.blue,'↗',[MAT.ice,MAT.blue,MAT.emerald])`],
      [65, 'Price Discovery', `deck(cam,146,92,10,MAT.white,true)+loupeObj(cam,6,-4,10,'₹',MAT.blue)`],
      [66, 'Market Depth', `deck(cam,148,92,10,MAT.white,false)+barsScene(cam,[52,36,22,22,36,52],[MAT.emerald,MAT.emerald,MAT.ice,MAT.ice,MAT.coral,MAT.coral])`],
      [67, '52-Week High', `railScene(cam,62,MAT.emerald,'↑',[MAT.ice,MAT.blue,MAT.emerald])`],
      [68, '52-Week Low', `railScene(cam,22,MAT.coral,'↓',[MAT.blue,MAT.ice,MAT.coral])`],
      [69, 'Upcoming IPOs', `calendarObj(cam,-16,6,0,MAT.white,MAT.blue)+buildingObj(cam,38,-14,0,0.62,MAT.white,3,MAT.emerald)`],
      [70, 'Corporate Actions', `hubScene(cam,MAT.white,'₹',[{x:-46,y:-16,mat:MAT.emerald,g:'%',cnt:2},{x:0,y:-34,mat:MAT.blue,g:'+',cnt:2},{x:46,y:-16,mat:MAT.gold,g:'↗',cnt:2}])`],
    ]
  },
  {
    num: '05', secId: '154:2', title: '05. EMPTY STATES (71–100)',
    items: [
      [71, 'Empty Watchlist', `deck(cam,140,88,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,70,46,MAT.white,Z.slate,'★',MAT.slate,3)`],
      [72, 'Empty Portfolio', `deck(cam,144,90,10,MAT.slate,true,Z.white)+donutScene(cam,[{a0:0,a1:175,mat:MAT.slate,h:12},{a0:180,a1:355,mat:MAT.white,h:12}])`],
      [73, 'No Holdings', `deck(cam,140,88,10,MAT.slate,true,Z.white)+postBadge(cam,0,0,10,16,'-',MAT.slate,16,'e73')`],
      [74, 'No Active Positions', `deck(cam,144,88,10,MAT.slate,false)+candle(cam,-24,4,10,16,36,42,6,MAT.slate)+candle(cam,0,4,10,18,40,46,6,MAT.white)+candle(cam,24,4,10,16,34,40,6,MAT.slate)`],
      [75, 'No Orders Yet', `deck(cam,144,90,10,MAT.white,true,Z.ice)+docCard(cam,-10,8,10,66,46,MAT.white,Z.sky)+postBadge(cam,34,-14,10,12,'clock',MAT.white,14,'e75')`],
      [76, 'No Pending Orders', `deck(cam,142,88,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,68,46,MAT.white,Z.slate,'clock',MAT.slate,3)`],
      [77, 'No Completed Orders', `deck(cam,142,88,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,68,46,MAT.white,Z.slate,'✓',MAT.slate,3)`],
      [78, 'No Cancelled Orders', `deck(cam,142,88,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,68,46,MAT.white,Z.slate,'-',MAT.slate,3)`],
      [79, 'No Rejected Orders', `deck(cam,142,88,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,68,46,MAT.white,Z.slate,'✕',MAT.slate,3)`],
      [80, 'No Search Results', `deck(cam,144,90,10,MAT.slate,true,Z.white)+loupeObj(cam,6,-4,10,'?',Z.slateDark)`],
      [81, 'No Recent Searches', `deck(cam,144,90,10,MAT.slate,true,Z.white)+loupeObj(cam,-8,0,10,'clock',Z.slateDark)`],
      [82, 'No Notifications', `deck(cam,136,86,10,MAT.slate,true,Z.white)+postBadge(cam,0,0,10,18,'bell',MAT.slate,18,'e82')`],
      [83, 'No Price Alerts', `railScene(cam,32,MAT.slate,'bell',[MAT.slate,MAT.white,MAT.slate])`],
      [84, 'No Transactions', `walletObj(cam,-16,4,0,MAT.slate,false)+docCard(cam,32,-10,0,50,40,MAT.white,Z.slate,null,MAT.slate,2)`],
      [85, 'No Funds Added', `walletObj(cam,0,0,0,MAT.slate,false,MAT.gold,'+',MAT.slate)`],
      [86, 'No Active SIPs', `calendarObj(cam,0,0,0,MAT.white,MAT.slate,'loop',MAT.slate)`],
      [87, 'No Mutual Fund Investments', `donutScene(cam,[{a0:0,a1:115,mat:MAT.slate,h:12},{a0:120,a1:235,mat:MAT.white,h:12},{a0:240,a1:355,mat:MAT.slate,h:12}],'₹',MAT.slate,false)`],
      [88, 'No IPO Applications', `deck(cam,144,90,10,MAT.slate,false)+buildingObj(cam,-24,8,10,0.74,MAT.white,3,MAT.slate)+docCard(cam,28,-10,10,50,42,MAT.white,Z.slate,null,MAT.slate,2)`],
      [89, 'No Saved Strategies', `deck(cam,142,88,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,68,46,MAT.white,Z.slate,'★',MAT.slate,2)`],
      [90, 'No Basket Orders', `deck(cam,142,88,10,MAT.slate,true,Z.white)+postBadge(cam,0,0,10,16,'+',MAT.slate,18,'e90')`],
      [91, 'No Market News', `deck(cam,142,88,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,74,48,MAT.white,Z.slate,null,MAT.slate,4)`],
      [92, 'No Reports Available', `deck(cam,142,88,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,68,48,MAT.slate,Z.slateDark,null,MAT.slate,3)`],
      [93, 'No Tax Documents', `deck(cam,142,88,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,68,48,MAT.white,Z.slate,'%',MAT.slate,3)`],
      [94, 'No Bank Account Linked', `deck(cam,148,90,10,MAT.slate,false)+buildingObj(cam,-24,6,10,0.76,MAT.white,3,MAT.slate)+postBadge(cam,36,-10,10,14,'✕',MAT.slate,14,'e94')`],
      [95, 'No Rewards Yet', `giftScene(cam,MAT.slate,false)`],
      [96, 'No Referrals Yet', `hubScene(cam,MAT.slate,'user',[{x:-44,y:-16,mat:MAT.white,g:'user',cnt:1},{x:44,y:-16,mat:MAT.white,g:'user',cnt:1}])`],
      [97, 'No Upcoming Events', `calendarObj(cam,0,0,0,MAT.white,MAT.slate,'clock',MAT.slate)`],
      [98, 'No Corporate Actions', `deck(cam,142,88,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,70,46,MAT.white,Z.slate,'bell',MAT.slate,3)`],
      [99, 'No Data for Selected Period', `railScene(cam,28,MAT.slate,'-',[MAT.slate,MAT.white,MAT.slate])`],
      [100,'No Support Tickets', `bubblesScene(cam,MAT.slate,MAT.white,'?','-')`],
    ]
  },
  {
    num: '06', secId: '154:708', title: '06. TRADING & ORDER CONFIRMATION (101–120)',
    items: [
      [101,'Order Placed', `deck(cam,144,90,10,MAT.blue,true,Z.ice)+docCard(cam,-6,6,10,70,48,MAT.white,Z.blue,'✓',MAT.emerald,3)+postBadge(cam,42,-16,10,12,'clock',MAT.gold,12,'o101')`],
      [102,'Buy Order Executed', `deck(cam,144,90,10,MAT.emerald,true,Z.white)+docCard(cam,0,4,10,74,50,MAT.white,Z.emerald,'✓',MAT.emerald,3)`],
      [103,'Sell Order Executed', `deck(cam,144,90,10,MAT.blue,true,Z.white)+docCard(cam,0,4,10,74,50,MAT.white,Z.blue,'↗',MAT.emerald,3)`],
      [104,'Order Modified', `deck(cam,144,90,10,MAT.ice,false)+docCard(cam,0,4,10,74,50,MAT.white,Z.gold,'✓',MAT.blue,3)`],
      [105,'Order Cancelled', `deck(cam,144,90,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,72,48,MAT.white,Z.slateDark,'✕',MAT.slate,3)`],
      [106,'Basket Order Placed', `deck(cam,148,92,10,MAT.blue,false)+docCard(cam,-24,14,10,50,38,MAT.ice,Z.sky)+docCard(cam,0,4,10,54,42,MAT.white,Z.blue)+docCard(cam,20,-8,10,54,44,MAT.white,Z.emerald,'✓',MAT.emerald,2)`],
      [107,'Stop-Loss Order Set', `railScene(cam,28,MAT.coral,'-',[MAT.blue,MAT.blue,MAT.coral])`],
      [108,'Target Order Set', `railScene(cam,62,MAT.emerald,'target',[MAT.ice,MAT.blue,MAT.emerald])`],
      [109,'GTT Order Created', `calendarObj(cam,-14,6,0,MAT.white,MAT.blue)+postBadge(cam,40,-14,0,22,'bolt',MAT.emerald,16,'g109')`],
      [110,'Price Alert Created', `railScene(cam,46,MAT.gold,'bell',[MAT.ice,MAT.blue,MAT.gold])`],
      [111,'Stock Added to Watchlist', `deck(cam,144,90,10,MAT.ice,false)+docCard(cam,0,4,10,74,50,MAT.white,Z.blue,'★',MAT.gold,3)`],
      [112,'Watchlist Created', `deck(cam,144,90,10,MAT.blue,true,Z.white)+docCard(cam,0,4,10,74,50,MAT.white,Z.gold,'★',MAT.emerald,3)`],
      [113,'Portfolio Updated', `donutScene(cam,[{a0:20,a1:145,mat:MAT.blue,h:18},{a0:150,a1:245,mat:MAT.ice,h:15},{a0:250,a1:320,mat:MAT.gold,h:16},{a0:325,a1:375,mat:MAT.emerald,h:24,pop:true}],'✓',MAT.emerald,true)`],
      [114,'Position Closed', `deck(cam,144,90,10,MAT.white,false)+candle(cam,-34,6,10,18,44,52,6.5,MAT.ice)+docCard(cam,16,0,10,64,46,MAT.white,Z.emerald,'✓',MAT.emerald,3)`],
      [115,'Market Order Submitted', `deck(cam,148,92,10,MAT.blue,true,Z.blueDeep)+candle(cam,-42,-8,10,14,28,34,5,MAT.emerald)+candle(cam,-26,-8,10,16,30,36,5,MAT.white)+candle(cam,-10,-8,10,15,32,38,5,MAT.emerald)+docCard(cam,10,4,10,66,52,MAT.white,Z.blue,'✓',MAT.emerald,3)`],
      [116,'Limit Order Submitted', `railScene(cam,44,MAT.blue,'✓',[MAT.ice,MAT.blue,MAT.blue])`],
      [117,'SIP Scheduled', `calendarObj(cam,-14,6,0,MAT.white,MAT.emerald)+coinStack(cam,40,-14,0,3,14,MAT.gold,'₹','s117')`],
      [118,'SIP Paused', `calendarObj(cam,0,0,0,MAT.white,MAT.gold,'pause',MAT.gold)`],
      [119,'SIP Resumed', `calendarObj(cam,0,0,0,MAT.white,MAT.emerald,'play',MAT.emerald)`],
      [120,'IPO Application Submitted', `deck(cam,148,92,10,MAT.blue,true,Z.ice)+buildingObj(cam,-26,6,10,0.72,MAT.white,3,MAT.blue)+docCard(cam,26,-6,10,56,44,MAT.white,Z.emerald,'✓',MAT.emerald,2)`],
    ]
  },
  {
    num: '07', secId: '155:2', title: '07. WALLET, FUNDS & PAYMENTS (121–140)',
    items: [
      [121,'Add Funds', `walletObj(cam,0,0,0,MAT.blue,true,MAT.gold,'↓',MAT.emerald)`],
      [122,'Funds Added Successfully', `walletObj(cam,0,0,0,MAT.emerald,true,MAT.gold,'✓',MAT.emerald)`],
      [123,'Withdraw Funds', `deck(cam,150,92,10,MAT.white,false)+walletObj(cam,-34,-6,10,MAT.blue,true,MAT.gold)+conduit(cam,[-4,0],[24,4],13,3)+buildingObj(cam,36,6,10,0.68,MAT.white,3,MAT.blue)`],
      [124,'Withdrawal Initiated', `deck(cam,146,90,10,MAT.ice,false)+buildingObj(cam,-26,8,10,0.74,MAT.white,3,MAT.blue)+docCard(cam,28,-8,10,54,44,MAT.white,Z.gold,'clock',MAT.gold,2)`],
      [125,'Withdrawal Completed', `deck(cam,146,90,10,MAT.white,false)+buildingObj(cam,-20,8,10,0.78,MAT.white,3,MAT.emerald)+coinStack(cam,36,-14,10,2,14,MAT.gold,'✓','w125')`],
      [126,'Insufficient Funds', `walletObj(cam,0,0,0,MAT.coral,false,MAT.gold,'!',MAT.coral)`],
      [127,'Available Balance', `walletObj(cam,-14,4,0,MAT.blue,true,MAT.gold)+coinStack(cam,42,-16,0,3,15,MAT.gold,'₹','a127')`],
      [128,'Blocked Funds', `deck(cam,146,90,10,MAT.ice,false)+coinStack(cam,-32,4,10,3,16,MAT.gold,'₹','b128')+padlockObj(cam,24,-6,10,0.72,MAT.blue)`],
      [129,'Funds Released', `deck(cam,146,90,10,MAT.white,false)+coinStack(cam,-10,0,10,3,18,MAT.emerald,'₹','r129')+postBadge(cam,40,-14,10,16,'✓',MAT.emerald,15,'r129b')`],
      [130,'Payment Processing', `hubScene(cam,MAT.gold,'clock',[{x:-46,y:-16,mat:MAT.blue,g:'₹',cnt:2},{x:46,y:-16,mat:MAT.emerald,g:'₹',cnt:2}])`],
      [131,'Payment Successful', `deck(cam,144,90,10,MAT.emerald,true,Z.white)+docCard(cam,-10,4,10,70,48,MAT.white,Z.emerald,'✓',MAT.emerald,3)+coinStack(cam,42,-16,10,2,13,MAT.gold,'₹','p131')`],
      [132,'Payment Failed', `deck(cam,144,90,10,MAT.coral,true,Z.white)+docCard(cam,0,4,10,74,50,MAT.white,Z.coral,'✕',MAT.coral,3)`],
      [133,'Bank Account Linked', `deck(cam,150,92,10,MAT.white,false)+buildingObj(cam,-34,8,10,0.72,MAT.white,3,MAT.emerald)+conduit(cam,[-6,0],[24,-4],13,3.2)+walletObj(cam,34,-10,10,MAT.emerald,false)`],
      [134,'Bank Account Unlinked', `deck(cam,150,92,10,MAT.slate,false)+buildingObj(cam,-34,8,10,0.72,MAT.white,3,MAT.slate)+walletObj(cam,34,-10,10,MAT.slate,false,MAT.gold,'✕',MAT.coral)`],
      [135,'UPI Mandate Created', `deck(cam,144,90,10,MAT.white,false)+phoneObj(cam,-12,6,10,0.9,'glyph',Z.blue)+postBadge(cam,38,-14,10,16,'✓',MAT.emerald,15,'u135')`],
      [136,'UPI Mandate Pending', `deck(cam,144,90,10,MAT.ice,false)+phoneObj(cam,-12,6,10,0.9,'glyph',Z.gold)+postBadge(cam,38,-14,10,16,'clock',MAT.gold,15,'u136')`],
      [137,'UPI Mandate Failed', `deck(cam,144,90,10,MAT.white,false)+phoneObj(cam,-12,6,10,0.9,'glyph',Z.coral)+postBadge(cam,38,-14,10,16,'!',MAT.coral,15,'u137')`],
      [138,'Refund Initiated', `walletObj(cam,0,0,0,MAT.blue,true,MAT.gold,'loop',MAT.gold)`],
      [139,'Refund Completed', `walletObj(cam,0,0,0,MAT.emerald,true,MAT.gold,'✓',MAT.emerald)`],
      [140,'Settlement in Progress', `deck(cam,148,92,10,MAT.ice,false)+buildingObj(cam,-26,8,10,0.74,MAT.white,3,MAT.blue)+docCard(cam,28,-8,10,54,44,MAT.white,Z.blue,'clock',MAT.gold,2)`],
    ]
  },
  {
    num: '08', secId: '155:713', title: '08. ERROR & WARNING STATES (141–165)',
    items: [
      [141,'Something Went Wrong', `deck(cam,144,90,10,MAT.coral,false)+cam.solid({fr:frame([-22,6,10]),r0:rrect(0,0,40,36,5,4),z0:0,r1:rrect(0,0,40,36,5,4),z1:26,col:MAT.white}).svg+cam.solid({fr:frame([24,-10,10],rotFrame(0,0,14*deg)),r0:rrect(0,0,28,28,4,4),z0:0,r1:rrect(0,0,28,28,4,4),z1:20,col:MAT.ice}).svg+postBadge(cam,36,16,10,18,'!',MAT.coral,16,'e141')`],
      [142,'No Internet Connection', `deck(cam,142,88,10,MAT.slate,false)+phoneObj(cam,-12,6,10,0.9,'glyph',Z.slateDark)+postBadge(cam,38,-14,10,16,'wifi',MAT.coral,15,'e142')`],
      [143,'Server Unavailable', `deck(cam,144,90,10,MAT.slate,false)+barsScene(cam,[48,38,24],[MAT.navy,MAT.blue,MAT.coral],'!',MAT.coral)`],
      [144,'Under Maintenance', `deck(cam,144,90,10,MAT.ice,false)+donutScene(cam,[{a0:0,a1:115,mat:MAT.blue,h:18},{a0:120,a1:235,mat:MAT.navy,h:18},{a0:240,a1:355,mat:MAT.gold,h:18}],'!',MAT.gold,false)`],
      [145,'Page Not Found', `deck(cam,148,90,10,MAT.slate,false)+docCard(cam,-32,6,10,48,44,MAT.white,Z.slate)+docCard(cam,32,-6,10,48,44,MAT.white,Z.slate,'?',MAT.gold,2)`],
      [146,'Session Expired', `deck(cam,144,90,10,MAT.ice,false)+padlockObj(cam,-14,4,10,0.78,MAT.blue)+postBadge(cam,40,-14,10,16,'clock',MAT.coral,15,'e146')`],
      [147,'Order Rejected', `deck(cam,144,90,10,MAT.coral,true,Z.white)+docCard(cam,0,4,10,74,50,MAT.white,Z.coral,'✕',MAT.coral,3)`],
      [148,'Order Expired', `deck(cam,144,90,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,74,50,MAT.white,Z.gold,'clock',MAT.gold,3)`],
      [149,'Price Has Changed', `deck(cam,146,90,10,MAT.white,false)+docCard(cam,-10,4,10,70,48,MAT.white,Z.gold,'loop',MAT.gold,3)`],
      [150,'Market Closed', `deck(cam,146,90,10,MAT.slate,false)+candle(cam,-34,6,10,16,42,50,6.5,MAT.slate)+candle(cam,-10,6,10,20,48,56,6.5,MAT.white)+candle(cam,14,6,10,16,38,46,6.5,MAT.slate)+postBadge(cam,44,-14,10,16,'clock',MAT.navy,15,'e150')`],
      [151,'Trading Temporarily Unavailable', `deck(cam,146,90,10,MAT.ice,false)+candle(cam,-32,6,10,16,44,52,6.5,MAT.blue)+candle(cam,-8,6,10,20,52,60,6.5,MAT.ice)+postBadge(cam,36,-12,10,18,'pause',MAT.gold,16,'e151')`],
      [152,'Exchange Unavailable', `deck(cam,148,90,10,MAT.slate,false)+buildingObj(cam,-24,8,10,0.76,MAT.white,3,MAT.slate)+postBadge(cam,36,-12,10,16,'!',MAT.coral,15,'e152')`],
      [153,'Invalid OTP', `deck(cam,144,88,10,MAT.white,false)+phoneObj(cam,-14,6,10,0.92,'otp',Z.coral)+postBadge(cam,38,-14,10,16,'✕',MAT.coral,15,'e153')`],
      [154,'Too Many Attempts', `deck(cam,144,90,10,MAT.white,false)+padlockObj(cam,-14,4,10,0.78,MAT.coral)+postBadge(cam,40,-14,10,16,'!',MAT.coral,15,'e154')`],
      [155,'Account Locked', `deck(cam,144,90,10,MAT.ice,false)+docCard(cam,-22,12,10,58,44,MAT.white,Z.slate)+padlockObj(cam,24,-10,10,0.68,MAT.coral)`],
      [156,'Account Restricted', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,-20,12,10,60,44,MAT.white,Z.coral)+shieldObj(cam,28,-12,10,0.9,MAT.coral,'!')`],
      [157,'Document Upload Failed', `deck(cam,144,90,10,MAT.ice,true)+docCard(cam,-6,4,10,72,48,MAT.white,Z.coral,'✕',MAT.coral,3)`],
      [158,'Unsupported Document', `deck(cam,144,90,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,72,48,MAT.white,Z.gold,'?',MAT.gold,3)`],
      [159,'Document Expired', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,0,4,10,74,50,MAT.white,Z.coral,'clock',MAT.coral,3)`],
      [160,'Bank Server Unavailable', `deck(cam,148,90,10,MAT.slate,false)+buildingObj(cam,-22,8,10,0.76,MAT.white,3,MAT.coral)+postBadge(cam,36,-12,10,16,'!',MAT.coral,15,'e160')`],
      [161,'Risk Disclosure', `deck(cam,146,90,10,MAT.white,false)+candle(cam,-34,10,10,16,44,52,6.5,MAT.coral)+candle(cam,-12,10,10,20,52,60,6.5,MAT.gold)+shieldObj(cam,26,-10,10,1.0,MAT.gold,'!')`],
      [162,'Investment Limit Reached', `railScene(cam,54,MAT.gold,'!',[MAT.blue,MAT.blue,MAT.gold])`],
      [163,'Margin Shortfall', `barsScene(cam,[58,24],[MAT.blue,MAT.coral],'!',MAT.coral)`],
      [164,'Data Temporarily Unavailable', `railScene(cam,32,MAT.slate,'?',[MAT.slate,MAT.white,MAT.slate])`],
      [165,'Feature Coming Soon', `deck(cam,144,90,10,MAT.ice,false)+cam.solid({fr:frame([-18,6,10]),r0:rrect(0,0,46,40,6,4),z0:0,r1:rrect(0,0,46,40,6,4),z1:28,col:MAT.blue}).svg+postBadge(cam,36,-12,10,18,'★',MAT.gold,16,'e165')`],
    ]
  },
  {
    num: '09', secId: '156:2', title: '09. PENDING & PROCESSING STATES (166–175)',
    items: [
      [166,'Order Pending', `deck(cam,144,90,10,MAT.ice,true)+docCard(cam,0,4,10,74,50,MAT.white,Z.gold,'clock',MAT.gold,3)`],
      [167,'Partially Executed Order', `barsScene(cam,[54,54,22],[MAT.emerald,MAT.emerald,MAT.slate],'clock',MAT.gold)`],
      [168,'Transaction Pending', `hubScene(cam,MAT.gold,'clock',[{x:-46,y:-16,mat:MAT.blue,g:'₹',cnt:2},{x:46,y:-16,mat:MAT.ice,g:'₹',cnt:1}])`],
      [169,'KYC Processing', `deck(cam,144,90,10,MAT.navy,true,Z.ice)+docCard(cam,0,4,10,72,48,MAT.white,Z.blue,'clock',MAT.gold,3)`],
      [170,'Document Verification Pending', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,-12,10,10,68,48,MAT.white,Z.blue,'clock',MAT.gold,3)+loupeObj(cam,28,-18,10,'✓',MAT.blue)`],
      [171,'Account Activation Pending', `deck(cam,144,90,10,MAT.ice,false)+docCard(cam,-14,8,10,68,46,MAT.white,Z.blue,'user',MAT.blue,3)+postBadge(cam,40,-14,10,14,'clock',MAT.gold,14,'p171')`],
      [172,'IPO Allotment Pending', `deck(cam,148,92,10,MAT.white,false)+buildingObj(cam,-24,8,10,0.74,MAT.white,3,MAT.blue)+docCard(cam,28,-8,10,54,44,MAT.white,Z.gold,'clock',MAT.gold,2)`],
      [173,'IPO Allotment Successful', `deck(cam,148,92,10,MAT.emerald,true,Z.white)+buildingObj(cam,-24,8,10,0.74,MAT.white,3,MAT.emerald)+docCard(cam,28,-8,10,54,44,MAT.white,Z.emerald,'✓',MAT.emerald,2)`],
      [174,'IPO Not Allotted', `deck(cam,148,92,10,MAT.slate,false)+buildingObj(cam,-24,8,10,0.74,MAT.white,3,MAT.slate)+docCard(cam,28,-8,10,54,44,MAT.white,Z.slateDark,'-',MAT.slate,2)`],
      [175,'Data Loading', `barsScene(cam,[22,42,62],[MAT.ice,MAT.blue,MAT.navy],'clock',MAT.blue)`],
    ]
  },
  {
    num: '10', secId: '156:311', title: '10. PORTFOLIO & ANALYTICS (176–195)',
    items: [
      [176,'Portfolio Performance', `donutScene(cam,[{a0:20,a1:150,mat:MAT.blue,h:20},{a0:155,a1:260,mat:MAT.ice,h:15},{a0:265,a1:375,mat:MAT.emerald,h:24,pop:true}],'↗',MAT.emerald,true)`],
      [177,'Profit & Loss', `barsScene(cam,[58,42,26,48],[MAT.emerald,MAT.emerald,MAT.coral,MAT.emerald],'₹',MAT.blue)`],
      [178,'Asset Allocation', `donutScene(cam,[{a0:0,a1:110,mat:MAT.blue,h:20},{a0:118,a1:210,mat:MAT.gold,h:18},{a0:218,a1:295,mat:MAT.ice,h:16},{a0:303,a1:355,mat:MAT.emerald,h:24,pop:true}],null,MAT.emerald,true)`],
      [179,'Portfolio Diversification', `hubScene(cam,MAT.blue,'₹',[{x:-48,y:-14,mat:MAT.emerald,g:'↗',cnt:2},{x:0,y:-36,mat:MAT.gold,g:'★',cnt:2},{x:48,y:-14,mat:MAT.ice,g:'%',cnt:2}])`],
      [180,'Portfolio Concentration', `donutScene(cam,[{a0:0,a1:255,mat:MAT.blue,h:24},{a0:260,a1:310,mat:MAT.gold,h:14},{a0:315,a1:355,mat:MAT.emerald,h:14}],'!',MAT.gold,false)`],
      [181,'Portfolio Rebalancing', `hubScene(cam,MAT.emerald,'loop',[{x:-46,y:-16,mat:MAT.blue,g:'%',cnt:2},{x:46,y:-16,mat:MAT.gold,g:'%',cnt:2}])`],
      [182,'Investment Returns', `deck(cam,148,90,10,MAT.white,false)+coinStack(cam,-34,2,10,4,17,MAT.gold,'₹','r182')+barsScene(cam,[28,46,66],[MAT.ice,MAT.blue,MAT.emerald],'%',MAT.emerald)`],
      [183,'Realised Returns', `deck(cam,146,90,10,MAT.white,false)+docCard(cam,-16,6,10,66,48,MAT.white,Z.emerald,'✓',MAT.emerald,3)+coinStack(cam,40,-14,10,3,15,MAT.emerald,'₹','r183')`],
      [184,'Unrealised Returns', `deck(cam,146,90,10,MAT.ice,false)+docCard(cam,-16,6,10,66,48,MAT.white,Z.blue,'↗',MAT.blue,3)+coinStack(cam,40,-14,10,2,15,MAT.blue,'₹','r184')`],
      [185,'XIRR Performance', `stepsScene(cam,[MAT.ice,MAT.white,MAT.blue,MAT.emerald],'%',MAT.emerald,false)`],
      [186,'Sector Allocation', `donutScene(cam,[{a0:0,a1:90,mat:MAT.blue,h:20},{a0:95,a1:180,mat:MAT.emerald,h:20},{a0:185,a1:270,mat:MAT.gold,h:18},{a0:275,a1:355,mat:MAT.coral,h:16}],'%',MAT.blue,false)`],
      [187,'Investment History', `deck(cam,148,88,10,MAT.white,false)+conduit(cam,[-42,0],[42,0],14,2.8)+coinStack(cam,-42,0,10,1,13,MAT.ice,'✓','h187a')+coinStack(cam,0,0,10,2,13,MAT.blue,'✓','h187b')+coinStack(cam,42,0,10,3,13,MAT.emerald,'✓','h187c')`],
      [188,'Capital Gains Report', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,0,4,10,76,52,MAT.white,Z.emerald,'%',MAT.emerald,3)`],
      [189,'Tax Profit & Loss Report', `deck(cam,146,90,10,MAT.ice,false)+docCard(cam,-20,10,10,58,46,MAT.white,Z.emerald,'+',MAT.emerald,2)+docCard(cam,20,-8,10,58,46,MAT.white,Z.coral,'-',MAT.coral,2)`],
      [190,'Download Statement', `deck(cam,144,90,10,MAT.blue,true,Z.ice)+docCard(cam,0,4,10,74,50,MAT.white,Z.blue,'↓',MAT.blue,3)`],
      [191,'Investment Goal Progress', `donutScene(cam,[{a0:0,a1:240,mat:MAT.emerald,h:22},{a0:245,a1:355,mat:MAT.slate,h:12}],'target',MAT.emerald,false)`],
      [192,'Portfolio Health', `donutScene(cam,[{a0:0,a1:140,mat:MAT.blue,h:18},{a0:145,a1:250,mat:MAT.ice,h:16},{a0:255,a1:355,mat:MAT.emerald,h:20}])+shieldObj(cam,32,-16,0,0.85,MAT.emerald,'✓')`],
      [193,'Risk Exposure', `donutScene(cam,[{a0:0,a1:200,mat:MAT.blue,h:18},{a0:205,a1:290,mat:MAT.gold,h:18},{a0:295,a1:355,mat:MAT.coral,h:24,pop:true}],'!',MAT.coral,true)`],
      [194,'Portfolio Comparison', `barsScene(cam,[32,52,44,68],[MAT.ice,MAT.blue,MAT.ice,MAT.emerald],'↗',MAT.blue)`],
      [195,'Investment Milestone', `stepsScene(cam,[MAT.white,MAT.ice,MAT.blue,MAT.emerald],'flag',MAT.gold,true)`],
    ]
  },
  {
    num: '11', secId: '156:837', title: '11. FINANCIAL EDUCATION (196–215)',
    items: [
      [196,'Introduction to Investing', `bookScene(cam,'₹',MAT.blue)`],
      [197,'Power of Compounding', `deck(cam,148,90,10,MAT.white,false)+coinStack(cam,-42,6,10,1,13,MAT.ice,'₹','c197a')+coinStack(cam,-8,0,10,3,14,MAT.blue,'₹','c197b')+coinStack(cam,32,-6,10,5,16,MAT.emerald,'↗','c197c')`],
      [198,'Risk vs Reward', `deck(cam,148,90,10,MAT.white,false)+shieldObj(cam,-32,0,10,0.85,MAT.blue,'✓')+post(cam,0,0,10,44,3,MAT.navy)+coinStack(cam,36,-4,10,3,15,MAT.gold,'↗','r198')`],
      [199,'Diversification', `hubScene(cam,MAT.blue,'₹',[{x:-46,y:-12,mat:MAT.emerald,g:'↗',cnt:1},{x:-16,y:-36,mat:MAT.gold,g:'₹',cnt:1},{x:20,y:-36,mat:MAT.ice,g:'%',cnt:1},{x:48,y:-12,mat:MAT.blue,g:'★',cnt:1}])`],
      [200,'Market Capitalisation', `barsScene(cam,[66,44,24],[MAT.blue,MAT.emerald,MAT.gold],'₹',MAT.blue)`],
      [201,'Large-Cap Stocks', `deck(cam,144,90,10,MAT.white,false)+buildingObj(cam,0,4,10,0.95,MAT.white,4,MAT.blue)`],
      [202,'Mid-Cap Stocks', `deck(cam,144,90,10,MAT.ice,false)+buildingObj(cam,-10,4,10,0.78,MAT.white,3,MAT.emerald)+postBadge(cam,40,-14,10,14,'↗',MAT.emerald,14,'m202')`],
      [203,'Small-Cap Stocks', `deck(cam,144,90,10,MAT.white,false)+buildingObj(cam,-14,4,10,0.62,MAT.ice,2,MAT.gold)+postBadge(cam,36,-14,10,14,'↗',MAT.gold,14,'s203')`],
      [204,'Bullish Market Explained', `bullBearScene(cam,true)`],
      [205,'Bearish Market Explained', `bullBearScene(cam,false)`],
      [206,'Candlestick Anatomy', `deck(cam,136,88,10,MAT.white,false)+candle(cam,0,0,10,20,62,78,13,MAT.emerald)`],
      [207,'Support & Resistance', `railScene(cam,58,MAT.coral,'-',[MAT.ice,MAT.blue,MAT.emerald])`],
      [208,'Moving Averages', `railScene(cam,42,MAT.blue,'↗',[MAT.ice,MAT.blue,MAT.emerald])`],
      [209,'Options Trading Explained', `deck(cam,148,90,10,MAT.white,false)+docCard(cam,-28,8,10,54,44,MAT.white,Z.emerald,'↑',MAT.emerald,2)+docCard(cam,28,-8,10,54,44,MAT.white,Z.coral,'↓',MAT.coral,2)`],
      [210,'Stop-Loss Explained', `railScene(cam,30,MAT.coral,'-',[MAT.blue,MAT.blue,MAT.coral])`],
      [211,'Market Order vs Limit Order', `deck(cam,150,90,10,MAT.ice,false)+docCard(cam,-30,8,10,54,44,MAT.white,Z.blue,'bolt',MAT.blue,2)+docCard(cam,30,-8,10,54,44,MAT.white,Z.emerald,'target',MAT.emerald,2)`],
      [212,'Inflation Explained', `barsScene(cam,[62,36],[MAT.emerald,MAT.coral],'↓',MAT.coral)`],
      [213,'Emergency Fund', `walletObj(cam,-12,4,0,MAT.blue,true,MAT.emerald)+shieldObj(cam,38,-14,0,0.85,MAT.emerald,'✓')`],
      [214,'Financial Goal Planning', `stepsScene(cam,[MAT.ice,MAT.white,MAT.blue,MAT.emerald],'target',MAT.gold,false)`],
      [215,'Asset Allocation Explained', `donutScene(cam,[{a0:0,a1:120,mat:MAT.blue,h:20},{a0:125,a1:240,mat:MAT.emerald,h:18},{a0:245,a1:355,mat:MAT.gold,h:16}],'₹',MAT.blue,false)`],
    ]
  },
  {
    num: '12', secId: '157:2', title: '12. REWARDS & REFERRALS (216–230)',
    items: [
      [216,'Refer a Friend', `hubScene(cam,MAT.gold,'₹',[{x:-46,y:-16,mat:MAT.blue,g:'user',cnt:2},{x:46,y:-16,mat:MAT.emerald,g:'user',cnt:2}])`],
      [217,'Referral Link Copied', `hubScene(cam,MAT.emerald,'✓',[{x:-42,y:-14,mat:MAT.blue,g:'+',cnt:1},{x:42,y:-14,mat:MAT.blue,g:'+',cnt:1}])`],
      [218,'Referral Reward Unlocked', `giftScene(cam,MAT.blue,true,MAT.gold)`],
      [219,'Reward Credited', `walletObj(cam,0,0,0,MAT.emerald,true,MAT.gold,'✓',MAT.emerald)`],
      [220,'Cashback Earned', `walletObj(cam,0,0,0,MAT.blue,true,MAT.gold,'loop',MAT.gold)`],
      [221,'Premium Membership', `deck(cam,144,90,10,MAT.navy,false)+docCard(cam,0,4,10,76,48,MAT.blue,Z.gold,'crown',MAT.gold,3)`],
      [222,'Subscription Activated', `deck(cam,144,90,10,MAT.emerald,true,Z.white)+docCard(cam,0,4,10,74,48,MAT.white,Z.emerald,'✓',MAT.emerald,3)`],
      [223,'Subscription Expired', `deck(cam,144,90,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,74,48,MAT.white,Z.slateDark,'clock',MAT.slate,3)`],
      [224,'Offer Available', `deck(cam,144,90,10,MAT.gold,true,Z.white)+docCard(cam,0,4,10,76,48,MAT.white,Z.gold,'%',MAT.gold,2)`],
      [225,'Coupon Applied', `deck(cam,144,90,10,MAT.emerald,true,Z.white)+docCard(cam,0,4,10,76,48,MAT.white,Z.emerald,'✓',MAT.emerald,2)`],
      [226,'First Investment Completed', `deck(cam,144,90,10,MAT.white,false)+coinStack(cam,-16,2,10,3,18,MAT.gold,'₹','f226')+postBadge(cam,36,-12,10,18,'flag',MAT.emerald,16,'f226b')`],
      [227,'Investment Streak', `calendarObj(cam,0,0,0,MAT.white,MAT.emerald,'bolt',MAT.gold)`],
      [228,'Feedback Submitted', `bubblesScene(cam,MAT.blue,MAT.emerald,'✓','★')`],
      [229,'Rate Your Experience', `deck(cam,148,90,10,MAT.ice,false)+postBadge(cam,-38,0,10,14,'★',MAT.slate,14,'r229a')+postBadge(cam,0,0,10,22,'★',MAT.gold,18,'r229b')+postBadge(cam,38,0,10,14,'★',MAT.slate,14,'r229c')`],
      [230,'New Feature Announcement', `deck(cam,144,90,10,MAT.blue,true,Z.ice)+docCard(cam,0,4,10,74,50,MAT.white,Z.gold,'★',MAT.gold,3)`],
    ]
  },
  {
    num: '13', secId: '157:495', title: '13. SECURITY & SETTINGS (231–245)',
    items: [
      [231,'Secure Your Account', `padlockObj(cam,-8,6,0,1.0,MAT.blue)+shieldObj(cam,34,-22,0,0.78,MAT.emerald,'✓')`],
      [232,'Change Password', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,-12,8,10,72,46,MAT.ice,Z.blue)+postBadge(cam,36,-14,10,16,'key',MAT.gold,16,'k232')`],
      [233,'Password Updated', `deck(cam,144,90,10,MAT.emerald,true,Z.white)+docCard(cam,-10,6,10,70,46,MAT.white,Z.emerald,'✓',MAT.emerald,2)+postBadge(cam,38,-14,10,14,'key',MAT.gold,14,'k233')`],
      [234,'Two-Factor Authentication', `deck(cam,148,90,10,MAT.white,false)+phoneObj(cam,-24,6,10,0.88,'otp',Z.blue)+shieldObj(cam,32,-10,10,0.92,MAT.emerald,'✓')`],
      [235,'Enable Biometric Login', `deck(cam,144,90,10,MAT.ice,false)+padlockObj(cam,-10,4,10,0.82,MAT.blue)+postBadge(cam,38,-14,10,14,'✓',MAT.emerald,14,'b235')`],
      [236,'New Device Login', `deck(cam,148,90,10,MAT.white,false)+docCard(cam,-24,10,10,60,44,MAT.navy,Z.sky)+phoneObj(cam,30,-10,10,0.78,'chart',Z.emerald)`],
      [237,'Active Sessions', `hubScene(cam,MAT.blue,'user',[{x:-46,y:-16,mat:MAT.emerald,g:'✓',cnt:1},{x:46,y:-16,mat:MAT.emerald,g:'✓',cnt:1}])`],
      [238,'Suspicious Activity', `deck(cam,146,90,10,MAT.white,false)+phoneObj(cam,-20,6,10,0.88,'glyph',Z.coral)+shieldObj(cam,32,-10,10,0.92,MAT.coral,'!')`],
      [239,'Privacy Settings', `deck(cam,144,90,10,MAT.ice,false)+shieldObj(cam,0,0,10,1.08,MAT.blue,'eye')`],
      [240,'Hide Portfolio Balance', `deck(cam,144,90,10,MAT.navy,true,Z.ice)+docCard(cam,0,4,10,74,48,MAT.white,Z.blue,'eye',MAT.navy,3)`],
      [241,'Account Preferences', `deck(cam,146,90,10,MAT.white,false)+docCard(cam,-12,6,10,72,50,MAT.white,Z.blue,'user',MAT.blue,3)+postBadge(cam,40,-14,10,14,'+',MAT.ice,14,'p241')`],
      [242,'Language Preferences', `bubblesScene(cam,MAT.blue,MAT.gold,'?','✓')`],
      [243,'Dark Mode', `deck(cam,144,90,10,MAT.navy,false)+docCard(cam,-16,8,10,60,46,MAT.navy,Z.sky)+docCard(cam,20,-8,10,60,46,MAT.white,Z.blue,'★',MAT.gold,2)`],
      [244,'Delete Account', `deck(cam,144,90,10,MAT.slate,false)+docCard(cam,-10,6,10,68,48,MAT.white,Z.coral,'✕',MAT.coral,3)`],
      [245,'Secure Logout', `deck(cam,144,90,10,MAT.ice,false)+docCard(cam,-16,8,10,64,46,MAT.white,Z.blue,'↗',MAT.blue,2)+padlockObj(cam,32,-12,10,0.62,MAT.navy)`],
    ]
  },
  {
    num: '14', secId: '157:894', title: '14. HELP & CUSTOMER SUPPORT (246–260)',
    items: [
      [246,'Help Centre', `bookScene(cam,'?',MAT.blue)`],
      [247,'Contact Support', `bubblesScene(cam,MAT.blue,MAT.white,'bell','?')`],
      [248,'Live Chat', `bubblesScene(cam,MAT.emerald,MAT.white,'✓',null)`],
      [249,'Raise a Support Ticket', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,0,4,10,76,50,MAT.white,Z.blue,'+',MAT.emerald,3)`],
      [250,'Ticket Submitted', `deck(cam,144,90,10,MAT.blue,true,Z.white)+docCard(cam,0,4,10,76,50,MAT.white,Z.blue,'✓',MAT.emerald,3)`],
      [251,'Ticket In Progress', `deck(cam,144,90,10,MAT.ice,true)+docCard(cam,0,4,10,76,50,MAT.white,Z.gold,'clock',MAT.gold,3)`],
      [252,'Ticket Resolved', `deck(cam,144,90,10,MAT.emerald,true,Z.white)+docCard(cam,0,4,10,76,50,MAT.white,Z.emerald,'✓',MAT.emerald,3)`],
      [253,'Frequently Asked Questions', `deck(cam,146,90,10,MAT.ice,false)+docCard(cam,-18,12,10,62,44,MAT.ice,Z.sky)+docCard(cam,12,-6,10,66,46,MAT.white,Z.blue,'?',MAT.blue,3)`],
      [254,'Report an Issue', `deck(cam,144,90,10,MAT.white,false)+docCard(cam,-10,6,10,70,48,MAT.white,Z.coral,'flag',MAT.coral,3)`],
      [255,'Request a Callback', `deck(cam,144,90,10,MAT.ice,false)+phoneObj(cam,-14,6,10,0.9,'glyph',Z.emerald)+postBadge(cam,38,-14,10,16,'clock',MAT.gold,15,'c255')`],
      [256,'Download User Guide', `bookScene(cam,'↓',MAT.emerald)`],
      [257,'Share Feedback', `bubblesScene(cam,MAT.blue,MAT.ice,'★','✓')`],
      [258,'Customer Support Unavailable', `bubblesScene(cam,MAT.slate,MAT.white,'clock','-')`],
      [259,"We're Here to Help", `deck(cam,144,90,10,MAT.white,false)+shieldObj(cam,-16,4,10,0.95,MAT.blue,'heart')+postBadge(cam,36,-12,10,16,'✓',MAT.emerald,14,'h259')`],
      [260,'Issue Escalated', `stepsScene(cam,[MAT.ice,MAT.white,MAT.gold,MAT.coral],'↑',MAT.coral,false)`],
    ]
  }
];

// Validate all 260 recipes in Node.js right now!
const testCode = `
${tealSrc}
${artistSrc}
${KIT_SRC}
return { makeArtistCam, Z, MAT, LW, rrect, circle, hull, frame, rotFrame, uprightFrame, tiltFrame, deg, f, add, sub, mul, poly, line,
  GPATH, drawGlyph, deck, post, postBadge, candle, docCard, shieldObj, padlockObj, coinStack, donutWedge, phoneObj, loupeObj, walletObj, buildingObj, calendarObj, conduit, barsScene, bullBearScene, railScene, donutScene, bubblesScene, bookScene, giftScene, hubScene, stepsScene, goldScene, commoditiesScene };
`;
const env = new Function(testCode)();

const SVG_DIR = path.join(ROOT, 'scripts', 'master-svgs');
fs.mkdirSync(SVG_DIR, { recursive: true });
let totalCount = 0;
let nanCount = 0;
for (const cat of CATEGORIES) {
  const recipesArr = cat.items.map(([id, title, expr]) => {
    const fn = new Function(...Object.keys(env), `const cam = makeArtistCam(); const s = ${expr}; return cam.wrap({ prefix: 'i${id}-', label: ${JSON.stringify(title)}, scene: s, width: 240, height: 240, fillRatio: 0.84, decor: () => [cam.spark(212, 34, 6.5, Z.blue), cam.spark(30, 206, 4.5, Z.sky)] });`);
    const svg = fn(...Object.values(env));
    if (!svg.startsWith('<svg') || svg.includes('NaN')) {
      nanCount++;
      console.error('INVALID SVG:', id, title);
    }
    fs.writeFileSync(path.join(SVG_DIR, `${String(id).padStart(3, '0')}.svg`), svg);
    totalCount++;
    return `[${id},${JSON.stringify(title)},(cam)=>${expr}]`;
  });

  const figmaScript = `
${tealSrc}
${artistSrc}
${KIT_SRC}
const page = await figma.getNodeByIdAsync("149:2");
await figma.setCurrentPageAsync(page);
const sec = await figma.getNodeByIdAsync("${cat.secId}");
if (!sec) return { error: "secNotFound", secId: "${cat.secId}" };
const recipes = [${recipesArr.join(',')}];
const comps = sec.findAllWithCriteria({ types: ['COMPONENT'] });
const compByNum = new Map();
for (const c of comps) {
  const m = c.name.match(/(\\d{2,3})/);
  if (m) compByNum.set(parseInt(m[1], 10), c);
}
const updated = [];
for (const [num, title, build] of recipes) {
  const comp = compByNum.get(num);
  if (!comp) { updated.push({ num, error: "notFound" }); continue; }
  const cam = makeArtistCam();
  const svg = cam.wrap({ prefix: 'i' + num + '-', label: title, scene: build(cam), width: 240, height: 240, fillRatio: 0.84, decor: () => [cam.spark(212, 34, 6.5, Z.blue), cam.spark(30, 206, 4.5, Z.sky)] });
  const w = comp.width, h = comp.height;
  comp.clipsContent = false;
  for (const ch of [...comp.children]) ch.remove();
  const node = figma.createNodeFromSvg(svg);
  const pad = Math.round(Math.min(w, h) * 0.04);
  const sz = Math.min(w, h) - pad * 2;
  node.resize(sz, sz);
  node.x = Math.round((w - sz) / 2);
  node.y = Math.round((h - sz) / 2);
  node.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
  node.name = "Artist 3D Vector";
  comp.appendChild(node);
  updated.push({ num, compId: comp.id, newNodeId: node.id });
}
return { category: "${cat.num}", count: updated.length, secId: sec.id, updated };
`.trim();

  const outPath = path.join(OUT_DIR, `cat-${cat.num}.js`);
  fs.writeFileSync(outPath, figmaScript, 'utf8');
  console.log(`Cat ${cat.num} (${cat.items.length} items): ${figmaScript.length} chars -> ${figmaScript.length < 49000 ? 'OK' : 'OVER LIMIT!'}`);
}
console.log(`TOTAL VALIDATED: ${totalCount} / 260, NaN errors: ${nanCount}`);
