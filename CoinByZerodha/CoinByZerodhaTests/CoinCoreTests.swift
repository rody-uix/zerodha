import Foundation
import SwiftData
import Testing
@testable import CoinByZerodha

@Suite("FinancialMath Tests")
struct FinancialMathTests {
    @Test("Indian currency formatting uses lakh/crore grouping")
    func indianFormatting() {
        #expect(FinancialMath.formatINR(124500, showPaise: false) == "₹1,24,500")
        #expect(FinancialMath.formatINR(1000000, showPaise: false) == "₹10,00,000")
        #expect(FinancialMath.formatINR(-5000, showPaise: false) == "-₹5,000")
    }

    @Test("SIP future value compounds correctly and step-up increases final corpus")
    func sipProjection() {
        let base = FinancialMath.sipFutureValue(monthlyAmount: 10_000, annualRatePercent: 12, years: 10, annualStepUpPercent: 0)
        let stepped = FinancialMath.sipFutureValue(monthlyAmount: 10_000, annualRatePercent: 12, years: 10, annualStepUpPercent: 10)

        #expect(base.totalInvested == 1_200_000)
        #expect(base.futureValue > 2_200_000)
        #expect(stepped.totalInvested > base.totalInvested)
        #expect(stepped.futureValue > base.futureValue)
    }

    @Test("Lumpsum future value matches compound interest")
    func lumpsumProjection() {
        let proj = FinancialMath.lumpsumFutureValue(principal: 100_000, annualRatePercent: 10, years: 2)
        #expect(proj.totalInvested == 100_000)
        #expect(proj.futureValue == 121_000)
        #expect(proj.estimatedReturns == 21_000)
    }

    @Test("3:00 PM IST NAV cut-off classifies same-day vs next business day")
    func navCutOffLogic() {
        var ist = Calendar(identifier: .gregorian)
        ist.timeZone = TimeZone(identifier: "Asia/Kolkata")!

        // Monday 11:30 AM IST -> Same day NAV
        let morning = ist.date(from: DateComponents(year: 2026, month: 12, day: 28, hour: 11, minute: 30))!
        #expect(FinancialMath.evaluateNAVCutOff(at: morning).isSameDayNAV == true)

        // Monday 4:15 PM IST -> Next business day NAV
        let evening = ist.date(from: DateComponents(year: 2026, month: 12, day: 28, hour: 16, minute: 15))!
        #expect(FinancialMath.evaluateNAVCutOff(at: evening).isSameDayNAV == false)
    }
}

@Suite("OrderExecutionEngine & PortfolioStore Tests")
struct OrderAndStoreTests {
    @Test("Buy validation enforces minimum investment and ₹1L UPI cap")
    func buyValidation() {
        #expect(throws: OrderValidationError.belowMinimum(minAmount: 1000)) {
            try OrderExecutionEngine.validateBuy(amount: 500, minInvestment: 1000, paymentMethod: .coinUPI)
        }
        #expect(throws: OrderValidationError.exceedsMaximum(maxAmount: 100_000)) {
            try OrderExecutionEngine.validateBuy(amount: 150_000, minInvestment: 1000, paymentMethod: .coinUPI)
        }
        #expect(throws: Never.self) {
            try OrderExecutionEngine.validateBuy(amount: 150_000, minInvestment: 1000, paymentMethod: .netbanking)
        }
    }

    @Test("CDSL OTP requires 6 digits")
    func cdslOTPValidation() {
        #expect(throws: OrderValidationError.invalidOTP) {
            try OrderExecutionEngine.verifyMockCDSLOTP("1234")
        }
        #expect(throws: Never.self) {
            try OrderExecutionEngine.verifyMockCDSLOTP("482910")
        }
    }

    @MainActor
    @Test("PortfolioStore seeds funds, places buy orders, enforces ELSS lock-in, and toggles SIPs")
    func storeLifecycle() throws {
        let schema = Schema([
            Fund.self, Holding.self, SIPPlan.self, OrderRecord.self,
            MandateRecord.self, CartItem.self, WatchlistItem.self,
        ])
        let container = try ModelContainer(
            for: schema,
            configurations: [ModelConfiguration(schema: schema, isStoredInMemoryOnly: true)]
        )
        let store = PortfolioStore(context: container.mainContext)

        #expect(store.funds.count >= 18)
        #expect(store.holdings.count == 4)
        #expect(store.totalCurrentValue > store.totalInvested)

        // ELSS holding has 320 unlocked units out of 520 total
        let elss = try #require(store.holdings.first(where: { $0.isELSS }))
        #expect(elss.redeemableUnits() == 320.0)
        #expect(throws: OrderValidationError.insufficientRedeemableUnits(available: 320.0)) {
            try store.redeemHolding(elss, unitsToRedeem: 450, cdslOTP: "123456")
        }

        // Valid redemption of 100 unlocked units succeeds
        let redeemOrder = try store.redeemHolding(elss, unitsToRedeem: 100, cdslOTP: "123456")
        #expect(redeemOrder.orderType == .redeem)
        #expect(elss.units == 420.0)

        // Buy order updates holding and creates order record
        let ppfas = try #require(store.fund(for: "122639"))
        let beforeInvested = store.totalInvested
        let buyOrder = try store.placeBuyOrder(fund: ppfas, amount: 5000, paymentMethod: .coinUPI)
        #expect(buyOrder.status == .allotted)
        #expect(store.totalInvested == beforeInvested + 5000)

        // SIP toggle pauses & resumes
        let sip = try #require(store.sipPlans.first)
        #expect(sip.status == .active)
        store.toggleSIPStatus(sip)
        #expect(sip.status == .paused)
        store.toggleSIPStatus(sip)
        #expect(sip.status == .active)
    }
}
