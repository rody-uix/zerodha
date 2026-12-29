import SwiftUI

/// 1:1 Figma H1 Home screen parity.
struct HomeView: View {
    @Environment(PortfolioStore.self) private var store
    @Binding var selectedTab: CoinTab

    @AppStorage("hidePortfolioBalance") private var hideBalance: Bool = false
    @State private var showCart: Bool = false
    @State private var showNotifications: Bool = false

    private var activeSIPs: [SIPPlan] {
        store.sipPlans.filter { $0.status == .active }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: CoinSpacing.lg) {
                // Figma H1 Greeting Header
                HStack(alignment: .center) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Hi, Aarav")
                            .font(.system(size: 26, weight: .bold))
                        Text("Welcome to Coin by Zerodha")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    HStack(spacing: 4) {
                        if !store.cartItems.isEmpty {
                            Button {
                                showCart = true
                            } label: {
                                Image(systemName: "cart.fill")
                                    .font(.system(size: 18, weight: .medium))
                                    .foregroundStyle(CoinColor.brandPrimary)
                                    .frame(width: 40, height: 40)
                            }
                            .accessibilityLabel("Cart")
                        }
                        Button {
                            selectedTab = .discover
                        } label: {
                            Image(systemName: "magnifyingglass")
                                .font(.system(size: 20, weight: .regular))
                                .foregroundStyle(.primary)
                                .frame(width: 40, height: 40)
                        }
                        .accessibilityLabel("Search funds")
                    }
                }
                .padding(.horizontal, CoinSpacing.md)
                .padding(.top, CoinSpacing.xs)

