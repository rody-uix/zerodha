import Charts
import SwiftUI

enum InvestmentsSegment: String, CaseIterable, Identifiable {
    case holdings = "Holdings"
    case sips = "SIPs"
    case orders = "Orders"
    var id: String { rawValue }
}

/// 1:1 Figma P1 Investments Holdings & P3 Orders Empty parity.
struct InvestmentsView: View {
    @Environment(PortfolioStore.self) private var store
    @Binding var selectedTab: CoinTab

    @State private var segment: InvestmentsSegment = .holdings
    @State private var showAnalyticsSheet: Bool = false
    @State private var sortByValueDesc: Bool = true
    @State private var orderFilter: String = "30 days"

    private var sortedHoldings: [Holding] {
        store.holdings.sorted {
            let v1 = store.currentValue(for: $0)
            let v2 = store.currentValue(for: $1)
            return sortByValueDesc ? v1 > v2 : $0.fundName < $1.fundName
        }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: CoinSpacing.md) {
                // Header
                HStack {
                    Text("Investments")
                        .font(.system(size: 28, weight: .bold))
                    Spacer()
                    if !store.holdings.isEmpty {
                        Button {
                            showAnalyticsSheet = true
                        } label: {
                            Image(systemName: "chart.pie")
                                .font(.body)
                                .foregroundStyle(CoinColor.brandPrimary)
                                .frame(width: 40, height: 40)
                        }
                        .accessibilityLabel("Portfolio analytics")
                    }
                }
                .padding(.horizontal, CoinSpacing.md)
                .padding(.top, CoinSpacing.xs)

                // Exact Figma P1 / P3 Soft Pill Tabs (Holdings, SIPs, Orders)
                HStack(spacing: CoinSpacing.xs) {
                    ForEach(InvestmentsSegment.allCases) { item in
                        let isSelected = segment == item
                        Button {
                            withAnimation(CoinMotion.spring) { segment = item }
                        } label: {
                            Text(item.rawValue)
                                .font(.subheadline)
                                .fontWeight(isSelected ? .semibold : .medium)
                                .foregroundStyle(isSelected ? CoinColor.brandPrimary : .secondary)
                                .padding(.horizontal, 16)
                                .frame(height: 36)
                                .background(
                                    Capsule()
                                        .fill(isSelected ? CoinColor.surfaceSecondary : .clear)
                                )
                        }
                        .buttonStyle(.plain)
                    }
                    Spacer()
                }
                .padding(.horizontal, CoinSpacing.md)

                switch segment {
                case .holdings: holdingsSection
                case .sips: sipsSection
                case .orders: ordersSection
                }
            }
            .padding(.bottom, CoinSpacing.xl)
        }
        .background(CoinColor.surfacePrimary)
        .toolbar(.hidden, for: .navigationBar)
        .sheet(isPresented: $showAnalyticsSheet) {
            PortfolioAnalyticsSheet()
        }
    }

    // MARK: - Holdings (Exact Figma P1)

    private var holdingsSection: some View {
        Group {
            if store.holdings.isEmpty {
                EmptyStateView(
                    illustrationName: "IllustEmptyPortfolio",
                    title: "No holdings yet",
                    message: "Direct mutual funds you invest in appear here with live NAV and XIRR tracking.",
                    ctaTitle: "Explore funds"
                ) {
                    selectedTab = .discover
                }
            } else {
                VStack(alignment: .leading, spacing: CoinSpacing.md) {
                    // Exact Figma P1 3-column White Bordered Summary Card
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Current value")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            MoneyText(store.totalCurrentValue, showPaise: false, font: .subheadline, weight: .bold)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)

                        VStack(alignment: .leading, spacing: 4) {
                            Text("Invested")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            MoneyText(store.totalInvested, showPaise: false, font: .subheadline, weight: .bold)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)

                        VStack(alignment: .leading, spacing: 4) {
                            Text("Profit")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            MoneyText(
                                store.totalPnL,
                                showPaise: false,
                                signed: true,
                                font: .subheadline,
                                weight: .bold,
                                color: store.totalPnL >= 0 ? CoinColor.profit : CoinColor.loss
                            )
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    .coinBorderedCard(cornerRadius: 14, padding: 16)
                    .padding(.horizontal, CoinSpacing.md)

                    // Count + Sort bar (exact Figma P1)
                    HStack {
                        Text("\(store.holdings.count) funds")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                        Spacer()
                        Button {
                            withAnimation(CoinMotion.spring) { sortByValueDesc.toggle() }
                        } label: {
                            HStack(spacing: 6) {
                                Text(sortByValueDesc ? "Sort by current value" : "Sort alphabetically")
                                    .font(.subheadline)
                                    .fontWeight(.medium)
                                    .foregroundStyle(CoinColor.brandPrimary)
                                Image(systemName: "slider.horizontal.3")
                                    .font(.subheadline)
                                    .foregroundStyle(.primary)
                            }
                        }
                        .buttonStyle(.plain)
                    }
                    .padding(.horizontal, CoinSpacing.md)

                    VStack(spacing: 0) {
                        ForEach(Array(sortedHoldings.enumerated()), id: \.element.id) { idx, holding in
                            NavigationLink {
                                HoldingDetailView(holding: holding)
                            } label: {
                                holdingRow(holding)
                                    .padding(.horizontal, CoinSpacing.md)
                                    .padding(.vertical, 12)
                            }
                            .buttonStyle(.plain)

                            if idx < sortedHoldings.count - 1 {
                                Divider().padding(.leading, 68)
                            }
                        }
                    }
                }
            }
        }
    }

    private func holdingRow(_ holding: Holding) -> some View {
        let current = store.currentValue(for: holding)
        let pnl = current - holding.investedAmount

        return HStack(spacing: CoinSpacing.sm) {
            FundLogoView(amcCode: holding.amcCode, brandHex: holding.amcBrandHex, size: 40)
            VStack(alignment: .leading, spacing: 3) {
                Text(holding.fundName)
                    .font(.subheadline)
                    .fontWeight(.medium)
                    .foregroundStyle(.primary)
                    .lineLimit(2)
                HStack(spacing: 6) {
                    Text("Direct Growth")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    if holding.isELSS {
                        Text("ELSS")
                            .font(.caption2)
                            .fontWeight(.semibold)
                            .foregroundStyle(CoinColor.brandPrimary)
                            .padding(.horizontal, 6)
                            .padding(.vertical, 1)
                            .background(Capsule().fill(CoinColor.brandSubtle))
                    }
                }
            }
            Spacer(minLength: 8)
            VStack(alignment: .trailing, spacing: 3) {
                MoneyText(current, showPaise: false, font: .subheadline, weight: .semibold)
                MoneyText(pnl, showPaise: false, signed: true, font: .caption, weight: .semibold, color: pnl >= 0 ? CoinColor.profit : CoinColor.loss)
            }
        }
        .contentShape(Rectangle())
    }

    // MARK: - SIPs

    private var sipsSection: some View {
        Group {
            if store.sipPlans.isEmpty {
                EmptyStateView(
                    illustrationName: "IllustNoActiveSIPs",
                    title: "No active SIPs",
                    message: "Automate monthly investing with flexible Coin SIPs and annual Step-Up.",
                    ctaTitle: "Explore funds"
                ) {
                    selectedTab = .discover
                }
            } else {
                VStack(spacing: CoinSpacing.sm) {
                    ForEach(store.sipPlans) { plan in
                        VStack(alignment: .leading, spacing: CoinSpacing.sm) {
                            HStack(spacing: CoinSpacing.sm) {
                                FundLogoView(amcCode: plan.amcCode, brandHex: plan.amcBrandHex, size: 36)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(plan.fundName)
                                        .font(.subheadline)
                                        .fontWeight(.semibold)
                                        .lineLimit(1)
                                    Text("\(plan.frequency.rawValue) on day \(plan.debitDay)")
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }
                                Spacer()
                                MoneyText(plan.amount, showPaise: false, font: .subheadline, weight: .bold)
                            }
                            HStack {
                                Text(plan.status.rawValue)
                                    .font(.caption)
                                    .fontWeight(.semibold)
                                    .foregroundStyle(plan.status == .active ? CoinColor.profit : CoinColor.warning)
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 3)
                                    .background(Capsule().fill((plan.status == .active ? CoinColor.profit : CoinColor.warning).opacity(0.12)))
                                if plan.stepUpEnabled {
                                    Text("Step-Up +\(Int(plan.stepUpPercent))%")
                                        .font(.caption)
                                        .foregroundStyle(CoinColor.brandPrimary)
                                }
                                Spacer()
                                Button(plan.status == .active ? "Pause" : "Resume") {
                                    withAnimation(CoinMotion.spring) { store.toggleSIPStatus(plan) }
                                }
                                .font(.footnote)
                                .fontWeight(.semibold)
                                .foregroundStyle(CoinColor.brandPrimary)
                            }
                        }
                        .coinBorderedCard(cornerRadius: 14, padding: 14)
                    }
                }
                .padding(.horizontal, CoinSpacing.md)
            }
        }
    }

    // MARK: - Orders (Exact Figma P3)

    private var ordersSection: some View {
        VStack(alignment: .leading, spacing: CoinSpacing.sm) {
            HStack(spacing: CoinSpacing.xs) {
                ForEach(["7 days", "30 days", "This month"], id: \.self) { pill in
                    let active = orderFilter == pill
                    Button {
                        orderFilter = pill
                    } label: {
                        Text(pill)
                            .font(.footnote)
                            .fontWeight(active ? .semibold : .regular)
                            .foregroundStyle(active ? CoinColor.brandPrimary : .primary)
                            .padding(.horizontal, 14)
                            .frame(height: 34)
                            .background(
                                Capsule().fill(active ? CoinColor.brandSubtle : CoinColor.surfacePrimary)
                            )
                            .overlay(
                                Capsule().strokeBorder(active ? CoinColor.brandPrimary : CoinColor.separator.opacity(0.7), lineWidth: 1)
                            )
                    }
                    .buttonStyle(.plain)
                }
                Spacer()
            }
            .padding(.horizontal, CoinSpacing.md)

            if store.orders.isEmpty {
                EmptyStateView(
                    illustrationName: "IllustEmptyOrders",
                    title: "No orders in the last 30 days",
                    message: "Orders you place show here with their payment and allotment status.",
                    ctaTitle: "Explore funds"
                ) {
                    selectedTab = .discover
                }
            } else {
                VStack(spacing: 0) {
                    ForEach(Array(store.orders.enumerated()), id: \.element.id) { idx, order in
                        VStack(alignment: .leading, spacing: 6) {
                            HStack {
                                Text(order.orderType.rawValue.uppercased())
                                    .font(.caption2)
                                    .fontWeight(.bold)
                                    .foregroundStyle(order.orderType == .redeem ? CoinColor.warning : CoinColor.brandPrimary)
                                Spacer()
                                Text(order.status.rawValue)
                                    .font(.caption)
                                    .fontWeight(.semibold)
                                    .foregroundStyle(order.status == .failed ? CoinColor.loss : (order.status == .allotted ? CoinColor.profit : CoinColor.warning))
                            }
                            HStack {
                                Text(order.fundName)
                                    .font(.subheadline)
                                    .fontWeight(.semibold)
                                    .lineLimit(1)
                                Spacer()
                                MoneyText(order.amount, showPaise: false, font: .subheadline, weight: .bold)
                            }
                            if !order.settlementNote.isEmpty {
                                Text(order.settlementNote)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                        .padding(.horizontal, CoinSpacing.md)
                        .padding(.vertical, 12)

                        if idx < store.orders.count - 1 {
                            Divider().padding(.leading, CoinSpacing.md)
                        }
                    }
                }
            }
        }
    }
}

// MARK: - P2 Holding Detail & P4 ELSS Lock-In Tranches

struct HoldingDetailView: View {
    @Environment(PortfolioStore.self) private var store
    let holding: Holding

    @State private var showRedeemSheet: Bool = false
    @State private var showBuyMoreSheet: Bool = false

    private var fund: Fund? { store.fund(for: holding.fundID) }

    var body: some View {
        let current = store.currentValue(for: holding)
        let pnl = current - holding.investedAmount

        ScrollView {
            VStack(alignment: .leading, spacing: CoinSpacing.lg) {
                HStack(spacing: CoinSpacing.sm) {
                    FundLogoView(amcCode: holding.amcCode, brandHex: holding.amcBrandHex, size: 42)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(holding.fundName)
                            .font(.title3)
                            .fontWeight(.bold)
                        Text("Direct Growth, \(holding.categoryRaw)")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }

                VStack(spacing: 0) {
                    detailRow("Current value", FinancialMath.formatINR(current, showPaise: false))
                    Divider()
                    detailRow("Invested amount", FinancialMath.formatINR(holding.investedAmount, showPaise: false))
                    Divider()
                    detailRow("Total P&L", FinancialMath.formatINR(pnl, showPaise: false), color: pnl >= 0 ? CoinColor.profit : CoinColor.loss)
                    Divider()
                    detailRow("Units held", String(format: "%.3f", holding.units))
                    Divider()
                    detailRow("Average NAV", FinancialMath.formatNAV(holding.averageNAV))
                    if let f = fund {
                        Divider()
                        detailRow("Current NAV", FinancialMath.formatNAV(f.currentNAV))
                    }
                }
                .coinBorderedCard(cornerRadius: 14, padding: 14)

                if holding.isELSS && !holding.tranches.isEmpty {
                    VStack(alignment: .leading, spacing: CoinSpacing.sm) {
                        HStack {
                            Text("ELSS 3-year lock-in tranches")
                                .font(.headline)
                            Spacer()
                            Text("\(String(format: "%.1f", holding.redeemableUnits())) unlocked")
                                .font(.footnote)
                                .fontWeight(.semibold)
                                .foregroundStyle(CoinColor.profit)
                        }

                        ForEach(holding.tranches) { tranche in
                            let unlocked = tranche.isUnlocked()
                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text("Bought \(tranche.purchaseDate.formatted(.dateTime.day().month(.abbreviated).year()))")
                                        .font(.subheadline)
                                        .fontWeight(.medium)
                                    Text(unlocked ? "Unlocked and eligible to redeem" : "Unlocks \(tranche.unlockDate.formatted(.dateTime.day().month(.abbreviated).year()))")
                                        .font(.caption)
                                        .foregroundStyle(unlocked ? CoinColor.profit : CoinColor.warning)
                                }
                                Spacer()
                                Text("\(String(format: "%.2f", tranche.units)) u")
                                    .font(.subheadline)
                                    .fontWeight(.semibold)
                                    .monospacedDigit()
                            }
                            .coinBorderedCard(cornerRadius: 12, padding: 12)
                        }
                    }
                }
            }
            .padding(CoinSpacing.md)
        }
        .background(CoinColor.surfacePrimary)
        .navigationTitle("Holding details")
        .navigationBarTitleDisplayMode(.inline)
        .safeAreaInset(edge: .bottom) {
            HStack(spacing: CoinSpacing.sm) {
                CoinSecondaryButton("Redeem") { showRedeemSheet = true }
                if fund != nil {
                    CoinPrimaryButton("Buy more") { showBuyMoreSheet = true }
                }
            }
            .padding(.horizontal, CoinSpacing.md)
            .padding(.vertical, CoinSpacing.sm)
            .background(CoinColor.surfacePrimary)
            .overlay(alignment: .top) { Divider() }
        }
        .sheet(isPresented: $showRedeemSheet) { RedeemCDSLFlowView(holding: holding) }
        .sheet(isPresented: $showBuyMoreSheet) {
            if let fund { BuyOrderFlowView(fund: fund) }
        }
    }

    private func detailRow(_ label: String, _ value: String, color: Color = .primary) -> some View {
        HStack {
            Text(label)
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Spacer()
            Text(value)
                .font(.subheadline)
                .fontWeight(.semibold)
                .monospacedDigit()
                .foregroundStyle(color)
        }
        .padding(.vertical, 10)
    }
}

