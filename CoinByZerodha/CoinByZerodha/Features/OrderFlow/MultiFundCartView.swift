import SwiftUI

struct MultiFundCartView: View {
    @Environment(PortfolioStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    @State private var paymentMethod: PaymentMethod = .coinUPI
    @State private var checkoutCompleted: Bool = false
    @State private var editingItem: CartItem? = nil
    @State private var editAmountText: String = ""

    private var totalAmount: Double {
        store.cartItems.reduce(0) { $0 + $1.amount }
    }

    var body: some View {
        NavigationStack {
            Group {
                if checkoutCompleted {
                    VStack(spacing: CoinSpacing.lg) {
                        Spacer()
                        CoinIllustrationView("IllustOrderSuccess", size: 150)
                        Text("All cart orders placed")
                            .font(.title2)
                            .fontWeight(.bold)
                        Text("Units will be allotted at applicable NAV once your combined payment reaches ICCL.")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .multilineTextAlignment(.center)
                            .padding(.horizontal, CoinSpacing.lg)
                        Spacer()
                        CoinPrimaryButton("Done") { dismiss() }
                            .padding(CoinSpacing.md)
                    }
                } else if store.cartItems.isEmpty {
                    EmptyStateView(
                        illustrationName: "IllustEmptyCart",
                        title: "Your cart is empty",
                        message: "Add multiple mutual funds from Discover or any Fund page to pay for them in a single UPI checkout.",
                        ctaTitle: "Close"
                    ) {
                        dismiss()
                    }
                } else {
                    List {
                        Section("Funds in cart (\(store.cartItems.count))") {
                            ForEach(store.cartItems) { item in
                                HStack(spacing: CoinSpacing.sm) {
                                    FundLogoView(amcCode: item.amcCode, brandHex: item.amcBrandHex, size: 34)
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(item.fundName)
                                            .font(.subheadline)
                                            .fontWeight(.semibold)
                                            .lineLimit(1)
                                        Button("Edit amount") {
                                            editingItem = item
                                            editAmountText = "\(Int(item.amount))"
                                        }
                                        .font(.caption)
                                        .foregroundStyle(CoinColor.brandPrimary)
                                    }
                                    Spacer()
                                    MoneyText(item.amount, showPaise: false, font: .subheadline, weight: .bold)
                                }
                                .swipeActions(edge: .trailing) {
                                    Button("Remove", role: .destructive) {
                                        store.removeFromCart(item)
                                    }
                                }
                            }
                        }

                        Section("Payment method") {
                            Picker("Pay with", selection: $paymentMethod) {
                                ForEach([PaymentMethod.coinUPI, .gpay, .phonePe, .netbanking]) { m in
                                    Text(m.rawValue).tag(m)
                                }
                            }
                        }
                    }
                    .listStyle(.insetGrouped)
                    .safeAreaInset(edge: .bottom) {
                        VStack(spacing: CoinSpacing.sm) {
                            Divider()
                            HStack {
                                Text("Total payable")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                                Spacer()
                                MoneyText(totalAmount, showPaise: false, font: .title3, weight: .bold)
                            }
                            .padding(.horizontal, CoinSpacing.md)

                            CoinPrimaryButton("Checkout \(store.cartItems.count) orders") {
                                checkoutAll()
                            }
                            .padding(.horizontal, CoinSpacing.md)
                            .padding(.bottom, CoinSpacing.sm)
                        }
                        .background(CoinColor.surfacePrimary)
                    }
                }
            }
            .navigationTitle("Cart")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { dismiss() } label: { Image(systemName: "xmark") }
                }
            }
            .sheet(item: $editingItem) { item in
                VStack(alignment: .leading, spacing: CoinSpacing.md) {
                    Text("Edit amount for \(item.fundName)")
                        .font(.headline)
                    TextField("Amount", text: $editAmountText)
                        .keyboardType(.numberPad)
                        .font(.title2)
                        .fontWeight(.bold)
                        .monospacedDigit()
                        .padding(CoinSpacing.md)
                        .background(RoundedRectangle(cornerRadius: CoinRadius.input).fill(CoinColor.surfaceSecondary))
                    Spacer()
                    CoinPrimaryButton("Save amount") {
                        if let val = Double(editAmountText), val >= 100, let fund = store.fund(for: item.fundID) {
                            store.addToCart(fund: fund, amount: val)
                        }
                        editingItem = nil
                    }
                }
                .padding(CoinSpacing.lg)
                .presentationDetents([.height(240)])
            }
        }
    }

    private func checkoutAll() {
        let items = store.cartItems
        for item in items {
            if let fund = store.fund(for: item.fundID) {
                _ = try? store.placeBuyOrder(fund: fund, amount: item.amount, paymentMethod: paymentMethod)
            }
            store.removeFromCart(item)
        }
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        withAnimation(CoinMotion.spring) {
            checkoutCompleted = true
        }
    }
}
