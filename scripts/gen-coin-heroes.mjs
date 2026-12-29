// gen-coin-heroes.mjs
// Compiles 13 flagship, physically grounded, true-3D isometric artist illustrations for Coin by Zerodha
// using zerodha-artist.mjs (built on MengTo's teal3d.mjs + iso.mjs engines).
// Zero floating elements, zero AI hallucinations, precision physical joints & sockets.

import fs from 'node:fs';
import path from 'node:path';
import {
  makeArtistCam, Z, MAT, LW, rrect, circle, hull, frame, rotFrame, uprightFrame, tiltFrame,
  deg, f, add, sub, mul, poly, line,
} from './zerodha-artist.mjs';

const OUT_DIR = path.resolve(process.cwd(), 'generated-artist-svgs');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Helper: 3D vertical candlestick with grounded socket collar, lower wick, body, upper wick
function candlestick(cam, x, y, zBase, bodyZ0, bodyZ1, wickTop, rBody, mat) {
  const fr = frame([x, y, 0]);
  const sockRing = circle(0, 0, 3.6, 16);
  const wRing = circle(0, 0, 1.7, 12);
  const bRing = rrect(0, 0, rBody * 2, rBody * 2, 1.6, 4);
  let s = '';
  // Grounded socket collar at zBase so no candle ever looks like it dangles in air
  s += cam.solid({ fr, r0: sockRing, z0: zBase, r1: sockRing, z1: zBase + 2.5, col: MAT.navy, creases: false, lw: 0.9 }).svg;
  if (bodyZ0 > zBase + 2) {
    s += cam.solid({ fr, r0: wRing, z0: zBase + 2, r1: wRing, z1: bodyZ0 + 1, col: MAT.navy, creases: false, lw: 0.9 }).svg;
  }
  s += cam.solid({ fr, r0: bRing, z0: bodyZ0, r1: bRing, z1: bodyZ1, col: mat, creases: true, lw: 1.1 }).svg;
  if (wickTop > bodyZ1 + 1) {
    s += cam.solid({ fr, r0: wRing, z0: bodyZ1 - 0.5, r1: wRing, z1: wickTop, col: MAT.navy, creases: false, lw: 0.9 }).svg;
  }
  return s;
}

// Helper: 3D vertical mounting post / stanchion rooted at z0 to z1
function post(cam, x, y, z0, z1, r = 2.6, mat = MAT.navy) {
  const fr = frame([x, y, 0]);
  const ring = circle(0, 0, r, 16);
  const baseRing = circle(0, 0, r * 1.65, 16);
  let s = '';
  s += cam.solid({ fr, r0: baseRing, z0, r1: baseRing, z1: z0 + 3, col: mat, creases: false, lw: 0.9 }).svg;
  s += cam.solid({ fr, r0: ring, z0: z0 + 2, r1: ring, z1, col: mat, creases: false, lw: 0.9 }).svg;
  return s;
}

