# Agent Rules & Governance — Coin by Zerodha (iOS)

> **Authority Level:** MANDATORY (Emperor God Rodip Operating System)

---

## 1. Mandatory Pre-Execution Gate

Before executing **ANY** code edit, shell command, or build step:
1. Recheck `Rules.md`.
2. Confirm the active task is logged in `task.md` **AND explicitly approved by the user**.
3. Check `design.md` before building or modifying any UI/visual component.
4. Check `Architecture.md` to confirm 100% Zero-Cost compliance.

---

## 2. Core Principles

1. **Auto-Save Rule:** Whenever the user states a preference, constraint, correction, or workflow rule, immediately append it to the **User-Defined Auto-Saved Rules** table below without waiting to be asked, and log major decisions in `memory.md`.
2. **100% Zero-Cost Mandate:** Only use free, open-source, or Apple-bundled frameworks and free public APIs (no credit-card tiers, no paid SDKs, no paid backend hosting).
3. **Single-Task Focus:** Execute one approved Batch at a time. Never jump ahead to unapproved phases or perform opportunistic refactors outside scope.
4. **Phases & Batches Only:** Every piece of work lives in `task.md` as a small, verifiable Batch. Verify the current Batch (build + tests + visual check) before starting the next.
5. **Local-First & Backend-First:** Build and verify the data layer, models, financial math, and mock engine locally before wiring UI screens. Defer App Store publishing until local validation is complete.
6. **Ethical Fintech First:** Zero dark patterns, zero hidden charges, clear SEBI-aligned disclosures (3:00 PM NAV cut-off, CDSL external authorization notice, ELSS 3-year lock-in clarity).

---

## 3. Prohibitions

- Never write application code before the corresponding Batch in `task.md` is approved.
- Never violate any of the **20 Zero-AI-Slop Prohibitions** in `design.md`.
- Never use raw hardcoded hex backgrounds (`Color.white` / `Color.black`) where adaptive system colors (`Color(.systemBackground)`) belong.
- Never use non-tabular digits for money, NAV, units, or percentages (always apply `.monospacedDigit()`).
- Never use the word `"real"` (`real-time`, `real-world`) in UI copy.
- Never distort illustration aspect ratios or use thick, unscaled strokes.

---

## 4. Error Handling Protocol

1. **Stop & Contain:** No blind retries or hacky workarounds.
2. **Log Immediately:** Record the error in `memory.md` (Error & Incident Log / Bug Tracker).
3. **Diagnose Root Cause:** Inspect compiler errors, logs, or layout geometry before editing.
4. **Verify Compliance:** Confirm the proposed fix obeys `Rules.md`, `Architecture.md`, and `design.md`.
5. **Fix & Verify:** Apply fix, re-run build/tests, update `memory.md`, and add a prevention rule if repeatable.
6. **Escalate:** If blocked after 2 clean attempts, present clear options to the user.

---

## 5. User-Defined Auto-Saved Rules

| Rule ID | Date | User Requirement / Constraint |
|---|---|---|
| `R-001` | 2026-12-26 | **Zero-Cost Only:** Everything must use free resources only; never introduce paid tools, APIs, or services without explicit payment approval. |
| `R-002` | 2026-12-26 | **Ethical & SEBI-Compliant UX:** No dark patterns or hidden patterns; clean, transparent, trust-first financial UX aligned with SEBI & CDSL regulations. |
| `R-003` | 2026-12-27 | **White-First Coin Identity:** Keep surfaces clean white (Light Mode default, no heavy blue page backgrounds) with high legibility and calm hierarchy. |
| `R-004` | 2026-12-27 | **Consistent Iconography & Real Logos:** Use one unified icon family (SF Symbols on iOS) where icons semantically match tab/action labels (e.g., pie chart for Investments, never a stack icon); use crisp, undistorted AMC/company logos only. |
| `R-005` | 2026-12-28 | **Cowrywise 3D Isometric Illustrations:** All app illustrations must match the approved Cowrywise-style 3D isometric vector taste with crisp, thin proportional strokes and strict `1:1` aspect ratio. |
| `R-006` | 2026-12-28 | **Intuitive Restraint in Motion:** Avoid janky or unnecessary animations; keep motion crisp, purposeful, and interruptible. |
| `R-007` | 2026-12-28 | **iOS Phased Build (Core MVP First):** Build Core End-to-End MVP first (Onboarding, Home, Discover, Fund Detail, Buy/SIP/Cart, Investments/Redeem/CDSL, Account/Mandates), then expand to all 21 Figma flows in Batches. |
| `R-008` | 2026-12-28 | **iOS Backend Strategy:** Use Local Mock Engine + SwiftData on-device persistence + optional free `MFAPI.in` live mutual fund NAVs. |
| `R-009` | 2026-12-28 | **iOS Typography:** Use native **SF Pro** (iOS System Font) with Dynamic Type and tabular numerals (`.monospacedDigit()`). |
| `R-010` | 2026-12-28 | **iOS Target & Theme:** Target **iOS 18+** with Light Mode default and full Dark Mode support. |
