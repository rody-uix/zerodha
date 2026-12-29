import SwiftUI

/// 1:1 Figma A1 Account parity (clean white flat rows, no heavy gray insetGrouped boxes).
struct AccountView: View {
    @Environment(PortfolioStore.self) private var store

    @AppStorage("preferredAppearance") private var preferredAppearanceRaw: String = "light"
    @AppStorage("isAppLockEnabled") private var isAppLockEnabled: Bool = false
    @AppStorage("hidePortfolioBalance") private var hideBalance: Bool = false
    @AppStorage("hasOnboarded") private var hasOnboarded: Bool = true
    @AppStorage("hasSeenTour") private var hasSeenTour: Bool = true

    @State private var showAppearanceSheet: Bool = false
    @State private var showDemoSheet: Bool = false

    private var pendingCount: Int {
        store.orders.filter { $0.status == .pendingPayment || $0.status == .processing }.count
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: CoinSpacing.lg) {
                // Exact Figma A1 Profile Header
                HStack(spacing: 14) {
                    ZStack {
                        Circle()
                            .fill(CoinColor.surfaceSecondary)
                            .frame(width: 52, height: 52)
                        Image(systemName: "person")
                            .font(.title3)
                            .foregroundStyle(.primary)
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Aarav Mehta")
                            .font(.title3)
                            .fontWeight(.bold)
                        Text("User ID AB1234")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                }
                .padding(.horizontal, CoinSpacing.md)
                .padding(.top, CoinSpacing.sm)

                // Payments Section (Exact Figma A1)
                sectionHeader("Payments")
                VStack(spacing: 0) {
                    NavigationLink {
                        MultiFundCartView()
                    } label: {
                        accountRow(
                            symbol: "indianrupeesign",
                            title: "Pending payments & Cart",
                            subtitle: "\(pendingCount + store.cartItems.count) waiting"
                        )
                    }
                    .buttonStyle(.plain)

                    NavigationLink {
                        MandatesListView()
                    } label: {
                        accountRow(
                            symbol: "building.columns",
                            title: "Mandates",
                            subtitle: "\(store.mandates.count) active"
                        )
                    }
                    .buttonStyle(.plain)

                    NavigationLink {
                        LinkedBanksInfoView()
                    } label: {
                        accountRow(
                            symbol: "person.text.rectangle",
                            title: "Linked bank accounts",
                            subtitle: "HDFC Bank ending 4821"
                        )
                    }
                    .buttonStyle(.plain)
                }

                // Reports Section (Exact Figma A1)
                sectionHeader("Reports")
                NavigationLink {
                    TaxSummaryView()
                } label: {
                    accountRow(
                        symbol: "doc.text",
                        title: "Tax and capital gains",
                        subtitle: "Opens Console summary"
                    )
                }
                .buttonStyle(.plain)

                // App Section (Exact Figma A1)
                sectionHeader("App")
                VStack(spacing: 0) {
                    Button {
                        showAppearanceSheet = true
                    } label: {
                        accountRow(
                            symbol: "moon",
                            title: "Appearance",
                            subtitle: "Light, Dark or System"
                        )
                    }
                    .buttonStyle(.plain)

                    NavigationLink {
                        SecurityPreferencesView(isAppLockEnabled: $isAppLockEnabled, hideBalance: $hideBalance)
                    } label: {
                        accountRow(
                            symbol: "bell",
                            title: "Alerts & Security",
                            subtitle: isAppLockEnabled ? "\(BiometricAuthService.biometryDisplayName) enabled" : "SIP reminders & lock"
                        )
                    }
                    .buttonStyle(.plain)

                    Button {
                        showDemoSheet = true
                    } label: {
                        accountRow(
                            symbol: "info.circle",
                            title: "Help and app tour",
                            subtitle: "Replay tour, sync live MFAPI NAVs"
                        )
                    }
                    .buttonStyle(.plain)
                }

                // Extended Ecosystem (Phase 6)
                sectionHeader("Invest More")
                VStack(spacing: 0) {
                    NavigationLink { WatchlistView() } label: {
                        accountRow(symbol: "bookmark", title: "Watchlist", subtitle: "\(store.watchlistIDs.count) saved funds")
                    }
                    .buttonStyle(.plain)

                    NavigationLink { NFOExploreView() } label: {
                        accountRow(symbol: "target", title: "Ongoing NFOs", subtitle: "New fund offers")
                    }
                    .buttonStyle(.plain)

                    NavigationLink { SWPSTPView() } label: {
                        accountRow(symbol: "arrow.left.arrow.right", title: "SWP & STP", subtitle: "Systematic withdrawal and transfer")
                    }
                    .buttonStyle(.plain)

                    NavigationLink { NPSAndFDView() } label: {
                        accountRow(symbol: "shield", title: "NPS & Fixed Deposits", subtitle: "Retirement & DICGC deposits")
                    }
                    .buttonStyle(.plain)

                    NavigationLink { StocksAndBondsView() } label: {
                        accountRow(symbol: "chart.line.uptrend.xyaxis", title: "Stocks & Govt Bonds", subtitle: "NSE delivery & RBI T-Bills")
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(.bottom, CoinSpacing.xl)
        }
        .background(CoinColor.surfacePrimary)
        .toolbar(.hidden, for: .navigationBar)
        .sheet(isPresented: $showAppearanceSheet) {
            VStack(alignment: .leading, spacing: CoinSpacing.lg) {
                Text("Appearance")
                    .font(.title3)
                    .fontWeight(.bold)
                Picker("Theme", selection: $preferredAppearanceRaw) {
                    Text("Light").tag("light")
                    Text("Dark").tag("dark")
                    Text("System").tag("system")
                }
                .pickerStyle(.segmented)
                Spacer()
                CoinPrimaryButton("Done") { showAppearanceSheet = false }
            }
            .padding(CoinSpacing.lg)
            .presentationDetents([.height(220)])
        }
        .sheet(isPresented: $showDemoSheet) {
            NavigationStack {
                List {
                    Section("Live Market Data (Zero-Cost)") {
                        Button("Sync live NAVs from MFAPI.in") {
                            Task { await store.refreshLiveNAVs() }
                            showDemoSheet = false
                        }
                    }
                    Section("Tour & Demo States") {
                        Button("Replay Guided Tour") {
                            showDemoSheet = false
                            hasSeenTour = false
                        }
                        Button("Replay Onboarding & Login") {
                            showDemoSheet = false
                            hasSeenTour = false
                            hasOnboarded = false
                        }
                        Button("Reset to Populated Portfolio") {
                            store.resetDemoData(populated: true)
                            showDemoSheet = false
                        }
                        Button("Switch to Empty First-Run State", role: .destructive) {
                            store.resetDemoData(populated: false)
                            showDemoSheet = false
                        }
                    }
                }
                .navigationTitle("Help & App Tour")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .topBarTrailing) {
                        Button { showDemoSheet = false } label: { Image(systemName: "xmark") }
                    }
                }
            }
            .presentationDetents([.medium])
        }
    }