// Helper: 3D wedge for isometric donut chart
function donutWedge(cam, cx, cy, z0, z1, rIn, rOut, a0Deg, a1Deg, mat, seg = 20) {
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
    const e1 = sub(B[j], B[i]);
    const e2 = [0, 0, z1 - z0];
    const nx = e1[1] * e2[2], ny = -e1[0] * e2[2];
    const col = nx > 0 ? mat.right : (ny < 0 ? mat.front : mat.left);
    walls.push({ q: [B[i], B[j], T[j], T[i]].map(cam.pr), depth, col });
  }
  walls.sort((a, b) => b.depth - a.depth);
  for (const w of walls) {
    o += `<path d="${poly(w.q)}" fill="${w.col}" stroke="${w.col}" stroke-width="0.4" stroke-linejoin="round"/>`;
  }
  const topP = T.map(cam.pr);
  const allP = [...B, ...T].map(cam.pr);
  cam.keep(allP);
  o += `<path d="${poly(topP)}" fill="${mat.cap}" stroke="${Z.ink}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  const botOut = [];
  for (let i = 0; i <= seg; i++) botOut.push(cam.pr(B[i]));
  o += `<path d="${line(botOut)}" fill="none" stroke="${Z.ink}" stroke-width="${LW}" stroke-linecap="round"/>`;
  for (const idx of [0, seg, seg + 1, N - 1]) {
    o += `<path d="${line([cam.pr(B[idx]), cam.pr(T[idx])])}" fill="none" stroke="${Z.ink}" stroke-width="${LW}" stroke-linecap="round"/>`;
  }
  return o;
}

// =========================================================================
// 001. START INVESTING — Ascending fluted steps + grounded ₹ coin plinth + mounted emerald milestone badge
// =========================================================================
function build001() {
  const cam = makeArtistCam();
  let s = '';
  const steps = [
    { x: -42, y: 16, w: 32, d: 42, h: 20, mat: MAT.white },
    { x: -8,  y: 7,  w: 32, d: 42, h: 42, mat: MAT.ice },
    { x: 26,  y: -2, w: 32, d: 42, h: 66, mat: MAT.white },
    { x: 60,  y: -11, w: 32, d: 42, h: 90, mat: MAT.blue },
  ];
  // Grounded shadows for steps + coin pedestal
  for (const st of steps) {
    s += cam.floorShadow(rrect(st.x, st.y, st.w, st.d, 4, 5), st.h * 0.45, 0, Z.shadow);
  }
  s += cam.floorShadow(rrect(-56, -18, 34, 24, 5, 4), 10, 0, Z.shadow);

  // Draw steps back to front
  for (let i = steps.length - 1; i >= 0; i--) {
    const st = steps[i];
    const fr = frame([st.x, st.y, 0]);
    const ring = rrect(0, 0, st.w, st.d, 4, 5);
    s += cam.solid({ fr, r0: ring, z0: 0, r1: ring, z1: st.h, col: st.mat }).svg;
    s += cam.wallFlutes(fr, -st.w / 2 + 4, st.w / 2 - 4, -st.d / 2, 4, st.h - 4, {
      step: 5.5,
      col: i === 3 ? Z.white : Z.blue,
      opacity: i === 3 ? 0.24 : 0.20,
      w: 0.9,
    });
    s += cam.streak(fr.at([-st.w / 2 + 3, -st.d / 2 + 2, st.h]), fr.at([st.w / 2 - 3, -st.d / 2 + 2, st.h]), Z.white, 1.8);
  }

  // Grounded mounting post on top of step 4 + emerald milestone coin physically seated on it
  s += post(cam, 60, -11, 90, 102, 2.8, MAT.navy);
  const c2 = cam.milledCoin({ pos: [60, -11, 114], rot: [72, -14, 0], R: 16, depth: 6, mat: MAT.emerald, face: Z.em, glyph: '↗', id: 's001c2' });
  s += c2.svg;

  // Grounded coin cradle plinth in front of step 1 + upright ₹ coin firmly seated inside it
  const frPlinth = frame([-56, -18, 0]);
  const plRing = rrect(0, 0, 34, 22, 5, 4);
  s += cam.solid({ fr: frPlinth, r0: plRing, z0: 0, r1: plRing, z1: 8, col: MAT.navy }).svg;
  const c1 = cam.milledCoin({ pos: [-56, -18, 30], rot: [76, -12, 0], R: 25, depth: 8, mat: MAT.blue, face: Z.blue, glyph: '₹', id: 's001c1' });
  s += c1.svg;

  return cam.wrap({
    prefix: 's001-',
    label: 'Start Investing',
    scene: s,
  });
}

// =========================================================================
// 036. DIGITAL GOLD — Three grounded trapezoidal gold bullion ingots + seated milled gold ₹ coin
// =========================================================================
function build036() {
  const cam = makeArtistCam();
  let s = '';
  const ingot = (cx, cy, z0, h, angDeg) => {
    const fr = frame([cx, cy, z0], rotFrame(0, 0, angDeg * deg));
    const baseR = rrect(0, 0, 74, 38, 5, 5);
    const topR  = rrect(0, 0, 58, 25, 3.5, 5);
    let o = '';
    if (z0 === 0) {
      const worldBase = baseR.map(([x, y]) => fr.at([x, y, 0]));
      o += cam.floorShadow(worldBase.map(p => [p[0], p[1]]), h * 0.85, 0, Z.shadow);
    }
    o += cam.solid({ fr, r0: baseR, z0: 0, r1: topR, z1: h, col: MAT.gold }).svg;
    o += `<g transform="${cam.mat(fr, h)}">` +
      `<rect x="-22" y="-8.5" width="44" height="17" rx="2.5" fill="none" stroke="${Z.goldDark}" stroke-width="1.3"/>` +
      `<path d="M-15,-2 H15 M-10,3.5 H10" stroke="${Z.goldDark}" stroke-width="2" stroke-linecap="round"/>` +
      `</g>`;
    o += cam.streak(fr.at([-24, -12, h]), fr.at([24, -12, h]), Z.white, 2.0);
    return o;
  };
  s += ingot(10, 14, 0, 22, -8);
  s += ingot(-12, -10, 0, 22, 6);
  s += ingot(-2, 2, 22, 22, -12);
  // Grounded coin resting solidly on floor (center z = R = 24 -> bottom edge touches z = 0!)
  s += cam.floorShadow(circle(40, -24, 20, 28), 18, 0, Z.shadow);
  const coin = cam.milledCoin({
    pos: [40, -24, 24],
    rot: [78, -22, 6],
    R: 24,
    depth: 7.5,
    mat: MAT.gold,
    face: Z.gold,
    rim: Z.goldLight,
    glyph: '₹',
    glyphColor: Z.white,
    id: 's036c',
  });
  s += coin.svg;
  return cam.wrap({
    prefix: 's036-',
    label: 'Digital Gold',
    scene: s,
  });
}

// =========================================================================
// 039. COMMODITIES — Grounded ribbed oil barrel + grounded energy power cell + gold ingot
// =========================================================================
function build039() {
  const cam = makeArtistCam();
  let s = '';
  // 1. Ribbed Oil Barrel (back-left)
  const bx = -28, by = 12;
  const bRing = circle(0, 0, 25, 48);
  const bRingRib = circle(0, 0, 27, 48);
  s += cam.floorShadow(circle(bx, by, 25, 36), 58, 0, Z.shadow);

  // 2. Grounded Energy Power Cell (back-right, replaces floating lightning bolt!)
  const ex = 34, ey = 18;
  const eRing = rrect(0, 0, 34, 26, 6, 5);
  s += cam.floorShadow(rrect(ex, ey, 34, 26, 6, 5), 42, 0, Z.shadow);
  const frCell = frame([ex, ey, 0]);
  s += cam.solid({ fr: frCell, r0: eRing, z0: 0, r1: eRing, z1: 48, col: MAT.navy }).svg;
  // Terminal cap on top of energy cell
  s += cam.solid({ fr: frCell, r0: rrect(0, 0, 16, 12, 3, 4), z0: 48, r1: rrect(0, 0, 16, 12, 3, 4), z1: 53, col: MAT.gold }).svg;
  // Recessed gold lightning emblem embossed cleanly onto the front face (-y) of the energy cell
  const frBoltFace = frame([ex, ey - 13, 24], uprightFrame);
  s += `<g transform="${cam.mat(frBoltFace, 0.5)}">` +
    `<polygon points="2,-14 -9,1 -1,1 -4,14 9,-1 1,-1" fill="${Z.gold}" stroke="${Z.ink}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `</g>`;

  // Draw barrel
  const frB = frame([bx, by, 0]);
  s += cam.solid({ fr: frB, r0: bRing, z0: 0, r1: bRing, z1: 21, col: MAT.blue, creases: false }).svg;
  s += cam.solid({ fr: frB, r0: bRingRib, z0: 19, r1: bRingRib, z1: 23, col: MAT.navy, creases: false }).svg;
  s += cam.solid({ fr: frB, r0: bRing, z0: 23, r1: bRing, z1: 46, col: MAT.blue, creases: false }).svg;
  s += cam.solid({ fr: frB, r0: bRingRib, z0: 44, r1: bRingRib, z1: 48, col: MAT.navy, creases: false }).svg;
  s += cam.solid({ fr: frB, r0: bRing, z0: 48, r1: bRing, z1: 68, col: MAT.blue, creases: false }).svg;
  s += cam.solid({ fr: frB, r0: bRingRib, z0: 66, r1: bRingRib, z1: 70, col: MAT.ice, creases: false }).svg;
  s += cam.solid({ fr: frame([bx - 8, by + 4, 70]), r0: circle(0, 0, 4.8, 24), z0: 0, r1: circle(0, 0, 4.8, 24), z1: 4, col: MAT.white, creases: false }).svg;
  s += cam.solid({ fr: frame([bx + 9, by - 5, 70]), r0: circle(0, 0, 3.2, 20), z0: 0, r1: circle(0, 0, 3.2, 20), z1: 3.5, col: MAT.white, creases: false }).svg;
  s += `<g transform="${cam.mat(frame([bx, by - 25, 35], uprightFrame), 0)}">` +
    `<path d="M0,-9 C5,-2 7,2 7,5 A7,7 0 1 1 -7,5 C-7,2 -5,-2 0,-9 Z" fill="${Z.white}" stroke="${Z.ink}" stroke-width="1.2"/>` +
    `</g>`;

  // 3. Trapezoidal Gold Metal Ingot (front-right, grounded at z = 0)
  const frG = frame([22, -20, 0], rotFrame(0, 0, -14 * deg));
  const gBase = rrect(0, 0, 52, 26, 4, 4);
  const gTop  = rrect(0, 0, 40, 17, 3, 4);
  s += cam.floorShadow(gBase.map(p => { const q = frG.at([p[0], p[1], 0]); return [q[0], q[1]]; }), 18, 0, Z.shadow);
  s += cam.solid({ fr: frG, r0: gBase, z0: 0, r1: gTop, z1: 18, col: MAT.gold }).svg;
  s += cam.streak(frG.at([-16, -8, 18]), frG.at([16, -8, 18]), Z.white, 1.8);

  return cam.wrap({
    prefix: 's039-',
    label: 'Commodities',
    scene: s,
  });
}

