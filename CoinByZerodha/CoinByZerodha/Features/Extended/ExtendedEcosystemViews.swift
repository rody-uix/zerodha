import SwiftUI

// MARK: - W1–W2 Watchlist

struct WatchlistView: View {
    @Environment(PortfolioStore.self) private var store

    private var savedFunds: [Fund] {
        store.funds.filter { store.watchlistIDs.contains($0.id) }
    }

    var body: some View {
        Group {
            if savedFunds.isEmpty {
                EmptyStateView(
                    illustrationName: "IllustEmptyWatchlist",
                    title: "Your watchlist is empty",
                    message: "Tap the star icon on any mutual fund to track its NAV and 3Y returns here."
                )
            } else {
                List {
                    ForEach(savedFunds) { fund in
                        NavigationLink {
                            FundDetailView(fund: fund)
                        } label: {
                            FundListRow(fund: fund)
                        }
                        .swipeActions(edge: .trailing) {
                            Button("Remove", role: .destructive) {
                                store.toggleWatchlist(fundID: fund.id)
                            }
                        }
                    }
                }
                .listStyle(.plain)
            }
        }
        .navigationTitle("Watchlist")
    }
}

// MARK: - N1–N5 Ongoing NFOs

private struct NFOItem: Identifiable {
    let id: String
    let name: String
    let amcCode: String
    let brandHex: String
    let category: String
    let closeDate: String
    let minAmount: Double
}

struct NFOExploreView: View {
    @State private var selectedNFO: NFOItem? = nil
    @State private var appliedIDs: Set<String> = []

    private let nfos: [NFOItem] = [
        NFOItem(id: "nfo1", name: "Zerodha Nifty 500 Momentum 50 Index", amcCode: "ZERODHA", brandHex: "#387ED1", category: "Index Direct Growth", closeDate: "Closes 12 Jan", minAmount: 100),
        NFOItem(id: "nfo2", name: "PPFAS Arbitrage Direct Plan", amcCode: "PPFAS", brandHex: "#1B6B50", category: "Hybrid Arbitrage", closeDate: "Closes 16 Jan", minAmount: 1000),
        NFOItem(id: "nfo3", name: "HDFC Manufacturing Sector Fund", amcCode: "HDFC", brandHex: "#004C8F", category: "Thematic Equity", closeDate: "Closes 20 Jan", minAmount: 500),
    ]

    var body: some View {
        List(nfos) { item in
            HStack(spacing: CoinSpacing.sm) {
                FundLogoView(amcCode: item.amcCode, brandHex: item.brandHex)
                VStack(alignment: .leading, spacing: 3) {
                    Text(item.name)
                        .font(.subheadline)
                        .fontWeight(.semibold)
                    Text("\(item.category) — \(item.closeDate)")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                Spacer()
                if appliedIDs.contains(item.id) {
                    Text("Applied")
                        .font(.caption)
                        .fontWeight(.semibold)
                        .foregroundStyle(CoinColor.profit)
                } else {
                    Button("Apply") {
                        selectedNFO = item
                    }
                    .font(.footnote)
                    .fontWeight(.semibold)
                    .foregroundStyle(CoinColor.brandPrimary)
                }
            }
            .padding(.vertical, 4)
        }
        .listStyle(.plain)
        .navigationTitle("Ongoing NFOs")
        .sheet(item: $selectedNFO) { item in
            VStack(spacing: CoinSpacing.lg) {
                Spacer()
                CoinIllustrationView("IllustDirectGrowth", size: 136)
                Text(item.name)
                    .font(.headline)
                    .multilineTextAlignment(.center)
                Text("NFO units are allotted at ₹10 face value after the offer closes (\(item.closeDate)). Minimum application: \(FinancialMath.formatINR(item.minAmount, showPaise: false)).")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Spacer()
                CoinPrimaryButton("Apply ₹5,000 via Coin UPI") {
                    appliedIDs.insert(item.id)
                    UINotificationFeedbackGenerator().notificationOccurred(.success)
                    selectedNFO = nil
                }
            }
            .padding(CoinSpacing.lg)
            .presentationDetents([.medium])
        }
    }
}

// MARK: - SW1–ST4 SWP & STP Plans

struct SWPSTPView: View {
    @Environment(PortfolioStore.self) private var store
    @State private var mode: String = "SWP"
    @State private var monthlyAmount: Double = 10_000
    @State private var createdSuccess: Bool = false

