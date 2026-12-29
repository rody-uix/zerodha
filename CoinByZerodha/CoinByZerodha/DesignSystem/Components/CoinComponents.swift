import Charts
import SwiftUI

public struct CoinIllustrationView: View {
    public let assetName: String
    public let size: CGFloat

    public init(_ assetName: String, size: CGFloat = 180) {
        self.assetName = assetName
        self.size = size
    }

    public var body: some View {
        Image(assetName)
            .resizable()
            .interpolation(.high)
            .aspectRatio(1, contentMode: .fit)
            .frame(width: size, height: size)
            .accessibilityHidden(true)
    }
}

/// Official Zerodha Coin SVG logo from coin.zerodha.com.
public struct CoinBrandMark: View {
    public var body: some View {
        HStack(spacing: 8) {
            Image("BrandCoinLogo")
                .resizable()
                .interpolation(.high)
                .aspectRatio(contentMode: .fit)
                .frame(height: 22)
            Text("by Zerodha")
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
    }
}

/// Official Zerodha Kite SVG logo from kite.zerodha.com.
public struct KiteBrandMark: View {
    public var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 8, style: .continuous)
                .fill(Color.white)
                .frame(width: 36, height: 36)
                .overlay(
                    RoundedRectangle(cornerRadius: 8, style: .continuous)
                        .strokeBorder(CoinColor.separator.opacity(0.6), lineWidth: 1)
                )
            Image("BrandKiteLogo")
                .resizable()
                .interpolation(.high)
                .aspectRatio(contentMode: .fit)
                .frame(width: 24, height: 24)
        }
    }
}

/// Real AMC brand logo from Assets.xcassets (`AMC_<CODE>`), with clean rounded-square fallback.
public struct FundLogoView: View {
    public let amcCode: String
    public let brandHex: String
    public let size: CGFloat

    public init(amcCode: String, brandHex: String, size: CGFloat = 40) {
        self.amcCode = amcCode
        self.brandHex = brandHex
        self.size = size
    }

    private var assetName: String {
        "AMC_\(amcCode.uppercased())"
    }

    private var badgeText: String {
        String(amcCode.prefix(2)).uppercased()
    }

    public var body: some View {
        Group {
            if let uiImage = UIImage(named: assetName) {
                Image(uiImage: uiImage)
                    .resizable()
                    .interpolation(.high)
                    .aspectRatio(contentMode: .fit)
                    .frame(width: size, height: size)
                    .background(Color.white)
                    .clipShape(RoundedRectangle(cornerRadius: size * 0.24, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: size * 0.24, style: .continuous)
                            .strokeBorder(CoinColor.separator.opacity(0.45), lineWidth: 0.75)
                    )
            } else {
                ZStack {
                    RoundedRectangle(cornerRadius: size * 0.24, style: .continuous)
                        .fill(Color(hex: brandHex))
                    Text(badgeText)
                        .font(.system(size: size * 0.34, weight: .bold, design: .rounded))
                        .foregroundStyle(.white)
                }
                .frame(width: size, height: size)
            }
        }
        .accessibilityHidden(true)
    }
}

/// Reusable Figma white bordered card modifier (`#FFFFFF` + crisp 1px border, 14pt radius).
public struct CoinBorderedCardModifier: ViewModifier {
    public var cornerRadius: CGFloat = 14
    public var padding: CGFloat = 16

    public func body(content: Content) -> some View {
        content
            .padding(padding)
            .background(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .fill(CoinColor.surfacePrimary)
            )
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .strokeBorder(CoinColor.separator.opacity(0.65), lineWidth: 1)
            )
    }
}

public extension View {
    func coinBorderedCard(cornerRadius: CGFloat = 14, padding: CGFloat = 16) -> some View {
        modifier(CoinBorderedCardModifier(cornerRadius: cornerRadius, padding: padding))
    }
}

public struct MoneyText: View {
    public let amount: Double
    public var showPaise: Bool = true
    public var signed: Bool = false
    public var font: Font = .body
    public var weight: Font.Weight = .semibold
    public var color: Color = .primary