    private func sectionHeader(_ title: String) -> some View {
        Text(title)
            .font(.footnote)
            .fontWeight(.semibold)
            .foregroundStyle(.secondary)
            .padding(.horizontal, CoinSpacing.md)
            .padding(.top, 4)
    }

    private func accountRow(symbol: String, title: String, subtitle: String?) -> some View {
        HStack(spacing: 14) {
            Image(systemName: symbol)
                .font(.system(size: 18))
                .foregroundStyle(.primary)
                .frame(width: 28, alignment: .center)

            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.body)
                    .foregroundStyle(.primary)
                if let subtitle, !subtitle.isEmpty {
                    Text(subtitle)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }

            Spacer()

            Image(systemName: "chevron.right")
                .font(.footnote)
                .foregroundStyle(.secondary)
        }
        .padding(.horizontal, CoinSpacing.md)
        .padding(.vertical, 13)
        .contentShape(Rectangle())
    }
}

private struct LinkedBanksInfoView: View {
    var body: some View {
        List {
            Section("Primary Bank Account") {
                VStack(alignment: .leading, spacing: 4) {
                    Text("HDFC Bank")
                        .font(.headline)
                    Text("Account ending 4821 — IFSC HDFC0000142")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    Text("Verified for IMPS, NEFT & UPI Autopay")
                        .font(.caption)
                        .foregroundStyle(CoinColor.profit)
                }
                .padding(.vertical, 4)
            }
        }
        .navigationTitle("Linked bank accounts")
    }
}

private struct TaxSummaryView: View {
    @Environment(PortfolioStore.self) private var store

    var body: some View {
        List {
            Section("FY 2026-27 Estimate") {
                HStack {
                    Text("Unrealised Equity Gains")
                    Spacer()
                    MoneyText(store.totalPnL, showPaise: false, signed: true, color: CoinColor.profit)
                }
                HStack {
                    Text("Section 112A LTCG Exemption")
                    Spacer()
                    Text("₹1,25,000 / yr")
                        .monospacedDigit()
                        .foregroundStyle(.secondary)
                }
            }
        }
        .navigationTitle("Tax & capital gains")
    }
}

