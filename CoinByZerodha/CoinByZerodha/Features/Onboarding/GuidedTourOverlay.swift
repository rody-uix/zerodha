import SwiftUI

private struct TourStep: Identifiable {
    let id: Int
    let symbol: String
    let title: String
    let body: String
}

/// Clean, rounded 4-step guided tour (T1–T4) with zero harsh 0px borders or clutter.
struct GuidedTourOverlay: View {
    let onDismiss: () -> Void
    @State private var stepIndex: Int = 0

    private let steps: [TourStep] = [
        TourStep(
            id: 0,
            symbol: "house",
            title: "Your portfolio at a glance",
            body: "Track current value, total returns, XIRR, and upcoming SIP debits right from Home."
        ),
        TourStep(
            id: 1,
            symbol: "chart.pie",
            title: "Holdings, SIPs, and Orders",
            body: "Inspect ELSS 3-year lock-in tranches, modify or pause SIPs, and authorize redemptions with CDSL."
        ),
        TourStep(
            id: 2,
            symbol: "safari",
            title: "Discover Direct funds",
            body: "Search across Equity, Index, ELSS, Hybrid, Debt, and Gold funds and compare returns side by side."
        ),
        TourStep(
            id: 3,
            symbol: "person",
            title: "Mandates and security",
            body: "Manage UPI Autopay mandates, switch Light or Dark appearance, and toggle live MFAPI.in NAVs."
        ),
    ]

    var body: some View {
        ZStack(alignment: .bottom) {
            Color.black.opacity(0.32)
                .ignoresSafeArea()
                .onTapGesture(perform: onDismiss)

            VStack(alignment: .leading, spacing: CoinSpacing.md) {
                HStack {
                    Image(systemName: steps[stepIndex].symbol)
                        .font(.title3)
                        .foregroundStyle(CoinColor.brandPrimary)
                        .frame(width: 36, height: 36)
                        .background(
                            Circle()
                                .fill(CoinColor.brandSubtle)
                        )
                    Spacer()
                    Text("\(stepIndex + 1) of \(steps.count)")
                        .font(.footnote)
                        .fontWeight(.medium)
                        .monospacedDigit()
                        .foregroundStyle(.secondary)
                    Button("Skip", action: onDismiss)
                        .font(.footnote)
                        .fontWeight(.semibold)
                        .foregroundStyle(.secondary)
                        .padding(.leading, CoinSpacing.xs)
                }

                VStack(alignment: .leading, spacing: 6) {
                    Text(steps[stepIndex].title)
                        .font(.headline)
                        .fontWeight(.bold)
                    Text(steps[stepIndex].body)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                        .fixedSize(horizontal: false, vertical: true)
                }

                HStack(spacing: CoinSpacing.sm) {
                    if stepIndex > 0 {
                        CoinSecondaryButton("Back") {
                            withAnimation(CoinMotion.spring) {
                                stepIndex -= 1
                            }
                        }
                    }

                    CoinPrimaryButton(stepIndex == steps.count - 1 ? "Done" : "Next") {
                        if stepIndex < steps.count - 1 {
                            withAnimation(CoinMotion.spring) {
                                stepIndex += 1
                            }
                        } else {
                            onDismiss()
                        }
                    }
                }
            }
            .padding(CoinSpacing.lg)
            .background(
                RoundedRectangle(cornerRadius: 20, style: .continuous)
                    .fill(CoinColor.surfacePrimary)
                    .shadow(color: .black.opacity(0.14), radius: 24, y: 8)
            )
            .padding(.horizontal, CoinSpacing.md)
            .padding(.bottom, 76)
        }
    }
}
