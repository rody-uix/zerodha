import SwiftUI

enum CoinTab: Hashable {
    case home
    case investments
    case discover
    case account
}

struct MainTabView: View {
    @State private var selectedTab: CoinTab = .home

    var body: some View {
        TabView(selection: $selectedTab) {
            Tab("Home", systemImage: "house", value: CoinTab.home) {
                NavigationStack {
                    HomeView(selectedTab: $selectedTab)
                }
            }

            Tab("Investments", systemImage: "chart.pie", value: CoinTab.investments) {
                NavigationStack {
                    InvestmentsView(selectedTab: $selectedTab)
                }
            }

            Tab("Discover", systemImage: "safari", value: CoinTab.discover) {
                NavigationStack {
                    DiscoverView()
                }
            }

            Tab("Account", systemImage: "person", value: CoinTab.account) {
                NavigationStack {
                    AccountView()
                }
            }
        }
        .tint(CoinColor.brandPrimary)
    }
}
