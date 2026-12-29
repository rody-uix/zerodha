// zerodha-artist.mjs
// True 3D-to-2D Isometric Artist Engine for Coin by Zerodha
// Built directly on MengTo's `illustration-teal-spot` (teal3d.mjs) + `illustration-isometric-mono` (iso.mjs)
// adapted to the Cowrywise / Zerodha Coin Cobalt-Navy-Ice palette & tactile micro-details (milled coin teeth,
// 45° diagonal pinstripes, architectural halftone dot-matrix walls, fluted plinths, and true silhouette shadows).

import {
  makeCam as baseMakeCam,
  rrect,
  circle,
  hull,
  rotFrame,
  frame,
  tiltFrame,
  uprightFrame,
  deg,
  f,
  add,
  sub,
  mul,
  dot,
  cross,
  norm,
  clamp,
  poly,
  line,
  bbox,
} from '../.claude/skills/illustration-teal-spot/scripts/teal3d.mjs';

export { rrect, circle, hull, rotFrame, frame, tiltFrame, uprightFrame, deg, f, add, sub, mul, dot, cross, norm, clamp, poly, line, bbox };

// ---------------- Zerodha Coin × Cowrywise Palette ----------------
export const Z = {
  ink: '#0A2463',       // architectural midnight navy outline (1.25px)
  shadow: '#D4E4FF',    // crisp light-cobalt silhouette shadow on white UI
  shadowDeep: '#0D348C',// hard deep-cobalt shadow for elevated hero objects
  white: '#FFFFFF',     // lit top & primary surfaces
  ice: '#EAF3FF',       // soft sky-tinted top/front surfaces, gloss streaks
  skyLight: '#C5DEFF',  // pale bevels, inner recess floors
  sky: '#7AB2FF',       // mid-lit accent planes
  blue: '#1E64F0',      // Cowrywise / Zerodha electric cobalt hero
  blueMid: '#134CC4',   // shaded cobalt side face
  blueDeep: '#0B2F82',  // deep extrusion walls & recess back walls
  // Semantic accents (calibrated to harmonize with #0A2463 ink)
  emLight: '#D8F5E5',
  em: '#22B56B',
  emDark: '#127A46',
  goldLight: '#FFF2C6',
  gold: '#F5B52E',
  goldDark: '#C4810E',
  coralLight: '#FFE3E1',
  coral: '#E54D47',
  coralDark: '#B32824',
  slateLight: '#E8EEF5',
  slate: '#9EB0C7',
  slateDark: '#5D728F',
};

export const MAT = {
  white: { up: Z.white, cap: Z.white, front: Z.ice, left: Z.ice, right: Z.blue, back: Z.blueMid, down: Z.blueDeep },
  ice:   { up: Z.white, cap: Z.ice, front: Z.skyLight, left: Z.skyLight, right: Z.blue, back: Z.blueMid, down: Z.blueDeep },
  blue:  { up: Z.sky, cap: Z.blue, front: Z.blueMid, left: Z.blueMid, right: Z.blueDeep, back: Z.ink, down: Z.ink },
  navy:  { up: Z.blueMid, cap: Z.blueDeep, front: Z.blueDeep, left: Z.blueDeep, right: Z.ink, back: Z.ink, down: Z.ink },
  gold:  { up: Z.goldLight, cap: Z.gold, front: Z.gold, left: Z.gold, right: Z.goldDark, back: Z.goldDark, down: Z.ink },
  emerald: { up: Z.emLight, cap: Z.em, front: Z.em, left: Z.em, right: Z.emDark, back: Z.emDark, down: Z.ink },
  coral: { up: Z.coralLight, cap: Z.coral, front: Z.coral, left: Z.coral, right: Z.coralDark, back: Z.coralDark, down: Z.ink },
  slate: { up: Z.white, cap: Z.slateLight, front: Z.slate, left: Z.slate, right: Z.slateDark, back: Z.slateDark, down: Z.ink },
};

export const LW = 1.25;
export const SHD = [0.72, -0.44];
export const FSH = [7.5, 6.8];

