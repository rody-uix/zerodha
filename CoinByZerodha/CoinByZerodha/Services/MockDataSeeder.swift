import Foundation
import SwiftData

public enum MockDataSeeder {
    /// Deterministic historical NAV curve generator so Swift Charts renders smooth, authentic 5Y history offline.
    public static func generateNAVHistory(currentNAV: Double, cagrPercent: Double, seed: Int) -> [NAVPoint] {
        let totalPoints = 60 // Monthly points over 5 years
        let monthlyGrowth = pow(1.0 + cagrPercent / 100.0, 1.0 / 12.0) - 1.0
        let calendar = Calendar.current
        let today = Date.now

        var navs: [Double] = Array(repeating: currentNAV, count: totalPoints)
        var cursor = currentNAV
        for idx in stride(from: totalPoints - 2, through: 0, by: -1) {
            let wave = sin(Double(idx + seed) * 0.65) * 0.018 + cos(Double(idx * 2 + seed) * 0.35) * 0.011
            let step = max(0.92, min(1.09, 1.0 + monthlyGrowth + wave))
            cursor = max(10.0, cursor / step)
            navs[idx] = (cursor * 100).rounded() / 100
        }
        navs[totalPoints - 1] = currentNAV

        return navs.enumerated().map { idx, nav in
            let monthsAgo = (totalPoints - 1) - idx
            let dt = calendar.date(byAdding: .month, value: -monthsAgo, to: today) ?? today
            return NAVPoint(date: dt, nav: nav)
        }
    }

