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

  it('JS 章节起始代码不超过 10 行', () => {
    for (const module of roadmap.modules) {
      if (module.source !== 'javascript-info') continue
      for (const chapter of module.chapters) {
        if (chapter.starterCode) {
          const lines = chapter.starterCode.split('\n').filter((l) => l !== '').length
          expect(lines).toBeLessThanOrEqual(10)
        }
      }
    }
  })

  it('Vue 章节起始代码是含 template 的 SFC，且不超过 30 行', () => {
    for (const module of roadmap.modules) {
      if (module.source !== 'vuejs') continue
      for (const chapter of module.chapters) {
        if (chapter.starterCode) {
          expect(chapter.starterCode).toContain('<template>')
          const lines = chapter.starterCode.split('\n').filter((l) => l !== '').length
          expect(lines).toBeLessThanOrEqual(30)
        }
      }
    }
  })

  it('JS 模块章节有 summary，Vue 章节起始代码为 SFC 或留空', () => {
    for (const module of roadmap.modules) {
      for (const chapter of module.chapters) {
        if (module.source === 'javascript-info') {
          // JS 章节：部分有起始代码（不强制每个都有，但要有 summary）
          expect(chapter.summary).toBeTruthy()
        } else {
          // Vue 章节：起始代码要么留空，要么是含 template 的 SFC
          if (chapter.starterCode) {
            expect(chapter.starterCode).toContain('<template>')
          }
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
