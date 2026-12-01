package com.example.searchautocomplete.data

/** 추천 검색어 한 개예요. */
data class Suggestion(
    val id: String,
    val text: String,
)

/** 실제 서버 GET /api/suggestions 의 성공 응답과 같은 모양이에요. */
data class SuggestionsResponse(
    val query: String,
    val items: List<Suggestion>,
)

/**
 * 실제 서버 GET /api/suggestions 의 실패 응답과 같은 모양이에요.
 * code 는 INVALID_QUERY, INVALID_LIMIT, INTERNAL_ERROR 중 하나예요.
 */
class SuggestionApiException(
    val code: String,
    override val message: String,
) : Exception(message)

/** 추천 검색어 저장소예요. 나중에 실제 서버를 호출하는 구현으로 바꿀 예정이에요. */
interface SuggestionRepository {
    /**
     * 검색어를 포함하는 추천 검색어를 돌려줘요.
     * 검색어로 시작하는 항목이 앞에 오고, 영문은 대소문자를 구분하지 않아요.
     *
     * @param query 검색어, 필수예요.
     * @param limit 돌려받을 최대 항목 수, 1부터 50까지예요.
     * @throws SuggestionApiException 요청이 잘못됐거나 서버 오류가 났을 때
     */
    suspend fun search(query: String, limit: Int = 10): SuggestionsResponse
}
