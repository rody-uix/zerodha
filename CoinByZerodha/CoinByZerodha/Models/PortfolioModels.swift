import Foundation
import SwiftData

public struct ELSSTranche: Codable, Sendable, Identifiable, Hashable {
    public let id: UUID
    public let purchaseDate: Date
    public let units: Double
    public let navAtPurchase: Double

    public init(id: UUID = UUID(), purchaseDate: Date, units: Double, navAtPurchase: Double) {
        self.id = id
        self.purchaseDate = purchaseDate
        self.units = units
        self.navAtPurchase = navAtPurchase
    }

    public var unlockDate: Date {
        Calendar.current.date(byAdding: .year, value: 3, to: purchaseDate) ?? purchaseDate
    }

    public func isUnlocked(asOf date: Date = .now) -> Bool {
        date >= unlockDate
    }
}

@Model
public final class Holding {
    @Attribute(.unique) public var id: String
    public var fundID: String
    public var fundName: String
    public var amcCode: String
    public var amcBrandHex: String
    public var categoryRaw: String
    public var units: Double
    public var averageNAV: Double
    public var investedAmount: Double
    public var isELSS: Bool
    public var tranchesData: Data

    public init(
        id: String = UUID().uuidString,
        fundID: String,
        fundName: String,
        amcCode: String,
        amcBrandHex: String,
        category: FundCategory,
        units: Double,
        averageNAV: Double,
        investedAmount: Double,
        isELSS: Bool = false,
        tranches: [ELSSTranche] = []
    ) {
        self.id = id
        self.fundID = fundID
        self.fundName = fundName
        self.amcCode = amcCode
        self.amcBrandHex = amcBrandHex
        self.categoryRaw = category.rawValue
        self.units = units
        self.averageNAV = averageNAV
        self.investedAmount = investedAmount
        self.isELSS = isELSS
        self.tranchesData = (try? JSONEncoder().encode(tranches)) ?? Data()
    }

    public var category: FundCategory {
        FundCategory(rawValue: categoryRaw) ?? .equity
    }

    public var tranches: [ELSSTranche] {
        get { (try? JSONDecoder().decode([ELSSTranche].self, from: tranchesData)) ?? [] }
        set { tranchesData = (try? JSONEncoder().encode(newValue)) ?? Data() }
    }

    public func redeemableUnits(asOf date: Date = .now) -> Double {
        guard isELSS, !tranches.isEmpty else { return units }
        return tranches.filter { $0.isUnlocked(asOf: date) }.reduce(0) { $0 + $1.units }
    }
}

public enum SIPFrequency: String, CaseIterable, Identifiable, Codable, Sendable {
    case weekly = "Weekly"
    case monthly = "Monthly"
    case quarterly = "Quarterly"
    public var id: String { rawValue }
}

public enum SIPStatus: String, CaseIterable, Codable, Sendable {
    case active = "Active"
    case paused = "Paused"
    case missed = "Missed"
}

@Model
public final class SIPPlan {
    @Attribute(.unique) public var id: String
    public var fundID: String
    public var fundName: String
    public var amcCode: String
    public var amcBrandHex: String
    public var amount: Double
    public var frequencyRaw: String
    public var debitDay: Int
    public var statusRaw: String
    public var stepUpEnabled: Bool
    public var stepUpPercent: Double
    public var nextDebitDate: Date
    public var mandateID: String?
    public var isAMCSIP: Bool
    public var createdAt: Date
    public var pausedUntil: Date?

    public init(
        id: String = UUID().uuidString,
        fundID: String,
        fundName: String,
        amcCode: String,
        amcBrandHex: String,
        amount: Double,
        frequency: SIPFrequency = .monthly,
        debitDay: Int = 5,
        status: SIPStatus = .active,
        stepUpEnabled: Bool = false,
        stepUpPercent: Double = 10,
        nextDebitDate: Date,
        mandateID: String? = nil,
        isAMCSIP: Bool = false,
        createdAt: Date = .now,
        pausedUntil: Date? = nil
    ) {
        self.id = id
        self.fundID = fundID
        self.fundName = fundName
        self.amcCode = amcCode
        self.amcBrandHex = amcBrandHex
        self.amount = amount
        self.frequencyRaw = frequency.rawValue
        self.debitDay = debitDay
        self.statusRaw = status.rawValue
        self.stepUpEnabled = stepUpEnabled
        self.stepUpPercent = stepUpPercent
        self.nextDebitDate = nextDebitDate
        self.mandateID = mandateID
        self.isAMCSIP = isAMCSIP
        self.createdAt = createdAt
        self.pausedUntil = pausedUntil
    }

    public var frequency: SIPFrequency {
        get { SIPFrequency(rawValue: frequencyRaw) ?? .monthly }
        set { frequencyRaw = newValue.rawValue }
    }

    public var status: SIPStatus {
        get { SIPStatus(rawValue: statusRaw) ?? .active }
        set { statusRaw = newValue.rawValue }
    }
}

public enum OrderType: String, CaseIterable, Codable, Sendable {
    case buy = "Buy"
    case sip = "SIP"
    case redeem = "Redeem"
}

