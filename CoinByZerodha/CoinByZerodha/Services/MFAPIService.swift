import Foundation

public struct MFAPIResponse: Decodable, Sendable {
    public struct Meta: Decodable, Sendable {
        public let scheme_name: String?
        public let fund_house: String?
    }
    public struct Entry: Decodable, Sendable {
        public let date: String
        public let nav: String
    }
    public let meta: Meta?
    public let data: [Entry]
}

/// 100% zero-cost public Indian mutual fund NAV service powered by api.mfapi.in.
/// Strictly optional — gracefully falls back to bundled local mock NAVs when offline.
public actor MFAPIService {
    public static let shared = MFAPIService()
    private let session: URLSession

    public init(session: URLSession = .shared) {
        self.session = session
    }

    public func fetchLatestNAV(schemeCode: String) async throws -> (latest: Double, previous: Double, date: Date)? {
        guard let url = URL(string: "https://api.mfapi.in/mf/\(schemeCode)") else { return nil }
        var request = URLRequest(url: url)
        request.timeoutInterval = 6

        let (data, response) = try await session.data(for: request)
        guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
            return nil
        }

        let decoded = try JSONDecoder().decode(MFAPIResponse.self, from: data)
        guard let first = decoded.data.first, let latestVal = Double(first.nav) else { return nil }
        let prevVal = decoded.data.dropFirst().first.flatMap { Double($0.nav) } ?? latestVal

        let df = DateFormatter()
        df.dateFormat = "dd-MM-yyyy"
        df.locale = Locale(identifier: "en_US_POSIX")
        let parsedDate = df.date(from: first.date) ?? .now

        return (latestVal, prevVal, parsedDate)
    }
}
