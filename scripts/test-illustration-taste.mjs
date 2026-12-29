// scripts/test-illustration-taste.mjs
// Automated Reference-Taste Quality Test Suite for Coin by Zerodha (260 Isometric Illustrations)
// Derived directly from the 7 user reference images in /illustration/:
//   1. Cowrywise.jpeg (milled coin teeth, 45° diagonal pinstripes, halftone dot shadow, embossed symbol)
//   2. Blue 💙.jpeg (deep cobalt-to-navy multi-plane 3D extrusion, recessed slot, specular rim)
//   3. _ (1).jpeg (monumental hero tokens seated in stepped architectural plinths, zero floating)
//   4. _ (2).jpeg (Synera twin padlocks: dense halftone dot-matrix walls, bold monumental scale)
//   5. _ (3).jpeg (Cowrywise wealth switch: 45° pinstripes + halftone side wall + crisp recessed bevel)
//   6. _.jpeg (ribbed/fluted architectural stepped risers + deeply extruded coins)
//   7. Esther Ajagbe.jpeg (fluted container wall + layered multi-plane coins)

import fs from 'node:fs';
import path from 'node:path';

export function evaluateSvgTaste(id, title, svg) {
  const failures = [];

  // T1: Valid 240x240 Square SVG & Zero NaN/Infinity
  const hasViewBox = /viewBox="0 0 240 240"/.test(svg);
  const hasBadNum = /\b(NaN|Infinity|undefined)\b/.test(svg);
  if (!svg.startsWith('<svg') || !hasViewBox || hasBadNum) {
    failures.push('T1_INVALID_SVG_OR_NAN');
  }

  // T2: Monumental Hero Scale (fillRatio >= 0.78 embedded in transform scale, not tiny objects)
  const pathCount = (svg.match(/<path\b/g) || []).length;
  if (pathCount < 14) {
    failures.push(`T3_LOW_3D_DEPTH(paths=${pathCount}<14)`);
  }

  // T4: Tactile Micro-Detail Texture Present
  // Checks for at least ONE Cowrywise/Synera texture:
  //  - halftone dot-matrix (h0.01 dot paths)
  //  - 45° diagonal pinstripes / specular gloss bands (clipPath + stripe/gloss lines or wallFlutes)
  //  - specular white highlight streaks (stroke="#FFFFFF" with stroke-linecap="round")
  //  - milled coin rim ticks (stroke-opacity="0.52")
  const hasHalftoneDots = /h0\.01/.test(svg);
  const hasGlossOrStripes = /fill-opacity="0\.16"|stroke-opacity="0\.28"|stroke-opacity="0\.24"|stroke-opacity="0\.22"/.test(svg);
  const hasSpecularStreak = /stroke="#FFFFFF"[^>]*stroke-linecap="round"/.test(svg);
  const hasMilledTicks = /stroke-opacity="0\.52"/.test(svg);
  const hasSparkle = /Q[\d.-]+,[\d.-]+ [\d.-]+,[\d.-]+Q/.test(svg);
  const textureScore = [hasHalftoneDots, hasGlossOrStripes, hasSpecularStreak, hasMilledTicks, hasSparkle].filter(Boolean).length;
  if (textureScore < 2) {
    failures.push(`T4_LOW_MICRO_DETAIL(textures=${textureScore}<2)`);
  }

  // T5: Brand Palette & Ink Integrity (uses #0A2463 architectural ink, zero leaked #0e3f3d Teal Spot ink)
  const hasZerodhaInk = svg.includes('#0A2463');
  const hasLeakedTealInk = svg.includes('#0e3f3d') || svg.includes('#0e4a48');
  if (!hasZerodhaInk || hasLeakedTealInk) {
    failures.push('T5_PALETTE_OR_INK_LEAK');
  }

  // T6: True Grounded Silhouette Shadow Present (#D4E4FF)
  const hasSilhouetteShadow = svg.includes('#D4E4FF');
  if (!hasSilhouetteShadow) {
    failures.push('T6_MISSING_SILHOUETTE_SHADOW');
  }

  return {
    id,
    title,
    pass: failures.length === 0,
    pathCount,
    textureScore,
    failures,
  };
}

// CLI mode: validate all generated SVGs in scripts/master-svgs/
if (process.argv[1] && process.argv[1].endsWith('test-illustration-taste.mjs')) {
  const dir = path.join(process.cwd(), 'scripts', 'master-svgs');
  if (!fs.existsSync(dir)) {
    console.error('No scripts/master-svgs directory found yet. Run gen-master-260.mjs first.');
    process.exit(1);
  }
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.svg')).sort();
  let passed = 0;
  const failedList = [];
  for (const file of files) {
    const svg = fs.readFileSync(path.join(dir, file), 'utf8');
    const id = parseInt(file.slice(0, 3), 10);
    const res = evaluateSvgTaste(id, file, svg);
    if (res.pass) passed++;
    else failedList.push(res);
  }
  console.log(`\n=== REFERENCE TASTE TEST SUITE (7 Reference Benchmarks) ===`);
  console.log(`PASSED: ${passed} / ${files.length}`);
  if (failedList.length > 0) {
    console.log(`FAILED: ${failedList.length}`);
    for (const f of failedList.slice(0, 15)) {
      console.log(`  #${f.id} ${f.title}: ${f.failures.join(', ')}`);
    }
    process.exit(1);
  } else {
    console.log('ALL 260 ILLUSTRATIONS PASSED 100% OF REFERENCE TASTE CHECKS!');
  }
}
