# System Architecture — Coin by Zerodha (iOS)

> **100% Zero-Cost Mandate:** Native Apple frameworks only (`SwiftUI`, `SwiftData`, `Charts`, `LocalAuthentication`, `Combine`/`Observation`). Zero paid APIs, zero paid SDKs, zero backend hosting costs.

---

## 1. Tech Stack

| Layer | Technology | Cost | Rationale |
|---|---|---|---|
| **UI Framework** | SwiftUI (iOS 18+) | Free (Apple SDK) | Idiomatic declarative iOS UI, native `NavigationStack`, `TabView`, `.sheet`, `.searchable`, Dynamic Type. |
| **Charts** | Swift Charts (`import Charts`) | Free (Apple SDK) | Native 60/120fps edge-to-edge NAV line charts, interactive scrub rule marks, and asset allocation `SectorMark` donuts. |
| **State Management** | `@Observable` (`Observation` framework) | Free (Apple SDK) | Granular view invalidation with minimal boilerplate; replaces legacy `ObservableObject` / `@Published`. |
| **Local Persistence** | SwiftData (`@Model`, `ModelContainer`) + `@AppStorage` | Free (Apple SDK) | Real on-device persistence for Holdings, SIPs, Orders, Cart, Watchlist, Mandates, and User Settings across launches. |
| **Mock Backend Engine** | In-App `MockMarketRepository` + `OrderExecutionEngine` | Free (Local Swift) | Simulates realistic 3:00 PM NAV cut-off allotment, UPI timer, CDSL OTP verification, SIP scheduling, and XIRR calculation. |
| **Optional Live NAV Feed** | `MFAPIService` (`https://api.mfapi.in/mf/{schemeCode}`) | Free (Public Open API, no key) | Optional user-togglable live Indian mutual fund NAV & historical NAV series; falls back seamlessly to bundled mock data when offline. |
| **Biometrics** | `LocalAuthentication` (`LAContext`) | Free (Apple SDK) | Face ID / Touch ID app lock with Simulator fallback. |
| **Icons & Visuals** | SF Symbols 6 + Bundled SVG/PDF Vector Asset Catalog | Free | Crisp vector illustrations exported from our Cowrywise-style 3D isometric masters + real AMC logos. |
| **Testing** | Swift Testing (`import Testing`) + XCTest | Free (Xcode) | Unit tests for financial math (XIRR, SIP calculator, ELSS lock-in, 3 PM NAV cut-off, order state machine). |

---

## 2. Project Directory Structure

```text
CoinByZerodha/
├── CoinByZerodha.xcodeproj
├── CoinByZerodha/
│   ├── App/
│   │   ├── CoinByZerodhaApp.swift          # @main entry, SwiftData ModelContainer, root theme
│   │   ├── RootCoordinatorView.swift       # Onboarding gate -> MainTabView
│   │   └── MainTabView.swift               # 4-tab TabView (Home, Investments, Discover, Account)
│   ├── DesignSystem/
│   │   ├── Tokens/
│   │   │   ├── CoinColors.swift            # Semantic colors + brand blue + profit/loss tokens
│   │   │   ├── CoinTypography.swift        # SF Pro Dynamic Type + tabular numerals
│   │   │   ├── CoinSpacing.swift           # 4pt spacing scale & corner radii
│   │   │   └── CoinMotion.swift            # Spring curves & reduce-motion helpers
│   │   ├── Components/
│   │   │   ├── CoinPrimaryButton.swift     # Fitts-compliant 48pt CTA + press feedback
│   │   │   ├── CoinIllustrationView.swift  # Crisp aspect-locked 3D isometric illustration wrapper
│   │   │   ├── FundLogoView.swift          # AMC logo with clean monogram fallback
│   │   │   ├── MoneyText.swift             # INR ₹ formatter with Indian grouping (₹1,24,500.00)
│   │   │   ├── NavLineChartView.swift      # Edge-to-edge Swift Charts NAV graph + scrub
│   │   │   ├── SkeletonShimmerView.swift   # Geometry-matched loading skeleton
│   │   │   ├── EmptyStateView.swift        # Standardized illustration + title + body + CTA
│   │   │   └── SegmentedPillBar.swift      # System segmented control / filter chips
│   ├── Models/
│   │   ├── Fund.swift                      # Mutual fund metadata, NAV history, holdings, tax rules
│   │   ├── Holding.swift                   # User's invested units, avg NAV, ELSS tranches
│   │   ├── SIPPlan.swift                   # Active/paused SIPs, frequency, step-up config, mandate link
│   │   ├── Order.swift                     # Buy/Redeem/SIP orders with status timeline
│   │   ├── Mandate.swift                   # UPI / eNACH autopay mandates
│   │   ├── CartItem.swift                  # Multi-fund checkout cart items
│   │   └── WatchlistItem.swift             # Saved funds
│   ├── Services/
│   │   ├── MockDataSeeder.swift            # Seeds 25+ authentic Indian Direct Growth funds & realistic portfolio
│   │   ├── PortfolioStore.swift            # @Observable single source of truth over SwiftData
│   │   ├── FinancialMath.swift             # Indian currency formatting, SIP/Lumpsum future value, XIRR, ELSS lock-in
│   │   ├── OrderExecutionEngine.swift      # Buy, SIP, Redeem, CDSL OTP, UPI timer state transitions
│   │   ├── MFAPIService.swift              # Optional zero-cost live NAV fetcher (api.mfapi.in)
│   │   └── BiometricAuthService.swift      # Face ID / Touch ID wrapper
│   ├── Features/
│   │   ├── Onboarding/                     # Flows A, B, C (Welcome, Login, TOTP, App Lock, Tour)
│   │   ├── Home/                           # Flows D, J (Portfolio hero, Upcoming SIPs, Notifications)
│   │   ├── Discover/                       # Flows D, K (Explore, Search, Filter/Sort, Compare)
│   │   ├── FundDetail/                     # Flows D, L (Chart, Overview, Holdings, Calculators, Info)
│   │   ├── OrderFlow/                      # Flows E, M, N, O (Buy, UPI, SIP Create/Modify, Cart)
│   │   ├── Investments/                    # Flows F, P, Q (Holdings, SIPs, Orders, ELSS, Analytics, Redeem, CDSL)
│   │   ├── Account/                        # Flows G, T (Mandates, Profile, Bank, Reports, Settings)
│   │   └── Extended/                       # Flows H, I, R, S, U (Watchlist, NFO, SWP/STP, NPS, FD, Stocks/Bonds)
│   └── Resources/
│       └── Assets.xcassets/                # AccentColor, semantic colors, 3D SVG illustrations, AMC logos
└── CoinByZerodhaTests/
    ├── FinancialMathTests.swift
    ├── OrderExecutionEngineTests.swift
    └── MockDataSeederTests.swift
```