    public init(
        _ amount: Double,
        showPaise: Bool = true,
        signed: Bool = false,
        font: Font = .body,
        weight: Font.Weight = .semibold,
        color: Color = .primary
    ) {
        self.amount = amount
        self.showPaise = showPaise
        self.signed = signed
        self.font = font
        self.weight = weight
        self.color = color
    }

    private var formatted: String {
        let base = FinancialMath.formatINR(amount, showPaise: showPaise)
        if signed && amount > 0 {
            return "+\(base)"
        }
        return base
    }

    public var body: some View {
        Text(formatted)
            .font(font)
            .fontWeight(weight)
            .monospacedDigit()
            .foregroundStyle(color)
            .lineLimit(1)
            .minimumScaleFactor(0.75)
            .contentTransition(.numericText())
    }
}

public struct CoinPrimaryButton: View {
    public let title: String
    public var isLoading: Bool = false
    public var isDisabled: Bool = false
    public let action: () -> Void

    public init(
        _ title: String,
        isLoading: Bool = false,
        isDisabled: Bool = false,
        action: @escaping () -> Void
    ) {
        self.title = title
        self.isLoading = isLoading
        self.isDisabled = isDisabled
        self.action = action
    }

    public var body: some View {
        Button {
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
            action()
        } label: {
            HStack(spacing: CoinSpacing.xs) {
                if isLoading {
                    ProgressView()
                        .tint(.white)
                }
                Text(title)
                    .font(.subheadline)
                    .fontWeight(.semibold)
            }
            .frame(maxWidth: .infinity)
            .frame(minHeight: 48)
            .foregroundStyle(.white)
            .background(
                RoundedRectangle(cornerRadius: CoinRadius.button, style: .continuous)
                    .fill(isDisabled ? CoinColor.brandPrimary.opacity(0.4) : CoinColor.brandPrimary)
            )
        }
        .buttonStyle(.plain)
        .disabled(isDisabled || isLoading)
    }
}

public struct CoinSecondaryButton: View {
    public let title: String
    public let action: () -> Void

    public init(_ title: String, action: @escaping () -> Void) {
        self.title = title
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            Text(title)
                .font(.subheadline)
                .fontWeight(.semibold)
                .frame(maxWidth: .infinity)
                .frame(minHeight: 48)
                .foregroundStyle(CoinColor.brandPrimary)
                .background(
                    RoundedRectangle(cornerRadius: CoinRadius.button, style: .continuous)
                        .fill(CoinColor.surfaceSecondary)
                )
        }
        .buttonStyle(.plain)
    }
}

public struct NavLineChartView: View {
    public let points: [NAVPoint]
    public var lineColor: Color = CoinColor.brandPrimary
    public var averageNAV: Double? = nil
    @Binding public var selectedPoint: NAVPoint?

    public init(
        points: [NAVPoint],
        lineColor: Color = CoinColor.brandPrimary,
        averageNAV: Double? = nil,
        selectedPoint: Binding<NAVPoint?>
    ) {
        self.points = points
        self.lineColor = lineColor
        self.averageNAV = averageNAV
        self._selectedPoint = selectedPoint
    }

    private var yDomain: ClosedRange<Double> {
        var navs = points.map(\.nav)
        if let avg = averageNAV { navs.append(avg) }
        let minVal = (navs.min() ?? 0) * 0.95
        let maxVal = (navs.max() ?? 100) * 1.05
        return minVal...max(minVal + 1, maxVal)
    }