    var body: some View {
        Form {
            Section {
                Picker("Plan type", selection: $mode) {
                    Text("SWP (Withdraw)").tag("SWP")
                    Text("STP (Transfer)").tag("STP")
                }
                .pickerStyle(.segmented)
            }

            Section(mode == "SWP" ? "Systematic Withdrawal Plan" : "Systematic Transfer Plan") {
                Text(mode == "SWP"
                    ? "Withdraw a fixed monthly income directly to your bank account from your existing holdings."
                    : "Transfer a fixed amount every month from a Liquid/Debt fund into an Equity Direct fund.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)

                HStack {
                    Text("Monthly amount")
                    Spacer()
                    MoneyText(monthlyAmount, showPaise: false, font: .headline)
                }
                Slider(value: $monthlyAmount, in: 1_000...50_000, step: 1_000)

                if let firstHolding = store.holdings.first {
                    HStack {
                        Text("Source fund")
                            .foregroundStyle(.secondary)
                        Spacer()
                        Text(firstHolding.fundName)
                            .font(.footnote)
                            .lineLimit(1)
                    }
                }
            }

            if createdSuccess {
                Section {
                    HStack(spacing: CoinSpacing.xs) {
                        Image(systemName: "checkmark.circle.fill")
                            .foregroundStyle(CoinColor.profit)
                        Text("\(mode) plan scheduled for \(FinancialMath.formatINR(monthlyAmount, showPaise: false))/month.")
                            .font(.footnote)
                            .foregroundStyle(CoinColor.profit)
                    }
                }
            }
        }
        .navigationTitle("SWP & STP")
        .safeAreaInset(edge: .bottom) {
            CoinPrimaryButton("Activate \(mode) plan") {
                UINotificationFeedbackGenerator().notificationOccurred(.success)
                withAnimation(CoinMotion.spring) { createdSuccess = true }
            }
            .padding(CoinSpacing.md)
            .background(CoinColor.surfacePrimary)
        }
    }
}

// MARK: - X1–X2 NPS & Fixed Deposits

struct NPSAndFDView: View {
    @State private var section: String = "NPS"
    @State private var monthlyContribution: Double = 5_000
    @State private var years: Double = 20
    @State private var fdAmount: Double = 100_000
    @State private var fdYears: Double = 3

    var body: some View {
        ScrollView {
            VStack(spacing: CoinSpacing.lg) {
                Picker("Product", selection: $section) {
                    Text("NPS Retirement").tag("NPS")
                    Text("Fixed Deposits").tag("FD")
                }
                .pickerStyle(.segmented)

                if section == "NPS" {
                    let proj = FinancialMath.sipFutureValue(monthlyAmount: monthlyContribution, annualRatePercent: 10.5, years: Int(years))
                    VStack(spacing: CoinSpacing.md) {
                        CoinIllustrationView("IllustNPSRetirement", size: 140)
                        Text("National Pension System (Tier I & II)")
                            .font(.headline)
                        Text("Additional ₹50,000 tax deduction under Section 80CCD(1B) with ultra-low fund management fees.")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                            .multilineTextAlignment(.center)

                        VStack(alignment: .leading, spacing: CoinSpacing.sm) {
                            HStack {
                                Text("Monthly contribution")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                                Spacer()
                                MoneyText(monthlyContribution, showPaise: false, font: .headline)
                            }
                            Slider(value: $monthlyContribution, in: 1_000...50_000, step: 1_000)

                            HStack {
                                Text("Years to retirement")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                                Spacer()
                                Text("\(Int(years)) yrs")
                                    .font(.headline)
                                    .monospacedDigit()
                            }
                            Slider(value: $years, in: 5...35, step: 1)

                            Divider()
                            HStack {
                                Text("Estimated corpus (10.5% p.a.)")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                                Spacer()
                                MoneyText(proj.futureValue, showPaise: false, font: .title3, weight: .bold, color: CoinColor.profit)
                            }
                        }
                        .padding(CoinSpacing.md)
                        .background(RoundedRectangle(cornerRadius: CoinRadius.card).fill(CoinColor.surfaceSecondary))
                    }
                } else {
                    let fdProj = FinancialMath.lumpsumFutureValue(principal: fdAmount, annualRatePercent: 7.75, years: Int(fdYears))
                    VStack(alignment: .leading, spacing: CoinSpacing.md) {
                        Text("DICGC-insured Fixed Deposits")
                            .font(.headline)
                        Text("Earn up to 7.75% p.a. with Bajaj Finance, Shriram Finance, and Suryoday SFB.")
                            .font(.footnote)
                            .foregroundStyle(.secondary)

                        VStack(alignment: .leading, spacing: CoinSpacing.sm) {
                            HStack {
                                Text("Deposit amount")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                                Spacer()
                                MoneyText(fdAmount, showPaise: false, font: .headline)
                            }
                            Slider(value: $fdAmount, in: 10_000...1_000_000, step: 10_000)

                            HStack {
                                Text("Tenure")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                                Spacer()
                                Text("\(Int(fdYears)) years")
                                    .font(.headline)
                                    .monospacedDigit()
                            }
                            Slider(value: $fdYears, in: 1...5, step: 1)

                            Divider()
                            HStack {
                                Text("Maturity value at 7.75% p.a.")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                                Spacer()
                                MoneyText(fdProj.futureValue, showPaise: false, font: .title3, weight: .bold, color: CoinColor.profit)
                            }
                        }
                        .padding(CoinSpacing.md)
                        .background(RoundedRectangle(cornerRadius: CoinRadius.card).fill(CoinColor.surfaceSecondary))
                    }
                }
            }
            .padding(CoinSpacing.md)
        }
        .background(CoinColor.surfacePrimary)
        .navigationTitle("NPS & Fixed Deposits")
    }
}

// MARK: - EQ1–EQ3 & BD1 Direct Stocks & Sovereign Govt Bonds

private struct SecurityQuote: Identifiable {
    let id: String
    let symbol: String
    let name: String
    let price: Double
    let changePercent: Double
    let isBond: Bool
    let yieldText: String
}

struct StocksAndBondsView: View {
    @State private var selectedQuote: SecurityQuote? = nil
    @State private var orderConfirmation: String? = nil

