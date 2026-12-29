import SwiftUI

enum OnboardingRoute: Hashable {
    case loginMethod
    case manualLogin
    case totp(clientID: String)
    case appLockSetup
    case alertsSetup
}

private struct WelcomeSlide: Identifiable {
    let id: Int
    let illustration: String
    let title: String
    let subtitle: String
}

/// 1:1 Figma O1 Welcome 1 & O4 Login method parity.
struct OnboardingFlowView: View {
    let onComplete: () -> Void

    @State private var path: [OnboardingRoute] = []
    @State private var currentPage: Int = 0
    @State private var showOpenAccountSheet: Bool = false

    private let slides: [WelcomeSlide] = [
        WelcomeSlide(
            id: 0,
            illustration: "IllustDirectGrowth",
            title: "Direct mutual funds, no commission",
            subtitle: "Buy straight from fund houses. The commission you save stays invested."
        ),
        WelcomeSlide(
            id: 1,
            illustration: "IllustMandateAutopay",
            title: "Flexible SIPs on your schedule",
            subtitle: "Start, pause, skip, or step up your SIPs anytime with instant UPI Autopay mandates."
        ),
        WelcomeSlide(
            id: 2,
            illustration: "IllustCDSLSecurity",
            title: "Protected by CDSL demat security",
            subtitle: "Every unit stays safely in your CDSL demat account with transparent OTP checks."
        ),
    ]

    var body: some View {
        NavigationStack(path: $path) {
            VStack(alignment: .leading, spacing: 0) {
                // Exact Figma O1 Top-Left Coin by Zerodha brand mark
                HStack {
                    CoinBrandMark()
                    Spacer()
                }
                .padding(.horizontal, CoinSpacing.lg)
                .padding(.top, CoinSpacing.md)

                TabView(selection: $currentPage) {
                    ForEach(slides) { slide in
                        VStack(alignment: .leading, spacing: CoinSpacing.xl) {
                            Spacer(minLength: CoinSpacing.md)
                            HStack {
                                Spacer()
                                CoinIllustrationView(slide.illustration, size: 248)
                                Spacer()
                            }
                            VStack(alignment: .leading, spacing: 10) {
                                Text(slide.title)
                                    .font(.system(size: 28, weight: .bold))
                                    .fixedSize(horizontal: false, vertical: true)
                                Text(slide.subtitle)
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                                    .lineSpacing(3)
                            }
                            .padding(.horizontal, CoinSpacing.lg)
                            Spacer(minLength: CoinSpacing.sm)
                        }
                        .tag(slide.id)
                    }
                }
                .tabViewStyle(.page(indexDisplayMode: .never))

                // Centered capsule + dots indicator (exact Figma O1)
                HStack {
                    Spacer()
                    HStack(spacing: 8) {
                        ForEach(slides) { slide in
                            Capsule()
                                .fill(currentPage == slide.id ? CoinColor.brandPrimary : CoinColor.separator)
                                .frame(width: currentPage == slide.id ? 20 : 6, height: 6)
                                .animation(CoinMotion.spring, value: currentPage)
                        }
                    }
                    Spacer()
                }
                .padding(.bottom, CoinSpacing.xl)

                VStack(spacing: 12) {
                    CoinPrimaryButton("Log in") {
                        path.append(.loginMethod)
                    }

                    CoinSecondaryButton("Open a Zerodha account") {
                        showOpenAccountSheet = true
                    }

                    Text("Mutual fund investments are subject to market risks. Read all scheme related documents carefully.")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                        .multilineTextAlignment(.center)
                        .padding(.top, 4)
                }
                .padding(.horizontal, CoinSpacing.lg)
                .padding(.bottom, CoinSpacing.md)
            }
            .background(CoinColor.surfacePrimary)
            .navigationDestination(for: OnboardingRoute.self) { route in
                switch route {
                case .loginMethod:
                    LoginMethodView(
                        onKiteLoginSuccess: { path.append(.appLockSetup) },
                        onManualLogin: { path.append(.manualLogin) },
                        onOpenAccount: { showOpenAccountSheet = true }
                    )
                case .manualLogin:
                    ManualLoginView { clientID in
                        path.append(.totp(clientID: clientID))
                    }
                case .totp(let clientID):
                    TOTPVerificationView(clientID: clientID) {
                        path.append(.appLockSetup)
                    }
                case .appLockSetup:
                    AppLockSetupView {
                        path.append(.alertsSetup)
                    }
                case .alertsSetup:
                    AlertsSetupView(onFinish: onComplete)
                }
            }
            .sheet(isPresented: $showOpenAccountSheet) {
                OpenAccountInfoSheet()
                    .presentationDetents([.medium])
            }
        }
    }
}

