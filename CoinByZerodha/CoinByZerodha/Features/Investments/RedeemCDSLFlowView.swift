import SwiftUI

private enum RedeemStep {
    case input
    case cdslAuth
    case submitted(OrderRecord)
}

struct RedeemCDSLFlowView: View {
    @Environment(PortfolioStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    let holding: Holding

    @State private var step: RedeemStep = .input
    @State private var unitsText: String = ""
    @State private var cdslOTP: String = ""
    @State private var errorMessage: String? = nil
    @State private var showDDPIExplainer: Bool = false

    private var currentNAV: Double {
        store.fund(for: holding.fundID)?.currentNAV ?? holding.averageNAV
    }

    private var redeemableUnits: Double {
        holding.redeemableUnits()
    }

    private var requestedUnits: Double {
        Double(unitsText.filter { $0.isNumber || $0 == "." }) ?? 0
    }

    var body: some View {
        NavigationStack {
            Group {
                switch step {
                case .input: inputStep
                case .cdslAuth: cdslAuthStep
                case .submitted(let order): submittedStep(order)
                }
            }
            .background(CoinColor.surfacePrimary)
            .navigationTitle(title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { dismiss() } label: { Image(systemName: "xmark") }
                }
            }
            .sheet(isPresented: $showDDPIExplainer) {
                VStack(alignment: .leading, spacing: CoinSpacing.md) {
                    Text("What is CDSL DDPI?")
                        .font(.title3)
                        .fontWeight(.bold)
                    Text("Demat Debit and Pledge Instruction (DDPI) is an optional SEBI facility that lets you redeem demat holdings without entering a CDSL TPIN and OTP every time.")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                    Text("Without DDPI, Coin protects your units by requiring CDSL OTP authorisation before any sale or redemption.")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                    Spacer()
                    CoinPrimaryButton("Got it") { showDDPIExplainer = false }
                }
                .padding(CoinSpacing.lg)
                .presentationDetents([.medium])
            }
            .onAppear {
                unitsText = String(format: "%.2f", min(redeemableUnits, max(10, redeemableUnits * 0.25)))
            }
        }
    }

    private var title: String {
        switch step {
        case .input: return "Redeem units"
        case .cdslAuth: return "Authorise sale"
        case .submitted: return "Redemption submitted"
        }
    }

    // MARK: - R1 Redeem Input

