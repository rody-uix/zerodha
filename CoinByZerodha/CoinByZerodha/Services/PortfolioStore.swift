import Foundation
import Observation
import SwiftData

@Observable
@MainActor
public final class PortfolioStore {
    public private(set) var funds: [Fund] = []
    public private(set) var holdings: [Holding] = []
    public private(set) var sipPlans: [SIPPlan] = []
    public private(set) var orders: [OrderRecord] = []
    public private(set) var mandates: [MandateRecord] = []
    public private(set) var cartItems: [CartItem] = []
    public private(set) var watchlistIDs: Set<String> = []
    public private(set) var isSyncingLiveNAVs: Bool = false
    public private(set) var lastLiveSyncDate: Date?

    private let context: ModelContext

    public init(context: ModelContext) {
        self.context = context
        MockDataSeeder.seedIfNeeded(context: context, includeDemoPortfolio: true)
        reloadAll()
    }

    public func reloadAll() {
        funds = (try? context.fetch(FetchDescriptor<Fund>(sortBy: [SortDescriptor(\.aumCrores, order: .reverse)]))) ?? []
        holdings = (try? context.fetch(FetchDescriptor<Holding>(sortBy: [SortDescriptor(\.investedAmount, order: .reverse)]))) ?? []
        sipPlans = (try? context.fetch(FetchDescriptor<SIPPlan>(sortBy: [SortDescriptor(\.nextDebitDate)]))) ?? []
        orders = (try? context.fetch(FetchDescriptor<OrderRecord>(sortBy: [SortDescriptor(\.createdAt, order: .reverse)]))) ?? []
        mandates = (try? context.fetch(FetchDescriptor<MandateRecord>(sortBy: [SortDescriptor(\.createdAt, order: .reverse)]))) ?? []
        cartItems = (try? context.fetch(FetchDescriptor<CartItem>(sortBy: [SortDescriptor(\.addedAt, order: .reverse)]))) ?? []
        let wl = (try? context.fetch(FetchDescriptor<WatchlistItem>())) ?? []
        watchlistIDs = Set(wl.map(\.fundID))
    }

    // MARK: - Computed Portfolio Summary

    public func fund(for id: String) -> Fund? {
        funds.first(where: { $0.id == id })
    }

    public func currentValue(for holding: Holding) -> Double {
        let nav = fund(for: holding.fundID)?.currentNAV ?? holding.averageNAV
        return holding.units * nav
    }

    public func dayChange(for holding: Holding) -> Double {
        guard let f = fund(for: holding.fundID) else { return 0 }
        return holding.units * (f.currentNAV - f.previousNAV)
    }

    public var totalInvested: Double {
        holdings.reduce(0) { $0 + $1.investedAmount }
    }

    public var totalCurrentValue: Double {
        holdings.reduce(0) { $0 + currentValue(for: $1) }
    }

    public var totalPnL: Double {
        totalCurrentValue - totalInvested
    }

    public var totalPnLPercent: Double {
        guard totalInvested > 0 else { return 0 }
        return (totalPnL / totalInvested) * 100.0
    }

    public var totalDayChange: Double {
        holdings.reduce(0) { $0 + dayChange(for: $1) }
    }

    public var portfolioXIRR: Double {
        FinancialMath.approximateXIRR(invested: totalInvested, currentValue: totalCurrentValue)
    }

    public var activeSIPMonthlyTotal: Double {
        sipPlans.filter { $0.status == .active }.reduce(0) { $0 + $1.amount }
    }

    // MARK: - Mutations

    @discardableResult
    public func placeBuyOrder(
        fund: Fund,
        amount: Double,
        paymentMethod: PaymentMethod,
        isConditionalNAV: Bool = false,
        targetNAV: Double? = nil,
        simulateFailure: Bool = false
    ) throws -> OrderRecord {
        try OrderExecutionEngine.validateBuy(
            amount: amount,
            minInvestment: fund.minLumpsum,
            paymentMethod: paymentMethod
        )

        let cutOff = FinancialMath.evaluateNAVCutOff()
        let units = amount / max(fund.currentNAV, 0.01)
        let status: OrderStatus = simulateFailure ? .failed : .allotted

        let order = OrderRecord(
            fundID: fund.id,
            fundName: fund.name,
            amcCode: fund.amcCode,
            orderType: .buy,
            status: status,
            amount: amount,
            estimatedUnits: units,
            applicableNAV: fund.currentNAV,
            paymentMethod: paymentMethod,
            isConditionalNAV: isConditionalNAV,
            targetNAV: targetNAV,
            settlementNote: cutOff.headline
        )
        context.insert(order)

        if !simulateFailure {
            if let existing = holdings.first(where: { $0.fundID == fund.id }) {
                let newInvested = existing.investedAmount + amount
                let newUnits = existing.units + units
                existing.investedAmount = newInvested
                existing.units = newUnits
                existing.averageNAV = newInvested / max(newUnits, 0.0001)
                if existing.isELSS {
                    var list = existing.tranches
                    list.append(ELSSTranche(purchaseDate: .now, units: units, navAtPurchase: fund.currentNAV))
                    existing.tranches = list
                }
            } else {
                let tranches = fund.isELSS ? [ELSSTranche(purchaseDate: .now, units: units, navAtPurchase: fund.currentNAV)] : []
                context.insert(Holding(
                    fundID: fund.id,
                    fundName: fund.name,
                    amcCode: fund.amcCode,
                    amcBrandHex: fund.amcBrandHex,
                    category: fund.category,
                    units: units,
                    averageNAV: fund.currentNAV,
                    investedAmount: amount,
                    isELSS: fund.isELSS,
                    tranches: tranches
                ))
            }
        }

        try? context.save()
        reloadAll()
        return order
    }

