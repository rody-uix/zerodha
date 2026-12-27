---
name: illustration-style
description: Generates ultra-detailed Cowrywise / neo-editorial isometric fintech vector illustrations with true 3D-in-2D extrusion, 40-tooth milled coin edges, dense halftone dot-matrix shadow planes, 45° diagonal pinstripe gloss bands, metallic chrome-to-navy rims, and monumental hero framing. Always re-open references/ before drawing.
---

# Illustration Style Guide v2 — Deep Micro-Detail Isometric Graphic Vector

## Mandatory Pre-Flight Rule
**Re-open `.claude/skills/illustration-style/references/ref-01.jpeg` – `ref-07.jpeg` before every new illustration.**

---

## 1. The 7 Non-Negotiable Micro-Details That Define This Taste

1. **True Multi-Plane 3D-in-2D Extrusion (Never a Flat Offset Rectangle):**
   - Coins & discs are built as **true tilted elliptical cylinders (`rx != ry`, rotated `-28°` to `-35°`)** with:
     - Back extruded cylinder body in deep navy (`#082B78` / `#0A1F5C`)
     - **32–48 individual milled/knurled rim teeth** drawn radially around the extruded edge (`ref-02`, `ref-03`, `ref-04`, `ref-07`)
     - **Chrome/white-to-navy metallic rim gradient** (`#FFFFFF` → `#9CC5FF` → `#1446C8` → `#071A4D`) on key coin edges (`ref-01`)
     - **Recessed inner bezel ring** (`1.5px–2.5px` crisp `#FFFFFF` arc + dark-navy inner groove) separating the outer lip from the coin face (`ref-01`, `ref-02`).
   - Boxes, vaults, plinths, and switches are built with **true 30° isometric projections** (explicit top plane, lit left plane, deep-navy halftone right plane, and recessed inner slots with cast interior shadows — `ref-01`, `ref-04`, `ref-06`, `ref-07`).

2. **Signature Print-Graphic Textures (Layered `<pattern>` Fills — Zero Flat Plastic):**
   - **High-Density 45° Diagonal Pinstripe Bands** (`3px–4px` pitch, crisp alternating cobalt `#0D66F5` / `#1D78FF` or white `28%` gloss streaks slicing diagonally across coin faces and switch plates — `ref-02`, `ref-06`).
   - **Architectural Halftone Dot-Matrix Shading** (`2.2px` circles or `2.4px` squares on a `4.5px` grid in `#061E54` or `#FFFFFF` on dark walls) covering extruded depth walls, recessed sides, and cast ground shadows (`ref-02`, `ref-05`, `ref-06`).
   - **Fluted / Ribbed Architectural Walls** (`2.5px`–`4px` parallel vertical/angled grooves) on stepped plinths and containers (`ref-03`, `ref-07`).
   - **Diagonal Specular Light Beams** (sharp geometric translucent white/sky polygon slicing across a box top face — `ref-01`).

3. **Monumental Hero Scale (`240×240` Native ViewBox):**
   - The hero object fills **72%–85%** of the frame — bold, confident, sculptural presence (NEVER a timid `60px` icon floating in empty space).

4. **Crisp Embossed / Extruded Symbols (`₹`, Padlock, Shield, Chart, Arrows):**
   - Symbols on coins and cards are **never thin 1px strokes** — they have **bold geometric proportions + a crisp `2px–3px` deep-navy drop-extrusion** underneath pure `#FFFFFF` so the symbol itself feels physically minted onto the coin (`ref-02` Naira symbol!).

5. **Zero Cartoon Outlines & Zero Soft AI Clay Blur:**
   - Forms are carved purely by **high-contrast plane values** (Bright Sky `#7CB8FF` / Electric Zerodha Cobalt `#1466E8` / Deep Shadow Navy `#072363`), **crisp `1.5px–2px` `#FFFFFF` specular edge hairlines**, and **hard-edged halftone cast shadows**.

6. **Color Architecture (Zerodha Coin Adaptation of `ref-02` & `ref-06`):**
   - **Canvas:** Pure `#FFFFFF` or ultra-crisp pale ice `#EAF4FF` (`ref-06`) for Light screens; `#050E2E` (`ref-01`) for Dark hero showcase.
   - **Hero Cobalt:** `#1466E8` (lit face), `#2C7DF7` (specular plane), `#0B47B0` (mid-tone), `#062261` (deep extrusion wall).
   - **Highlights:** Pure `#FFFFFF` & Ice `#D9ECFF`.
   - **Semantic Accents (Sparingly, ≤12%):** Forest Emerald `#1F8A4C`, Warm Gold `#F5A623`, Dignified Coral `#DF514C`.

7. **Mandatory Side-by-Side Critique Loop:**
   - Every hero illustration MUST be rendered to PNG at high resolution, compared directly against `ref-01`, `ref-02`, `ref-05`, `ref-06`, and refined until texture density, edge sharpness, 3D extrusion thickness, cast shadows, and symbol embossing match the reference standard.

---

## 2. Never Do This
- **NEVER** deliver tiny `50px` flat UI icons with a faint pattern and call them illustrations.
- **NEVER** draw flat circles without true tilted elliptical 3D extrusion, milled edge ticks, and specular white bevel arcs.
- **NEVER** use soft Gaussian drop shadows or glossy AI 3D clay renders.
- **NEVER** wrap every object in uniform dark comic outlines.

- **Rule 2 (Permanent — User Feedback):** NEVER paste a repeated dotted-diamond shadow or identical corner-stripe overlay across illustrations. Every shadow MUST be a true projected silhouette of that specific object (or omitted when extruded depth stands cleanly on its own like `ref-06`).
- **Rule 3 (Permanent — User Feedback):** NEVER build illustrations by stacking generic `<rect>` boxes on top of shapes. Every illustration must have bespoke, hand-composed 3D-in-2D geometry, varied material-specific textures (milled coin teeth, fluted columns, curved rocker bevels, stepped topographic contours, metallic rim gradients), and genuine craft density matching `ref-01`–`ref-07`.