    private var inputStep: some View {
        VStack(alignment: .leading, spacing: CoinSpacing.lg) {
            VStack(alignment: .leading, spacing: 4) {
                Text(holding.fundName)
                    .font(.headline)
                Text("Available to redeem: \(String(format: "%.2f", redeemableUnits)) unlocked units")
                    .font(.footnote)
                    .monospacedDigit()
                    .foregroundStyle(.secondary)
            }

            VStack(alignment: .leading, spacing: CoinSpacing.xs) {
                Text("Units to redeem")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                TextField("0.00", text: $unitsText)
                    .keyboardType(.decimalPad)
                    .font(.title)
                    .fontWeight(.bold)
                    .monospacedDigit()
                    .padding(CoinSpacing.md)
                    .background(RoundedRectangle(cornerRadius: CoinRadius.input).fill(CoinColor.surfaceSecondary))
                    .onChange(of: unitsText) { _, _ in errorMessage = nil }

                HStack {
                    Text("Estimated payout: \(FinancialMath.formatINR(requestedUnits * currentNAV, showPaise: false))")
                        .font(.caption)
                        .monospacedDigit()
                        .foregroundStyle(.secondary)
                    Spacer()
                    Button("Redeem all") {
                        unitsText = String(format: "%.2f", redeemableUnits)
                    }
                    .font(.caption)
                    .fontWeight(.semibold)
                    .foregroundStyle(CoinColor.brandPrimary)
                }
            }

            if let errorMessage {
                HStack(spacing: CoinSpacing.xs) {
                    Image(systemName: "exclamationmark.circle.fill")
                        .foregroundStyle(CoinColor.loss)
                    Text(errorMessage)
                        .font(.footnote)
                        .foregroundStyle(CoinColor.loss)
                }
            }

            HStack(alignment: .top, spacing: CoinSpacing.sm) {
                Image(systemName: "building.columns")
                    .foregroundStyle(CoinColor.brandPrimary)
                Text("Proceeds are credited directly to your primary bank account (HDFC Bank ending 4821) within T+2 business days.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
            .padding(CoinSpacing.md)
            .background(RoundedRectangle(cornerRadius: CoinRadius.card).fill(CoinColor.surfaceSecondary))

            Spacer()

            CoinPrimaryButton("Continue to CDSL") {
                do {
                    try OrderExecutionEngine.validateRedemption(
                        requestedUnits: requestedUnits,
                        redeemableUnits: redeemableUnits
                    )
                    withAnimation(CoinMotion.spring) { step = .cdslAuth }
                } catch {
                    errorMessage = error.localizedDescription
                    UINotificationFeedbackGenerator().notificationOccurred(.error)
                }
            }
        }
        .padding(CoinSpacing.md)
    }

    // MARK: - R3 / R4 CDSL Authorization

    private var cdslAuthStep: some View {
        VStack(alignment: .leading, spacing: CoinSpacing.lg) {
            CoinIllustrationView("IllustCDSLSecurity", size: 68)

            VStack(alignment: .leading, spacing: 4) {
                Text("Authorise these units")
                    .font(.title2)
                    .fontWeight(.bold)
                Text("CDSL needs your 6-digit OTP before demat units can be redeemed.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }

            HStack(alignment: .top, spacing: CoinSpacing.sm) {
                Image(systemName: "checkmark.shield")
                    .foregroundStyle(CoinColor.brandPrimary)
                Text("This verification is run by CDSL, not Coin. Always confirm you are authorising on cdslindia.com.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
            .padding(CoinSpacing.md)
            .background(RoundedRectangle(cornerRadius: CoinRadius.card).fill(CoinColor.surfaceSecondary))

            VStack(alignment: .leading, spacing: CoinSpacing.xs) {
                Text("CDSL 6-digit OTP")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                TextField("Enter 6-digit OTP", text: $cdslOTP)
                    .keyboardType(.numberPad)
                    .font(.title3)
                    .fontWeight(.semibold)
                    .monospacedDigit()
                    .padding(CoinSpacing.md)
                    .background(RoundedRectangle(cornerRadius: CoinRadius.input).fill(CoinColor.surfaceSecondary))
                    .onChange(of: cdslOTP) { _, val in
                        cdslOTP = String(val.filter(\.isNumber).prefix(6))
                        errorMessage = nil
                    }

                HStack {
                    Button("Autofill demo OTP (654321)") {
                        cdslOTP = "654321"
                    }
                    .font(.footnote)
                    .foregroundStyle(CoinColor.brandPrimary)
                    Spacer()
                    Button("About DDPI") {
                        showDDPIExplainer = true
                    }
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                }
            }

            if let errorMessage {
                Text(errorMessage)
                    .font(.footnote)
                    .foregroundStyle(CoinColor.loss)
            }

            Spacer()

            CoinPrimaryButton("Authorise & redeem", isDisabled: cdslOTP.count < 6) {
                do {
                    let order = try store.redeemHolding(holding, unitsToRedeem: requestedUnits, cdslOTP: cdslOTP)
                    UINotificationFeedbackGenerator().notificationOccurred(.success)
                    withAnimation(CoinMotion.spring) { step = .submitted(order) }
                } catch {
                    errorMessage = error.localizedDescription
                    UINotificationFeedbackGenerator().notificationOccurred(.error)
                }
            }
        }
        .padding(CoinSpacing.md)
    }

    // MARK: - R5b Settlement Timeline

    private func submittedStep(_ order: OrderRecord) -> some View {
        VStack(spacing: CoinSpacing.lg) {
            Spacer()
            CoinIllustrationView("IllustOrderSuccess", size: 140)
            VStack(spacing: CoinSpacing.xs) {
                Text("Redemption authorised")
                    .font(.title2)
                    .fontWeight(.bold)
                Text("\(String(format: "%.2f", order.estimatedUnits)) units (\(FinancialMath.formatINR(order.amount, showPaise: false))) submitted for settlement.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, CoinSpacing.lg)

            VStack(alignment: .leading, spacing: CoinSpacing.sm) {
                timelineRow("CDSL OTP verified", done: true)
                timelineRow("Sent to AMC for NAV allotment", done: true)
                timelineRow("Bank credit to HDFC 4821 (T+2 days)", done: false)
            }
            .padding(CoinSpacing.md)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: CoinRadius.card).fill(CoinColor.surfaceSecondary))

            Spacer()
            CoinPrimaryButton("Done") { dismiss() }
        }
        .padding(CoinSpacing.md)
    }

    private func timelineRow(_ text: String, done: Bool) -> some View {
        HStack(spacing: CoinSpacing.sm) {
            Image(systemName: done ? "checkmark.circle.fill" : "clock")
                .foregroundStyle(done ? CoinColor.profit : .secondary)
            Text(text)
                .font(.footnote)
                .foregroundStyle(done ? .primary : .secondary)
        }
    }
}
