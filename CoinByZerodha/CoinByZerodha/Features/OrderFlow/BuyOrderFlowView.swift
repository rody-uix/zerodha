import SwiftUI

private enum BuyStep {
    case amount
    case review
    case processingUPI
    case success(OrderRecord)
    case failed(String)
}

/// 1:1 Figma B1 Buy amount through B4 Order placed & B6 Payment failed parity.
struct BuyOrderFlowView: View {
    @Environment(PortfolioStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    let fund: Fund

    @State private var step: BuyStep = .amount
    @State private var amountText: String = "5000"
    @State private var paymentMethod: PaymentMethod = .coinUPI
    @State private var isConditionalNAV: Bool = false
    @State private var targetNAVText: String = ""
    @State private var showCutOffSheet: Bool = false
    @State private var validationError: String? = nil
    @State private var simulateFailure: Bool = false
    @State private var countdownSeconds: Int = 299

    private var numericAmount: Double {
        Double(amountText.filter { $0.isNumber || $0 == "." }) ?? 0
    }

    private var estimatedUnits: Double {
        guard fund.currentNAV > 0 else { return 0 }
        return numericAmount / fund.currentNAV
    }

    private var stampDuty: Double {
        numericAmount * 0.00005
    }

    var body: some View {
        NavigationStack {
            Group {
                switch step {
                case .amount: amountStepView
                case .review: reviewStepView
                case .processingUPI: upiProcessingView
                case .success(let order): orderSuccessView(order)
                case .failed(let reason): orderFailedView(reason)
                }
            }
            .background(CoinColor.surfacePrimary)
            .navigationTitle(navigationTitle)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { dismiss() } label: { Image(systemName: "xmark") }
                }
            }
            .sheet(isPresented: $showCutOffSheet) {
                NAVCutOffExplainerSheet()
                    .presentationDetents([.medium])
            }
            .onAppear {
                targetNAVText = String(format: "%.2f", fund.currentNAV * 0.98)
            }
        }
    }

    private var navigationTitle: String {
        switch step {
        case .amount: return "Buy"
        case .review: return "Review order"
        case .processingUPI: return "Waiting for payment"
        case .success: return "Order placed"
        case .failed: return "Payment unsuccessful"
        }
    }

    // MARK: - Exact Figma B1 Buy Amount

    private var amountStepView: some View {
        ScrollView {
            VStack(spacing: CoinSpacing.lg) {
                // Fund Header Row
                HStack(spacing: CoinSpacing.sm) {
                    FundLogoView(amcCode: fund.amcCode, brandHex: fund.amcBrandHex, size: 40)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(fund.name)
                            .font(.subheadline)
                            .fontWeight(.semibold)
                        Text("Direct Growth")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                }

                // Centered Amount + Blue Underline (Exact Figma B1)
                VStack(spacing: 10) {
                    Text("Amount")
                        .font(.footnote)
                        .foregroundStyle(.secondary)

                    HStack(spacing: 2) {
                        Text("₹")
                            .font(.system(size: 32, weight: .bold))
                            .foregroundStyle(.primary)
                        TextField("5000", text: $amountText)
                            .keyboardType(.numberPad)
                            .font(.system(size: 32, weight: .bold))
                            .monospacedDigit()
                            .multilineTextAlignment(.center)
                            .fixedSize()
                            .onChange(of: amountText) { _, _ in validationError = nil }
                    }

                    Rectangle()
                        .fill(CoinColor.brandPrimary)
                        .frame(width: 210, height: 2)

                    // Centered Pill Presets (₹1,000, ₹2,000, ₹5,000)
                    HStack(spacing: 10) {
                        ForEach([1000, 2000, 5000], id: \.self) { preset in
                            Button {
                                amountText = "\(preset)"
                                UIImpactFeedbackGenerator(style: .light).impactOccurred()
                            } label: {
                                Text(FinancialMath.formatINR(Double(preset), showPaise: false))
                                    .font(.footnote)
                                    .fontWeight(.medium)
                                    .monospacedDigit()
                                    .foregroundStyle(.primary)
                                    .padding(.horizontal, 16)
                                    .frame(height: 34)
                                    .background(Capsule().fill(CoinColor.surfacePrimary))
                                    .overlay(Capsule().strokeBorder(CoinColor.separator.opacity(0.8), lineWidth: 1))
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(.top, 4)

                    Text("Minimum \(FinancialMath.formatINR(fund.minLumpsum, showPaise: false))")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                .padding(.vertical, 6)

                if let validationError {
                    HStack(alignment: .top, spacing: CoinSpacing.xs) {
                        Image(systemName: "exclamationmark.circle.fill")
                            .foregroundStyle(CoinColor.loss)
                        Text(validationError)
                            .font(.footnote)
                            .foregroundStyle(CoinColor.loss)
                    }
                    .padding(CoinSpacing.sm)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(RoundedRectangle(cornerRadius: 12).fill(CoinColor.loss.opacity(0.08)))
                }

                // ICCL Clock Notice Box (Exact Figma B1)
                Button {
                    showCutOffSheet = true
                } label: {
                    HStack(alignment: .top, spacing: 12) {
                        Image(systemName: "clock")
                            .font(.title3)
                            .foregroundStyle(.primary)
                        Text("Paid directly to ICCL (never held by Zerodha). Pay before 2:30 PM IST for today's (T+0) NAV; Demat credit by T+1/T+2. Read more")
                            .font(.footnote)
                            .foregroundStyle(.primary)
                            .multilineTextAlignment(.leading)
                            .lineSpacing(2)
                    }
                    .padding(14)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(
                        RoundedRectangle(cornerRadius: 12, style: .continuous)
                            .fill(CoinColor.surfaceSecondary)
                    )
                }
                .buttonStyle(.plain)

                // Conditional Order + Direct Plan Summary Card (Exact Figma B1)
                VStack(alignment: .leading, spacing: 12) {
                    VStack(alignment: .leading, spacing: 8) {
                        Toggle(isOn: $isConditionalNAV) {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("Conditional order (Place at NAV)")
                                    .font(.subheadline)
                                    .fontWeight(.semibold)
                                Text("Trigger lumpsum if NAV drops to target")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                        if isConditionalNAV {
                            HStack {
                                Text("Target NAV (₹)")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                                Spacer()
                                TextField("NAV", text: $targetNAVText)
                                    .keyboardType(.decimalPad)
                                    .multilineTextAlignment(.trailing)
                                    .font(.subheadline)
                                    .fontWeight(.semibold)
                                    .monospacedDigit()
                                    .frame(width: 96)
                                    .padding(.horizontal, 10)
                                    .frame(height: 36)
                                    .background(RoundedRectangle(cornerRadius: 8).fill(CoinColor.surfaceSecondary))
                            }
                        }
                    }
                    .padding(12)
                    .background(
                        RoundedRectangle(cornerRadius: 12, style: .continuous)
                            .fill(CoinColor.surfacePrimary)
                    )
                    .overlay(
                        RoundedRectangle(cornerRadius: 12, style: .continuous)
                            .strokeBorder(CoinColor.separator.opacity(0.6), lineWidth: 1)
                    )

                    HStack(spacing: 6) {
                        Image(systemName: "checkmark.shield")
                            .font(.footnote)
                        Text("Zero-Commission Direct Plan")
                            .font(.footnote)
                            .fontWeight(.semibold)
                            .foregroundStyle(CoinColor.brandPrimary)
                    }

                    summaryRow("Est. units at \(FinancialMath.formatNAV(fund.currentNAV)) NAV", "~\(String(format: "%.2f", estimatedUnits)) units")
                    summaryRow("Zerodha fee / Stamp duty", "₹0 fee, ₹\(String(format: "%.2f", stampDuty)) stamp duty")
                    summaryRow("Same-day NAV cut-off", "Pay before 3:00 PM today")
                    summaryRow("Held securely in", "Your CDSL Demat account")
                }
                .padding(14)
                .background(
                    RoundedRectangle(cornerRadius: 16, style: .continuous)
                        .fill(CoinColor.surfaceSecondary.opacity(0.55))
                )
                .overlay(
                    RoundedRectangle(cornerRadius: 16, style: .continuous)
                        .strokeBorder(CoinColor.separator.opacity(0.65), lineWidth: 1)
                )
            }
            .padding(CoinSpacing.md)
        }
        .safeAreaInset(edge: .bottom) {
            VStack(spacing: 0) {
                Divider()
                CoinPrimaryButton("Continue") {
                    do {
                        try OrderExecutionEngine.validateBuy(
                            amount: numericAmount,
                            minInvestment: fund.minLumpsum,
                            paymentMethod: paymentMethod
                        )
                        withAnimation(CoinMotion.spring) { step = .review }
                    } catch {
                        validationError = error.localizedDescription
                        UINotificationFeedbackGenerator().notificationOccurred(.error)
                    }
                }
                .padding(CoinSpacing.md)
            }
            .background(CoinColor.surfacePrimary)
        }
    }

    private func summaryRow(_ label: String, _ value: String) -> some View {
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

    // MARK: - Step 2: B2/B3 Payment Method & Review Order

    private var reviewStepView: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: CoinSpacing.lg) {
                VStack(alignment: .leading, spacing: CoinSpacing.xs) {
                    Text("Pay via")
                        .font(.footnote)
                        .fontWeight(.medium)
                        .foregroundStyle(.secondary)

                    ForEach([PaymentMethod.coinUPI, .gpay, .phonePe, .netbanking]) { method in
                        Button {
                            paymentMethod = method
                        } label: {
                            HStack(spacing: CoinSpacing.sm) {
                                Image(systemName: method.sfSymbol)
                                    .foregroundStyle(CoinColor.brandPrimary)
                                    .frame(width: 28)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(method.rawValue)
                                        .font(.subheadline)
                                        .fontWeight(.semibold)
                                        .foregroundStyle(.primary)
                                    Text(method.subtitle)
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }
                                Spacer()
                                Image(systemName: paymentMethod == method ? "checkmark.circle.fill" : "circle")
                                    .foregroundStyle(paymentMethod == method ? CoinColor.brandPrimary : CoinColor.separator)
                            }
                            .padding(12)
                            .background(
                                RoundedRectangle(cornerRadius: 12, style: .continuous)
                                    .fill(paymentMethod == method ? CoinColor.brandSubtle.opacity(0.6) : CoinColor.surfacePrimary)
                            )
                            .overlay(
                                RoundedRectangle(cornerRadius: 12, style: .continuous)
                                    .strokeBorder(paymentMethod == method ? CoinColor.brandPrimary : CoinColor.separator.opacity(0.65), lineWidth: 1)
                            )
                        }
                        .buttonStyle(.plain)
                    }
                }

                VStack(spacing: 0) {
                    reviewRow("Fund", fund.name)
                    Divider()
                    reviewRow("Amount", FinancialMath.formatINR(numericAmount, showPaise: false))
                    Divider()
                    reviewRow("Estimated units", String(format: "%.2f", estimatedUnits))
                    Divider()
                    reviewRow("Platform commission", "₹0 (Direct Plan)")
                }
                .coinBorderedCard(cornerRadius: 14, padding: 14)

                Toggle("Simulate payment failure (QA)", isOn: $simulateFailure)
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
            .padding(CoinSpacing.md)
        }
        .safeAreaInset(edge: .bottom) {
            VStack(spacing: 8) {
                Divider()
                CoinPrimaryButton("Pay \(FinancialMath.formatINR(numericAmount, showPaise: false))") {
                    startPaymentProcessing()
                }
                .padding(.horizontal, CoinSpacing.md)
                .padding(.bottom, 8)
            }
            .background(CoinColor.surfacePrimary)
        }
    }

    private func reviewRow(_ label: String, _ value: String) -> some View {
        HStack {
            Text(label)
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Spacer()
            Text(value)
                .font(.subheadline)
                .fontWeight(.semibold)
                .monospacedDigit()
                .multilineTextAlignment(.trailing)
        }
        .padding(.vertical, 10)
    }

    // MARK: - Step 3: B5 UPI Countdown

    private var upiProcessingView: some View {
        let mins = countdownSeconds / 60
        let secs = countdownSeconds % 60
        return VStack(spacing: CoinSpacing.xl) {
            Spacer()
            ProgressView().scaleEffect(1.4)
            VStack(spacing: CoinSpacing.xs) {
                Text("Approve request in \(paymentMethod.rawValue)")
                    .font(.title3)
                    .fontWeight(.bold)
                Text("Confirm payment of \(FinancialMath.formatINR(numericAmount, showPaise: false)) before the timer expires.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text(String(format: "%02d:%02d", mins, secs))
                    .font(.title2)
                    .fontWeight(.bold)
                    .monospacedDigit()
                    .foregroundStyle(CoinColor.brandPrimary)
                    .padding(.top, CoinSpacing.xs)
            }
            .padding(.horizontal, CoinSpacing.xl)
            Spacer()
        }
    }

    // MARK: - Step 4: B4 Order Placed

    private func orderSuccessView(_ order: OrderRecord) -> some View {
        VStack(spacing: CoinSpacing.lg) {
            Spacer()
            CoinIllustrationView("IllustOrderSuccess", size: 136)
            VStack(spacing: CoinSpacing.xs) {
                Text("Order placed")
                    .font(.title2)
                    .fontWeight(.bold)
                Text("\(FinancialMath.formatINR(order.amount, showPaise: false)) in \(order.fundName). Units are allotted at the applicable NAV once the fund house receives your payment. This usually shows in Investments the next working day.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                    .lineSpacing(3)
            }
            .padding(.horizontal, CoinSpacing.lg)
            Spacer()
            VStack(spacing: CoinSpacing.sm) {
                CoinPrimaryButton("Done") { dismiss() }
            }
        }
        .padding(CoinSpacing.md)
    }

    // MARK: - Step 5: B6 Payment Failed

    private func orderFailedView(_ reason: String) -> some View {
        VStack(spacing: CoinSpacing.lg) {
            Spacer()
            CoinIllustrationView("IllustPaymentFailed", size: 144)
            VStack(spacing: CoinSpacing.xs) {
                Text("Payment did not go through")
                    .font(.title2)
                    .fontWeight(.bold)
                Text(reason)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, CoinSpacing.lg)
            Spacer()
            VStack(spacing: CoinSpacing.sm) {
                CoinPrimaryButton("Retry payment") {
                    simulateFailure = false
                    startPaymentProcessing()
                }
                CoinSecondaryButton("Change payment method") {
                    withAnimation(CoinMotion.spring) { step = .review }
                }
            }
        }
        .padding(CoinSpacing.md)
    }

    private func startPaymentProcessing() {
        withAnimation(CoinMotion.spring) { step = .processingUPI }
        Task {
            try? await Task.sleep(for: .milliseconds(900))
            do {
                let order = try store.placeBuyOrder(
                    fund: fund,
                    amount: numericAmount,
                    paymentMethod: paymentMethod,
                    isConditionalNAV: isConditionalNAV,
                    targetNAV: Double(targetNAVText),
                    simulateFailure: simulateFailure
                )
                if order.status == .failed {
                    UINotificationFeedbackGenerator().notificationOccurred(.error)
                    withAnimation(CoinMotion.spring) {
                        step = .failed("Your bank or UPI app declined the collect request. No money was deducted.")
                    }
                } else {
                    UINotificationFeedbackGenerator().notificationOccurred(.success)
                    withAnimation(CoinMotion.spring) { step = .success(order) }
                }
            } catch {
                UINotificationFeedbackGenerator().notificationOccurred(.error)
                withAnimation(CoinMotion.spring) { step = .failed(error.localizedDescription) }
            }
        }
    }
}

private struct NAVCutOffExplainerSheet: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        let cutOff = FinancialMath.evaluateNAVCutOff()
        VStack(alignment: .leading, spacing: CoinSpacing.md) {
            Text("How NAV allotment works")
                .font(.title3)
                .fontWeight(.bold)
            Text(cutOff.detail)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .lineSpacing(3)
            Text("Per SEBI rules, applicable NAV is determined by when funds are credited to the Indian Clearing Corporation Ltd (ICCL) bank account, not merely when the order is placed.")
                .font(.footnote)
                .foregroundStyle(.secondary)
                .lineSpacing(3)
            Spacer()
            CoinPrimaryButton("Understood") { dismiss() }
        }
        .padding(CoinSpacing.lg)
    }
}
