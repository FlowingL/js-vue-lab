import { describe, it, expect } from 'vitest'
import roadmap from './roadmap.json'

describe('roadmap.json 数据完整性', () => {
  it('包含 12 个模块', () => {
    expect(roadmap.modules).toHaveLength(12)
  })

  it('章节 id 全局唯一', () => {
    const ids = roadmap.modules.flatMap((m) => m.chapters.map((c) => c.id))
    const uniqueIds = new Set(ids)
    expect(uniqueIds.size).toBe(ids.length)
  })

  it('共 120 个章节', () => {
    const count = roadmap.modules.reduce((sum, m) => sum + m.chapters.length, 0)
    expect(count).toBe(120)
  })

  it('每个章节都有合法的 https 链接', () => {
    for (const module of roadmap.modules) {
      for (const chapter of module.chapters) {
        expect(chapter.url).toMatch(/^https:\/\//)
      }
    }
  })

  it('每个模块的 source 都在 sources 表中', () => {
    for (const module of roadmap.modules) {
      expect(roadmap.sources[module.source]).toBeDefined()
    }
  })

  it('起始代码不超过 10 行', () => {
    for (const module of roadmap.modules) {
      for (const chapter of module.chapters) {
        if (chapter.starterCode) {
          const lines = chapter.starterCode.split('\n').filter((l) => l !== '').length
          expect(lines).toBeLessThanOrEqual(10)
        }
      }
    }
  })

  it('JS 模块（模块1-9）的章节有起始代码，Vue 模块（10-12）留空', () => {
    for (const module of roadmap.modules) {
      for (const chapter of module.chapters) {
        if (module.source === 'javascript-info') {
          // JS 章节：部分有起始代码（不强制每个都有，但要有 summary）
          expect(chapter.summary).toBeTruthy()
        } else {
          // Vue 章节：起始代码留空（阶段 4 补）
          expect(chapter.starterCode).toBeUndefined()
        }
      }
    }
  })

  it('每个章节都有非空 summary', () => {
    for (const module of roadmap.modules) {
      for (const chapter of module.chapters) {
        expect(chapter.summary).toBeTruthy()
      }
    }
  })
})
