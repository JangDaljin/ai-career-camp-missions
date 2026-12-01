package com.example.searchautocomplete.data

import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay
import org.json.JSONArray
import kotlin.random.Random

/**
 * 실제 서버 대신 쓰는 가짜 저장소예요.
 * 실제 서버 GET /api/suggestions 와 같은 규칙으로 응답해요.
 *
 * @param json suggestions.json 파일의 내용
 */
class FakeSuggestionRepository(
    json: String,
    private val minDelayMs: Long = 100,
    private val maxDelayMs: Long = 1500,
    private val failureRate: Double = 0.1,
) : SuggestionRepository {

    private val suggestions: List<Suggestion> = parse(json)

    override suspend fun search(query: String, limit: Int): SuggestionsResponse {
        val startedAt = System.currentTimeMillis()
        try {
            delay(Random.nextLong(minDelayMs, maxOf(minDelayMs, maxDelayMs) + 1))
        } catch (e: CancellationException) {
            log(499, query, startedAt, "(호출한 쪽이 취소함)")
            throw e
        }

        val keyword = query.trim()
        if (keyword.isEmpty()) {
            fail(400, query, startedAt, "INVALID_QUERY", "검색어를 입력해 주세요.")
        }
        if (limit !in 1..MAX_LIMIT) {
            fail(400, query, startedAt, "INVALID_LIMIT", "limit은 1부터 ${MAX_LIMIT}까지의 정수여야 해요.")
        }
        if (Random.nextDouble() < failureRate) {
            fail(500, query, startedAt, "INTERNAL_ERROR", "일시적인 오류가 발생했어요. 잠시 후 다시 시도해 주세요.")
        }

        val items = find(keyword, limit)
        log(200, query, startedAt)
        return SuggestionsResponse(query, items)
    }

    private fun find(keyword: String, limit: Int): List<Suggestion> {
        val needle = keyword.lowercase()
        val startsWith = mutableListOf<Suggestion>()
        val contains = mutableListOf<Suggestion>()
        for (item in suggestions) {
            val index = item.text.lowercase().indexOf(needle)
            if (index == 0) {
                startsWith += item
            } else if (index > 0) {
                contains += item
            }
        }
        return (startsWith + contains).take(limit)
    }

    private fun fail(status: Int, query: String, startedAt: Long, code: String, message: String): Nothing {
        log(status, query, startedAt)
        throw SuggestionApiException(code, message)
    }

    private fun log(status: Int, query: String, startedAt: Long, note: String = "") {
        val elapsedMs = System.currentTimeMillis() - startedAt
        println("[FakeSuggestionRepository] $status q=\"$query\" ${elapsedMs}ms $note".trimEnd())
    }

    private companion object {
        const val MAX_LIMIT = 50

        fun parse(json: String): List<Suggestion> {
            val array = JSONArray(json)
            return List(array.length()) { index ->
                val item = array.getJSONObject(index)
                Suggestion(id = item.getString("id"), text = item.getString("text"))
            }
        }
    }
}
