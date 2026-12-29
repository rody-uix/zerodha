import SwiftUI

public enum CoinColor {
    public static let brandPrimary = Color("BrandPrimary")
    public static let brandSubtle = Color("BrandSubtle")
    public static let profit = Color("SemanticProfit")
    public static let loss = Color("SemanticLoss")
    public static let warning = Color("SemanticWarning")
    public static let surfacePrimary = Color(.systemBackground)
    public static let surfaceSecondary = Color("SurfaceElevated")
    public static let separator = Color(.separator)
}

public enum CoinSpacing {
    public static let xxs: CGFloat = 4
    public static let xs: CGFloat = 8
    public static let sm: CGFloat = 12
    public static let md: CGFloat = 16
    public static let lg: CGFloat = 20
    public static let xl: CGFloat = 24
    public static let xxl: CGFloat = 32
}

public enum CoinRadius {
    public static let button: CGFloat = 10
    public static let input: CGFloat = 10
    public static let card: CGFloat = 12
}

public enum CoinMotion {
    public static let fast: Double = 0.12
    public static let base: Double = 0.20
    public static let spring: Animation = .snappy(duration: 0.24)
}

public extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: cleaned).scanHexInt64(&int)
        let r = Double((int >> 16) & 0xFF) / 255.0
        let g = Double((int >> 8) & 0xFF) / 255.0
        let b = Double(int & 0xFF) / 255.0
        self.init(red: r, green: g, blue: b)
    }
}