                if store.isSyncingLiveNAVs {
                    HStack(spacing: CoinSpacing.xs) {
                        ProgressView().controlSize(.small)
                        Text("Syncing latest NAVs from MFAPI.in")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                    .padding(.horizontal, CoinSpacing.md)
                }

                if store.holdings.isEmpty {
                    EmptyStateView(
                        illustrationName: "IllustDirectGrowth",
                        title: "Start investing in Direct funds",
                        message: "Buy straight from fund houses with zero commission. Units stay safely in your CDSL demat account.",
                        ctaTitle: "Explore funds"
                    ) {
                        selectedTab = .discover
                    }
                } else {
                    yourInvestmentsCard
                }

                // Single clean bordered Upcoming SIPs row (exact Figma H1)
                if !activeSIPs.isEmpty {
                    Button {
                        selectedTab = .investments
                    } label: {
                        HStack(spacing: CoinSpacing.sm) {
                            Image(systemName: "calendar")
                                .font(.system(size: 18))
                                .foregroundStyle(.primary)
                                .frame(width: 28)
                            VStack(alignment: .leading, spacing: 2) {
                                Text("\(activeSIPs.count) upcoming SIPs")
                                    .font(.subheadline)
                                    .fontWeight(.semibold)
                                    .foregroundStyle(.primary)
                                if let next = activeSIPs.first {
                                    Text("Next debit on \(next.nextDebitDate.formatted(.dateTime.day().month(.abbreviated)))")
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }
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
                }

                // Your holdings section (exact Figma H1)
                if !store.holdings.isEmpty {
                    VStack(alignment: .leading, spacing: CoinSpacing.xs) {
                        HStack {
                            Text("Your holdings")
                                .font(.headline)
                                .fontWeight(.bold)
                            Spacer()
                            Button("See all") {
                                selectedTab = .investments
                            }
                            .font(.subheadline)
                            .fontWeight(.medium)
                            .foregroundStyle(CoinColor.brandPrimary)
                        }
                        .padding(.horizontal, CoinSpacing.md)

                        VStack(spacing: 0) {
                            ForEach(Array(store.holdings.prefix(4).enumerated()), id: \.element.id) { index, holding in
                                NavigationLink {
                                    if let fund = store.fund(for: holding.fundID) {
                                        FundDetailView(fund: fund)
                                    } else {
                                        HoldingDetailView(holding: holding)
                                    }
                                } label: {
                                    homeHoldingRow(holding)
                                        .padding(.horizontal, CoinSpacing.md)
                                        .padding(.vertical, 12)
                                }
                                .buttonStyle(.plain)

                                if index < min(store.holdings.count, 4) - 1 {
                                    Divider()
                                        .padding(.leading, 68)
                                }
                            }
                        }
                    }
                }
            }
            .padding(.bottom, CoinSpacing.xl)
        }
        .background(CoinColor.surfacePrimary)
        .refreshable {
            await store.refreshLiveNAVs()
        }
        .toolbar(.hidden, for: .navigationBar)
        .sheet(isPresented: $showCart) {
            MultiFundCartView()
        }
        .sheet(isPresented: $showNotifications) {
            NotificationsInboxSheet()
        }
    }

    // MARK: - Exact Figma H1 "Your investments" White Bordered Card

    private var yourInvestmentsCard: some View {
        let dayPct = store.totalCurrentValue > 0 ? (store.totalDayChange / store.totalCurrentValue) * 100 : 0
        let pnlColor = store.totalPnL >= 0 ? CoinColor.profit : CoinColor.loss

        return VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("Your investments")
                    .font(.headline)
                    .fontWeight(.bold)
                Spacer()
                Button {
                    hideBalance.toggle()
                } label: {
                    Image(systemName: hideBalance ? "eye.slash" : "eye")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .frame(width: 32, height: 28, alignment: .trailing)
                }
            }

            VStack(alignment: .leading, spacing: 4) {
                Text("Profit and loss")
                    .font(.caption)
                    .foregroundStyle(.secondary)

                if hideBalance {
                    Text("₹ ••••••")
                        .font(.system(size: 30, weight: .bold))
                        .foregroundStyle(pnlColor)
                } else {
                    HStack(alignment: .firstTextBaseline, spacing: 6) {
                        MoneyText(
                            store.totalPnL,
                            showPaise: false,
                            signed: true,
                            font: .system(size: 30, weight: .bold),
                            weight: .bold,
                            color: pnlColor
                        )
                        Image(systemName: store.totalPnL >= 0 ? "arrow.up.right" : "arrow.down.right")
                            .font(.system(size: 16, weight: .semibold))
                            .foregroundStyle(.secondary)
                    }

                    Text("\(String(format: "%.2f", abs(store.totalPnLPercent)))% overall")
                        .font(.subheadline)
                        .fontWeight(.semibold)
                        .monospacedDigit()
                        .foregroundStyle(pnlColor)
                }
            }

            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 3) {
                    Text("Invested")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    if hideBalance {
                        Text("₹ •••••")
                            .font(.subheadline)
                            .fontWeight(.bold)
                    } else {
                        MoneyText(store.totalInvested, showPaise: false, font: .subheadline, weight: .bold)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)

                VStack(alignment: .leading, spacing: 3) {
                    Text("Current")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    if hideBalance {
                        Text("₹ •••••")
                            .font(.subheadline)
                            .fontWeight(.bold)
                    } else {
                        MoneyText(store.totalCurrentValue, showPaise: false, font: .subheadline, weight: .bold)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)

                VStack(alignment: .leading, spacing: 3) {
                    Text("XIRR")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    Text("\(String(format: "%.1f", store.portfolioXIRR))%")
                        .font(.subheadline)
                        .fontWeight(.bold)
                        .monospacedDigit()
                        .foregroundStyle(CoinColor.profit)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }

            HStack {
                Text("1-day change (CDSL Demat)")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                Spacer()
                if hideBalance {
                    Text("••••")
                        .font(.caption)
                        .fontWeight(.semibold)
                } else {
                    Text("\(FinancialMath.formatINR(store.totalDayChange, showPaise: false)) (\(FinancialMath.formatSignedPercent(dayPct)))")
                        .font(.caption)
                        .fontWeight(.semibold)
                        .monospacedDigit()
                        .foregroundStyle(store.totalDayChange >= 0 ? CoinColor.profit : CoinColor.loss)
                }
            }
            .padding(.top, 2)
        }
        .coinBorderedCard(cornerRadius: 16, padding: 18)
        .padding(.horizontal, CoinSpacing.md)
    }