// =========================================================================
// 042. DIVIDENDS — Grounded central hub pedestal + 3 flush floor conduits + 3 docking coin rings
// =========================================================================
function build042() {
  const cam = makeArtistCam();
  let s = '';
  const hubX = 0, hubY = 24;
  const targets = [
    { x: -50, y: -22, col: MAT.emerald, face: Z.em,   id: 'd1' },
    { x: 0,   y: -42, col: MAT.blue,    face: Z.blue, id: 'd2' },
    { x: 50,  y: -18, col: MAT.gold,    face: Z.gold, id: 'd3' },
  ];

  // Unified floor shadows
  s += cam.floorShadow(circle(hubX, hubY, 26, 36), 34, 0, Z.shadow);
  for (const t of targets) {
    s += cam.floorShadow(circle(t.x, t.y, 19, 32), 18, 0, Z.shadow);
  }

  // 1. Grounded 3D Conduit Connectors running cleanly along the floor (z = 3.5) from hub socket -> target docking ring!
  for (const t of targets) {
    const dx = t.x - hubX, dy = t.y - hubY;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    // Start inside hub wall (r = 18) and terminate cleanly inside target docking ring (r = 15)
    const p0 = [hubX + ux * 16, hubY + uy * 16, 4.5];
    const p1 = [hubX + ux * (len * 0.45), hubY + uy * (len * 0.45), 4.5];
    const p2 = [t.x - ux * (len * 0.35), t.y - uy * (len * 0.35), 4.5];
    const p3 = [t.x - ux * 14, t.y - uy * 14, 4.5];
    const bez = u => {
      const m = 1 - u;
      return [0, 1, 2].map(k => m * m * m * p0[k] + 3 * m * m * u * p1[k] + 3 * m * u * u * p2[k] + u * u * u * p3[k]);
    };
    const frm = () => ({ N: [-uy, ux, 0], B: [0, 0, 1] });
    s += cam.tube({ cen: bez, frm, r: 3.4, s0: 0, s1: 1, n: 10, top: Z.sky, side: Z.blueMid, label: t.id }).svg;
  }

  // 2. Grounded Central Hub Pedestal (z = 0 -> 18) with dark-navy collar socket + main ₹ coin seated on top!
  const frHub = frame([hubX, hubY, 0]);
  s += cam.solid({ fr: frHub, r0: circle(0, 0, 26, 28), z0: 0, r1: circle(0, 0, 24, 28), z1: 14, col: MAT.navy, creases: false }).svg;
  s += cam.solid({ fr: frHub, r0: circle(0, 0, 20, 24), z0: 14, r1: circle(0, 0, 20, 24), z1: 19, col: MAT.ice, creases: false }).svg;
  const mainCoin = cam.milledCoin({ pos: [hubX, hubY, 20], rot: [0, 0, 0], R: 25, depth: 9, mat: MAT.blue, face: Z.blue, glyph: '₹', teeth: 24, id: 's042main' });
  s += mainCoin.svg;

  // 3. Three Grounded Docking Rings (z = 0 -> 5) + 2 milled payout coins cleanly seated inside each ring!
  for (const t of targets) {
    const frDock = frame([t.x, t.y, 0]);
    s += cam.solid({ fr: frDock, r0: circle(0, 0, 19, 24), z0: 0, r1: circle(0, 0, 18, 24), z1: 5, col: MAT.navy, creases: false }).svg;
    const cBot = cam.milledCoin({ pos: [t.x, t.y, 5], rot: [0, 0, 0], R: 15, depth: 6, mat: t.col, face: t.face, glyph: '', teeth: 16, id: t.id + 'a' });
    const cTop = cam.milledCoin({ pos: [t.x, t.y, 12], rot: [0, 0, 0], R: 15, depth: 6, mat: t.col, face: t.face, glyph: '₹', teeth: 16, id: t.id + 'b' });
    s += cBot.svg + cTop.svg;
  }

  return cam.wrap({
    prefix: 's042-',
    label: 'Dividends',
    scene: s,
  });
}