    public static func makeDefaultFunds() -> [Fund] {
        let specs: [(
            id: String, name: String, amc: String, code: String, hex: String,
            cat: FundCategory, sub: String, risk: RiskLevel, nav: Double, prev: Double,
            r1: Double, r3: Double, r5: Double, exp: Double, exit: String, aum: Double,
            minLump: Double, minSIP: Double, mgr: String, elss: Bool, holdings: [StockAllocation]
        )] = [
            (
                "122639", "Parag Parikh Flexi Cap Fund", "PPFAS Mutual Fund", "PPFAS", "#1B6B50",
                .equity, "Flexi Cap", .veryHigh, 84.62, 84.18, 24.8, 21.4, 24.1, 0.62,
                "2% within 365 days, 1% between 366-730 days", 82450, 1000, 1000, "Rajeev Thakkar", false,
                [
                    StockAllocation(name: "HDFC Bank", sector: "Financials", weightPercent: 8.1),
                    StockAllocation(name: "Bajaj Holdings", sector: "Financials", weightPercent: 6.9),
                    StockAllocation(name: "Coal India", sector: "Energy", weightPercent: 5.9),
                    StockAllocation(name: "ITC Ltd", sector: "FMCG", weightPercent: 5.6),
                    StockAllocation(name: "Alphabet Inc", sector: "Global Tech", weightPercent: 5.1)
                ]
            ),
            (
                "118989", "HDFC Mid-Cap Opportunities Fund", "HDFC Mutual Fund", "HDFC", "#004C8F",
                .equity, "Mid Cap", .veryHigh, 189.45, 188.20, 29.4, 26.8, 28.5, 0.76,
                "1% if redeemed within 1 year", 74120, 100, 100, "Chirag Setalvad", false,
                [
                    StockAllocation(name: "Indian Hotels Co", sector: "Consumer", weightPercent: 4.5),
                    StockAllocation(name: "Max Financial", sector: "Financials", weightPercent: 4.1),
                    StockAllocation(name: "Coforge Ltd", sector: "Technology", weightPercent: 3.8),
                    StockAllocation(name: "Persistent Systems", sector: "Technology", weightPercent: 3.6)
                ]
            ),
            (
                "119598", "SBI Nifty 50 Index Fund", "SBI Mutual Fund", "SBI", "#1F4E9E",
                .index, "Nifty 50 Index", .veryHigh, 214.12, 213.40, 15.6, 14.2, 16.4, 0.18,
                "0.20% if redeemed within 15 days", 9240, 5000, 500, "Raviprakash Sharma", false,
                [
                    StockAllocation(name: "HDFC Bank", sector: "Financials", weightPercent: 11.8),
                    StockAllocation(name: "Reliance Industries", sector: "Energy", weightPercent: 9.2),
                    StockAllocation(name: "ICICI Bank", sector: "Financials", weightPercent: 8.3),
                    StockAllocation(name: "Infosys", sector: "Technology", weightPercent: 6.1)
                ]
            ),
            (
                "135781", "Mirae Asset ELSS Tax Saver Fund", "Mirae Asset", "MIRAE", "#E66A00",
                .elss, "ELSS Tax Saver", .veryHigh, 49.84, 49.51, 21.2, 17.6, 21.8, 0.58,
                "Nil (3-year mandatory SEBI lock-in)", 24860, 500, 500, "Neelesh Surana", true,
                [
                    StockAllocation(name: "HDFC Bank", sector: "Financials", weightPercent: 7.9),
                    StockAllocation(name: "ICICI Bank", sector: "Financials", weightPercent: 6.8),
                    StockAllocation(name: "Axis Bank", sector: "Financials", weightPercent: 5.4),
                    StockAllocation(name: "Infosys", sector: "Technology", weightPercent: 5.0)
                ]
            ),
            (
                "120847", "Quant Small Cap Fund", "Quant Mutual Fund", "QUANT", "#2D2A32",
                .equity, "Small Cap", .veryHigh, 268.34, 269.10, 31.8, 29.4, 41.2, 0.64,
                "1% if redeemed within 1 year", 26400, 5000, 1000, "Sanjeev Sharma", false,
                [
                    StockAllocation(name: "Reliance Industries", sector: "Energy", weightPercent: 9.5),
                    StockAllocation(name: "Jio Financial", sector: "Financials", weightPercent: 6.7),
                    StockAllocation(name: "Aegis Logistics", sector: "Logistics", weightPercent: 4.2)
                ]
            ),
            (
                "118778", "Nippon India Small Cap Fund", "Nippon India MF", "NIPPON", "#C62828",
                .equity, "Small Cap", .veryHigh, 178.92, 177.95, 28.6, 27.9, 32.4, 0.68,
                "1% if redeemed within 1 month", 61200, 5000, 100, "Samir Rachh", false,
                [
                    StockAllocation(name: "MCX India", sector: "Financials", weightPercent: 2.9),
                    StockAllocation(name: "HDFC Bank", sector: "Financials", weightPercent: 2.6),
                    StockAllocation(name: "Tube Investments", sector: "Auto", weightPercent: 2.4)
                ]
            ),
            (
                "120503", "Axis ELSS Tax Saver Fund", "Axis Mutual Fund", "AXIS", "#97144D",
                .elss, "ELSS Tax Saver", .veryHigh, 96.40, 96.05, 18.4, 13.1, 15.8, 0.78,
                "Nil (3-year mandatory SEBI lock-in)", 36100, 500, 500, "Shreyash Devalkar", true,
                [
                    StockAllocation(name: "Torrent Power", sector: "Utilities", weightPercent: 7.2),
                    StockAllocation(name: "Bajaj Finance", sector: "Financials", weightPercent: 6.5),
                    StockAllocation(name: "TCS", sector: "Technology", weightPercent: 5.9)
                ]
            ),
            (
                "120716", "UTI Nifty 50 Index Fund", "UTI Mutual Fund", "UTI", "#1A4789",
                .index, "Nifty 50 Index", .veryHigh, 168.55, 167.98, 15.7, 14.3, 16.5, 0.17,
                "Nil", 19840, 5000, 500, "Sharwan Kumar Goyal", false,
                [
                    StockAllocation(name: "HDFC Bank", sector: "Financials", weightPercent: 11.8),
                    StockAllocation(name: "Reliance Industries", sector: "Energy", weightPercent: 9.2),
                    StockAllocation(name: "ICICI Bank", sector: "Financials", weightPercent: 8.3)
                ]
            ),
            (
                "120586", "ICICI Prudential Bluechip Fund", "ICICI Prudential", "ICICI", "#B02A30",
                .equity, "Large Cap", .veryHigh, 112.18, 111.72, 22.1, 18.9, 20.4, 0.86,
                "1% if redeemed within 1 year", 63800, 100, 100, "Anish Tawakley", false,
                [
                    StockAllocation(name: "ICICI Bank", sector: "Financials", weightPercent: 9.1),
                    StockAllocation(name: "HDFC Bank", sector: "Financials", weightPercent: 8.4),
                    StockAllocation(name: "Larsen & Toubro", sector: "Infrastructure", weightPercent: 6.2)
                ]
            ),
            (
                "147622", "Motilal Oswal Midcap Fund", "Motilal Oswal MF", "MOTILAL", "#F5A623",
                .equity, "Mid Cap", .veryHigh, 108.76, 107.88, 42.6, 33.4, 31.9, 0.57,
                "1% if redeemed within 15 days", 22900, 500, 500, "Niket Shah", false,
                [
                    StockAllocation(name: "Persistent Systems", sector: "Technology", weightPercent: 9.8),
                    StockAllocation(name: "Coforge Ltd", sector: "Technology", weightPercent: 9.4),
                    StockAllocation(name: "Kalyan Jewellers", sector: "Consumer", weightPercent: 8.7)
                ]
            ),
            (
                "119062", "HDFC Balanced Advantage Fund", "HDFC Mutual Fund", "HDFC", "#004C8F",
                .hybrid, "Dynamic Asset Allocation", .high, 524.30, 522.90, 20.4, 21.8, 22.6, 0.78,
                "1% above 15% units within 1 year", 94200, 100, 100, "Gopal Agrawal", false,
                [
                    StockAllocation(name: "State Bank of India", sector: "Financials", weightPercent: 6.4),
                    StockAllocation(name: "HDFC Bank", sector: "Financials", weightPercent: 5.8),
                    StockAllocation(name: "GOI 7.18% 2033", sector: "Sovereign Debt", weightPercent: 4.9)
                ]
            ),
            (
                "120594", "ICICI Prudential Equity & Debt Fund", "ICICI Prudential", "ICICI", "#B02A30",
                .hybrid, "Aggressive Hybrid", .veryHigh, 392.15, 391.20, 21.8, 20.9, 23.1, 0.96,
                "1% above 30% units within 1 year", 40300, 5000, 100, "Sankaran Naren", false,
                [
                    StockAllocation(name: "NTPC Ltd", sector: "Utilities", weightPercent: 6.1),
                    StockAllocation(name: "ICICI Bank", sector: "Financials", weightPercent: 5.9),
                    StockAllocation(name: "Bharti Airtel", sector: "Telecom", weightPercent: 5.2)
                ]
            ),
            (
                "119091", "HDFC Liquid Fund", "HDFC Mutual Fund", "HDFC", "#004C8F",
                .debt, "Liquid", .low, 4912.40, 4911.45, 7.32, 6.48, 5.42, 0.20,
                "Graded 0.007% to 0.0045% within 7 days", 64500, 100, 100, "Anupam Joshi", false,
                [
                    StockAllocation(name: "91-Day T-Bill", sector: "Sovereign", weightPercent: 18.4),
                    StockAllocation(name: "NABARD CP", sector: "AAA PSU", weightPercent: 8.2),
                    StockAllocation(name: "SIDBI CD", sector: "AAA PSU", weightPercent: 6.5)
                ]
            ),
            (
                "119775", "Kotak Corporate Bond Fund", "Kotak Mahindra MF", "KOTAK", "#D32F2F",
                .debt, "Corporate Bond", .moderate, 3684.10, 3683.20, 7.85, 6.42, 6.55, 0.34,
                "Nil", 14200, 100, 100, "Deepak Agrawal", false,
                [
                    StockAllocation(name: "REC Ltd AAA Bond", sector: "PSU Debt", weightPercent: 9.2),
                    StockAllocation(name: "PFC AAA Bond", sector: "PSU Debt", weightPercent: 8.4),
                    StockAllocation(name: "HDFC Bank Infra", sector: "Bank Debt", weightPercent: 7.1)
                ]
            ),
            (
                "119835", "SBI Gold Direct Plan Growth", "SBI Mutual Fund", "SBI", "#1F4E9E",
                .gold, "Gold ETF FoF", .high, 25.92, 25.78, 23.4, 16.8, 13.9, 0.10,
                "1% if redeemed within 15 days", 2840, 5000, 500, "Raviprakash Sharma", false,
                [
                    StockAllocation(name: "SBI Gold ETF", sector: "Physical Gold 99.5%", weightPercent: 99.4)
                ]
            ),
            (
                "148404", "Zerodha Nifty LargeMidcap 250 Index", "Zerodha Fund House", "ZERODHA", "#387ED1",
                .index, "Large & Midcap Index", .veryHigh, 13.84, 13.79, 21.6, 18.4, 20.1, 0.25,
                "Nil", 2180, 100, 100, "Kedarnath Mirajkar", false,
                [
                    StockAllocation(name: "HDFC Bank", sector: "Financials", weightPercent: 5.9),
                    StockAllocation(name: "Reliance Industries", sector: "Energy", weightPercent: 4.6),
                    StockAllocation(name: "Max Healthcare", sector: "Healthcare", weightPercent: 1.4)
                ]
            ),
            (
                "148405", "Zerodha ELSS Tax Saver Nifty LargeMidcap 250", "Zerodha Fund House", "ZERODHA", "#387ED1",
                .elss, "ELSS Index", .veryHigh, 13.91, 13.86, 21.5, 18.2, 19.9, 0.25,
                "Nil (3-year mandatory SEBI lock-in)", 1420, 500, 500, "Kedarnath Mirajkar", true,
                [
                    StockAllocation(name: "HDFC Bank", sector: "Financials", weightPercent: 5.9),
                    StockAllocation(name: "ICICI Bank", sector: "Financials", weightPercent: 4.1),
                    StockAllocation(name: "Trent Ltd", sector: "Retail", weightPercent: 1.8)
                ]
            ),
            (
                "145552", "Tata Digital India Fund", "Tata Mutual Fund", "TATA", "#0D47A1",
                .equity, "Sectoral Technology", .veryHigh, 54.18, 53.92, 26.4, 15.2, 27.6, 0.34,
                "0.25% if redeemed within 30 days", 11900, 5000, 100, "Meeta Shetty", false,
                [
                    StockAllocation(name: "Infosys", sector: "Technology", weightPercent: 21.4),
                    StockAllocation(name: "TCS", sector: "Technology", weightPercent: 16.2),
                    StockAllocation(name: "Tech Mahindra", sector: "Technology", weightPercent: 9.1)
                ]
            ),
        ]

        return specs.enumerated().map { idx, s in
            Fund(
                id: s.id,
                name: s.name,
                amcName: s.amc,
                amcCode: s.code,
                amcBrandHex: s.hex,
                category: s.cat,
                subCategory: s.sub,
                riskLevel: s.risk,
                currentNAV: s.nav,
                previousNAV: s.prev,
                navDate: .now,
                return1Y: s.r1,
                return3Y: s.r3,
                return5Y: s.r5,
                expenseRatio: s.exp,
                exitLoadText: s.exit,
                aumCrores: s.aum,
                minLumpsum: s.minLump,
                minSIP: s.minSIP,
                fundManager: s.mgr,
                isELSS: s.elss,
                lockInYears: s.elss ? 3 : 0,
                navHistory: generateNAVHistory(currentNAV: s.nav, cagrPercent: s.r5, seed: idx + 1),
                topHoldings: s.holdings
            )
        }
    }

