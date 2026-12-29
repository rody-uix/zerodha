import Foundation

public struct NAVCutOffResult: Sendable, Equatable {
    public let isSameDayNAV: Bool
    public let headline: String
    public let detail: String
    public let allotmentDate: Date
}

public struct SIPProjection: Sendable, Equatable {
    public let totalInvested: Double
    public let estimatedReturns: Double
    public let futureValue: Double
}

public enum FinancialMath {
    private static let indianCurrencyFormatter: NumberFormatter = {
        let f = NumberFormatter()
        f.numberStyle = .currency
        f.locale = Locale(identifier: "en_IN")
        f.currencySymbol = "₹"
        f.maximumFractionDigits = 2
        f.minimumFractionDigits = 0
        return f
    }()

    private static let indianWholeFormatter: NumberFormatter = {
        let f = NumberFormatter()
        f.numberStyle = .currency
        f.locale = Locale(identifier: "en_IN")
        f.currencySymbol = "₹"
        f.maximumFractionDigits = 0
        f.minimumFractionDigits = 0
        return f
    }()

    /// Formats an INR amount with Indian grouping (e.g., ₹1,24,500 or ₹1,24,500.50).
    public static func formatINR(_ amount: Double, showPaise: Bool = true) -> String {
        let absAmount = abs(amount)
        let formatted: String
        if showPaise {
            formatted = indianCurrencyFormatter.string(from: NSNumber(value: absAmount)) ?? "₹\(absAmount)"
        } else {
            formatted = indianWholeFormatter.string(from: NSNumber(value: absAmount)) ?? "₹\(Int(absAmount))"
        }
        return amount < 0 ? "-\(formatted)" : formatted
    }

    public static func formatSignedPercent(_ value: Double) -> String {
        let sign = value >= 0 ? "+" : ""
        return "\(sign)\(String(format: "%.2f", value))%"
    }

    public static func formatNAV(_ nav: Double) -> String {
        "₹\(String(format: "%.2f", nav))"
    }

    /// Standard SIP future value with optional annual step-up percentage.
    public static func sipFutureValue(
        monthlyAmount: Double,
        annualRatePercent: Double,
        years: Int,
        annualStepUpPercent: Double = 0
    ) -> SIPProjection {
        guard monthlyAmount > 0, years > 0 else {
            return SIPProjection(totalInvested: 0, estimatedReturns: 0, futureValue: 0)
        }
        let monthlyRate = (annualRatePercent / 100.0) / 12.0
        var totalInvested = 0.0
        var corpus = 0.0
        var currentMonthly = monthlyAmount

        for year in 0..<years {
            if year > 0 && annualStepUpPercent > 0 {
                currentMonthly *= (1.0 + annualStepUpPercent / 100.0)
            }
            for _ in 0..<12 {
                totalInvested += currentMonthly
                corpus = (corpus + currentMonthly) * (1.0 + monthlyRate)
            }
        }
        let returns = max(0, corpus - totalInvested)
        return SIPProjection(
            totalInvested: totalInvested.rounded(),
            estimatedReturns: returns.rounded(),
            futureValue: corpus.rounded()
        )
    }

    /// Compound lumpsum future value.
    public static func lumpsumFutureValue(
        principal: Double,
        annualRatePercent: Double,
        years: Int
    ) -> SIPProjection {
        guard principal > 0, years > 0 else {
            return SIPProjection(totalInvested: 0, estimatedReturns: 0, futureValue: 0)
        }
        let fv = principal * pow(1.0 + annualRatePercent / 100.0, Double(years))
        return SIPProjection(
            totalInvested: principal.rounded(),
            estimatedReturns: max(0, fv - principal).rounded(),
            futureValue: fv.rounded()
        )
    }

    /// SEBI 3:00 PM IST cut-off disclosure logic for mutual fund NAV allotment.
    public static func evaluateNAVCutOff(at date: Date = .now) -> NAVCutOffResult {
        var istCalendar = Calendar(identifier: .gregorian)
        istCalendar.timeZone = TimeZone(identifier: "Asia/Kolkata") ?? .current

        let weekday = istCalendar.component(.weekday, from: date) // 1 = Sun, 7 = Sat
        let hour = istCalendar.component(.hour, from: date)
        let isWeekend = (weekday == 1 || weekday == 7)
        let beforeCutOff = !isWeekend && hour < 15

        if beforeCutOff {
            return NAVCutOffResult(
                isSameDayNAV: true,
                headline: "Eligible for today's NAV",
                detail: "Complete payment before 3:00 PM IST so funds reach the clearing corporation today. Units usually appear in Investments on the next business day.",
                allotmentDate: date
            )
        } else {
            var nextDay = istCalendar.date(byAdding: .day, value: 1, to: date) ?? date
            while [1, 7].contains(istCalendar.component(.weekday, from: nextDay)) {
                nextDay = istCalendar.date(byAdding: .day, value: 1, to: nextDay) ?? nextDay
            }
            return NAVCutOffResult(
                isSameDayNAV: false,
                headline: "Allotted at next business day's NAV",
                detail: "Orders placed after the 3:00 PM IST cut-off or on market holidays receive the next business day's closing NAV once funds are realised at the clearing corporation.",
                allotmentDate: nextDay
            )
        }
    }

    /// Computes annualized approximate XIRR / CAGR from total invested, current value, and average holding years.
    public static func approximateXIRR(invested: Double, currentValue: Double, years: Double = 1.6) -> Double {
        guard invested > 0, currentValue > 0, years > 0 else { return 0 }
        return (pow(currentValue / invested, 1.0 / years) - 1.0) * 100.0
    }
}
