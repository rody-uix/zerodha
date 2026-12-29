import SwiftUI

struct RootCoordinatorView: View {
    @AppStorage("hasOnboarded") private var hasOnboarded: Bool = false
    @AppStorage("isAppLockEnabled") private var isAppLockEnabled: Bool = false
    @AppStorage("hasSeenTour") private var hasSeenTour: Bool = false
    @State private var isUnlocked: Bool = false

    var body: some View {
        ZStack {
            if !hasOnboarded {
                OnboardingFlowView {
                    withAnimation(CoinMotion.spring) {
                        hasOnboarded = true
                        isUnlocked = true
                    }
                }
            } else if isAppLockEnabled && !isUnlocked {
                AppLockOverlayView {
                    withAnimation(CoinMotion.spring) {
                        isUnlocked = true
                    }
                }
            } else {
                MainTabView()
                    .overlay {
                        if !hasSeenTour {
                            GuidedTourOverlay {
                                withAnimation(CoinMotion.spring) {
                                    hasSeenTour = true
                                }
                            }
                        }
                    }
            }
        }
    }
}
