export interface Suggestion {
  id: string
  text: string
}

/** GET /api/suggestions 성공 응답 */
export interface SuggestionsResponse {
  query: string
  items: Suggestion[]
}

/** 4xx, 5xx 응답 */
export interface ApiErrorResponse {
  error: {
    code: string
    message: string
  }
}
