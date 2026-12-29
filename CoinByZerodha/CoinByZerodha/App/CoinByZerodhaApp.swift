import SwiftData
import SwiftUI

@main
struct CoinByZerodhaApp: App {
    private let container: ModelContainer
    @State private var store: PortfolioStore
    @AppStorage("preferredAppearance") private var preferredAppearanceRaw: String = "light"

    init() {
        let schema = Schema([
            Fund.self,
            Holding.self,
            SIPPlan.self,
            OrderRecord.self,
            MandateRecord.self,
            CartItem.self,
            WatchlistItem.self,
        ])
        let config = ModelConfiguration(schema: schema, isStoredInMemoryOnly: false)
        do {
            let modelContainer = try ModelContainer(for: schema, configurations: [config])
            self.container = modelContainer
            self._store = State(initialValue: PortfolioStore(context: modelContainer.mainContext))
        } catch {
            fatalError("Failed to initialize SwiftData ModelContainer: \(error)")
        }
    }

    private var colorScheme: ColorScheme? {
        switch preferredAppearanceRaw {
        case "light": return .light
        case "dark": return .dark
        default: return nil
        }
    }

    var body: some Scene {
        WindowGroup {
            RootCoordinatorView()
                .environment(store)
                .modelContainer(container)
                .preferredColorScheme(colorScheme)
        }
    }
}