// =========================================================================
// 051. BULL MARKET — Grounded 3D bull plaque on pedestal + grounded ascending candlesticks
// =========================================================================
function build051() {
  const cam = makeArtistCam();
  let s = '';
  const frT = frame([0, 0, 0]);
  const baseR = rrect(0, 0, 138, 88, 12, 6);
  s += cam.floorShadow(baseR, 14, 0, Z.shadow);
  s += cam.solid({ fr: frT, r0: baseR, z0: 0, r1: baseR, z1: 10, col: MAT.white }).svg;

  // Grounded pedestal on left for Bull Head (z = 10 -> 18)
  const frPed = frame([-34, -4, 0]);
  s += cam.solid({ fr: frPed, r0: rrect(0, 0, 42, 22, 5, 4), z0: 10, r1: rrect(0, 0, 36, 18, 4, 4), z1: 18, col: MAT.navy }).svg;
  // Sculpted 3D Bull Head seated directly onto the pedestal (bottom snout touches z = 18!)
  const bullPts = [
    [-26, 34], [-32, 22], [-20, 13],
    [-18, 0], [-13, -16], [-6, -24], [6, -24], [13, -16], [18, 0],
    [20, 13], [32, 22], [26, 34],
    [20, 24], [11, 19], [0, 21], [-11, 19], [-20, 24],
  ];
  const frBull = frame([-34, -4, 42], uprightFrame);
  const bull = cam.slab({ fr: frBull, pts: bullPts, depth: 10, face: Z.em, side: Z.emDark });
  s += bull.svg;
  s += `<g transform="${cam.mat(frBull, 10)}">` +
    `<path d="M-11,-18 L0,21 L11,-18 Z" fill="${Z.emLight}" fill-opacity="0.34"/>` +
    `<path d="M-13,3 L-6,7 L-4,0 Z M13,3 L6,7 L4,0 Z" fill="${Z.ink}"/>` +
    `<path d="M-6,17 H6" stroke="${Z.white}" stroke-width="2.2" stroke-linecap="round"/>` +
    `</g>`;

  // 3 Grounded Ascending Candlesticks on the right (drawn AFTER bull, zero shadow clipping!)
  s += candlestick(cam, 14, -6, 10, 18, 38, 46, 6.2, MAT.emerald);
  s += candlestick(cam, 34, -6, 10, 28, 56, 66, 6.2, MAT.emerald);
  s += candlestick(cam, 54, -6, 10, 42, 78, 88, 6.2, MAT.blue);

  return cam.wrap({
    prefix: 's051-',
    label: 'Bull Market',
    scene: s,
  });
}

