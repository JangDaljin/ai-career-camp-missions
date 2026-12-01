import Foundation

/// 실제 서버 대신 쓰는 가짜 저장소예요.
/// 실제 서버 GET /api/suggestions 와 같은 규칙으로 응답해요.
nonisolated final class FakeSuggestionRepository: SuggestionRepository {
    private static let maxLimit = 50

    private let suggestions: [Suggestion]
    private let minDelayMs: UInt64
    private let maxDelayMs: UInt64
    private let failureRate: Double

    /// - Parameter data: suggestions.json 파일의 내용
    init(data: Data, minDelayMs: UInt64 = 100, maxDelayMs: UInt64 = 1500, failureRate: Double = 0.1) throws {
        suggestions = try JSONDecoder().decode([Suggestion].self, from: data)
        self.minDelayMs = minDelayMs
        self.maxDelayMs = max(minDelayMs, maxDelayMs)
        self.failureRate = failureRate
    }

    /// 앱 번들에 넣은 suggestions.json 파일을 읽어요.
    convenience init(
        bundle: Bundle = .main,
        minDelayMs: UInt64 = 100,
        maxDelayMs: UInt64 = 1500,
        failureRate: Double = 0.1
    ) throws {
        guard let url = bundle.url(forResource: "suggestions", withExtension: "json") else {
            throw CocoaError(.fileNoSuchFile)
        }
        try self.init(
            data: Data(contentsOf: url),
            minDelayMs: minDelayMs,
            maxDelayMs: maxDelayMs,
            failureRate: failureRate
        )
    }

    func search(query: String, limit: Int) async throws -> SuggestionsResponse {
        let startedAt = Date()
        do {
            try await Task.sleep(nanoseconds: UInt64.random(in: minDelayMs...maxDelayMs) * 1_000_000)
        } catch {
            log(499, query, startedAt, note: "(호출한 쪽이 취소함)")
            throw error
        }

        let keyword = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !keyword.isEmpty else {
            throw fail(400, query, startedAt, code: "INVALID_QUERY", message: "검색어를 입력해 주세요.")
        }
        guard (1...Self.maxLimit).contains(limit) else {
            throw fail(400, query, startedAt, code: "INVALID_LIMIT", message: "limit은 1부터 \(Self.maxLimit)까지의 정수여야 해요.")
        }
        if Double.random(in: 0..<1) < failureRate {
            throw fail(500, query, startedAt, code: "INTERNAL_ERROR", message: "일시적인 오류가 발생했어요. 잠시 후 다시 시도해 주세요.")
        }

        let items = find(keyword, limit: limit)
        log(200, query, startedAt)
        return SuggestionsResponse(query: query, items: items)
    }

    private func find(_ keyword: String, limit: Int) -> [Suggestion] {
        let needle = keyword.lowercased()
        var startsWith: [Suggestion] = []
        var contains: [Suggestion] = []
        for item in suggestions {
            let text = item.text.lowercased()
            if text.hasPrefix(needle) {
                startsWith.append(item)
            } else if text.contains(needle) {
                contains.append(item)
            }
        }
        return Array((startsWith + contains).prefix(limit))
    }

    private func fail(_ status: Int, _ query: String, _ startedAt: Date, code: String, message: String) -> SuggestionAPIError {
        log(status, query, startedAt)
        return SuggestionAPIError(code: code, message: message)
    }

    private func log(_ status: Int, _ query: String, _ startedAt: Date, note: String = "") {
        let elapsedMs = Int(Date().timeIntervalSince(startedAt) * 1000)
        print("[FakeSuggestionRepository] \(status) q=\"\(query)\" \(elapsedMs)ms \(note)".trimmingCharacters(in: .whitespaces))
    }
}