// MARK: - P5 / P6 / P7 Portfolio Analytics Sheet

private struct PortfolioAnalyticsSheet: View {
    @Environment(PortfolioStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    private var categorySlices: [(category: String, value: Double)] {
        var totals: [String: Double] = [:]
        for h in store.holdings {
            totals[h.categoryRaw, default: 0] += store.currentValue(for: h)
        }
        return totals.map { ($0.key, $0.value) }.sorted { $0.value > $1.value }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: CoinSpacing.lg) {
                    VStack(alignment: .leading, spacing: CoinSpacing.sm) {
                        Text("Asset allocation")
                            .font(.headline)
                        Chart(categorySlices, id: \.category) { slice in
                            SectorMark(
                                angle: .value("Value", slice.value),
                                innerRadius: .ratio(0.62),
                                angularInset: 2
                            )
                            .foregroundStyle(by: .value("Category", slice.category))
                            .cornerRadius(4)
                        }
                        .frame(height: 220)
                    }
                    .coinBorderedCard(cornerRadius: 14, padding: 16)

                    VStack(alignment: .leading, spacing: CoinSpacing.sm) {
                        Text("XIRR & Capital gains estimate")
                            .font(.headline)
                        HStack {
                            Text("Portfolio XIRR")
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                            Spacer()
                            Text(FinancialMath.formatSignedPercent(store.portfolioXIRR))
                                .font(.headline)
                                .monospacedDigit()
                                .foregroundStyle(CoinColor.profit)
                        }
                        Divider()
                        HStack {
                            Text("Unrealised gains")
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                            Spacer()
                            MoneyText(store.totalPnL, showPaise: false, signed: true, font: .subheadline, color: CoinColor.profit)
                        }
                        Text("Equity LTCG up to ₹1.25 lakh per financial year is exempt under Section 112A.")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                            .padding(.top, 4)
                    }
                    .coinBorderedCard(cornerRadius: 14, padding: 16)
                }
                .padding(CoinSpacing.md)
            }
            .background(CoinColor.surfacePrimary)
            .navigationTitle("Portfolio analytics")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { dismiss() } label: { Image(systemName: "xmark") }
                }
            }
        }
    }
}
