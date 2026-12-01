import type { ServerResponse } from 'node:http'
import type { Connect, Logger, Plugin } from 'vite'
import { SUGGESTIONS, type Suggestion } from './data.ts'

const ENDPOINT = '/api/suggestions'
const DEFAULT_LIMIT = 10
const MAX_LIMIT = 50

interface MockApiOptions {
  minDelayMs: number
  maxDelayMs: number
  failureRate: number
}

type ApiResult =
  | { status: 200; body: { query: string; items: Suggestion[] } }
  | { status: 400 | 500; body: { error: { code: string; message: string } } }

function readNumber(name: string, fallback: number): number {
  const raw = process.env[name]
  if (raw === undefined || raw.trim() === '') return fallback
  const value = Number(raw)
  return Number.isFinite(value) ? value : fallback
}

function readOptions(): MockApiOptions {
  const minDelayMs = Math.max(0, readNumber('MOCK_MIN_DELAY_MS', 100))
  const maxDelayMs = Math.max(minDelayMs, readNumber('MOCK_MAX_DELAY_MS', 1500))
  const failureRate = Math.min(1, Math.max(0, readNumber('MOCK_FAILURE_RATE', 0.1)))
  return { minDelayMs, maxDelayMs, failureRate }
}

function randomBetween(min: number, max: number): number {
  return Math.round(min + Math.random() * (max - min))
}

function failure(status: 400 | 500, code: string, message: string): ApiResult {
  return { status, body: { error: { code, message } } }
}

function search(keyword: string, limit: number): Suggestion[] {
  const needle = keyword.toLowerCase()
  const startsWith: Suggestion[] = []
  const contains: Suggestion[] = []

  for (const item of SUGGESTIONS) {
    const index = item.text.toLowerCase().indexOf(needle)
    if (index === 0) startsWith.push(item)
    else if (index > 0) contains.push(item)
  }

  return [...startsWith, ...contains].slice(0, limit)
}

function handle(params: URLSearchParams, options: MockApiOptions): ApiResult {
  const rawQuery = params.get('q') ?? ''
  const keyword = rawQuery.trim()
  if (keyword === '') {
    return failure(400, 'INVALID_QUERY', '검색어를 입력해 주세요.')
  }

  const rawLimit = params.get('limit')
  const limit = rawLimit === null ? DEFAULT_LIMIT : Number(rawLimit)
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return failure(400, 'INVALID_LIMIT', `limit은 1부터 ${MAX_LIMIT}까지의 정수여야 해요.`)
  }

  if (Math.random() < options.failureRate) {
    return failure(500, 'INTERNAL_ERROR', '일시적인 오류가 발생했어요. 잠시 후 다시 시도해 주세요.')
  }

  return { status: 200, body: { query: rawQuery, items: search(keyword, limit) } }
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

function createMiddleware(options: MockApiOptions, logger: Logger): Connect.NextHandleFunction {
  return (req, res, next) => {
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (url.pathname !== ENDPOINT) {
      next()
      return
    }

    const label = `q="${url.searchParams.get('q') ?? ''}"`
    const log = (message: string) => logger.info(`[mock-api] ${message}`, { timestamp: true })

    if (req.method !== 'GET') {
      sendJson(res, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: 'GET 요청만 지원해요.' } })
      log(`405 ${req.method} ${label}`)
      return
    }

    const startedAt = Date.now()
    const timer = setTimeout(() => {
      const result = handle(url.searchParams, options)
      sendJson(res, result.status, result.body)
      log(`${result.status} ${label} ${Date.now() - startedAt}ms`)
    }, randomBetween(options.minDelayMs, options.maxDelayMs))

    res.on('close', () => {
      if (res.writableEnded) return
      clearTimeout(timer)
      log(`499 ${label} ${Date.now() - startedAt}ms (클라이언트가 요청을 취소함)`)
    })
  }
}

export function mockApi(): Plugin {
  const options = readOptions()
  return {
    name: 'mock-api',
    configureServer(server) {
      server.middlewares.use(createMiddleware(options, server.config.logger))
    },
    configurePreviewServer(server) {
      server.middlewares.use(createMiddleware(options, server.config.logger))
    },
  }
}