private struct SecurityPreferencesView: View {
    @Binding var isAppLockEnabled: Bool
    @Binding var hideBalance: Bool
    @AppStorage("sipAlertsEnabled") private var sipAlertsEnabled: Bool = true

    var body: some View {
        Form {
            Section("Security") {
                Toggle("Lock Coin with \(BiometricAuthService.biometryDisplayName)", isOn: $isAppLockEnabled)
                Toggle("Hide portfolio balances", isOn: $hideBalance)
            }
            Section("Alerts") {
                Toggle("Upcoming SIP & NAV reminders", isOn: $sipAlertsEnabled)
            }
        }
        .navigationTitle("Alerts & Security")
    }
}

// MARK: - M1–M8 Mandates Management

struct MandatesListView: View {
    @Environment(PortfolioStore.self) private var store
    @State private var showCreateSheet: Bool = false

    var body: some View {
        List {
            if store.mandates.isEmpty {
                EmptyStateView(
                    illustrationName: "IllustMandateAutopay",
                    title: "No active UPI mandates",
                    message: "Create a one-time UPI Autopay mandate so your monthly SIPs debit automatically on time.",
                    ctaTitle: "Create mandate"
                ) {
                    showCreateSheet = true
                }
                .listRowSeparator(.hidden)
            } else {
                ForEach(store.mandates) { mandate in
                    VStack(alignment: .leading, spacing: 6) {
                        HStack {
                            Text(mandate.bankName)
                                .font(.headline)
                            Spacer()
                            Text(mandate.status.rawValue)
                                .font(.caption)
                                .fontWeight(.semibold)
                                .foregroundStyle(CoinColor.profit)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(Capsule().fill(CoinColor.profit.opacity(0.12)))
                        }
                        Text("A/c ending \(mandate.accountLast4) — \(mandate.upiHandle)")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        Text("Limit up to \(FinancialMath.formatINR(mandate.maxLimit, showPaise: false)) per debit")
                            .font(.caption)
                            .monospacedDigit()
                            .foregroundStyle(.secondary)
                    }
                    .padding(.vertical, 4)
                }
            }
        }
        .listStyle(.plain)
        .navigationTitle("Mandates")
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { showCreateSheet = true } label: { Image(systemName: "plus") }
            }
        }
        .sheet(isPresented: $showCreateSheet) { CreateMandateSheet() }
    }
}

private struct CreateMandateSheet: View {
    @Environment(\.dismiss) private var dismiss
    @State private var bankName = "HDFC Bank"
    @State private var upiHandle = "aarav@okhdfcbank"
    @State private var maxLimit: Double = 100_000
    @State private var approved = false

    var body: some View {
        NavigationStack {
            if approved {
                VStack(spacing: CoinSpacing.lg) {
                    Spacer()
                    CoinIllustrationView("IllustMandateAutopay", size: 150)
                    Text("UPI Mandate approved")
                        .font(.title2)
                        .fontWeight(.bold)
                    Text("Your \(bankName) autopay mandate up to \(FinancialMath.formatINR(maxLimit, showPaise: false)) is active for Coin SIPs.")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                        .multilineTextAlignment(.center)
                    Spacer()
                    CoinPrimaryButton("Done") { dismiss() }
                }
                .padding(CoinSpacing.md)
            } else {
                Form {
                    Section("Bank & UPI details") {
                        TextField("Bank name", text: $bankName)
                        TextField("UPI ID", text: $upiHandle)
                            .autocorrectionDisabled()
                            .textInputAutocapitalization(.never)
                    }
                    Section("Maximum limit: \(FinancialMath.formatINR(maxLimit, showPaise: false))") {
                        Slider(value: $maxLimit, in: 15_000...100_000, step: 5_000)
                    }
                }
                .navigationTitle("Create UPI Mandate")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .topBarTrailing) {
                        Button { dismiss() } label: { Image(systemName: "xmark") }
                    }
                }
                .safeAreaInset(edge: .bottom) {
                    CoinPrimaryButton("Approve in UPI app") {
                        UINotificationFeedbackGenerator().notificationOccurred(.success)
                        withAnimation(CoinMotion.spring) { approved = true }
                    }
                    .padding(CoinSpacing.md)
                }
            }
        }
        .presentationDetents([.medium])
    }
}