public enum OrderStatus: String, CaseIterable, Codable, Sendable {
    case pendingPayment = "Payment Pending"
    case processing = "Processing"
    case allotted = "Allotted"
    case failed = "Payment Failed"
    case cancelled = "Cancelled"
}

public enum PaymentMethod: String, CaseIterable, Identifiable, Codable, Sendable {
    case coinUPI = "Coin UPI"
    case gpay = "Google Pay"
    case phonePe = "PhonePe"
    case netbanking = "Netbanking"
    case mandateAutopay = "UPI Autopay Mandate"

    public var id: String { rawValue }

    public var subtitle: String {
        switch self {
        case .coinUPI: return "Instant transfer, zero charges"
        case .gpay: return "Pay via registered UPI ID"
        case .phonePe: return "Pay via registered UPI ID"
        case .netbanking: return "HDFC, ICICI, SBI & 40+ banks"
        case .mandateAutopay: return "Auto-debited on SIP date"
        }
    }

    public var sfSymbol: String {
        switch self {
        case .coinUPI, .gpay, .phonePe: return "indianrupeesign.circle"
        case .netbanking: return "building.columns"
        case .mandateAutopay: return "arrow.trianglehead.2.clockwise"
        }
    }
}

@Model
public final class OrderRecord {
    @Attribute(.unique) public var id: String
    public var fundID: String
    public var fundName: String
    public var amcCode: String
    public var orderTypeRaw: String
    public var statusRaw: String
    public var amount: Double
    public var estimatedUnits: Double
    public var applicableNAV: Double
    public var paymentMethodRaw: String
    public var isConditionalNAV: Bool
    public var targetNAV: Double?
    public var createdAt: Date
    public var settlementNote: String

    public init(
        id: String = UUID().uuidString,
        fundID: String,
        fundName: String,
        amcCode: String,
        orderType: OrderType,
        status: OrderStatus,
        amount: Double,
        estimatedUnits: Double,
        applicableNAV: Double,
        paymentMethod: PaymentMethod,
        isConditionalNAV: Bool = false,
        targetNAV: Double? = nil,
        createdAt: Date = .now,
        settlementNote: String = ""
    ) {
        self.id = id
        self.fundID = fundID
        self.fundName = fundName
        self.amcCode = amcCode
        self.orderTypeRaw = orderType.rawValue
        self.statusRaw = status.rawValue
        self.amount = amount
        self.estimatedUnits = estimatedUnits
        self.applicableNAV = applicableNAV
        self.paymentMethodRaw = paymentMethod.rawValue
        self.isConditionalNAV = isConditionalNAV
        self.targetNAV = targetNAV
        self.createdAt = createdAt
        self.settlementNote = settlementNote
    }

    public var orderType: OrderType { OrderType(rawValue: orderTypeRaw) ?? .buy }
    public var status: OrderStatus {
        get { OrderStatus(rawValue: statusRaw) ?? .processing }
        set { statusRaw = newValue.rawValue }
    }
    public var paymentMethod: PaymentMethod { PaymentMethod(rawValue: paymentMethodRaw) ?? .coinUPI }
}

public enum MandateStatus: String, CaseIterable, Codable, Sendable {
    case active = "Active"
    case pendingApproval = "Pending Approval"
    case revoked = "Revoked"
}

@Model
public final class MandateRecord {
    @Attribute(.unique) public var id: String
    public var bankName: String
    public var accountLast4: String
    public var upiHandle: String
    public var maxLimit: Double
    public var statusRaw: String
    public var createdAt: Date

    public init(
        id: String = UUID().uuidString,
        bankName: String,
        accountLast4: String,
        upiHandle: String,
        maxLimit: Double,
        status: MandateStatus = .active,
        createdAt: Date = .now
    ) {
        self.id = id
        self.bankName = bankName
        self.accountLast4 = accountLast4
        self.upiHandle = upiHandle
        self.maxLimit = maxLimit
        self.statusRaw = status.rawValue
        self.createdAt = createdAt
    }

    public var status: MandateStatus {
        get { MandateStatus(rawValue: statusRaw) ?? .active }
        set { statusRaw = newValue.rawValue }
    }
}

@Model
public final class CartItem {
    @Attribute(.unique) public var id: String
    public var fundID: String
    public var fundName: String
    public var amcCode: String
    public var amcBrandHex: String
    public var amount: Double
    public var addedAt: Date

    public init(
        id: String = UUID().uuidString,
        fundID: String,
        fundName: String,
        amcCode: String,
        amcBrandHex: String,
        amount: Double,
        addedAt: Date = .now
    ) {
        self.id = id
        self.fundID = fundID
        self.fundName = fundName
        self.amcCode = amcCode
        self.amcBrandHex = amcBrandHex
        self.amount = amount
        self.addedAt = addedAt
    }
}

@Model
public final class WatchlistItem {
    @Attribute(.unique) public var fundID: String
    public var addedAt: Date

    public init(fundID: String, addedAt: Date = .now) {
        self.fundID = fundID
        self.addedAt = addedAt
    }
}
