import { describe, it, expect, beforeEach, vi } from 'vitest'

const STORAGE_KEY = 'js-vue-lab-locale'

// 每次测试前重置 localStorage 和 navigator.language mock
beforeEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

// 用 vi.resetModules + 动态 import 避免单例污染
async function loadModules() {
  vi.resetModules()
  const idx = await import('./index.js')
  const ul = await import('./useLocale.js')
  return { ...idx, ...ul }
}

describe('getInitialLocale 语言记忆', () => {
  it('无 localStorage 时跟随浏览器语言（en）', async () => {
    vi.stubGlobal('navigator', { language: 'en-US' })
    const { getInitialLocale } = await loadModules()
    expect(getInitialLocale()).toBe('en')
  })

  it('浏览器语言无法匹配时回退 zh', async () => {
    vi.stubGlobal('navigator', { language: 'fr-FR' })
    const { getInitialLocale } = await loadModules()
    expect(getInitialLocale()).toBe('zh')
  })

  it('有 localStorage 时优先返回上次选择（而非跟随浏览器）', async () => {
    localStorage.setItem(STORAGE_KEY, 'es')
    vi.stubGlobal('navigator', { language: 'en-US' })
    const { getInitialLocale } = await loadModules()
    expect(getInitialLocale()).toBe('es')
  })

  it('localStorage 值非法时忽略，回退浏览器语言', async () => {
    localStorage.setItem(STORAGE_KEY, 'xx')
    vi.stubGlobal('navigator', { language: 'es-ES' })
    const { getInitialLocale } = await loadModules()
    expect(getInitialLocale()).toBe('es')
  })
})

describe('useLocale 切换与持久化', () => {
  it('setLocale 更新 locale 并写入 localStorage', async () => {
    vi.stubGlobal('navigator', { language: 'en-US' })
    const { useLocale } = await loadModules()
    const { locale, setLocale } = useLocale()
    setLocale('es')
    expect(locale.value).toBe('es')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('es')
  })

  it('setLocale 非法值被忽略', async () => {
    vi.stubGlobal('navigator', { language: 'en-US' })
    const { useLocale } = await loadModules()
    const { locale, setLocale } = useLocale()
    setLocale('fr')
    expect(locale.value).toBe('en')
  })

  it('setLocale 更新 <html lang>', async () => {
    vi.stubGlobal('navigator', { language: 'en-US' })
    const { useLocale } = await loadModules()
    const { setLocale } = useLocale()
    setLocale('es')
    expect(document.documentElement.lang).toBe('es')
  })

  it('setLocale 更新 document.title', async () => {
    vi.stubGlobal('navigator', { language: 'en-US' })
    const { useLocale } = await loadModules()
    const { setLocale } = useLocale()
    setLocale('en')
    expect(document.title).toContain('js-vue-lab')
  })
})
