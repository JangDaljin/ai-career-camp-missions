import Foundation

/// 추천 검색어 한 개예요.
nonisolated struct Suggestion: Codable, Hashable, Identifiable, Sendable {
    let id: String
    let text: String
}

/// 실제 서버 GET /api/suggestions 의 성공 응답과 같은 모양이에요.
nonisolated struct SuggestionsResponse: Hashable, Sendable {
    let query: String
    let items: [Suggestion]
}

/// 실제 서버 GET /api/suggestions 의 실패 응답과 같은 모양이에요.
/// code 는 INVALID_QUERY, INVALID_LIMIT, INTERNAL_ERROR 중 하나예요.
nonisolated struct SuggestionAPIError: LocalizedError, Hashable, Sendable {
    let code: String
    let message: String

    var errorDescription: String? { message }
}

/// 추천 검색어 저장소예요. 나중에 실제 서버를 호출하는 구현으로 바꿀 예정이에요.
nonisolated protocol SuggestionRepository: Sendable {
    /// 검색어를 포함하는 추천 검색어를 돌려줘요.
    /// 검색어로 시작하는 항목이 앞에 오고, 영문은 대소문자를 구분하지 않아요.
    ///
    /// - Parameters:
    ///   - query: 검색어, 필수예요.
    ///   - limit: 돌려받을 최대 항목 수, 1부터 50까지예요.
    /// - Throws: 요청이 잘못됐거나 서버 오류가 나면 SuggestionAPIError
    func search(query: String, limit: Int) async throws -> SuggestionsResponse
}

nonisolated extension SuggestionRepository {
    /// limit 없이 부르면 10개까지 돌려줘요.
    func search(query: String) async throws -> SuggestionsResponse {
        try await search(query: query, limit: 10)
    }
}
