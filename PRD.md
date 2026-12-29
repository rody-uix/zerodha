# Product Requirements Document — Coin by Zerodha (iOS Redesign)

> **Project:** Coin by Zerodha — Native iOS App (SwiftUI)
> **Figma Source of Truth:** [Zerotha Design File (209 Screens, 21 Flows)](https://www.figma.com/design/1g7RK1EfdW9slbJ2kEm8DI/Zerotha?node-id=49-2)
> **Target Platform:** iOS 18+ (iPhone, SwiftUI 6, Swift 6)
> **Cost Constraint:** 100% Zero-Cost (Local Mock Engine + SwiftData persistence + optional free public `MFAPI.in` NAV lookup)

---

## 1. Product Vision & Problem Statement

Coin by Zerodha is India's largest direct mutual fund platform, trusted for zero-commission investing and SEBI-compliant simplicity—yet everyday investors report friction in three areas identified during our evidence-based UX research:
1. **Visual & Trust Polish:** Legacy default iconography, sparse empty states, and unclear CDSL / UPI mandate states erode confidence during high-stakes financial actions.
2. **Order & SIP Clarity:** Missing 3:00 PM NAV cut-off explanations, buried Step-Up SIP controls, and confusing AMC SIP vs. Coin SIP distinctions create hesitation.
3. **Portfolio & Redemption Confidence:** Investors struggle to inspect XIRR, ELSS 3-year lock-in tranches, and CDSL TPIN/OTP authorization steps without anxiety.

This native iOS application implements our Figma redesign with **100% ethical, SEBI-aligned UX** (zero dark patterns, zero hidden fees, zero gamification) and **production-grade iOS craftsmanship** (SF Pro Dynamic Type, Swift Charts, haptics, and our custom Cowrywise-style 3D isometric vector illustrations).

---

## 2. Locked Product Decisions

| Decision | Choice | Rationale |
|---|---|---|
| **Build Strategy** | Phased Build — Core End-to-End MVP first, then expand across all 21 Figma flows in Batches | Delivers a fully working, testable iOS investor experience early while maintaining clean architecture for all 209 screens. |
| **Data & Backend** | Local Mock Engine + SwiftData on-device persistence + optional free `MFAPI.in` live NAV toggle | 100% zero-cost, instant offline responsiveness, real stateful buy/SIP/redeem mutations, plus authentic Indian MF NAVs when online. |
| **Typography** | Native **SF Pro** (iOS System Font) with `monospacedDigit()` / tabular numerals | Automatic Dynamic Type scaling, optical sizing, and seamless SF Symbol alignment per Apple HIG & `figma-swiftui` guidelines. |
| **OS & Theme** | **iOS 18+**, Light Mode default (`#FFFFFF` clean Coin surfaces) with full Dark Mode support | Supports `@Observable`, SwiftData, Swift Charts, modern `Tab` API, and adaptive semantic colors. |
| **Compliance & Ethics** | SEBI-aligned ethical fintech UX | Clear 3:00 PM NAV cut-off disclosures, explicit CDSL TPIN/OTP handoff warnings, ELSS lock-in clarity, zero urgency dark patterns. |

---

## 3. Target User Personas (From Research)

1. **First-Time Salaried Investor (24–30):** Needs frictionless onboarding, clear Direct vs. Regular savings, simple ₹500–₹5,000 SIP setup, and calm empty states.
2. **Active SIP Builder (30–40):** Uses Step-Up SIPs, UPI Autopay mandates, multi-fund cart, and pause/skip/resume controls.
3. **Tax-Focused Investor (28–45):** Tracks ELSS 3-year lock-in dates, Capital Gains estimates, and NPS Tier I/II.
4. **Long-Term Portfolio Optimizer (35–55):** Inspects XIRR, asset allocation, fund overlap, exit load, expense ratios, SWP/STP, and Sovereign Govt Bonds.
5. **Security-Conscious Redeemer (All Ages):** Needs transparent CDSL TPIN/OTP authorization, DDPI explainers, and clear T+2/T+3 bank settlement timelines.

---

## 4. Phased Scope & Feature Requirements

### Phase 1 — Foundation, Design System & Navigation Shell
- Xcode project (`CoinByZerodha.xcodeproj`), SwiftUI App lifecycle, iOS 18+ deployment target.
- Semantic color assets (`Assets.xcassets`) supporting Light & Dark Mode + Brand Blue (`#387ED1`) `AccentColor`.
- Typography helpers (SF Pro Dynamic Type + `.monospacedDigit()` for all INR `₹` amounts, NAVs, percentages, and returns).
- Bundled Asset Catalog for the **11 core Cowrywise-style 3D isometric illustrations** (crisp vector PDF/SVG assets) + **AMC brand logos** (Parag Parikh, HDFC, SBI, Mirae, Nippon, Axis, ICICI, Quant, UTI, Motilal Oswal, etc.).
- Core domain models & SwiftData persistence layer (`Fund`, `Holding`, `SIPPlan`, `Order`, `Mandate`, `CartItem`, `WatchlistItem`, `UserProfile`, `NotificationItem`).
- Seeded realistic Indian mutual fund dataset (25+ Direct Growth funds across Equity, Index, ELSS, Debt, Hybrid, Gold) + optional `MFAPIService` for live NAV updates from `https://api.mfapi.in/mf/{schemeCode}`.
- Root navigation shell: Onboarding Gate (`@AppStorage("hasOnboarded")`) → 4-Tab `TabView` (`Home`, `Investments`, `Discover`, `Account`) with independent `NavigationStack` per tab.

### Phase 2 — Core MVP Flow 1: Onboarding, Auth & First-Run (Flows A, B, C)
- **O1–O3 Welcome Carousel:** 3 swipeable onboarding screens with 3D isometric illustrations (`Direct Growth`, `Mandate Autopay`, `CDSL Security`), smooth page indicator, Skip / Continue.
- **O4–O7 Login & Security:** Login method chooser (Kite Handoff mock + Manual Client ID/Password with validation error `O6b`), 6-digit TOTP entry (`O7`), Biometric App Lock (`O9`), Notification preference (`O10`).
- **H0 & T1–T4 First-Run Home & Guided Tour:** Optional 4-step spotlight tooltip tour with clean rounded cards (never 0px harsh boxes) and instant dismiss.

### Phase 3 — Core MVP Flow 2: Home, Discover & Fund Detail (Flows D, J, K, L)
- **H1 Home Dashboard:** Portfolio summary (Invested, Current, Total P&L, XIRR, Day's Change with tabular rolling numbers), Upcoming SIPs strip, Quick Actions (Watchlist, Cart badge, NFOs, Calculators), Top Direct Funds, plus Loading Skeleton (`H2`) and Offline/Syncing banners (`H3–H4`).
- **D1–D2 Discover & Search:** Search bar with recent/trending queries (`D10`), category browse (Equity, Debt, Hybrid, Index, ELSS, Sectoral), Filter & Sort sheets (`D8–D9`), empty search state (`D11`), and Side-by-Side Fund Compare (`D12–D13`).
- **F1–F8 Complete Fund Page:**
  - Edge-to-edge interactive **Swift Charts** NAV history graph (`1M`, `6M`, `1Y`, `3Y`, `5Y`, `MAX`) with scrub gesture and haptic feedback.
  - Fund metadata: Direct Growth badge, Category, Expense Ratio, Exit Load, AUM, Riskometer, Fund Manager.
  - Segmented tabs: **Overview**, **Holdings** (top stock/sector breakdown), **Returns & Calculators** (interactive SIP & Lumpsum calculators `F6–F7`), and **Info & Tax** (`F8`).
  - Sticky bottom action bar: **Buy** (one-time) and **SIP** (recurring) + Watchlist star + Add to Cart.

### Phase 4 — Core MVP Flow 3: Buy, SIP, Cart & Payments (Flows E, M, N, O)
- **B1–B6 One-Time Buy Flow:** Amount input with quick-add chips (`+₹1,000`, `+₹5,000`, `+₹10,000`), min investment validation (`B1b`), **3:00 PM NAV Cut-off explainer sheet (`B1c`)**, Conditional Order (NAV trigger toggle), Payment Method selector (`Coin UPI`, `GPay`, `PhonePe`, `Netbanking`), Review Order (`B3`), UPI Cashier Timer (`B5`), Peak-End **Order Placed** success screen (`B4`) with subtle spring checkmark + haptic, and **Payment Failed** recovery screen (`B6`).
- **S1–S13 Complete SIP Lifecycle:** Create SIP with amount, Frequency picker (`Weekly`, `Monthly`, `Quarterly`), Debit Date picker, Initial Investment toggle, **Step-Up SIP** (% or ₹ annual increment), **AMC SIP vs. Coin SIP explainer**, Review & Confirm, plus Modify, Pause, Skip, Resume, and Missed SIP Retry flows.
- **C1–C5 Multi-Fund Cart:** Add multiple funds, edit individual amounts, review & checkout all orders in one flow, empty cart state.

### Phase 5 — Core MVP Flow 4: Portfolio, Redeem, CDSL & Account (Flows F, G, P, Q, T)
- **P1–P7 Investments & Analytics:** Segmented **Holdings**, **SIPs**, and **Orders** tabs. Holdings sort/filter sheets, Holding Detail (`P2`), **ELSS 3-Year Lock-In Tranche viewer (`P4`)**, XIRR Breakdown (`P5`), Asset Allocation Donut Chart (`P6`), Capital Gains Tax Estimate (`P7`), and Empty Orders state (`P3`).
- **R1–R5 Redemption & CDSL Flow:** Redeem by Amount or Units, Exit Load & Tax warning, Confirm Redeem (`R2`), **CDSL Authorization (`R3`)** with external `cdslindia.com` security callout, TPIN/OTP mock verification (`R4`), DDPI voluntary explainer (`R3c`), and Redemption Settlement Timeline (`R5b`).
- **M1–M8 Mandates & A1–A2 Account:** Active UPI/eNACH Autopay Mandates, Create Mandate flow, Linked SIPs, Unlink/Remove Mandate confirmation, Account hub (Profile, Bank Accounts, Nominee, Reports, Dark Mode toggle, Live MFAPI toggle, App Lock, Support).

### Phase 6 — Extended Ecosystem Flows (Flows H, I, R, S, U)
- **W1–W2 Watchlist** (create, reorder, delete).
- **N1–N5 Ongoing & Closed NFOs** (discovery, detail, apply).
- **SW1–ST4 SWP & STP** (Systematic Withdrawal & Transfer plans).
- **X1–X2 NPS (Tier I/II) & Fixed Deposits** (maturity calculator, issuer directory).
- **EQ1–EQ3 & BD1 Direct Stocks & Sovereign Govt Bonds / T-Bills** (zero-friction buy/sell sheets).
- **Flow I Auth Recovery & Security Edge Cases** (Forgot password flow, account locked, session expired).

---

## 5. Non-Functional Requirements

- **Performance:** Cold launch `< 1s`, UI interactions `< 100ms` (well inside the 400ms Doherty threshold), 60/120fps scrolling.
- **Accessibility:** Dynamic Type support across all views, `>= 44×44pt` touch targets (Fitts's Law), VoiceOver labels on charts/buttons/illustrations, `accessibilityReduceMotion` respected for all springs/transitions.
- **Offline Reliability:** 100% functional offline with local SwiftData store; `MFAPI.in` live NAV refresh fails silently and gracefully to cached mock NAVs with a subtle status indicator.
- **Zero Cost:** Zero paid APIs, zero third-party SDKs with paid tiers, zero subscription gates.
