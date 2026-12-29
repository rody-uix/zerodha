import Foundation

public enum OrderValidationError: LocalizedError, Sendable, Equatable {
    case belowMinimum(minAmount: Double)
    case exceedsMaximum(maxAmount: Double)
    case insufficientRedeemableUnits(available: Double)
    case invalidOTP

    public var errorDescription: String? {
        switch self {
        case .belowMinimum(let min):
            return "Minimum investment for this fund is \(FinancialMath.formatINR(min, showPaise: false))."
        case .exceedsMaximum(let max):
            return "Single UPI order limit is \(FinancialMath.formatINR(max, showPaise: false))."
        case .insufficientRedeemableUnits(let avail):
            return "Only \(String(format: "%.2f", avail)) unlocked units are available to redeem."
        case .invalidOTP:
            return "Enter the 6-digit CDSL OTP sent to your registered mobile."
        }
    }
}

public enum OrderExecutionEngine {
    public static let upiSingleOrderLimit: Double = 100_000

    public static func validateBuy(
        amount: Double,
        minInvestment: Double,
        paymentMethod: PaymentMethod
    ) throws {
        if amount < minInvestment {
            throw OrderValidationError.belowMinimum(minAmount: minInvestment)
        }
        if [.coinUPI, .gpay, .phonePe].contains(paymentMethod) && amount > upiSingleOrderLimit {
            throw OrderValidationError.exceedsMaximum(maxAmount: upiSingleOrderLimit)
        }
    }

    public static func validateRedemption(
        requestedUnits: Double,
        redeemableUnits: Double
    ) throws {
        guard requestedUnits > 0, requestedUnits <= redeemableUnits + 0.0001 else {
            throw OrderValidationError.insufficientRedeemableUnits(available: redeemableUnits)
        }
    }

    public static func verifyMockCDSLOTP(_ otp: String) throws {
        let digits = otp.filter(\.isNumber)
        guard digits.count == 6 else {
            throw OrderValidationError.invalidOTP
        }
    }
}