    @MainActor
    public static func seedIfNeeded(context: ModelContext, includeDemoPortfolio: Bool = true) {
        let existingCount = (try? context.fetchCount(FetchDescriptor<Fund>())) ?? 0
        guard existingCount == 0 else { return }

        let funds = makeDefaultFunds()
        for f in funds { context.insert(f) }

        if includeDemoPortfolio {
            seedDemoPortfolio(context: context, funds: funds)
        }
        try? context.save()
    }

    @MainActor
    public static func seedDemoPortfolio(context: ModelContext, funds: [Fund]) {
        let calendar = Calendar.current
        let today = Date.now

        // 1. Active UPI Mandate
        let hdfcMandate = MandateRecord(
            id: "MND-HDFC-01",
            bankName: "HDFC Bank",
            accountLast4: "4821",
            upiHandle: "rodip@okhdfcbank",
            maxLimit: 100_000,
            status: .active,
            createdAt: calendar.date(byAdding: .month, value: -8, to: today) ?? today
        )
        context.insert(hdfcMandate)

        // 2. Holdings (4 funds including ELSS with mixed unlocked + locked tranches)
        if let ppfas = funds.first(where: { $0.id == "122639" }) {
            context.insert(Holding(
                fundID: ppfas.id, fundName: ppfas.name, amcCode: ppfas.amcCode, amcBrandHex: ppfas.amcBrandHex,
                category: ppfas.category, units: 1480.50, averageNAV: 64.16, investedAmount: 95_000
            ))
            context.insert(SIPPlan(
                fundID: ppfas.id, fundName: ppfas.name, amcCode: ppfas.amcCode, amcBrandHex: ppfas.amcBrandHex,
                amount: 10_000, frequency: .monthly, debitDay: 5, status: .active,
                stepUpEnabled: true, stepUpPercent: 10,
                nextDebitDate: calendar.date(byAdding: .day, value: 8, to: today) ?? today,
                mandateID: hdfcMandate.id
            ))
        }

        if let hdfcMid = funds.first(where: { $0.id == "118989" }) {
            context.insert(Holding(
                fundID: hdfcMid.id, fundName: hdfcMid.name, amcCode: hdfcMid.amcCode, amcBrandHex: hdfcMid.amcBrandHex,
                category: hdfcMid.category, units: 365.25, averageNAV: 142.36, investedAmount: 52_000
            ))
            context.insert(SIPPlan(
                fundID: hdfcMid.id, fundName: hdfcMid.name, amcCode: hdfcMid.amcCode, amcBrandHex: hdfcMid.amcBrandHex,
                amount: 5_000, frequency: .monthly, debitDay: 10, status: .active,
                stepUpEnabled: false, stepUpPercent: 10,
                nextDebitDate: calendar.date(byAdding: .day, value: 13, to: today) ?? today,
                mandateID: hdfcMandate.id
            ))
        }

        if let axisELSS = funds.first(where: { $0.id == "120503" }) {
            let unlockedDate = calendar.date(byAdding: .year, value: -4, to: today) ?? today
            let lockedDate = calendar.date(byAdding: .month, value: -14, to: today) ?? today
            context.insert(Holding(
                fundID: axisELSS.id, fundName: axisELSS.name, amcCode: axisELSS.amcCode, amcBrandHex: axisELSS.amcBrandHex,
                category: axisELSS.category, units: 520.0, averageNAV: 80.76, investedAmount: 42_000,
                isELSS: true,
                tranches: [
                    ELSSTranche(purchaseDate: unlockedDate, units: 320.0, navAtPurchase: 72.50),
                    ELSSTranche(purchaseDate: lockedDate, units: 200.0, navAtPurchase: 94.00)
                ]
            ))
        }

        if let sbiIndex = funds.first(where: { $0.id == "119598" }) {
            context.insert(Holding(
                fundID: sbiIndex.id, fundName: sbiIndex.name, amcCode: sbiIndex.amcCode, amcBrandHex: sbiIndex.amcBrandHex,
                category: sbiIndex.category, units: 168.40, averageNAV: 178.15, investedAmount: 30_000
            ))
        }

        // 3. Watchlist
        for fid in ["148404", "147622", "119835"] {
            context.insert(WatchlistItem(fundID: fid))
        }
    }
}