    @discardableResult
    public func createSIP(
        fund: Fund,
        amount: Double,
        frequency: SIPFrequency,
        debitDay: Int,
        stepUpEnabled: Bool,
        stepUpPercent: Double,
        mandateID: String?,
        isAMCSIP: Bool = false
    ) throws -> SIPPlan {
        if amount < fund.minSIP {
            throw OrderValidationError.belowMinimum(minAmount: fund.minSIP)
        }
        let nextDate = Calendar.current.date(byAdding: .day, value: 15, to: .now) ?? .now
        let plan = SIPPlan(
            fundID: fund.id,
            fundName: fund.name,
            amcCode: fund.amcCode,
            amcBrandHex: fund.amcBrandHex,
            amount: amount,
            frequency: frequency,
            debitDay: debitDay,
            status: .active,
            stepUpEnabled: stepUpEnabled,
            stepUpPercent: stepUpPercent,
            nextDebitDate: nextDate,
            mandateID: mandateID,
            isAMCSIP: isAMCSIP
        )
        context.insert(plan)
        try? context.save()
        reloadAll()
        return plan
    }

    public func toggleSIPStatus(_ plan: SIPPlan) {
        if plan.status == .active {
            plan.status = .paused
            plan.pausedUntil = Calendar.current.date(byAdding: .month, value: 1, to: .now)
        } else {
            plan.status = .active
            plan.pausedUntil = nil
        }
        try? context.save()
        reloadAll()
    }

    @discardableResult
    public func redeemHolding(_ holding: Holding, unitsToRedeem: Double, cdslOTP: String) throws -> OrderRecord {
        try OrderExecutionEngine.verifyMockCDSLOTP(cdslOTP)
        let redeemable = holding.redeemableUnits()
        try OrderExecutionEngine.validateRedemption(requestedUnits: unitsToRedeem, redeemableUnits: redeemable)

        let nav = fund(for: holding.fundID)?.currentNAV ?? holding.averageNAV
        let amount = unitsToRedeem * nav

        let order = OrderRecord(
            fundID: holding.fundID,
            fundName: holding.fundName,
            amcCode: holding.amcCode,
            orderType: .redeem,
            status: .processing,
            amount: amount,
            estimatedUnits: unitsToRedeem,
            applicableNAV: nav,
            paymentMethod: .netbanking,
            settlementNote: "CDSL authorised. Bank credit expected in T+2 business days."
        )
        context.insert(order)

        let remainingUnits = max(0, holding.units - unitsToRedeem)
        if remainingUnits < 0.01 {
            context.delete(holding)
        } else {
            let ratio = remainingUnits / max(holding.units, 0.0001)
            holding.units = remainingUnits
            holding.investedAmount *= ratio
        }

        try? context.save()
        reloadAll()
        return order
    }

    public func toggleWatchlist(fundID: String) {
        if let existing = try? context.fetch(FetchDescriptor<WatchlistItem>(predicate: #Predicate { $0.fundID == fundID })).first {
            context.delete(existing)
        } else {
            context.insert(WatchlistItem(fundID: fundID))
        }
        try? context.save()
        reloadAll()
    }

    public func addToCart(fund: Fund, amount: Double) {
        if let existing = cartItems.first(where: { $0.fundID == fund.id }) {
            existing.amount = amount
        } else {
            context.insert(CartItem(
                fundID: fund.id,
                fundName: fund.name,
                amcCode: fund.amcCode,
                amcBrandHex: fund.amcBrandHex,
                amount: amount
            ))
        }
        try? context.save()
        reloadAll()
    }

    public func removeFromCart(_ item: CartItem) {
        context.delete(item)
        try? context.save()
        reloadAll()
    }

    public func resetDemoData(populated: Bool) {
        try? context.delete(model: Holding.self)
        try? context.delete(model: SIPPlan.self)
        try? context.delete(model: OrderRecord.self)
        try? context.delete(model: MandateRecord.self)
        try? context.delete(model: CartItem.self)
        try? context.delete(model: WatchlistItem.self)
        if populated {
            MockDataSeeder.seedDemoPortfolio(context: context, funds: funds)
        }
        try? context.save()
        reloadAll()
    }

    /// Optional zero-cost live NAV refresh via public api.mfapi.in (fails silently to cached mock NAVs if offline).
    public func refreshLiveNAVs() async {
        guard !isSyncingLiveNAVs else { return }
        isSyncingLiveNAVs = true
        defer { isSyncingLiveNAVs = false }

        for fund in funds.prefix(8) {
            if let result = try? await MFAPIService.shared.fetchLatestNAV(schemeCode: fund.id) {
                fund.previousNAV = result.previous
                fund.currentNAV = result.latest
                fund.navDate = result.date
            }
        }
        try? context.save()
        lastLiveSyncDate = .now
        reloadAll()
    }
}