// =========================================================================
// 052. BEAR MARKET — Grounded 3D bear plaque on pedestal + grounded descending candlesticks (zero overlap!)
// =========================================================================
function build052() {
  const cam = makeArtistCam();
  let s = '';
  const frT = frame([0, 0, 0]);
  const baseR = rrect(0, 0, 138, 88, 12, 6);
  s += cam.floorShadow(baseR, 14, 0, Z.shadow);
  s += cam.solid({ fr: frT, r0: baseR, z0: 0, r1: baseR, z1: 10, col: MAT.white }).svg;

  // Grounded pedestal on left for Bear Head (z = 10 -> 18)
  const frPed = frame([-34, -4, 0]);
  s += cam.solid({ fr: frPed, r0: rrect(0, 0, 42, 22, 5, 4), z0: 10, r1: rrect(0, 0, 36, 18, 4, 4), z1: 18, col: MAT.navy }).svg;
  // Sculpted 3D Bear Head seated firmly onto pedestal (no floating shadow clipping candles!)
  const bearPts = [
    [-21, 23], [-27, 15], [-23, 6],
    [-24, -6], [-17, -20], [0, -24], [17, -20], [24, -6],
    [23, 6], [27, 15], [21, 23],
    [11, 19], [0, 21], [-11, 19],
  ];
  const frBear = frame([-34, -4, 42], uprightFrame);
  const bear = cam.slab({ fr: frBear, pts: bearPts, depth: 10, face: Z.coral, side: Z.coralDark });
  s += bear.svg;
  s += `<g transform="${cam.mat(frBear, 10)}">` +
    `<polygon points="0,21 -11,7 0,-2 11,7" fill="${Z.coralLight}" fill-opacity="0.78"/>` +
    `<polygon points="0,17 -5.5,11 5.5,11" fill="${Z.ink}"/>` +
    `<circle cx="-10" cy="-2" r="2.5" fill="${Z.ink}"/><circle cx="10" cy="-2" r="2.5" fill="${Z.ink}"/>` +
    `</g>`;

  // 3 Grounded Descending Candlesticks on the right (cleanly separated from Bear Head!)
  s += candlestick(cam, 16, -6, 10, 44, 76, 84, 6.2, MAT.coral);
  s += candlestick(cam, 36, -6, 10, 28, 56, 64, 6.2, MAT.coral);
  s += candlestick(cam, 56, -6, 10, 18, 36, 44, 6.2, MAT.navy);

  return cam.wrap({
    prefix: 's052-',
    label: 'Bear Market',
    scene: s,
  });
}

