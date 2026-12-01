import { describe, it, expect } from 'vitest'
import roadmap from './roadmap.json'
import i18nData from './roadmap-i18n.json'

describe('roadmap-i18n.json 翻译完整性', () => {
  it('每个模块都有 en/es 标题翻译', () => {
    for (const m of roadmap.modules) {
      expect(i18nData.modules[m.id]?.en).toBeTruthy()
      expect(i18nData.modules[m.id]?.es).toBeTruthy()
    }
  })

  it('每个章节都有 en/es 标题和简介翻译', () => {
    for (const m of roadmap.modules) {
      for (const c of m.chapters) {
        const t = i18nData.chapters[c.id]
        expect(t?.en).toBeTruthy()
        expect(t?.es).toBeTruthy()
        expect(t?.summaryEn).toBeTruthy()
        expect(t?.summaryEs).toBeTruthy()
      }
    }
  })

  it('每个来源都有 en/es 名称和 baseUrl 三语', () => {
    for (const [source] of Object.entries(roadmap.sources)) {
      expect(i18nData.sources[source]?.en).toBeTruthy()
      expect(i18nData.sources[source]?.es).toBeTruthy()
      expect(i18nData.sources[source]?.baseUrl?.zh).toBeTruthy()
      expect(i18nData.sources[source]?.baseUrl?.en).toBeTruthy()
      expect(i18nData.sources[source]?.baseUrl?.es).toBeTruthy()
    }
  })
})