    private let items: [SecurityQuote] = [
        SecurityQuote(id: "eq1", symbol: "RELIANCE", name: "Reliance Industries Ltd (NSE)", price: 1284.50, changePercent: 1.42, isBond: false, yieldText: "Delivery Equity"),
        SecurityQuote(id: "eq2", symbol: "HDFCBANK", name: "HDFC Bank Ltd (NSE)", price: 1762.10, changePercent: 0.86, isBond: false, yieldText: "Delivery Equity"),
        SecurityQuote(id: "eq3", symbol: "TCS", name: "Tata Consultancy Services (NSE)", price: 4128.00, changePercent: -0.34, isBond: false, yieldText: "Delivery Equity"),
        SecurityQuote(id: "bd1", symbol: "TBILL91D", name: "91-Day RBI Treasury Bill", price: 98.38, changePercent: 0.0, isBond: true, yieldText: "Indicative Yield 6.62%"),
        SecurityQuote(id: "bd2", symbol: "GOI2034", name: "7.10% GOI Sovereign Bond 2034", price: 101.20, changePercent: 0.0, isBond: true, yieldText: "Indicative Yield 6.92%"),
    ]

    var body: some View {
        List {
            Section {
                HStack(spacing: CoinSpacing.md) {
                    CoinIllustrationView("IllustGovtBonds", size: 72)
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Zero-friction Stocks & RBI G-Secs")
                            .font(.subheadline)
                            .fontWeight(.semibold)
                        Text("Held directly in your CDSL demat account with zero brokerage on equity delivery and RBI bonds.")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
                .padding(.vertical, 4)
            }

            Section("Direct Equities & Sovereign Bonds") {
                ForEach(items) { item in
                    Button {
                        selectedQuote = item
                    } label: {
                        HStack {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(item.symbol)
                                    .font(.subheadline)
                                    .fontWeight(.bold)
                                    .foregroundStyle(.primary)
                                Text(item.name)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                            Spacer()
                            VStack(alignment: .trailing, spacing: 3) {
                                MoneyText(item.price, font: .subheadline, weight: .semibold)
                                Text(item.isBond ? item.yieldText : FinancialMath.formatSignedPercent(item.changePercent))
                                    .font(.caption)
                                    .monospacedDigit()
                                    .foregroundStyle(item.isBond ? CoinColor.brandPrimary : (item.changePercent >= 0 ? CoinColor.profit : CoinColor.loss))
                            }
                        }
                    }
                    .buttonStyle(.plain)
                }
            }

            if let orderConfirmation {
                Section {
                    HStack(spacing: CoinSpacing.xs) {
                        Image(systemName: "checkmark.circle.fill")
                            .foregroundStyle(CoinColor.profit)
                        Text(orderConfirmation)
                            .font(.footnote)
                            .foregroundStyle(CoinColor.profit)
                    }
                }
            }
        }
        .listStyle(.insetGrouped)
        .navigationTitle("Stocks & Govt Bonds")
        .sheet(item: $selectedQuote) { quote in
            VStack(alignment: .leading, spacing: CoinSpacing.lg) {
                Text(quote.name)
                    .font(.title3)
                    .fontWeight(.bold)
                HStack {
                    Text(quote.isBond ? "Indicative price" : "NSE Last Traded Price")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                    Spacer()
                    MoneyText(quote.price, font: .title3, weight: .bold)
                }
                Text(quote.isBond
                    ? "Non-competitive RBI Retail Direct bid. Minimum bid ₹10,000 in multiples of ₹10,000."
                    : "CNC Delivery order with ₹0 brokerage. Shares credit directly to your CDSL demat account.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                Spacer()
                HStack(spacing: CoinSpacing.sm) {
                    if !quote.isBond {
                        CoinSecondaryButton("Sell") {
                            orderConfirmation = "Sell order placed for \(quote.symbol) (CNC Delivery)."
                            UINotificationFeedbackGenerator().notificationOccurred(.success)
                            selectedQuote = nil
                        }
                    }
                    CoinPrimaryButton(quote.isBond ? "Place RBI Bid" : "Buy") {
                        orderConfirmation = "\(quote.isBond ? "RBI Bid" : "Buy order") placed for \(quote.symbol)."
                        UINotificationFeedbackGenerator().notificationOccurred(.success)
                        selectedQuote = nil
                    }
                }
            }
            .padding(CoinSpacing.lg)
            .presentationDetents([.height(290)])
        }
    }
}