    public var body: some View {
        Chart {
            ForEach(points) { point in
                AreaMark(
                    x: .value("Date", point.date),
                    yStart: .value("Baseline", yDomain.lowerBound),
                    yEnd: .value("NAV", point.nav)
                )
                .foregroundStyle(
                    LinearGradient(
                        colors: [lineColor.opacity(0.14), lineColor.opacity(0.0)],
                        startPoint: .top,
                        endPoint: .bottom
                    )
                )
                .interpolationMethod(.catmullRom)

                LineMark(
                    x: .value("Date", point.date),
                    y: .value("NAV", point.nav)
                )
                .foregroundStyle(lineColor)
                .lineStyle(StrokeStyle(lineWidth: 2.2, lineCap: .round, lineJoin: .round))
                .interpolationMethod(.catmullRom)
            }

            if let avg = averageNAV {
                RuleMark(y: .value("Avg NAV", avg))
                    .foregroundStyle(CoinColor.separator)
                    .lineStyle(StrokeStyle(lineWidth: 1, dash: [4, 4]))
                    .annotation(position: .top, alignment: .leading) {
                        Text("Avg NAV \(FinancialMath.formatNAV(avg))")
                            .font(.caption2)
                            .fontWeight(.medium)
                            .monospacedDigit()
                            .foregroundStyle(.secondary)
                            .padding(.horizontal, 8)
                            .padding(.vertical, 3)
                            .background(
                                Capsule()
                                    .fill(CoinColor.surfacePrimary)
                                    .shadow(color: .black.opacity(0.06), radius: 4, y: 1)
                            )
                            .padding(.leading, 12)
                    }
            }

            if let sel = selectedPoint {
                RuleMark(x: .value("Selected", sel.date))
                    .foregroundStyle(CoinColor.separator)
                    .lineStyle(StrokeStyle(lineWidth: 1, dash: [4, 4]))

                PointMark(
                    x: .value("Selected", sel.date),
                    y: .value("NAV", sel.nav)
                )
                .foregroundStyle(lineColor)
                .symbolSize(72)
            } else if let last = points.last {
                PointMark(
                    x: .value("Latest", last.date),
                    y: .value("NAV", last.nav)
                )
                .foregroundStyle(lineColor)
                .symbolSize(56)
            }
        }
        .chartXAxis(.hidden)
        .chartYAxis(.hidden)
        .chartYScale(domain: yDomain)
        .chartOverlay { proxy in
            GeometryReader { geo in
                Rectangle()
                    .fill(.clear)
                    .contentShape(Rectangle())
                    .gesture(
                        DragGesture(minimumDistance: 0)
                            .onChanged { value in
                                guard let plotFrame = proxy.plotFrame else { return }
                                let origin = geo[plotFrame].origin
                                let locationX = value.location.x - origin.x
                                if let date: Date = proxy.value(atX: locationX),
                                   let nearest = points.min(by: { abs($0.date.timeIntervalSince(date)) < abs($1.date.timeIntervalSince(date)) }) {
                                    if selectedPoint?.id != nearest.id {
                                        selectedPoint = nearest
                                        UISelectionFeedbackGenerator().selectionChanged()
                                    }
                                }
                            }
                            .onEnded { _ in
                                selectedPoint = nil
                            }
                    )
            }
        }
        .frame(height: 190)
    }
}

public struct EmptyStateView: View {
    public let illustrationName: String
    public let title: String
    public let message: String
    public var ctaTitle: String? = nil
    public var ctaAction: (() -> Void)? = nil

    public init(
        illustrationName: String,
        title: String,
        message: String,
        ctaTitle: String? = nil,
        ctaAction: (() -> Void)? = nil
    ) {
        self.illustrationName = illustrationName
        self.title = title
        self.message = message
        self.ctaTitle = ctaTitle
        self.ctaAction = ctaAction
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: CoinSpacing.lg) {
            ZStack {
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(CoinColor.surfaceSecondary)
                    .frame(height: 224)
                CoinIllustrationView(illustrationName, size: 176)
            }

            VStack(alignment: .leading, spacing: CoinSpacing.xs) {
                Text(title)
                    .font(.title3)
                    .fontWeight(.bold)

                Text(message)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }

            if let ctaTitle, let ctaAction {
                CoinSecondaryButton(ctaTitle, action: ctaAction)
                    .padding(.top, CoinSpacing.xs)
            }
        }
        .padding(.horizontal, CoinSpacing.md)
        .padding(.vertical, CoinSpacing.md)
    }
}

public struct SkeletonShimmerView: View {
    public var height: CGFloat = 16
    public var cornerRadius: CGFloat = 6
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var pulse = false

    public init(height: CGFloat = 16, cornerRadius: CGFloat = 6) {
        self.height = height
        self.cornerRadius = cornerRadius
    }

    public var body: some View {
        RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
            .fill(CoinColor.surfaceSecondary)
            .opacity(pulse ? 0.55 : 1.0)
            .frame(height: height)
            .onAppear {
                guard !reduceMotion else { return }
                withAnimation(.easeInOut(duration: 0.9).repeatForever(autoreverses: true)) {
                    pulse = true
                }
            }
    }
}
