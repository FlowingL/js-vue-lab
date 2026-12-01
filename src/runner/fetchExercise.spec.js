import { describe, it, expect, beforeEach, vi } from 'vitest'

let fetchExercise

beforeEach(async () => {
  vi.resetModules()
  // mock 全局 fetch
  global.fetch = vi.fn()
  const mod = await import('./fetchExercise')
  fetchExercise = mod.fetchExercise
})

describe('fetchExercise 运行时抓取', () => {
  it('从 raw 主源抓取三个文件', async () => {
    global.fetch.mockImplementation((url) => {
      if (url.includes('instructions.md')) {
        return Promise.resolve({ ok: true, text: () => Promise.resolve('# Instructions') })
      }
      if (url.includes('.spec.js')) {
        return Promise.resolve({ ok: true, text: () => Promise.resolve('test code') })
      }
      return Promise.resolve({ ok: true, text: () => Promise.resolve('export function hello() {}') })
    })

    const result = await fetchExercise('hello-world')
    expect(result.ok).toBe(true)
    expect(result.exercise.instructions).toBe('# Instructions')
    expect(result.exercise.starter).toContain('export function hello')
    expect(result.exercise.test).toBe('test code')
    expect(result.exercise.license).toBe('MIT')
  })

  it('主源 503 时切 jsDelivr 兜底', async () => {
    global.fetch.mockImplementation((url) => {
      if (url.includes('raw.githubusercontent.com')) {
        return Promise.resolve({ ok: false, status: 503, text: () => Promise.resolve('') })
      }
      return Promise.resolve({ ok: true, text: () => Promise.resolve('cdn content') })
    })

    const result = await fetchExercise('hello-world')
    expect(result.ok).toBe(true)
    expect(result.exercise.instructions).toBe('cdn content')
  })

  it('缓存命中不重复请求', async () => {
    const fetchMock = global.fetch.mockImplementation(() =>
      Promise.resolve({ ok: true, text: () => Promise.resolve('content') }),
    )
    await fetchExercise('hello-world')
    await fetchExercise('hello-world')
    // 三个文件 × 1 次（第二次命中缓存）
    expect(fetchMock.mock.calls.length).toBe(3)
  })

  it('两源都失败返回错误', async () => {
    global.fetch.mockImplementation(() =>
      Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve('') }),
    )
    const result = await fetchExercise('non-existent')
    expect(result.ok).toBe(false)
    expect(result.error).toBeTruthy()
  }, 20000)
})