    private func homeHoldingRow(_ holding: Holding) -> some View {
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
                Text("Direct Growth")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            Spacer(minLength: 8)

            VStack(alignment: .trailing, spacing: 3) {
                MoneyText(current, showPaise: false, font: .subheadline, weight: .semibold)
                MoneyText(
                    pnl,
                    showPaise: false,
                    signed: true,
                    font: .caption,
                    weight: .semibold,
                    color: pnl >= 0 ? CoinColor.profit : CoinColor.loss
                )
            }
        }
        .contentShape(Rectangle())
    }
}

// MARK: - Shared Fund Row (Discover & Watchlist)

struct FundListRow: View {
    let fund: Fund

    var body: some View {
        HStack(spacing: CoinSpacing.sm) {
            FundLogoView(amcCode: fund.amcCode, brandHex: fund.amcBrandHex, size: 40)

            VStack(alignment: .leading, spacing: 3) {
                Text(fund.name)
                    .font(.subheadline)
                    .fontWeight(.medium)
                    .foregroundStyle(.primary)
                    .lineLimit(1)

                Text("\(fund.subCategory), \(fund.categoryRaw)")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            Spacer(minLength: 8)

            VStack(alignment: .trailing, spacing: 3) {
                Text("\(String(format: "%.1f", fund.return3Y))%")
                    .font(.subheadline)
                    .fontWeight(.semibold)
                    .monospacedDigit()
                    .foregroundStyle(CoinColor.profit)
                Text("3Y return")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }
        }
        .contentShape(Rectangle())
    }
}

// MARK: - Notifications Inbox Sheet (H6–H7)

private struct NotificationsInboxSheet: View {
    @Environment(\.dismiss) private var dismiss
    @State private var notifications: [(id: String, title: String, body: String, time: String, symbol: String)] = [
        ("n1", "Upcoming SIP debit", "₹10,000 for Parag Parikh Flexi Cap Fund via HDFC Bank Autopay.", "2h ago", "calendar"),
        ("n2", "Direct plan savings", "You saved an estimated ₹2,840 in commissions this year with Direct plans.", "1d ago", "checkmark.shield"),
    ]

    var body: some View {
        NavigationStack {
            Group {
                if notifications.isEmpty {
                    EmptyStateView(
                        illustrationName: "IllustNoNotifications",
                        title: "No notifications yet",
                        message: "Order allotments, SIP reminders, and mandate updates will appear here."
                    )
                } else {
                    List {
                        ForEach(notifications, id: \.id) { item in
                            HStack(alignment: .top, spacing: CoinSpacing.sm) {
                                Image(systemName: item.symbol)
                                    .foregroundStyle(CoinColor.brandPrimary)
                                    .frame(width: 32, height: 32)
                                    .background(Circle().fill(CoinColor.brandSubtle))
                                VStack(alignment: .leading, spacing: 4) {
                                    HStack {
                                        Text(item.title)
                                            .font(.subheadline)
                                            .fontWeight(.semibold)
                                        Spacer()
                                        Text(item.time)
                                            .font(.caption)
                                            .foregroundStyle(.secondary)
                                    }
                                    Text(item.body)
                                        .font(.footnote)
                                        .foregroundStyle(.secondary)
                                }
                            }
                            .padding(.vertical, 4)
                        }
                    }
                    .listStyle(.plain)
                }
            }
            .navigationTitle("Notifications")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { dismiss() } label: { Image(systemName: "xmark") }
                }
            }
        }
    }
}