// =========================================================================
// 065. PRICE DISCOVERY — Recessed chart tile + grounded resting magnifying glass framing ₹
// =========================================================================
function build065() {
  const cam = makeArtistCam();
  let s = '';
  const frTile = frame([0, 0, 0]);
  const tileR = rrect(0, 0, 128, 92, 12, 6);
  s += cam.floorShadow(tileR, 14, 0, Z.shadow);
  s += cam.solid({ fr: frTile, r0: tileR, z0: 0, r1: tileR, z1: 12, col: MAT.white }).svg;
  const rec = cam.recess({ fr: frTile, ring: rrect(0, 0, 108, 72, 7, 5), z: 12, depth: 5, id: 's065-rec', wall: Z.blueMid, floor: Z.ice });
  s += rec.svg;
  s += rec.onFloor(
    `<g transform="${cam.mat(frTile, 7)}">` +
    `<path d="M-44,18 H44 M-44,0 H44 M-44,-18 H44" stroke="${Z.skyLight}" stroke-width="1.2"/>` +
    `<path d="M-42,20 L-18,6 L2,14 L26,-16 L42,-22" fill="none" stroke="${Z.blue}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="2" cy="14" r="4" fill="${Z.white}" stroke="${Z.blue}" stroke-width="2.2"/>` +
    `</g>`
  );

  // Magnifying glass resting cleanly flat on the chart deck (z = 12, tilted gently 12° so it never floats!)
  const frLens = frame([4, 2, 16], rotFrame(10 * deg, -6 * deg, -32 * deg));
  // Metallic collar ferrule + fluted handle seated solidly on bezel
  const collarR = rrect(0, -33, 10, 8, 2, 4);
  const handleR = rrect(0, -52, 12, 32, 5, 4);
  s += cam.solid({ fr: frLens, r0: handleR, z0: 0, r1: handleR, z1: 8, col: MAT.navy }).svg;
  s += cam.solid({ fr: frLens, r0: collarR, z0: 0.5, r1: collarR, z1: 7.5, col: MAT.ice }).svg;
  const outerR = circle(0, 0, 30, 64);
  const lensSol = cam.solid({
    fr: frLens, r0: outerR, z0: 0, r1: outerR, z1: 9, col: MAT.blue, creases: false,
    extra: `<g transform="${cam.mat(frLens, 9)}">` +
      `<circle r="23" fill="${Z.white}" fill-opacity="0.94" stroke="${Z.ink}" stroke-width="1.4"/>` +
      `<path d="M-15,-9 L9,-17 L14,-11 L-10,-3 Z" fill="${Z.skyLight}" fill-opacity="0.55"/>` +
      `<path d="M-7,-9 H8 M-7,-3 H8 M-4,-9 C2,-9 5,-5 5,-1 C5,3 1,5 -5,5 L6,13" fill="none" stroke="${Z.blue}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `</g>`,
  });
  s += lensSol.svg;

  return cam.wrap({
    prefix: 's065-',
    label: 'Price Discovery',
    scene: s,
  });
}

// =========================================================================
// 107. STOP-LOSS ORDER SET — Chart tile + twin grounded stanchions + coral stop-loss rail + mounted shield
// =========================================================================
function build107() {
  const cam = makeArtistCam();
  let s = '';
  const frT = frame([0, 0, 0]);
  const tileR = rrect(0, 0, 138, 90, 12, 6);
  s += cam.floorShadow(tileR, 14, 0, Z.shadow);
  s += cam.solid({ fr: frT, r0: tileR, z0: 0, r1: tileR, z1: 10, col: MAT.white }).svg;
  // Grounded candlesticks behind the stop-loss rail
  s += candlestick(cam, -36, 10, 10, 32, 62, 72, 6, MAT.blue);
  s += candlestick(cam, -12, 10, 10, 26, 52, 60, 6, MAT.blue);
  s += candlestick(cam, 12,  10, 10, 22, 42, 48, 6, MAT.coral);
  // Twin vertical grounded stanchion posts holding the stop-loss beam firmly onto the deck!
  s += post(cam, -52, -16, 10, 29, 2.8, MAT.navy);
  s += post(cam, 46,  -16, 10, 29, 2.8, MAT.navy);
  // 3D Coral Stop-Loss Barrier Beam physically spanning between the two posts
  const railR = rrect(-3, -16, 108, 7, 3, 4);
  s += cam.solid({ fr: frT, r0: railR, z0: 23, r1: railR, z1: 30, col: MAT.coral }).svg;
  // 3D Protective Shield clamped solidly onto the right stanchion post!
  const shieldPts = [[0, 24], [19, 16], [17, -4], [0, -22], [-17, -4], [-19, 16]];
  const frSh = frame([46, -16, 36], uprightFrame);
  const sh = cam.slab({ fr: frSh, pts: shieldPts, depth: 9, face: Z.coral, side: Z.coralDark });
  s += sh.svg;
  s += `<g transform="${cam.mat(frSh, 9)}">` +
    `<path d="M-8,0 H8" stroke="${Z.white}" stroke-width="4" stroke-linecap="round"/>` +
    `</g>`;
  return cam.wrap({ prefix: 's107-', label: 'Stop-Loss Order Set', scene: s });
}

// =========================================================================
// 108. TARGET ORDER SET — Chart tile + twin grounded stanchions + emerald target rail + mounted bullseye
// =========================================================================
function build108() {
  const cam = makeArtistCam();
  let s = '';
  const frT = frame([0, 0, 0]);
  const tileR = rrect(0, 0, 138, 90, 12, 6);
  s += cam.floorShadow(tileR, 14, 0, Z.shadow);
  s += cam.solid({ fr: frT, r0: tileR, z0: 0, r1: tileR, z1: 10, col: MAT.white }).svg;
  // Grounded ascending candlesticks
  s += candlestick(cam, -36, 10, 10, 18, 38, 46, 6, MAT.ice);
  s += candlestick(cam, -12, 10, 10, 26, 52, 60, 6, MAT.blue);
  s += candlestick(cam, 12,  10, 10, 38, 70, 78, 6, MAT.emerald);
  // Twin tall grounded stanchion posts holding the emerald target rail firmly onto the deck!
  s += post(cam, -52, -16, 10, 68, 2.6, MAT.navy);
  s += post(cam, 46,  -16, 10, 68, 2.6, MAT.navy);
  // Elevated Emerald Target Threshold Rail physically spanning between the two stanchions
  const railR = rrect(-3, -16, 108, 7, 3, 4);
  s += cam.solid({ fr: frT, r0: railR, z0: 62, r1: railR, z1: 69, col: MAT.emerald }).svg;
  // 3D Concentric Target Bullseye Disc mounted directly on the right stanchion!
  const frTg = frame([46, -16, 66], uprightFrame);
  const tgRing = circle(0, 0, 22, 48);
  const tg = cam.solid({
    fr: frTg, r0: tgRing, z0: 0, r1: tgRing, z1: 8, col: MAT.emerald, creases: false,
    extra: `<g transform="${cam.mat(frTg, 8)}">` +
      `<circle r="15.5" fill="${Z.white}" stroke="${Z.ink}" stroke-width="1.2"/>` +
      `<circle r="9.5" fill="${Z.em}" stroke="${Z.ink}" stroke-width="1.2"/>` +
      `<circle r="4" fill="${Z.white}"/>` +
      `</g>`,
  });
  s += tg.svg;
  return cam.wrap({
    prefix: 's108-',
    label: 'Target Order Set',
    scene: s,
  });
}

// =========================================================================
// 113. PORTFOLIO UPDATED — True 3D exploded donut chart + mounted emerald checkmark pin
// =========================================================================
function build113() {
  const cam = makeArtistCam();
  let s = '';
  s += cam.floorShadow(circle(0, 0, 56, 48), 22, 0, Z.shadow);
  s += donutWedge(cam, 0, 0, 0, 20, 22, 54, 40, 150, MAT.blue, 24);
  s += donutWedge(cam, 0, 0, 0, 16, 22, 54, 155, 235, MAT.ice, 18);
  s += donutWedge(cam, 0, 0, 0, 18, 22, 54, 240, 325, MAT.gold, 18);
  // Newly Updated Emerald Segment — exploded outward on ground (z = 0 -> 28, taller!)
  s += donutWedge(cam, 12, -2, 0, 28, 22, 54, -30, 35, MAT.emerald, 18);
  // Vertical mounting post rooted into the emerald wedge + checkmark medallion seated directly on it
  s += post(cam, 46, 0, 28, 42, 2.4, MAT.navy);
  const badge = cam.milledCoin({ pos: [46, 0, 54], rot: [72, -16, 0], R: 15, depth: 5.5, mat: MAT.emerald, face: Z.em, glyph: '✓', teeth: 20, id: 's113chk' });
  s += badge.svg;
  return cam.wrap({
    prefix: 's113-',
    label: 'Portfolio Updated',
    scene: s,
  });
}

// =========================================================================
// 115. MARKET ORDER SUBMITTED — 3D terminal + rising order slip + riveted emerald check seal
// =========================================================================
function build115() {
  const cam = makeArtistCam();
  let s = '';
  const frT = frame([0, 0, 0]);
  const baseR = rrect(0, 0, 130, 84, 12, 6);
  s += cam.floorShadow(baseR, 16, 0, Z.shadow);
  s += cam.solid({ fr: frT, r0: baseR, z0: 0, r1: baseR, z1: 14, col: MAT.blue }).svg;
  const slot = cam.recess({ fr: frT, ring: rrect(0, 14, 82, 14, 4, 4), z: 14, depth: 6, id: 's115slot', wall: Z.ink, floor: Z.blueDeep });
  s += slot.svg;
  // Grounded mini live candlesticks on front half of terminal
  s += candlestick(cam, -34, -18, 14, 20, 34, 40, 4.5, MAT.emerald);
  s += candlestick(cam, -18, -18, 14, 24, 40, 46, 4.5, MAT.white);
  s += candlestick(cam, -2,  -18, 14, 28, 46, 52, 4.5, MAT.emerald);
  // Crisp white Order Confirmation Receipt seated firmly inside the slot (bottom at z = 14!)
  const frRec = frame([0, 14, 47], uprightFrame);
  const recPts = rrect(0, 0, 72, 66, 6, 4);
  const rec = cam.slab({ fr: frRec, pts: recPts, depth: 7, face: Z.white, side: Z.ice });
  s += rec.svg;
  s += `<g transform="${cam.mat(frRec, 7)}">` +
    `<rect x="-26" y="-22" width="52" height="9" rx="3" fill="${Z.ice}"/>` +
    `<rect x="-26" y="-8" width="34" height="5" rx="2.5" fill="${Z.blue}"/>` +
    `<rect x="-26" y="2" width="46" height="4.5" rx="2.2" fill="${Z.skyLight}"/>` +
    `<rect x="-26" y="12" width="38" height="4.5" rx="2.2" fill="${Z.skyLight}"/>` +
    `</g>`;
  // Emerald Checkmark Seal riveted directly onto the top-right corner of the receipt (same y = 14 plane!)
  const seal = cam.milledCoin({ pos: [34, 14, 74], rot: [88, 0, 0], R: 16, depth: 5, mat: MAT.emerald, face: Z.em, glyph: '✓', teeth: 22, id: 's115seal' });
  s += seal.svg;
  return cam.wrap({ prefix: 's115-', label: 'Market Order Submitted', scene: s });
}

// =========================================================================
// 231. CDSL VAULT SECURITY — Precision solid 3D padlock + seated steel shackle in twin collar sockets + grounded shield
// =========================================================================
function build231() {
  const cam = makeArtistCam();
  let s = '';
  const bodyR = rrect(0, 0, 82, 42, 10, 6);
  s += cam.floorShadow(bodyR, 64, 0, Z.shadow);
  s += cam.floorShadow(rrect(44, -26, 26, 16, 4, 4), 16, 0, Z.shadow);

  // 1. Monumental Padlock Body (drawn first so top collar sockets & shackle sit cleanly ON top of z = 64!)
  const frBody = frame([0, 0, 0]);
  s += cam.solid({ fr: frBody, r0: bodyR, z0: 0, r1: bodyR, z1: 64, col: MAT.blue }).svg;

  // Clean inset halftone dots on the shaded right wall (+x) — no stray sparks or overflow
  const frRight = frame([41, 0, 32], rotFrame(0, 90 * deg, 0));
  s += cam.faceDots(frRight, 0.4, -20, 20, -11, 11, { step: 5.5, r: 1.15, col: Z.white, opacity: 0.38 });

  // Crisp top front specular bevel streak
  s += cam.streak(frBody.at([-33, -19.5, 64]), frBody.at([33, -19.5, 64]), Z.white, 2.2);

  // Precision Keyhole embossed cleanly on front face (-y)
  const frFront = frame([0, -21, 32], uprightFrame);
  s += `<g transform="${cam.mat(frFront, 0.5)}">` +
    `<circle cx="0" cy="-6" r="8.5" fill="${Z.ink}"/>` +
    `<polygon points="-4.5,-2 4.5,-2 7.5,14 -7.5,14" fill="${Z.ink}"/>` +
    `<circle cx="-1.8" cy="-7.8" r="2.6" fill="${Z.sky}" fill-opacity="0.72"/>` +
    `</g>`;

  // 2. Twin Dark-Navy Collar Sockets seated solidly on top of padlock body (z = 64 -> 69)
  const sockR = circle(0, 0, 10.5, 28);
  s += cam.solid({ fr: frame([-22, 0, 0]), r0: sockR, z0: 64, r1: sockR, z1: 69, col: MAT.navy, creases: false }).svg;
  s += cam.solid({ fr: frame([22,  0, 0]), r0: sockR, z0: 64, r1: sockR, z1: 69, col: MAT.navy, creases: false }).svg;

  // 3. Solid 3D Brushed-Steel U-Shackle with straight vertical legs (z = 68 -> 80) + smooth semicircular arch (r = 22)
  // High-contrast ice-blue/cobalt shading so it reads unmistakably as solid 3D steel (never hollow!)
  const shackleCen = u => {
    if (u <= 0.2) {
      const t = u / 0.2;
      return [-22, 0, 68 + 12 * t];
    } else if (u >= 0.8) {
      const t = (u - 0.8) / 0.2;
      return [22, 0, 80 - 12 * t];
    } else {
      const t = (u - 0.2) / 0.6;
      const a = Math.PI * (1 - t);
      return [22 * Math.cos(a), 0, 80 + 22 * Math.sin(a)];
    }
  };
  const shackleFrm = u => {
    if (u <= 0.2) return { N: [-1, 0, 0], B: [0, 1, 0] };
    if (u >= 0.8) return { N: [1, 0, 0],  B: [0, 1, 0] };
    const t = (u - 0.2) / 0.6;
    const a = Math.PI * (1 - t);
    return { N: [Math.cos(a), 0, Math.sin(a)], B: [0, 1, 0] };
  };
  s += cam.tube({ cen: shackleCen, frm: shackleFrm, r: 6.8, s0: 0, s1: 1, n: 56, top: Z.skyLight, side: Z.blueMid, label: 'shackle' }).svg;

  // 4. Grounded Emerald Verification Shield seated on a 3D base plinth at front-right (z = 0 -> 6, zero floating!)
  const frShBase = frame([44, -26, 0]);
  s += cam.solid({ fr: frShBase, r0: rrect(0, 0, 26, 14, 4, 4), z0: 0, r1: rrect(0, 0, 22, 12, 3, 4), z1: 6, col: MAT.navy }).svg;
  const shieldPts = [[0, 19], [15, 13], [13, -4], [0, -17], [-13, -4], [-15, 13]];
  const frSh = frame([44, -26, 22], uprightFrame);
  const sh = cam.slab({ fr: frSh, pts: shieldPts, depth: 7, face: Z.em, side: Z.emDark });
  s += sh.svg;
  s += `<g transform="${cam.mat(frSh, 7)}">` +
    `<path d="M-5.5,1 L-1.5,5 L6.5,-4.5" fill="none" stroke="${Z.white}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</g>`;

  return cam.wrap({
    prefix: 's231-',
    label: 'CDSL Vault Security',
    scene: s,
  });
}

// =========================================================================
// 075. EMPTY ORDERS — Open recessed tray + seated blank order slip + mounted clock badge
// =========================================================================
function build075() {
  const cam = makeArtistCam();
  let s = '';
  const frT = frame([0, 0, 0]);
  const trayR = rrect(0, 0, 128, 88, 12, 6);
  s += cam.floorShadow(trayR, 14, 0, Z.shadow);
  s += cam.solid({ fr: frT, r0: trayR, z0: 0, r1: trayR, z1: 12, col: MAT.white }).svg;
  const rec = cam.recess({ fr: frT, ring: rrect(0, 0, 104, 64, 7, 5), z: 12, depth: 6, id: 's075rec', wall: Z.sky, floor: Z.ice });
  s += rec.svg;
  // Crisp blank order card seated cleanly inside the recessed tray (bottom edge anchored in tray!)
  const frCard = frame([-8, 4, 34], uprightFrame);
  const cardR = rrect(0, 0, 74, 52, 6, 4);
  const card = cam.slab({ fr: frCard, pts: cardR, depth: 6, face: Z.white, side: Z.skyLight });
  s += card.svg;
  s += `<g transform="${cam.mat(frCard, 6)}">` +
    `<rect x="-26" y="-14" width="32" height="5" rx="2.5" fill="${Z.blue}" fill-opacity="0.35"/>` +
    `<rect x="-26" y="-3" width="52" height="4" rx="2" fill="${Z.skyLight}"/>` +
    `<rect x="-26" y="7" width="42" height="4" rx="2" fill="${Z.skyLight}"/>` +
    `</g>`;
  // Grounded mounting post on right rim of tray + calm cobalt clock coin seated directly on it
  s += post(cam, 40, -14, 12, 24, 2.4, MAT.navy);
  const clk = cam.milledCoin({ pos: [40, -14, 36], rot: [72, -16, 0], R: 15, depth: 5.5, mat: MAT.ice, face: Z.white, rim: Z.blue, glyph: '', teeth: 20, id: 's075clk' });
  s += clk.svg;
  s += `<g transform="${cam.mat(clk.fr, 5.5)}">` +
    `<path d="M0,-6.5 V0 L4.5,3" fill="none" stroke="${Z.blue}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</g>`;
  return cam.wrap({ prefix: 's075-', label: 'No Orders Yet', scene: s });
}

const builders = [
  ['001-start-investing', build001],
  ['036-digital-gold', build036],
  ['039-commodities', build039],
  ['042-dividends', build042],
  ['051-bull-market', build051],
  ['052-bear-market', build052],
  ['065-price-discovery', build065],
  ['075-empty-orders', build075],
  ['107-stop-loss-order', build107],
  ['108-target-order', build108],
  ['113-portfolio-updated', build113],
  ['115-market-order-submitted', build115],
  ['231-cdsl-vault-security', build231],
];

for (const [name, fn] of builders) {
  const svg = fn();
  const out = path.join(OUT_DIR, `${name}.svg`);
  fs.writeFileSync(out, svg);
  console.log(`compiled ${name}.svg (${svg.length} bytes)`);
}
