import SwiftUI

enum ChartRange: String, CaseIterable, Identifiable {
    case m1 = "1M"
    case m6 = "6M"
    case y1 = "1Y"
    case y3 = "3Y"
    case y5 = "5Y"
    case all = "All"
    var id: String { rawValue }

    var pointCount: Int {
        switch self {
        case .m1: return 4
        case .m6: return 7
        case .y1: return 13
        case .y3: return 37
        case .y5, .all: return 60
        }
    }
}

/// 1:1 Figma F1 Fund page parity.
struct FundDetailView: View {
    @Environment(PortfolioStore.self) private var store
    let fund: Fund

    @State private var selectedRange: ChartRange = .y3
    @State private var selectedPoint: NAVPoint? = nil
    @State private var showBuySheet: Bool = false
    @State private var showSIPSheet: Bool = false
    @State private var showRedeemSheet: Bool = false
    @State private var showHoldingsAndCalc: Bool = false
    @State private var addedToCartToast: Bool = false

    private var displayedPoints: [NAVPoint] {
        let history = fund.navHistory
        guard history.count > selectedRange.pointCount else { return history }
        return Array(history.suffix(selectedRange.pointCount))
    }

    private var activeHolding: Holding? {
        store.holdings.first(where: { $0.fundID == fund.id })
    }

