import Foundation
import SwiftData

public enum FundCategory: String, CaseIterable, Identifiable, Codable, Sendable {
    case equity = "Equity"
    case index = "Index"
    case elss = "ELSS"
    case hybrid = "Hybrid"
    case debt = "Debt"
    case gold = "Gold"

    public var id: String { rawValue }

    public var sfSymbol: String {
        switch self {
        case .equity: return "chart.line.uptrend.xyaxis"
        case .index: return "building.columns"
        case .elss: return "checkmark.shield"
        case .hybrid: return "scale.3d"
        case .debt: return "banknote"
        case .gold: return "circle.grid.2x2"
        }
    }
}

public enum RiskLevel: String, CaseIterable, Codable, Sendable {
    case low = "Low"
    case moderate = "Moderate"
    case high = "High"
    case veryHigh = "Very High"
}

public struct NAVPoint: Codable, Sendable, Identifiable, Hashable {
    public var id: Date { date }
    public let date: Date
    public let nav: Double

    public init(date: Date, nav: Double) {
        self.date = date
        self.nav = nav
    }
}

public struct StockAllocation: Codable, Sendable, Identifiable, Hashable {
    public var id: String { name }
    public let name: String
    public let sector: String
    public let weightPercent: Double

    public init(name: String, sector: String, weightPercent: Double) {
        self.name = name
        self.sector = sector
        self.weightPercent = weightPercent
    }
}

@Model
public final class Fund {
    @Attribute(.unique) public var id: String
    public var name: String
    public var amcName: String
    public var amcCode: String
    public var amcBrandHex: String
    public var categoryRaw: String
    public var subCategory: String
    public var riskLevelRaw: String
    public var currentNAV: Double
    public var previousNAV: Double
    public var navDate: Date
    public var return1Y: Double
    public var return3Y: Double
    public var return5Y: Double
    public var expenseRatio: Double
    public var exitLoadText: String
    public var aumCrores: Double
    public var minLumpsum: Double
    public var minSIP: Double
    public var fundManager: String
    public var isELSS: Bool
    public var lockInYears: Int
    public var navHistoryData: Data
    public var topHoldingsData: Data

    public init(
        id: String,
        name: String,
        amcName: String,
        amcCode: String,
        amcBrandHex: String,
        category: FundCategory,
        subCategory: String,
        riskLevel: RiskLevel,
        currentNAV: Double,
        previousNAV: Double,
        navDate: Date = .now,
        return1Y: Double,
        return3Y: Double,
        return5Y: Double,
        expenseRatio: Double,
        exitLoadText: String,
        aumCrores: Double,
        minLumpsum: Double = 500,
        minSIP: Double = 500,
        fundManager: String,
        isELSS: Bool = false,
        lockInYears: Int = 0,
        navHistory: [NAVPoint] = [],
        topHoldings: [StockAllocation] = []
    ) {
        self.id = id
        self.name = name
        self.amcName = amcName
        self.amcCode = amcCode
        self.amcBrandHex = amcBrandHex
        self.categoryRaw = category.rawValue
        self.subCategory = subCategory
        self.riskLevelRaw = riskLevel.rawValue
        self.currentNAV = currentNAV
        self.previousNAV = previousNAV
        self.navDate = navDate
        self.return1Y = return1Y
        self.return3Y = return3Y
        self.return5Y = return5Y
        self.expenseRatio = expenseRatio
        self.exitLoadText = exitLoadText
        self.aumCrores = aumCrores
        self.minLumpsum = minLumpsum
        self.minSIP = minSIP
        self.fundManager = fundManager
        self.isELSS = isELSS
        self.lockInYears = lockInYears
        self.navHistoryData = (try? JSONEncoder().encode(navHistory)) ?? Data()
        self.topHoldingsData = (try? JSONEncoder().encode(topHoldings)) ?? Data()
    }

    public var category: FundCategory {
        FundCategory(rawValue: categoryRaw) ?? .equity
    }

    public var riskLevel: RiskLevel {
        RiskLevel(rawValue: riskLevelRaw) ?? .veryHigh
    }

    public var dayChangePercent: Double {
        guard previousNAV > 0 else { return 0 }
        return ((currentNAV - previousNAV) / previousNAV) * 100.0
    }

    public var navHistory: [NAVPoint] {
        get { (try? JSONDecoder().decode([NAVPoint].self, from: navHistoryData)) ?? [] }
        set { navHistoryData = (try? JSONEncoder().encode(newValue)) ?? Data() }
    }

    public var topHoldings: [StockAllocation] {
        get { (try? JSONDecoder().decode([StockAllocation].self, from: topHoldingsData)) ?? [] }
        set { topHoldingsData = (try? JSONEncoder().encode(newValue)) ?? Data() }
    }
}
