import SwiftUI

struct AppLockOverlayView: View {
    let onUnlocked: () -> Void
    @State private var isAuthenticating = false
    @State private var failedMessage: String? = nil

    var body: some View {
        VStack(spacing: CoinSpacing.xl) {
            Spacer()
            CoinIllustrationView("IllustCDSLSecurity", size: 170)
            VStack(spacing: CoinSpacing.xs) {
                Text("Coin is locked")
                    .font(.title2)
                    .fontWeight(.bold)
                Text("Authenticate with \(BiometricAuthService.biometryDisplayName) to view your portfolio.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, CoinSpacing.xl)

            if let failedMessage {
                Text(failedMessage)
                    .font(.footnote)
                    .foregroundStyle(CoinColor.loss)
            }

            Spacer()

            CoinPrimaryButton("Unlock with \(BiometricAuthService.biometryDisplayName)", isLoading: isAuthenticating) {
                attemptUnlock()
            }
            .padding(.horizontal, CoinSpacing.md)
            .padding(.bottom, CoinSpacing.xl)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(CoinColor.surfacePrimary)
        .onAppear {
            attemptUnlock()
        }
    }

    private func attemptUnlock() {
        guard !isAuthenticating else { return }
        isAuthenticating = true
        failedMessage = nil
        Task {
            let success = await BiometricAuthService.authenticate(reason: "Unlock Coin by Zerodha")
            isAuthenticating = false
            if success {
                UINotificationFeedbackGenerator().notificationOccurred(.success)
                onUnlocked()
            } else {
                failedMessage = "Authentication cancelled. Tap below to try again."
            }
        }
    }
}