// MARK: - Exact Figma O4 Login Method

private struct LoginMethodView: View {
    let onKiteLoginSuccess: () -> Void
    let onManualLogin: () -> Void
    let onOpenAccount: () -> Void

    @State private var isHandingOffToKite = false

    var body: some View {
        VStack(alignment: .leading, spacing: CoinSpacing.lg) {
            VStack(alignment: .leading, spacing: 8) {
                Text("How do you want to log in?")
                    .font(.title2)
                    .fontWeight(.bold)
                Text("Coin uses your Zerodha account. Pick whichever is quicker for you right now.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .lineSpacing(2)
            }
            .padding(.top, CoinSpacing.sm)

            VStack(spacing: 0) {
                Button {
                    isHandingOffToKite = true
                    Task {
                        try? await Task.sleep(for: .milliseconds(600))
                        isHandingOffToKite = false
                        UINotificationFeedbackGenerator().notificationOccurred(.success)
                        onKiteLoginSuccess()
                    }
                } label: {
                    HStack(spacing: 14) {
                        KiteBrandMark()
                        VStack(alignment: .leading, spacing: 3) {
                            Text("Log in with Kite")
                                .font(.body)
                                .fontWeight(.semibold)
                                .foregroundStyle(.primary)
                            Text("Approve Coin in the Kite app. No password to type.")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                        Spacer()
                        if isHandingOffToKite {
                            ProgressView()
                        } else {
                            Image(systemName: "chevron.right")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                        }
                    }
                    .padding(.vertical, 16)
                }
                .buttonStyle(.plain)

                Divider()

                Button(action: onManualLogin) {
                    HStack(spacing: 14) {
                        Image(systemName: "person")
                            .font(.title3)
                            .foregroundStyle(.primary)
                            .frame(width: 34, height: 34)
                        VStack(alignment: .leading, spacing: 3) {
                            Text("Log in with User ID")
                                .font(.body)
                                .fontWeight(.semibold)
                                .foregroundStyle(.primary)
                            Text("Use your Zerodha User ID, password and 6-digit code.")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                        Spacer()
                        Image(systemName: "chevron.right")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                    .padding(.vertical, 16)
                }
                .buttonStyle(.plain)

                Divider()
            }

            Spacer()

            VStack(spacing: 6) {
                Text("New to Zerodha?")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                Button("Open a Zerodha account", action: onOpenAccount)
                    .font(.subheadline)
                    .fontWeight(.semibold)
                    .foregroundStyle(CoinColor.brandPrimary)
                    .frame(minHeight: 40)
            }
            .frame(maxWidth: .infinity)
            .padding(.bottom, CoinSpacing.md)
        }
        .padding(.horizontal, CoinSpacing.lg)
        .background(CoinColor.surfacePrimary)
        .navigationBarTitleDisplayMode(.inline)
    }
}

// MARK: - O6 / O6b Manual Login

private struct ManualLoginView: View {
    let onValidated: (String) -> Void

    @State private var userID: String = "AB1234"
    @State private var password: String = "coin2026"
    @State private var showPassword: Bool = false
    @State private var errorMessage: String? = nil
    @State private var showForgotSheet: Bool = false

    var body: some View {
        VStack(alignment: .leading, spacing: CoinSpacing.lg) {
            VStack(alignment: .leading, spacing: CoinSpacing.xs) {
                Text("Log in with User ID")
                    .font(.title2)
                    .fontWeight(.bold)
                Text("Enter your Zerodha Client ID and password.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
            .padding(.top, CoinSpacing.sm)

            VStack(spacing: CoinSpacing.md) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("User ID")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                    TextField("e.g. AB1234", text: $userID)
                        .textInputAutocapitalization(.characters)
                        .autocorrectionDisabled()
                        .padding(.horizontal, 14)
                        .frame(height: 48)
                        .background(RoundedRectangle(cornerRadius: CoinRadius.input).fill(CoinColor.surfaceSecondary))
                }

                VStack(alignment: .leading, spacing: 6) {
                    Text("Password")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                    HStack {
                        Group {
                            if showPassword {
                                TextField("Enter password", text: $password)
                            } else {
                                SecureField("Enter password", text: $password)
                            }
                        }
                        .autocorrectionDisabled()
                        Button { showPassword.toggle() } label: {
                            Image(systemName: showPassword ? "eye.slash" : "eye")
                                .foregroundStyle(.secondary)
                                .frame(width: 44, height: 44)
                        }
                    }
                    .padding(.leading, 14)
                    .padding(.trailing, 4)
                    .frame(height: 48)
                    .background(RoundedRectangle(cornerRadius: CoinRadius.input).fill(CoinColor.surfaceSecondary))
                }
            }

            if let errorMessage {
                HStack(alignment: .top, spacing: CoinSpacing.xs) {
                    Image(systemName: "exclamationmark.circle.fill")
                        .foregroundStyle(CoinColor.loss)
                    Text(errorMessage)
                        .font(.footnote)
                        .foregroundStyle(CoinColor.loss)
                }
                .padding(CoinSpacing.sm)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(RoundedRectangle(cornerRadius: CoinRadius.card).fill(CoinColor.loss.opacity(0.08)))
            }

            Button("Forgot user ID or password?") {
                showForgotSheet = true
            }
            .font(.subheadline)
            .fontWeight(.medium)
            .foregroundStyle(CoinColor.brandPrimary)
            .frame(minHeight: 44)

            Spacer()

            CoinPrimaryButton("Continue") {
                validateAndSubmit()
            }
            .padding(.bottom, CoinSpacing.md)
        }
        .padding(.horizontal, CoinSpacing.lg)
        .background(CoinColor.surfacePrimary)
        .navigationBarTitleDisplayMode(.inline)
        .sheet(isPresented: $showForgotSheet) {
            VStack(alignment: .leading, spacing: CoinSpacing.md) {
                Text("Reset Kite password")
                    .font(.title3)
                    .fontWeight(.bold)
                Text("For demo access, use User ID AB1234 and password coin2026.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                Spacer()
                CoinPrimaryButton("Use demo credentials") {
                    userID = "AB1234"
                    password = "coin2026"
                    errorMessage = nil
                    showForgotSheet = false
                }
            }
            .padding(CoinSpacing.lg)
            .presentationDetents([.height(230)])
        }
    }

    private func validateAndSubmit() {
        let trimmedID = userID.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmedID.count < 4 {
            errorMessage = "Enter a valid Zerodha User ID (at least 4 characters)."
            UINotificationFeedbackGenerator().notificationOccurred(.error)
            return
        }
        if password.count < 6 {
            errorMessage = "Password must be at least 6 characters."
            UINotificationFeedbackGenerator().notificationOccurred(.error)
            return
        }
        errorMessage = nil
        onValidated(trimmedID)
    }
}

// MARK: - O7 6-Digit TOTP Verification

private struct TOTPVerificationView: View {
    let clientID: String
    let onVerified: () -> Void

    @State private var code: String = ""
    @State private var errorMessage: String? = nil
    @FocusState private var isFocused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: CoinSpacing.lg) {
            VStack(alignment: .leading, spacing: CoinSpacing.xs) {
                Text("Enter 6-digit app code")
                    .font(.title2)
                    .fontWeight(.bold)
                Text("Open your authenticator app or Kite Mobile for account \(clientID).")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
            .padding(.top, CoinSpacing.sm)

            ZStack {
                TextField("", text: $code)
                    .keyboardType(.numberPad)
                    .textContentType(.oneTimeCode)
                    .focused($isFocused)
                    .opacity(0.01)
                    .onChange(of: code) { _, newValue in
                        let filtered = String(newValue.filter(\.isNumber).prefix(6))
                        if filtered != newValue { code = filtered }
                        errorMessage = nil
                    }

                HStack(spacing: 10) {
                    ForEach(0..<6, id: \.self) { idx in
                        let char = idx < code.count ? String(code[code.index(code.startIndex, offsetBy: idx)]) : ""
                        let isActive = idx == code.count && isFocused
                        Text(char)
                            .font(.title2)
                            .fontWeight(.semibold)
                            .monospacedDigit()
                            .frame(maxWidth: .infinity)
                            .frame(height: 54)
                            .background(RoundedRectangle(cornerRadius: CoinRadius.input).fill(CoinColor.surfaceSecondary))
                            .overlay(
                                RoundedRectangle(cornerRadius: CoinRadius.input)
                                    .strokeBorder(isActive ? CoinColor.brandPrimary : CoinColor.separator, lineWidth: isActive ? 1.5 : 1)
                            )
                    }
                }
                .contentShape(Rectangle())
                .onTapGesture { isFocused = true }
            }

            Button("Autofill demo code (482910)") {
                code = "482910"
            }
            .font(.subheadline)
            .fontWeight(.medium)
            .foregroundStyle(CoinColor.brandPrimary)
            .frame(minHeight: 44)

            Spacer()

            CoinPrimaryButton("Verify", isDisabled: code.count < 6) {
                UINotificationFeedbackGenerator().notificationOccurred(.success)
                onVerified()
            }
            .padding(.bottom, CoinSpacing.md)
        }
        .padding(.horizontal, CoinSpacing.lg)
        .background(CoinColor.surfacePrimary)
        .navigationBarTitleDisplayMode(.inline)
        .onAppear { isFocused = true }
    }
}

// MARK: - O9 App Lock & O10 Alerts

private struct AppLockSetupView: View {
    let onNext: () -> Void
    @AppStorage("isAppLockEnabled") private var isAppLockEnabled: Bool = false

    var body: some View {
        VStack(spacing: CoinSpacing.xl) {
            Spacer()
            CoinIllustrationView("IllustCDSLSecurity", size: 200)
            VStack(spacing: CoinSpacing.xs) {
                Text("Protect Coin with \(BiometricAuthService.biometryDisplayName)")
                    .font(.title2)
                    .fontWeight(.bold)
                    .multilineTextAlignment(.center)
                Text("Lock your portfolio and order screens so only you can view balances or place investments.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, CoinSpacing.lg)
            Spacer()

            VStack(spacing: CoinSpacing.sm) {
                CoinPrimaryButton("Enable \(BiometricAuthService.biometryDisplayName)") {
                    Task {
                        let ok = await BiometricAuthService.authenticate(reason: "Enable biometric protection for Coin")
                        if ok { isAppLockEnabled = true }
                        onNext()
                    }
                }
                Button("Not now") {
                    isAppLockEnabled = false
                    onNext()
                }
                .font(.subheadline)
                .fontWeight(.medium)
                .foregroundStyle(.secondary)
                .frame(minHeight: 44)
            }
            .padding(.horizontal, CoinSpacing.lg)
            .padding(.bottom, CoinSpacing.md)
        }
        .background(CoinColor.surfacePrimary)
        .navigationBarBackButtonHidden(true)
    }
}

private struct AlertsSetupView: View {
    let onFinish: () -> Void
    @AppStorage("sipAlertsEnabled") private var sipAlertsEnabled: Bool = true

    var body: some View {
        VStack(spacing: CoinSpacing.xl) {
            Spacer()
            CoinIllustrationView("IllustSIPStepUp", size: 200)
            VStack(spacing: CoinSpacing.xs) {
                Text("Stay on top of SIPs and NAVs")
                    .font(.title2)
                    .fontWeight(.bold)
                    .multilineTextAlignment(.center)
                Text("Get timely reminders before upcoming SIP debits, mandate approvals, and order allotments.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, CoinSpacing.lg)
            Spacer()

            VStack(spacing: CoinSpacing.sm) {
                CoinPrimaryButton("Enable reminders") {
                    sipAlertsEnabled = true
                    onFinish()
                }
                Button("Skip for now") {
                    sipAlertsEnabled = false
                    onFinish()
                }
                .font(.subheadline)
                .fontWeight(.medium)
                .foregroundStyle(.secondary)
                .frame(minHeight: 44)
            }
            .padding(.horizontal, CoinSpacing.lg)
            .padding(.bottom, CoinSpacing.md)
        }
        .background(CoinColor.surfacePrimary)
        .navigationBarBackButtonHidden(true)
    }
}

private struct OpenAccountInfoSheet: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack(alignment: .leading, spacing: CoinSpacing.md) {
            Text("Open a Zerodha demat account")
                .font(.title3)
                .fontWeight(.bold)
            Text("Coin requires a Zerodha demat and trading account. In this local preview build, sign in immediately using Log in with Kite or demo User ID AB1234.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .lineSpacing(3)
            Spacer()
            CoinPrimaryButton("Got it") { dismiss() }
        }
        .padding(CoinSpacing.lg)
    }
}
