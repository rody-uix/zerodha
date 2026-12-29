# Design System Specification — Coin by Zerodha (iOS)

> **Single Source of Truth for all iOS UI, Tokens, Typography, Motion, and Visual QA.**
> Combines **Coin by Zerodha's** clean white minimalist trust identity with **Emperor God Rodip** precision craft standards and **Apple iOS 18 HIG**.

---

## 1. Color System & Semantic Tokens (`Assets.xcassets`)

Derived from Zerodha Brand Blue (`#387ED1`, Hue `213°`) paired with adaptive iOS HIG surfaces so Light Mode stays pure Coin white (`#FFFFFF`) and Dark Mode adapts effortlessly.

| Token Name | Light Mode | Dark Mode | Usage |
|---|---|---|---|
| `AccentColor` / `BrandPrimary` | `#387ED1` (`oklch(0.59 0.14 252)`) | `#4F94E8` (`oklch(0.66 0.14 252)`) | Primary CTAs, active tab tint, selected filter border, links, chart line |
| `BrandSubtle` | `#EEF4FC` | `#16253A` | Selected pill fill, subtle informational banner background |
| `SurfacePrimary` | `Color(.systemBackground)` (`#FFFFFF`) | `Color(.systemBackground)` (`#000000`) | Screen canvas, navigation bar |
| `SurfaceSecondary` | `Color(.secondarySystemBackground)` (`#F7F8FA`) | `Color(.secondarySystemBackground)` (`#1C1C1E`) | Empty-state illustration container, input fields, grouped cards |
| `TextPrimary` | `Color.primary` (`#1F242D`) | `Color.primary` (`#F5F7FA`) | Headings, fund names, currency values |
| `TextSecondary` | `Color.secondary` (`#5E6775`) | `Color.secondary` (`#9BA3AF`) | Subtitles, metadata, explanatory copy |
| `Separator` | `Color(.separator)` (`#E5E8EE`) | `Color(.separator)` | 1px hairlines between rows and sections |
| `SemanticProfit` | `#168A4E` (`oklch(0.56 0.14 152)`) | `#30B86F` | Positive returns, active SIP badge, Order Placed medallion accent |
| `SemanticLoss` | `#C93B3B` (`oklch(0.53 0.17 25)`) | `#E85D5D` | Negative returns, validation errors, Payment Failed shield accent |
| `SemanticWarning` | `#B86E00` (`oklch(0.58 0.14 68)`) | `#E69924` | Pending UPI timer, ELSS lock-in notice, 3:00 PM NAV cut-off callout |

---

## 2. Typography (Native SF Pro + Dynamic Type)

- **Family:** Native iOS System Font (**SF Pro**). Zero custom font overhead; automatic Dynamic Type & optical sizing.
- **Tabular Numerals (Mandatory):** Every currency value (`₹1,24,500.00`), NAV (`₹84.2154`), percentage (`+18.42%`), unit count, and countdown timer MUST apply `.monospacedDigit()`.
- **Indian Numbering Format:** All INR amounts use Indian grouping (`₹1,00,000`, `₹12,45,890.50`) via `Locale(identifier: "en_IN")`.

| Role | SwiftUI Style | Weight & Tracking |
|---|---|---|
| Screen Large Title | `.largeTitle` | `.bold`, tight tracking |
| Portfolio Hero Value | `.system(.largeTitle, design: .default, weight: .bold)` | `.monospacedDigit()` |
| Section Heading | `.title3` | `.semibold` |
| Fund / Row Title | `.headline` / `.subheadline` | `.semibold` |
| Body Copy | `.body` / `.subheadline` | `.regular`, comfortable leading (`1.45–1.5`) |
| Metadata / Disclosures | `.footnote` / `.caption` | `.regular`, `Color.secondary` |
| Button Label | `.headline` | `.semibold` |

---

## 3. Spacing, Layout & Touch Targets

