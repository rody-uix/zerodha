# Task Backlog & Approval Queue — Coin by Zerodha (iOS)

> **Mandatory Pre-Execution Gate:** No Phase or Batch may be executed until it is explicitly approved by the user.
> **Status Legend:** `[ ]` Pending Approval · `[A]` Approved · `[/]` In Progress · `[x]` Verified & Done

---

## Phase 0 — Governance & Requirements Collection
- [x] **Batch 0.1:** Audit Figma 21-flow inventory, local Xcode/Swift toolchain, and lock 4 core iOS product decisions with user.
- [x] **Batch 0.2:** Create mandatory root governance & requirements files (`PRD.md`, `Architecture.md`, `Rules.md`, `task.md`, `memory.md`, `design.md`, `motion-laws.md`, `product-design-decisions.md`).

---

## Phase 1 — Xcode Project, Design System & Local Mock Backend (Foundation)
- [x] **Batch 1.1 — Xcode Project & Asset Pipeline:** Scaffold `CoinByZerodha.xcodeproj` (iOS 18+, SwiftUI, SwiftData, Swift Testing target), configure `Assets.xcassets` semantic colors (`AccentColor`, profit/loss/warning tokens), and bundle the 11 Cowrywise 3D isometric vector illustrations + AMC logos.
- [x] **Batch 1.2 — Domain Models, Financial Math & Mock Data Engine (Backend-First):** Implement SwiftData `@Model` entities (`Fund`, `Holding`, `SIPPlan`, `Order`, `Mandate`, `CartItem`, `WatchlistItem`), `FinancialMath` (Indian INR formatting, SIP/Lumpsum calculators, XIRR, ELSS 3-year lock-in, 3:00 PM NAV cut-off), `MockDataSeeder` (18+ Direct Growth funds), `OrderExecutionEngine`, `PortfolioStore` (`@Observable`), and optional free `MFAPIService` (`api.mfapi.in`).
- [x] **Batch 1.3 — Core Backend Unit Tests:** Write and pass Swift Testing suites (`FinancialMathTests`, `OrderAndStoreTests`) via `xcodebuild test` (7/7 passed).
- [x] **Batch 1.4 — Design System Primitives & Navigation Shell:** Build shared SwiftUI components (`CoinPrimaryButton`, `MoneyText`, `CoinIllustrationView`, `FundLogoView`, `NavLineChartView`, `SkeletonShimmerView`, `EmptyStateView`) and wire `RootCoordinatorView` + 4-tab `MainTabView` (`Home`, `Investments`, `Discover`, `Account`).

---

## Phase 2 — Core MVP: Onboarding, Auth & First-Run (Flows A, B, C)
- [x] **Batch 2.1 — Welcome Carousel & Login Flow:** Implement `O1–O3` swipeable onboarding with 3D illustrations, `O4–O5` Login Method & Kite Handoff mock, `O6/O6b` Manual Login with inline validation, `O7` 6-digit TOTP verification.
- [x] **Batch 2.2 — App Lock, Alerts & First-Run Tour:** Implement `O9` Face ID / Biometric Lock, `O10` Notifications opt-in, `H0` First-Run Home state, and `T1–T4` clean rounded guided tour overlay.

---

## Phase 3 — Core MVP: Home, Discover & Fund Detail (Flows D, J, K, L)
- [x] **Batch 3.1 — Home Dashboard & States:** Implement `H1` Home (Portfolio hero card with rolling tabular numbers, Upcoming SIPs, Quick Actions, Top Funds), `H2` Loading Skeleton, `H3–H4` Offline/Syncing banner, and `H6–H7` Notifications inbox.
- [x] **Batch 3.2 — Discover, Search, Filters & Compare:** Implement `D1` Explore categories, `D2/D10/D11` Search with recent/trending/empty states, `D8–D9` Filter & Sort sheets, and `D12–D13` Side-by-Side Fund Compare.
- [x] **Batch 3.3 — Complete Fund Detail Page:** Implement `F1–F8` edge-to-edge interactive Swift Charts NAV graph (`1M`–`MAX` with scrub + haptics), Overview/Holdings/Returns/Info tabs, interactive SIP & Lumpsum calculators (`F6–F7`), and sticky Buy/SIP/Cart action bar.

---

## Phase 4 — Core MVP: Buy, SIP, Cart & Payments (Flows E, M, N, O)
- [x] **Batch 4.1 — One-Time Buy & Payment Flow:** Implement `B1/B1b/B1c` Buy amount + quick chips + 3:00 PM NAV Cut-off sheet + Conditional NAV toggle, `B2` Payment Method (`Coin UPI`, `GPay`, `PhonePe`, `Netbanking`), `B3` Review Order, `B5` UPI Countdown Timer, `B4` Peak-End Order Placed success, and `B6` Payment Failed recovery.
- [x] **Batch 4.2 — SIP Setup & Lifecycle Management:** Implement `S1–S13` Create SIP (amount, frequency, debit date, Step-Up SIP, AMC vs Coin SIP explainer, initial investment toggle), Review & Confirm, Modify, Pause, Skip, Resume, and Missed SIP Retry.
- [x] **Batch 4.3 — Multi-Fund Cart:** Implement `C1–C5` Add to Cart, Edit Amount sheet, Empty Cart state, and Multi-Order Review & Checkout.

---

## Phase 5 — Core MVP: Portfolio, Redeem, CDSL & Account (Flows F, G, P, Q, T)
- [x] **Batch 5.1 — Investments, Analytics & ELSS:** Implement `P1–P7` Holdings/SIPs/Orders segmented view, Sort/Filter sheets, Holding Detail, ELSS 3-Year Lock-In Tranches, XIRR Breakdown, Asset Allocation Swift Charts Donut, Capital Gains Estimate, and Empty Orders state.
- [x] **Batch 5.2 — Redemption & CDSL Authorization:** Implement `R1–R5` Redeem by Amount/Units with exit-load/tax preview, Confirm Redeem, CDSL Authorization (`cdslindia.com` notice), TPIN/OTP mock verification, DDPI explainer, and Settlement Timeline.
- [x] **Batch 5.3 — Mandates & Account Hub:** Implement `M1–M8` Mandates list, Create Mandate flow, Linked SIPs, Unlink/Remove confirmation, and `A1–A2` Account hub (Profile, Bank, Nominee, Dark Mode toggle, Live MFAPI toggle, Reset Demo Data, Support).

---

## Phase 6 — Extended Ecosystem Flows (Flows H, I, R, S, U)
- [x] **Batch 6.1 — Watchlist & NFOs:** Implement `W1–W2` Watchlist management and `N1–N5` Ongoing/Past NFOs.
- [x] **Batch 6.2 — SWP & STP:** Implement `SW1–ST4` Systematic Withdrawal & Transfer plan flows.
- [x] **Batch 6.3 — NPS, Fixed Deposits, Direct Stocks & Govt Bonds:** Implement `X1–X2` NPS & FD calculators, `EQ1–EQ3` Stock detail/buy/sell, `BD1` Sovereign Govt Bonds & T-Bills, and `Flow I` Auth Recovery edge cases.