// ---------------- Artist Camera Wrapper ----------------
export function makeArtistCam(opts = {}) {
  const cam = baseMakeCam({ TH: -26, PH: 35, S: 1, ...opts });
  const { pr, mat, solid: baseSolid, slab: baseSlab, tube: baseTube, torus: baseTorus, recess: baseRecess, BOX, keep, V } = cam;

  // Override ink/colors in solid/slab/recess so every outline uses Z.ink (#0A2463) instead of Teal Spot's #0e3f3d
  const reInk = s => s
    .replaceAll('#0e3f3d', Z.ink)
    .replaceAll('#0e4a48', Z.shadowDeep);

  function solid(o) {
    const res = baseSolid({ lw: LW, ...o });
    return { ...res, svg: reInk(res.svg) };
  }

  function slab(o) {
    const res = baseSlab({ lw: LW, ...o });
    return {
      ...res,
      svg: reInk(res.svg),
      shadow: (dx = FSH[0], dy = FSH[1], col = Z.shadow) => reInk(res.shadow(dx, dy, col)),
    };
  }

  function tube(o) {
    const res = baseTube(o);
    return { ...res, svg: reInk(res.svg), fill: reInk(res.fill), lines: reInk(res.lines) };
  }

  function torus(o) {
    const t = baseTorus(o);
    return {
      ...t,
      piece: (b0, b1, opts2 = {}) => {
        const res = t.piece(b0, b1, opts2);
        return { ...res, svg: reInk(res.svg), fill: reInk(res.fill), lines: reInk(res.lines) };
      },
    };
  }

  function recess(o) {
    const res = baseRecess({ wall: Z.blueDeep, floor: Z.skyLight, lw: LW, ...o });
    return { ...res, svg: reInk(res.svg) };
  }

  // True silhouette floor shadow (never a repeated diamond stamp!)
  function floorShadow(ring, h, z = 0, col = Z.shadow) {
    const pts = hull([...ring, ...ring.map(([x, y]) => [x + SHD[0] * h, y + SHD[1] * h])]).map(([x, y]) => pr([x, y, z]));
    keep(pts);
    return `<path d="${poly(pts)}" fill="${col}"/>`;
  }

  function liftShadow(hPts, d = FSH, col = Z.shadow) {
    return `<path d="${poly(hPts.map(q => [q[0] + d[0], q[1] + d[1]]))}" fill="${col}"/>`;
  }

  // Perspective-projected 45° diagonal pinstripes on a local frame plane (ref-02 & ref-06)
  function faceStripes(fr, z, clipPts, { step = 5, col = Z.white, opacity = 0.28, w = 1.6, id } = {}) {
    const b = bbox(clipPts);
    const span = Math.max(b[2] - b[0], b[3] - b[1]) * 1.5;
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    let lines = '';
    for (let u = -span; u <= span; u += step) {
      lines += `M${f(cx + u - span)},${f(cy + span)} L${f(cx + u + span)},${f(cy - span)} `;
    }
    return `<g transform="${mat(fr, z)}"><clipPath id="${id}"><path d="${poly(clipPts)}"/></clipPath>` +
      `<path d="${lines}" stroke="${col}" stroke-width="${w}" stroke-opacity="${opacity}" clip-path="url(#${id})"/></g>`;
  }

  // Perspective-projected architectural halftone dot-matrix on any 3D face (ref-05 & ref-06)
  function faceDots(fr, z, x0, x1, y0, y1, { step = 5.5, r = 1.15, col = Z.ink, opacity = 0.28 } = {}) {
    let circles = '';
    for (let x = x0; x <= x1 + 1e-6; x += step) {
      for (let y = y0; y <= y1 + 1e-6; y += step) {
        const p = pr(fr.at([x, y, z]));
        circles += `M${f(p[0])},${f(p[1])}h0.01`;
      }
    }
    return `<path d="${circles}" stroke="${col}" stroke-width="${f(r * 2)}" stroke-linecap="round" stroke-opacity="${opacity}"/>`;
  }

  // Perspective-projected architectural vertical flutes / ribs on a box wall (ref-03 & ref-07)
  function wallFlutes(fr, x0, x1, y, z0, z1, { step = 4.5, col = Z.ink, opacity = 0.28, w = 0.85 } = {}) {
    let d = '';
    for (let x = x0 + step; x < x1 - 1; x += step) {
      const a = pr(fr.at([x, y, z0])), b = pr(fr.at([x, y, z1]));
      d += line([a, b]);
    }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${opacity}" stroke-linecap="round"/>`;
  }

  // Signature Cowrywise / Zerodha 3D Milled Coin (ref-01, ref-02, ref-03, ref-07)
  // Includes: true 3D tilted cylinder, 32 milled rim teeth around visible edge, recessed inner bezel,
  // 45° diagonal gloss band, and embossed symbol with 2px deep-navy extrusion!
  function milledCoin({
    pos = [0, 0, 0],
    rot = [58, -22, 0],
    R = 32,
    depth = 9,
    mat: m = MAT.blue,
    face = Z.blue,
    rim = Z.white,
    glyph = '₹',
    glyphColor = Z.white,
    teeth = 32,
    id = 'coin',
  } = {}) {
    const fr = frame(pos, rotFrame(rot[0] * deg, rot[1] * deg, rot[2] * deg));
    const ring = circle(0, 0, R, 36);

    // Milled rim ticks around visible outer cylinder edge
    let ticks = '';
    for (let i = 0; i < teeth; i++) {
      const a = (2 * Math.PI * i) / teeth;
      const nLocal = [Math.cos(a), Math.sin(a), 0];
      const nWorld = add(mul(fr.F[0], nLocal[0]), mul(fr.F[1], nLocal[1]));
      if (dot(nWorld, V) > 0.08) {
        const p0 = pr(fr.at([R * Math.cos(a), R * Math.sin(a), 0.7]));
        const p1 = pr(fr.at([R * Math.cos(a), R * Math.sin(a), depth - 0.7]));
        ticks += line([p0, p1]);
      }
    }

    // Crisp pure-vector minted glyphs (never relies on SVG <text> font metrics in Figma!)
    const glyphPaths = {
      '₹': `M-8,-10 H9 M-8,-4 H9 M-5,-10 C2,-10 5,-6 5,-2 C5,2 1,4 -6,4 L6,13`,
      '✓': `M-8,1 L-2,7 L9,-6`,
      '↗': `M-7,7 L7,-7 M-1,-7 H7 V1`,
    };
    const gScale = R / 28;
    const renderGlyph = (gKey, col) => {
      const gp = glyphPaths[gKey];
      if (!gp) return '';
      return `<g transform="scale(${f(gScale)})">` +
        `<path d="${gp}" transform="translate(1.8 2.0)" fill="none" stroke="${Z.ink}" stroke-opacity="0.58" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${gp}" fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
        `</g>`;
    };

    // 45° gloss stripe bands + inner recessed bezel + embossed vector glyph on top face
    const innerR = R * 0.8;
    const faceArt = `<g transform="${mat(fr, depth)}">` +
      `<clipPath id="${id}-clip"><circle cx="0" cy="0" r="${f(innerR)}"/></clipPath>` +
      `<g clip-path="url(#${id}-clip)">` +
      // Dual diagonal Cowrywise specular gloss bands (ref-02)
      `<path d="M${f(-R * 1.4)},${f(R * 0.4)} L${f(R * 0.4)},${f(-R * 1.4)} L${f(R * 0.95)},${f(-R * 0.85)} L${f(-R * 0.85)},${f(R * 0.95)} Z" fill="${Z.white}" fill-opacity="0.16"/>` +
      `<path d="M${f(-R * 0.5)},${f(R * 1.3)} L${f(R * 1.3)},${f(-R * 0.5)} L${f(R * 1.55)},${f(-R * 0.25)} L${f(-R * 0.25)},${f(R * 1.55)} Z" fill="${Z.white}" fill-opacity="0.11"/>` +
      `</g>` +
      `<circle r="${f(R - 3.2)}" fill="none" stroke="${rim}" stroke-width="1.6" stroke-opacity="0.88"/>` +
      `<circle r="${f(R - 5.2)}" fill="none" stroke="${Z.ink}" stroke-width="0.9" stroke-opacity="0.45"/>` +
      (glyph ? renderGlyph(glyph, glyphColor) : '') +
      `</g>`;

    const s = solid({
      fr, r0: ring, z0: 0, r1: ring, z1: depth,
      col: { ...m, cap: face },
      creases: false,
      extra: `<path d="${ticks}" fill="none" stroke="${Z.ink}" stroke-width="0.85" stroke-opacity="0.52" stroke-linecap="round"/>` + faceArt,
    });
    return { svg: s.svg, hull: s.hull, shadow: liftShadow(s.hull), fr, at: pr(fr.at([0, 0, depth])) };
  }

  // Highlight edge streak (crisp white/ice specular line along top edge)
  function streak(a, b, col = Z.white, w = 2.0, cuts = [[0.06, 0.72], [0.80, 0.92]]) {
    return `<path d="${cuts.map(([u0, u1]) => line([pr(add(a, mul(sub(b, a), u0))), pr(add(a, mul(sub(b, a), u1)))])).join('')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  }

  // 4-point crisp geometric sparkle accent
  function spark(x, y, s, c = Z.blue) {
    const q = 0.26;
    return `<path d="M${f(x)},${f(y - s)}Q${f(x + s * q)},${f(y - s * q)} ${f(x + s)},${f(y)}Q${f(x + s * q)},${f(y + s * q)} ${f(x)},${f(y + s)}Q${f(x - s * q)},${f(y + s * q)} ${f(x - s)},${f(y)}Q${f(x - s * q)},${f(y - s * q)} ${f(x)},${f(y - s)}Z" fill="${c}"/>`;
  }

  // Wrap scene into a transparent square 240x240 or 480x360 Figma-ready SVG with auto-centring & scale-to-fill (78% hero fill!)
  function wrap({ prefix, label = '', scene, decor = () => [], width = 240, height = 240, fillRatio = 0.78 }) {
    const b = bbox(BOX);
    const bw = Math.max(1, b[2] - b[0]);
    const bh = Math.max(1, b[3] - b[1]);
    const sc = Math.min((width * fillRatio) / bw, (height * fillRatio) / bh);
    const cx = (b[0] + b[2]) / 2;
    const cy = (b[1] + b[3]) / 2;
    const tx = width / 2 - cx * sc;
    const ty = height / 2 - cy * sc;
    const shift = p => [p[0] * sc + tx, p[1] * sc + ty];
    return `<svg role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n` +
      `<g id="${prefix}scene" transform="translate(${f(tx)} ${f(ty)}) scale(${f(sc)})">\n${scene}\n</g>\n` +
      `<g id="${prefix}decor">\n${decor(shift).join('\n')}\n</g>\n` +
      `</svg>\n`;
  }

  return { ...cam, solid, slab, tube, torus, recess, floorShadow, liftShadow, faceStripes, faceDots, wallFlutes, milledCoin, streak, spark, wrap };
}