- **Base Grid:** 4pt scale (`4, 8, 12, 16, 20, 24, 32`).
- **Screen Horizontal Margin:** Standard iOS `16pt` (rely on `List` / `Form` / `.padding(.horizontal)` defaults; never double-inset).
- **Touch Targets (Fitts's Law):** Minimum `44×44pt` on all interactive buttons, chips, star toggles, and rows. Primary CTAs are `48–50pt` tall in the thumb zone.
- **Corner Radii:** Buttons `10pt`, Input fields `10pt`, Banners/Containers `12pt`, Chips `.capsule`, Sheets native iOS detent corners.
- **Whitespace over Boxes:** Prefer clean `List` hairlines and whitespace over wrapping every row in a bordered card.

---

## 4. Iconography & Illustrations

- **UI Icons:** 100% **SF Symbols 6** (`.medium` weight, monochrome or hierarchical tinting).
  - Tab Bar: `house` (Home), `chart.pie` (Investments), `safari` (Discover), `person` (Account).
- **3D Isometric Illustrations:** Bundled crisp vector assets from our approved Cowrywise-style 3D isometric masters (`Direct Growth`, `Empty Orders`, `Mandate Autopay`, `CDSL Security`, `Peak-End Success Medallion`, `Offline Cloud`, `Payment Failed Shield`, `SIP & Step-Up`, `Tax Saver ELSS`, `NPS Retirement`, `Sovereign Govt Bonds`).
  - Always rendered in strict `1:1` aspect ratio (`aspectRatio(1, contentMode: .fit)`) with crisp hairline strokes.
- **AMC Logos:** Clean circular `32×32pt` or `40×40pt` logo containers with white backing and subtle `0.5pt` border, never stretched or blurry.

---

## 5. Motion & Behavioral UX Standards

Follow `motion-laws.md` (especially **Principle #100: Restraint — never animate everything**) and respect `@Environment(\.accessibilityReduceMotion)`:
- **Timing Rhythm:** Fast `120ms`, Base `200ms`, Spring `280ms` (`Animation.snappy(duration: 0.24)`).
- **Rolling Numbers:** `.contentTransition(.numericText())` on portfolio totals, SIP calculator outputs, and NAV scrub readouts.
- **Tactile Press:** Subtle `0.97` scale feedback + light `UIImpactFeedbackGenerator` on primary CTAs; `.notification(.success)` haptic on Order Placed (`B4`) and Mandate Approved.
- **Geometry-Matched Skeletons:** Loading states (`H2`, `F4`) match exact card/row heights (`CLS = 0`).
- **Interruptible:** All sheets, chart scrubs, and spring transitions are immediately interruptible.

---

## 6. 20 Zero-AI-Slop Prohibitions (Non-Negotiable)

1. No arrows on every button (`→` as default).
2. No middots (`·`, `•`) as decorative separators between words.
3. No overused uppercase eyebrows stacked above headings.
4. No cream/beige backgrounds.
5. No single italicized word in a headline.
6. No sparkle (`✨`), magic-wand, or AI-star icons.
7. No "everything in a card" clutter.
8. No gratuitous award-bait theatrics.
9. No decorative numbered sections (`01`, `02`, `03`).
10. No pulsing/pinging green status dots.
11. No blurred radial glow blobs behind hero sections.
12. No `Instrument Sans` font.
13. No thick colored left borders on alerts/cards.
14. No three-icon-card cliché grids.
15. No rounded pills floating above headlines.
16. **Never use the word `"real"`** (`real-time`, `real-world`) in UI copy — use `"live"`, `"current"`, or `"actual"`.
17. No starfield/constellation motifs.
18. No choppy two-word marketing sentences.
19. No scroll-triggered fade-in / slide-up animations.
20. No skeuomorphic gimmicks.

---

## 7. Agent Visual Validation Checklist (Required per Batch)

Before marking any UI Batch done in `task.md`:
- [ ] Zero violations of the 20 Zero-AI-Slop rules (including zero occurrences of `"real"` in UI strings).
- [ ] All currency/NAV/return numbers use `.monospacedDigit()` and Indian grouping (`₹`).
- [ ] All interactive controls meet `>= 44×44pt` touch targets.
- [ ] Loading (skeleton), Empty, and Error states are implemented and verified.
- [ ] Light Mode and Dark Mode both maintain WCAG AA contrast.
- [ ] `xcodebuild` builds cleanly with zero warnings/errors and all unit tests pass.
