import SwiftUI

struct CreateSIPFlowView: View {
    @Environment(PortfolioStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    let fund: Fund

    @State private var amountText: String = "5000"
    @State private var frequency: SIPFrequency = .monthly
    @State private var debitDay: Int = 5
    @State private var stepUpEnabled: Bool = true
    @State private var stepUpPercent: Double = 10
    @State private var includeInitialInvestment: Bool = false
    @State private var isAMCSIP: Bool = false
    @State private var selectedMandateID: String = ""
    @State private var showAMCExplainer: Bool = false
    @State private var validationError: String? = nil
    @State private var scheduledPlan: SIPPlan? = nil

    private var numericAmount: Double {
        Double(amountText.filter(\.isNumber)) ?? 0
    }

    var body: some View {
        NavigationStack {
            if let plan = scheduledPlan {
                VStack(spacing: CoinSpacing.lg) {
                    Spacer()
                    CoinIllustrationView("IllustSIPStepUp", size: 156)
                    VStack(spacing: CoinSpacing.xs) {
                        Text("SIP scheduled")
                            .font(.title2)
                            .fontWeight(.bold)
                        Text("\(FinancialMath.formatINR(plan.amount, showPaise: false)) \(plan.frequency.rawValue.lowercased()) on day \(plan.debitDay) in \(plan.fundName).")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .multilineTextAlignment(.center)
                        if plan.stepUpEnabled {
                            Text("Annual Step-Up enabled at +\(Int(plan.stepUpPercent))% every year.")
                                .font(.footnote)
                                .foregroundStyle(CoinColor.profit)
                                .padding(.top, 2)
                        }
                    }
                    .padding(.horizontal, CoinSpacing.lg)
                    Spacer()
                    CoinPrimaryButton("Done") { dismiss() }
                }
                .padding(CoinSpacing.md)
                .navigationTitle("SIP confirmed")
                .navigationBarTitleDisplayMode(.inline)
            } else {
                Form {
                    Section {
                        HStack(spacing: CoinSpacing.sm) {
                            FundLogoView(amcCode: fund.amcCode, brandHex: fund.amcBrandHex, size: 36)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(fund.name)
                                    .font(.subheadline)
                                    .fontWeight(.semibold)
                                Text("Min SIP \(FinancialMath.formatINR(fund.minSIP, showPaise: false))")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }

                    Section("Instalment amount") {
                        HStack {
                            Text("₹")
                                .font(.title2)
                                .fontWeight(.bold)
                                .foregroundStyle(.secondary)
                            TextField("5000", text: $amountText)
                                .keyboardType(.numberPad)
                                .font(.title2)
                                .fontWeight(.bold)
                                .monospacedDigit()
                        }
                        if let validationError {
                            Text(validationError)
                                .font(.footnote)
                                .foregroundStyle(CoinColor.loss)
                        }
                    }

                    Section("Schedule") {
                        Picker("Frequency", selection: $frequency) {
                            ForEach(SIPFrequency.allCases) { freq in
                                Text(freq.rawValue).tag(freq)
                            }
                        }

                        Picker("Debit date", selection: $debitDay) {
                            ForEach(1...28, id: \.self) { day in
                                Text("Day \(day) of month").tag(day)
                            }
                        }

                        Toggle("Pay first instalment today", isOn: $includeInitialInvestment)
                    }

                    Section {
                        Toggle("Annual Step-Up SIP", isOn: $stepUpEnabled)
                        if stepUpEnabled {
                            Stepper("Increase by \(Int(stepUpPercent))% yearly", value: $stepUpPercent, in: 5...50, step: 5)
                                .monospacedDigit()
                        }
                    } header: {
                        Text("Grow your SIP automatically")
                    } footer: {
                        let proj = FinancialMath.sipFutureValue(
                            monthlyAmount: max(500, numericAmount),
                            annualRatePercent: max(10, fund.return5Y),
                            years: 10,
                            annualStepUpPercent: stepUpEnabled ? stepUpPercent : 0
                        )
                        Text("10-year projection: \(FinancialMath.formatINR(proj.futureValue, showPaise: false))")
                    }

                    Section("Autopay & SIP type") {
                        if !store.mandates.isEmpty {
                            Picker("UPI Mandate", selection: $selectedMandateID) {
                                ForEach(store.mandates) { mandate in
                                    Text("\(mandate.bankName) (\(mandate.accountLast4))").tag(mandate.id)
                                }
                            }
                        }
                        Toggle("AMC SIP mode", isOn: $isAMCSIP)
                        Button("Coin SIP vs AMC SIP — what is the difference?") {
                            showAMCExplainer = true
                        }
                        .font(.footnote)
                    }
                }
                .navigationTitle("Create SIP")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .topBarTrailing) {
                        Button { dismiss() } label: { Image(systemName: "xmark") }
                    }
                }
                .safeAreaInset(edge: .bottom) {
                    VStack(spacing: 0) {
                        Divider()
                        CoinPrimaryButton("Create SIP") {
                            submitSIP()
                        }
                        .padding(CoinSpacing.md)
                    }
                    .background(CoinColor.surfacePrimary)
                }
                .sheet(isPresented: $showAMCExplainer) {
                    VStack(alignment: .leading, spacing: CoinSpacing.md) {
                        Text("Coin SIP vs AMC SIP")
                            .font(.title3)
                            .fontWeight(.bold)
                        Text("Coin SIPs give you full flexibility to pause, skip an instalment, edit dates, or step up amounts anytime with zero paperwork.")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                        Text("AMC SIPs are registered directly with the fund house and cannot be modified or paused once active, though some schemes accept only AMC SIPs.")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                        Spacer()
                        CoinPrimaryButton("Got it") { showAMCExplainer = false }
                    }
                    .padding(CoinSpacing.lg)
                    .presentationDetents([.medium])
                }
                .onAppear {
                    amountText = "\(Int(max(fund.minSIP, 5000)))"
                    selectedMandateID = store.mandates.first?.id ?? ""
                }
            }
        }
    }

    private func submitSIP() {
        do {
            let plan = try store.createSIP(
                fund: fund,
                amount: numericAmount,
                frequency: frequency,
                debitDay: debitDay,
                stepUpEnabled: stepUpEnabled,
                stepUpPercent: stepUpPercent,
                mandateID: selectedMandateID.isEmpty ? nil : selectedMandateID,
                isAMCSIP: isAMCSIP
            )
            if includeInitialInvestment {
                _ = try? store.placeBuyOrder(fund: fund, amount: numericAmount, paymentMethod: .coinUPI)
            }
            UINotificationFeedbackGenerator().notificationOccurred(.success)
            withAnimation(CoinMotion.spring) {
                scheduledPlan = plan
            }
        } catch {
            validationError = error.localizedDescription
            UINotificationFeedbackGenerator().notificationOccurred(.error)
        }
    }
}
