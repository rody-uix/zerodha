import SwiftUI

enum FundSortOption: String, CaseIterable, Identifiable {
    case aum = "Largest AUM"
    case return3Y = "Highest 3Y Return"
    case return5Y = "Highest 5Y Return"
    case expenseRatio = "Lowest Expense Ratio"
    var id: String { rawValue }
}

/// 1:1 Figma D1 Discover Explore screen parity.
struct DiscoverView: View {
    @Environment(PortfolioStore.self) private var store

    @State private var query: String = ""
    @State private var selectedCategory: FundCategory? = nil
    @State private var sortOption: FundSortOption = .aum
    @State private var showSortSheet: Bool = false
    @State private var showCompareSheet: Bool = false

    private var filteredFunds: [Fund] {
        var result = store.funds
        if let cat = selectedCategory {
            if cat == .elss {
                result = result.filter { $0.isELSS || $0.category == .elss }
            } else {
                result = result.filter { $0.category == cat }
            }
        }
        let trimmed = query.trimmingCharacters(in: .whitespacesAndNewlines)
        if !trimmed.isEmpty {
            result = result.filter {
                $0.name.localizedCaseInsensitiveContains(trimmed) ||
                $0.amcName.localizedCaseInsensitiveContains(trimmed) ||
                $0.subCategory.localizedCaseInsensitiveContains(trimmed)
            }
        }
        switch sortOption {
        case .aum: result.sort { $0.aumCrores > $1.aumCrores }
        case .return3Y: result.sort { $0.return3Y > $1.return3Y }
        case .return5Y: result.sort { $0.return5Y > $1.return5Y }
        case .expenseRatio: result.sort { $0.expenseRatio < $1.expenseRatio }
        }
        return result
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: CoinSpacing.lg) {
                // Header
                HStack {
                    Text("Discover")
                        .font(.system(size: 28, weight: .bold))
                    Spacer()
                    Button {
                        showCompareSheet = true
                    } label: {
                        Image(systemName: "arrow.left.arrow.right")
                            .font(.body)
                            .foregroundStyle(.primary)
                            .frame(width: 36, height: 36)
                    }
                    .accessibilityLabel("Compare funds")

                    Button {
                        showSortSheet = true
                    } label: {
                        Image(systemName: "slider.horizontal.3")
                            .font(.body)
                            .foregroundStyle(.primary)
                            .frame(width: 36, height: 36)
                    }
                    .accessibilityLabel("Sort funds")
                }
                .padding(.horizontal, CoinSpacing.md)
                .padding(.top, CoinSpacing.xs)

                // Exact Figma D1 White Bordered Search Bar
                HStack(spacing: 10) {
                    Image(systemName: "magnifyingglass")
                        .foregroundStyle(.secondary)
                    TextField("Search 3,000+ funds", text: $query)
                        .textFieldStyle(.plain)
                        .autocorrectionDisabled()
                    if !query.isEmpty {
                        Button {
                            query = ""
                        } label: {
                            Image(systemName: "xmark.circle.fill")
                                .foregroundStyle(.secondary)
                        }
                    }
                }
                .padding(.horizontal, 14)
                .frame(height: 48)
                .background(
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .fill(CoinColor.surfacePrimary)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .strokeBorder(CoinColor.separator.opacity(0.65), lineWidth: 1)
                )
                .padding(.horizontal, CoinSpacing.md)

                // Browse by category 2x2 Grid (exact Figma D1)
                if query.isEmpty {
                    VStack(alignment: .leading, spacing: CoinSpacing.sm) {
                        HStack {
                            Text("Browse by category")
                                .font(.headline)
                                .fontWeight(.bold)
                            Spacer()
                            if selectedCategory != nil {
                                Button("Clear") {
                                    withAnimation(CoinMotion.spring) { selectedCategory = nil }
                                }
                                .font(.footnote)
                                .fontWeight(.semibold)
                                .foregroundStyle(CoinColor.brandPrimary)
                            }
                        }

                        LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
                            categoryTile(title: "Equity", subtitle: "Grow over years", symbol: "chart.bar.fill", tint: Color(hex: "#387ED1"), bg: Color(hex: "#EDF4FD"), category: .equity)
                            categoryTile(title: "Debt", subtitle: "Steadier returns", symbol: "line.3.horizontal", tint: Color(hex: "#168A4E"), bg: Color(hex: "#EBF7F0"), category: .debt)
                            categoryTile(title: "Hybrid", subtitle: "Mix of both", symbol: "circle.lefthalf.filled", tint: Color(hex: "#2563EB"), bg: Color(hex: "#EDF4FD"), category: .hybrid)
                            categoryTile(title: "Solution oriented", subtitle: "Tax saving, retirement", symbol: "shield", tint: Color(hex: "#B86E00"), bg: Color(hex: "#FEF6E7"), category: .elss)
                        }
                    }
                    .padding(.horizontal, CoinSpacing.md)

                    // Ongoing NFOs Banner (exact Figma D1)
                    NavigationLink {
                        NFOExploreView()
                    } label: {
                        HStack(spacing: CoinSpacing.sm) {
                            ZStack {
                                RoundedRectangle(cornerRadius: 10, style: .continuous)
                                    .fill(CoinColor.brandSubtle)
                                    .frame(width: 44, height: 44)
                                Image(systemName: "target")
                                    .font(.title3)
                                    .foregroundStyle(CoinColor.brandPrimary)
                            }
                            VStack(alignment: .leading, spacing: 2) {
                                Text("Ongoing NFOs")
                                    .font(.subheadline)
                                    .fontWeight(.semibold)
                                    .foregroundStyle(.primary)
                                Text("3 new fund offers are open")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                            Spacer()
                            Image(systemName: "chevron.right")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                        }
                        .padding(14)
                        .background(
                            RoundedRectangle(cornerRadius: 14, style: .continuous)
                                .fill(CoinColor.surfaceSecondary)
                        )
                    }
                    .buttonStyle(.plain)
                    .padding(.horizontal, CoinSpacing.md)
                }

                // Popular / Filtered Funds List
                VStack(alignment: .leading, spacing: CoinSpacing.xs) {
                    HStack {
                        Text(selectedCategory == nil && query.isEmpty ? "Popular funds" : "\(filteredFunds.count) funds")
                            .font(.headline)
                            .fontWeight(.bold)
                        Spacer()
                    }
                    .padding(.horizontal, CoinSpacing.md)

                    if filteredFunds.isEmpty {
                        EmptyStateView(
                            illustrationName: "IllustNoSearchResults",
                            title: "No matching funds",
                            message: "Try a different fund name, AMC, or clear the selected category.",
                            ctaTitle: "Reset search"
                        ) {
                            query = ""
                            selectedCategory = nil
                        }
                    } else {
                        VStack(spacing: 0) {
                            ForEach(Array(filteredFunds.enumerated()), id: \.element.id) { idx, fund in
                                NavigationLink {
                                    FundDetailView(fund: fund)
                                } label: {
                                    FundListRow(fund: fund)
                                        .padding(.horizontal, CoinSpacing.md)
                                        .padding(.vertical, 12)
                                }
                                .buttonStyle(.plain)

                                if idx < filteredFunds.count - 1 {
                                    Divider()
                                        .padding(.leading, 68)
                                }
                            }
                        }
                    }
                }
            }
            .padding(.bottom, CoinSpacing.xl)
        }
        .background(CoinColor.surfacePrimary)
        .toolbar(.hidden, for: .navigationBar)
        .sheet(isPresented: $showSortSheet) {
            NavigationStack {
                List(FundSortOption.allCases) { option in
                    Button {
                        sortOption = option
                        showSortSheet = false
                    } label: {
                        HStack {
                            Text(option.rawValue)
                                .foregroundStyle(.primary)
                            Spacer()
                            if sortOption == option {
                                Image(systemName: "checkmark")
                                    .foregroundStyle(CoinColor.brandPrimary)
                            }
                        }
                    }
                }
                .navigationTitle("Sort by")
                .navigationBarTitleDisplayMode(.inline)
            }
            .presentationDetents([.height(290)])
        }
        .sheet(isPresented: $showCompareSheet) {
            NavigationStack {
                FundCompareView()
            }
        }
    }

    private func categoryTile(
        title: String,
        subtitle: String,
        symbol: String,
        tint: Color,
        bg: Color,
        category: FundCategory
    ) -> some View {
        let isSelected = selectedCategory == category
        return Button {
            withAnimation(CoinMotion.spring) {
                selectedCategory = isSelected ? nil : category
            }
        } label: {
            HStack(alignment: .center, spacing: 10) {
                ZStack {
                    RoundedRectangle(cornerRadius: 10, style: .continuous)
                        .fill(bg)
                        .frame(width: 42, height: 42)
                    Image(systemName: symbol)
                        .font(.system(size: 18, weight: .semibold))
                        .foregroundStyle(tint)
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .font(.subheadline)
                        .fontWeight(.semibold)
                        .foregroundStyle(.primary)
                        .lineLimit(2)
                        .multilineTextAlignment(.leading)
                    Text(subtitle)
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                        .lineLimit(2)
                        .multilineTextAlignment(.leading)
                }
                Spacer(minLength: 0)
            }
            .padding(12)
            .frame(maxWidth: .infinity, minHeight: 84, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .fill(isSelected ? CoinColor.brandSubtle.opacity(0.45) : CoinColor.surfacePrimary)
            )
            .overlay(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .strokeBorder(isSelected ? CoinColor.brandPrimary : CoinColor.separator.opacity(0.65), lineWidth: isSelected ? 1.5 : 1)
            )
        }
        .buttonStyle(.plain)
    }
}