    private var isWatchlisted: Bool {
        store.watchlistIDs.contains(fund.id)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: CoinSpacing.md) {
                // Header (Exact Figma F1)
                HStack(spacing: CoinSpacing.sm) {
                    FundLogoView(amcCode: fund.amcCode, brandHex: fund.amcBrandHex, size: 42)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(fund.name)
                            .font(.headline)
                            .fontWeight(.bold)
                            .fixedSize(horizontal: false, vertical: true)
                        Text("Direct Growth, \(fund.subCategory), \(fund.categoryRaw)")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
                .padding(.horizontal, CoinSpacing.md)

                // NAV Readout (Exact Figma F1)
                VStack(alignment: .leading, spacing: 4) {
                    Text(selectedPoint.map { "NAV on \($0.date.formatted(.dateTime.day().month(.abbreviated).year()))" } ?? "NAV on \(fund.navDate.formatted(.dateTime.day().month(.abbreviated)))")
                        .font(.caption)
                        .foregroundStyle(.secondary)

                    HStack(alignment: .firstTextBaseline, spacing: 8) {
                        Text(FinancialMath.formatNAV(selectedPoint?.nav ?? fund.currentNAV))
                            .font(.system(size: 28, weight: .bold))
                            .monospacedDigit()
                            .contentTransition(.numericText())

                        if selectedPoint == nil {
                            Image(systemName: fund.dayChangePercent >= 0 ? "arrow.up.right" : "arrow.down.right")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                            Text("\(FinancialMath.formatSignedPercent(fund.dayChangePercent)) today")
                                .font(.subheadline)
                                .fontWeight(.semibold)
                                .monospacedDigit()
                                .foregroundStyle(fund.dayChangePercent >= 0 ? CoinColor.profit : CoinColor.loss)
                        }
                    }
                }
                .padding(.horizontal, CoinSpacing.md)

                // Edge-to-edge Swift Charts NAV Graph with Avg NAV dashed line
                NavLineChartView(
                    points: displayedPoints,
                    lineColor: CoinColor.brandPrimary,
                    averageNAV: activeHolding?.averageNAV,
                    selectedPoint: $selectedPoint
                )

                // Timeframe Pill Bar (Exact Figma F1)
                HStack(spacing: 4) {
                    ForEach(ChartRange.allCases) { range in
                        let active = selectedRange == range
                        Button {
                            withAnimation(CoinMotion.spring) { selectedRange = range }
                        } label: {
                            Text(range.rawValue)
                                .font(.footnote)
                                .fontWeight(active ? .semibold : .medium)
                                .foregroundStyle(active ? CoinColor.brandPrimary : .secondary)
                                .frame(maxWidth: .infinity)
                                .frame(height: 36)
                                .background(
                                    Circle()
                                        .fill(active ? CoinColor.surfaceSecondary : .clear)
                                )
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, CoinSpacing.md)

                Text("Past performance may or may not be sustained in the future.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .padding(.horizontal, CoinSpacing.md)

                // Your holding card (Exact Figma F1)
                if let holding = activeHolding {
                    let current = store.currentValue(for: holding)
                    let pnl = current - holding.investedAmount

                    VStack(alignment: .leading, spacing: 12) {
                        Text("Your holding")
                            .font(.headline)
                            .fontWeight(.bold)

                        HStack {
                            VStack(alignment: .leading, spacing: 3) {
                                Text("Current value")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                                MoneyText(current, showPaise: false, font: .subheadline, weight: .bold)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)

                            VStack(alignment: .leading, spacing: 3) {
                                Text("Invested")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                                MoneyText(holding.investedAmount, showPaise: false, font: .subheadline, weight: .bold)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)

                            VStack(alignment: .leading, spacing: 3) {
                                Text("Profit")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                                MoneyText(pnl, showPaise: false, signed: true, font: .subheadline, weight: .bold, color: pnl >= 0 ? CoinColor.profit : CoinColor.loss)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                        }
                    }
                    .padding(16)
                    .background(
                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                            .fill(CoinColor.surfaceSecondary)
                    )
                    .padding(.horizontal, CoinSpacing.md)
                }

                // Key Metrics Rows (Exact Figma F1)
                VStack(spacing: 0) {
                    metricRow("Minimum SIP", FinancialMath.formatINR(fund.minSIP, showPaise: false))
                    Divider()
                    metricRow("Minimum lumpsum", FinancialMath.formatINR(fund.minLumpsum, showPaise: false))
                    Divider()
                    metricRow("Expense ratio", "\(String(format: "%.2f", fund.expenseRatio))%")
                    Divider()
                    metricRow("Exit load", fund.exitLoadText)
                    Divider()
                    metricRow("Riskometer", "\(fund.riskLevelRaw) risk")
                }
                .padding(.horizontal, CoinSpacing.md)

                // 100% Direct Plan — Zero Commission Bordered Info Box (Exact Figma F1)
                VStack(alignment: .leading, spacing: 10) {
                    HStack(spacing: 6) {
                        Image(systemName: "checkmark.shield")
                            .font(.footnote)
                            .foregroundStyle(.primary)
                        Text("100% Direct Plan — Zero Commission")
                            .font(.footnote)
                            .fontWeight(.semibold)
                            .foregroundStyle(CoinColor.brandPrimary)
                    }

                    compactRow("Fund size (AUM)", "₹\(Int(fund.aumCrores)) Cr")
                    compactRow("Lock-in period", fund.isELSS ? "3 years (ELSS)" : "None (Open-ended)")
                    compactRow("Fund manager", fund.fundManager)
                    compactRow("Stamp duty", "0.005% on purchase")
                }
                .padding(14)
                .background(
                    RoundedRectangle(cornerRadius: 14, style: .continuous)
                        .fill(CoinColor.surfaceSecondary.opacity(0.65))
                )
                .overlay(
                    RoundedRectangle(cornerRadius: 14, style: .continuous)
                        .strokeBorder(CoinColor.separator.opacity(0.65), lineWidth: 1)
                )
                .padding(.horizontal, CoinSpacing.md)

                // Holdings & SIP Calculator sheet trigger
                Button {
                    showHoldingsAndCalc = true
                } label: {
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Portfolio holdings & SIP calculator")
                                .font(.subheadline)
                                .fontWeight(.semibold)
                                .foregroundStyle(.primary)
                            Text("Inspect top stocks and project SIP / lumpsum returns")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                        Spacer()
                        Image(systemName: "chevron.right")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                    .coinBorderedCard(cornerRadius: 14, padding: 14)
                }
                .buttonStyle(.plain)
                .padding(.horizontal, CoinSpacing.md)
                .padding(.bottom, CoinSpacing.lg)
            }
            .padding(.top, CoinSpacing.xs)
        }
        .background(CoinColor.surfacePrimary)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                Button {
                    store.toggleWatchlist(fundID: fund.id)
                    UIImpactFeedbackGenerator(style: .light).impactOccurred()
                } label: {
                    Image(systemName: isWatchlisted ? "bookmark.fill" : "bookmark")
                        .foregroundStyle(isWatchlisted ? CoinColor.brandPrimary : .primary)
                }
                .accessibilityLabel("Bookmark fund")

                Menu {
                    Button("Add to Multi-Fund Cart", systemImage: "cart.badge.plus") {
                        store.addToCart(fund: fund, amount: max(fund.minLumpsum, 5000))
                        UINotificationFeedbackGenerator().notificationOccurred(.success)
                        withAnimation(CoinMotion.spring) { addedToCartToast = true }
                        Task {
                            try? await Task.sleep(for: .seconds(2))
                            withAnimation(CoinMotion.spring) { addedToCartToast = false }
                        }
                    }
                    Button("Holdings & SIP Calculator", systemImage: "chart.bar") {
                        showHoldingsAndCalc = true
                    }
                } label: {
                    Image(systemName: "ellipsis")
                        .foregroundStyle(.primary)
                }
            }
        }
        .overlay(alignment: .top) {
            if addedToCartToast {
                Text("Added to multi-fund cart")
                    .font(.footnote)
                    .fontWeight(.semibold)
                    .foregroundStyle(.white)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 8)
                    .background(Capsule().fill(Color.primary))
                    .padding(.top, 8)
                    .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
        .safeAreaInset(edge: .bottom) {
            // Exact Figma F1 Bottom Action Bar (Redeem | Start SIP | Buy)
            HStack(spacing: 10) {
                if activeHolding != nil {
                    CoinSecondaryButton("Redeem") {
                        showRedeemSheet = true
                    }
                }
                CoinSecondaryButton("Start SIP") {
                    showSIPSheet = true
                }
                CoinPrimaryButton("Buy") {
                    showBuySheet = true
                }
            }
            .padding(.horizontal, CoinSpacing.md)
            .padding(.top, 12)
            .padding(.bottom, 8)
            .background(CoinColor.surfacePrimary)
            .overlay(alignment: .top) { Divider() }
        }
        .sheet(isPresented: $showBuySheet) { BuyOrderFlowView(fund: fund) }
        .sheet(isPresented: $showSIPSheet) { CreateSIPFlowView(fund: fund) }
        .sheet(isPresented: $showRedeemSheet) {
            if let holding = activeHolding {
                RedeemCDSLFlowView(holding: holding)
            }
        }
        .sheet(isPresented: $showHoldingsAndCalc) {
            FundAnalyticsAndCalcSheet(fund: fund)
        }
    }

    private func metricRow(_ label: String, _ value: String) -> some View {
        HStack(alignment: .firstTextBaseline) {
            Text(label)
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Spacer(minLength: 12)
            Text(value)
                .font(.subheadline)
                .fontWeight(.semibold)
                .monospacedDigit()
                .multilineTextAlignment(.trailing)
        }
        .padding(.vertical, 13)
    }

    private func compactRow(_ label: String, _ value: String) -> some View {
        HStack {
            Text(label)
                .font(.caption)
                .foregroundStyle(.secondary)
            Spacer()
            Text(value)
                .font(.caption)
                .fontWeight(.semibold)
                .monospacedDigit()
        }
    }
}

// MARK: - Holdings & Interactive SIP/Lumpsum Calculator Sheet (F2 / F6 / F7)

private struct FundAnalyticsAndCalcSheet: View {
    @Environment(\.dismiss) private var dismiss
    let fund: Fund

    @State private var calcModeIsSIP: Bool = true
    @State private var calcAmount: Double = 5000
    @State private var calcYears: Double = 5
    @State private var calcStepUp: Double = 0

    var body: some View {
        let rate = max(6.0, fund.return5Y)
        let proj = calcModeIsSIP
            ? FinancialMath.sipFutureValue(monthlyAmount: calcAmount, annualRatePercent: rate, years: Int(calcYears), annualStepUpPercent: calcStepUp)
            : FinancialMath.lumpsumFutureValue(principal: calcAmount, annualRatePercent: rate, years: Int(calcYears))

        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: CoinSpacing.lg) {
                    VStack(alignment: .leading, spacing: CoinSpacing.sm) {
                        Text("Return calculator")
                            .font(.headline)

                        Picker("Mode", selection: $calcModeIsSIP) {
                            Text("Monthly SIP").tag(true)
                            Text("One-Time").tag(false)
                        }
                        .pickerStyle(.segmented)

                        HStack {
                            Text(calcModeIsSIP ? "Monthly SIP" : "Investment")
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                            Spacer()
                            MoneyText(calcAmount, showPaise: false, font: .headline)
                        }
                        Slider(value: $calcAmount, in: calcModeIsSIP ? 500...50_000 : 5_000...500_000, step: calcModeIsSIP ? 500 : 5_000)

                        HStack {
                            Text("Duration")
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                            Spacer()
                            Text("\(Int(calcYears)) years")
                                .font(.headline)
                                .monospacedDigit()
                        }
                        Slider(value: $calcYears, in: 1...25, step: 1)

                        if calcModeIsSIP {
                            HStack {
                                Text("Annual Step-Up")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                                Spacer()
                                Text("\(Int(calcStepUp))%")
                                    .font(.headline)
                                    .monospacedDigit()
                            }
                            Slider(value: $calcStepUp, in: 0...25, step: 5)
                        }

                        Divider()
                        HStack {
                            Text("Projected value (\(String(format: "%.1f", rate))% CAGR)")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            Spacer()
                            MoneyText(proj.futureValue, showPaise: false, font: .title3, weight: .bold, color: CoinColor.profit)
                        }
                    }
                    .coinBorderedCard(cornerRadius: 14, padding: 16)

                    VStack(alignment: .leading, spacing: CoinSpacing.sm) {
                        Text("Top portfolio holdings")
                            .font(.headline)
                        ForEach(fund.topHoldings) { item in
                            VStack(alignment: .leading, spacing: 4) {
                                HStack {
                                    Text(item.name)
                                        .font(.subheadline)
                                        .fontWeight(.medium)
                                    Spacer()
                                    Text("\(String(format: "%.1f", item.weightPercent))%")
                                        .font(.subheadline)
                                        .fontWeight(.semibold)
                                        .monospacedDigit()
                                }
                                Text(item.sector)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                            .padding(.vertical, 4)
                        }
                    }
                    .coinBorderedCard(cornerRadius: 14, padding: 16)
                }
                .padding(CoinSpacing.md)
            }
            .background(CoinColor.surfacePrimary)
            .navigationTitle("Holdings & Calculator")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { dismiss() } label: { Image(systemName: "xmark") }
                }
            }
        }
    }
}
