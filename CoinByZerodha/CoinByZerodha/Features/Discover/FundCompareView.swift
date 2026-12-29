import SwiftUI

struct FundCompareView: View {
    @Environment(PortfolioStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    @State private var leftFundID: String = "122639"
    @State private var rightFundID: String = "118989"

    private var leftFund: Fund? { store.fund(for: leftFundID) ?? store.funds.first }
    private var rightFund: Fund? { store.fund(for: rightFundID) ?? store.funds.dropFirst().first }

    var body: some View {
        ScrollView {
            VStack(spacing: CoinSpacing.lg) {
                HStack(spacing: CoinSpacing.sm) {
                    fundPickerCard(title: "Fund A", selection: $leftFundID)
                    fundPickerCard(title: "Fund B", selection: $rightFundID)
                }
                .padding(.horizontal, CoinSpacing.md)

                if let a = leftFund, let b = rightFund {
                    VStack(spacing: 0) {
                        compareRow("Category", a.subCategory, b.subCategory)
                        Divider()
                        compareRow("1Y Return", FinancialMath.formatSignedPercent(a.return1Y), FinancialMath.formatSignedPercent(b.return1Y), highlightHigher: (a.return1Y, b.return1Y))
                        Divider()
                        compareRow("3Y CAGR", FinancialMath.formatSignedPercent(a.return3Y), FinancialMath.formatSignedPercent(b.return3Y), highlightHigher: (a.return3Y, b.return3Y))
                        Divider()
                        compareRow("5Y CAGR", FinancialMath.formatSignedPercent(a.return5Y), FinancialMath.formatSignedPercent(b.return5Y), highlightHigher: (a.return5Y, b.return5Y))
                        Divider()
                        compareRow("Expense Ratio", "\(String(format: "%.2f", a.expenseRatio))%", "\(String(format: "%.2f", b.expenseRatio))%", highlightLower: (a.expenseRatio, b.expenseRatio))
                        Divider()
                        compareRow("AUM", "₹\(Int(a.aumCrores)) Cr", "₹\(Int(b.aumCrores)) Cr")
                        Divider()
                        compareRow("Min SIP", FinancialMath.formatINR(a.minSIP, showPaise: false), FinancialMath.formatINR(b.minSIP, showPaise: false))
                        Divider()
                        compareRow("Riskometer", a.riskLevelRaw, b.riskLevelRaw)
                    }
                    .background(
                        RoundedRectangle(cornerRadius: CoinRadius.card, style: .continuous)
                            .fill(CoinColor.surfaceSecondary)
                    )
                    .padding(.horizontal, CoinSpacing.md)
                }
            }
            .padding(.vertical, CoinSpacing.md)
        }
        .background(CoinColor.surfacePrimary)
        .navigationTitle("Compare funds")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { dismiss() } label: { Image(systemName: "xmark") }
            }
        }
    }

    private func fundPickerCard(title: String, selection: Binding<String>) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title)
                .font(.caption)
                .foregroundStyle(.secondary)
            Picker(title, selection: selection) {
                ForEach(store.funds) { fund in
                    Text(fund.name).tag(fund.id)
                }
            }
            .pickerStyle(.menu)
            .labelsHidden()
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(CoinSpacing.sm)
        .background(
            RoundedRectangle(cornerRadius: CoinRadius.card, style: .continuous)
                .fill(CoinColor.surfaceSecondary)
        )
    }

    private func compareRow(
        _ label: String,
        _ left: String,
        _ right: String,
        highlightHigher: (Double, Double)? = nil,
        highlightLower: (Double, Double)? = nil
    ) -> some View {
        let leftWins = (highlightHigher.map { $0.0 > $0.1 } ?? false) || (highlightLower.map { $0.0 < $0.1 } ?? false)
        let rightWins = (highlightHigher.map { $0.1 > $0.0 } ?? false) || (highlightLower.map { $0.1 < $0.0 } ?? false)

        return VStack(spacing: 6) {
            Text(label)
                .font(.caption)
                .foregroundStyle(.secondary)
            HStack {
                Text(left)
                    .font(.subheadline)
                    .fontWeight(leftWins ? .bold : .medium)
                    .monospacedDigit()
                    .foregroundStyle(leftWins ? CoinColor.profit : .primary)
                    .frame(maxWidth: .infinity)
                Text(right)
                    .font(.subheadline)
                    .fontWeight(rightWins ? .bold : .medium)
                    .monospacedDigit()
                    .foregroundStyle(rightWins ? CoinColor.profit : .primary)
                    .frame(maxWidth: .infinity)
            }
        }
        .padding(.vertical, CoinSpacing.sm)
        .padding(.horizontal, CoinSpacing.sm)
    }
}
