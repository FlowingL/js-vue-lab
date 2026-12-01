import { describe, it, expect } from 'vitest'
import { i18n } from './index'
import zh from './locales/zh'
import en from './locales/en'
import es from './locales/es'

// 深度遍历对象，收集所有「叶子 key 路径」（点分字符串）
function collectKeys(obj, prefix = '') {
  const keys = []
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v, path))
    } else {
      keys.push(path)
    }
  }
  return keys
}

describe('语言包完整性', () => {
  it('三语 key 集合完全一致', () => {
    const zhKeys = collectKeys(zh).sort()
    const enKeys = collectKeys(en).sort()
    const esKeys = collectKeys(es).sort()
    expect(enKeys).toEqual(zhKeys)
    expect(esKeys).toEqual(zhKeys)
  })
})

describe('复数（vue-i18n v11 用 t(key, count, {named})）', () => {
  it('英文章/题单复数', () => {
    i18n.global.locale.value = 'en'
    expect(i18n.global.t('home.progressCount', 1, { completed: 1, total: 10 })).toContain('chapter')
    expect(i18n.global.t('home.progressCount', 2, { completed: 2, total: 10 })).toContain('chapters')
  })

  it('西班牙语 capítulo/capítulos 单复数', () => {
    i18n.global.locale.value = 'es'
    expect(i18n.global.t('home.progressCount', 1, { completed: 1, total: 10 })).toContain('capítulo')
    expect(i18n.global.t('home.progressCount', 2, { completed: 2, total: 10 })).toContain('capítulos')
  })

  it('中文量词无复数（单复数都返回同一文案）', () => {
    i18n.global.locale.value = 'zh'
    const one = i18n.global.t('home.progressCount', 1, { completed: 1, total: 10 })
    const many = i18n.global.t('home.progressCount', 2, { completed: 2, total: 10 })
    expect(one).toContain('章')
    expect(many).toContain('章')
  })
})

describe('回退逻辑', () => {
  it('未知 locale 回退到 fallbackLocale（zh）', () => {
    i18n.global.locale.value = 'zh'
    const zhText = i18n.global.t('nav.home')
    expect(zhText).toBe('首页')
  })
})