---

## 3. Data Flow & State Architecture

```text
SwiftUI Views (Feature Modules)
       │ reads @Observable properties & dispatches intents
       ▼
PortfolioStore (@Observable, @MainActor)
       ├── reads/writes ──► SwiftData ModelContext (On-Device SQLite)
       ├── computes ──────► FinancialMath (XIRR, SIP FV, Exit Load, ELSS Lock-In)
       ├── executes ──────► OrderExecutionEngine (Buy / SIP / Redeem / CDSL / UPI)
       └── optional sync ─► MFAPIService (https://api.mfapi.in/mf/{code}, cached locally)
```

- **Local-First:** Every user action (placing an order, creating/pausing a SIP, adding to cart, redeeming units, creating a mandate) immediately updates SwiftData so changes persist across app restarts.
- **Deterministic Mock Seed:** On first launch, `MockDataSeeder` populates a realistic Indian portfolio (e.g., Parag Parikh Flexi Cap Direct Growth, HDFC Mid-Cap Opportunities, SBI Nifty 50 Index, Mirae Asset ELSS Tax Saver with locked/unlocked tranches, active UPI mandate, and 2 active SIPs) — plus a **Reset Demo Data** toggle in Account Settings so the user can test First-Run (`H0`) vs. Populated (`H1`) states anytime.

---

## 4. Navigation Architecture

1. **Cold Launch Gate (`RootCoordinatorView`):**
   - If `@AppStorage("hasOnboarded") == false` → `OnboardingFlowView` (`NavigationStack`: Welcome Carousel → Login Method → Manual Login / TOTP → Biometric Setup).
   - If `isAppLockEnabled` → Biometric Unlock overlay (`O0`).
   - Otherwise → `MainTabView`.
2. **4-Tab Root (`MainTabView`):**
   - `Tab("Home", systemImage: "house")` → `NavigationStack`
   - `Tab("Investments", systemImage: "chart.pie")` → `NavigationStack`
   - `Tab("Discover", systemImage: "safari")` → `NavigationStack`
   - `Tab("Account", systemImage: "person")` → `NavigationStack`
3. **Modal & Sheet Flows:**
   - Buy, SIP Setup, Multi-Fund Cart, Filter/Sort, 3 PM NAV Cut-off Explainer, CDSL Authorization, and Pause/Skip SIP use native `.sheet` / `.fullScreenCover` with `.presentationDetents` and interactive dismiss.

---

## 5. Verification & Local Build Strategy

- Build and run locally via `xcodebuild` (iOS Simulator target) and Swift Testing (`xcodebuild test`).
- Validate financial math and state transitions in unit tests **before** wiring complex UI flows (Backend-First principle).
- Visual QA against Figma screenshots for every completed Batch.
