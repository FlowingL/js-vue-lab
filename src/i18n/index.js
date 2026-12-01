import { createI18n } from 'vue-i18n'
import zh from './locales/zh'
import en from './locales/en'
import es from './locales/es'

// 支持的语言（i18n 内部 locale 值）
export const SUPPORTED_LOCALES = ['zh', 'en', 'es']

// <html lang> 属性映射
export const LANG_ATTR = { zh: 'zh-CN', en: 'en', es: 'es' }

// MDN 语言前缀映射（西语就是 es，不是 es-ES）
export const MDN_LANG = { zh: 'zh-CN', en: 'en-US', es: 'es' }

const STORAGE_KEY = 'js-vue-lab-locale'

// 语言记忆：优先读 localStorage（用户上次手动选择），否则跟随浏览器语言，最后回退 zh
export function getInitialLocale() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (SUPPORTED_LOCALES.includes(saved)) return saved
  } catch {
    // 忽略（隐私模式等）
  }

  try {
    const base = (navigator.language || '').split('-')[0].toLowerCase()
    if (SUPPORTED_LOCALES.includes(base)) return base
  } catch {
    // 忽略
  }

  return 'zh'
}

export const i18n = createI18n({
  legacy: false,
  locale: getInitialLocale(),
  fallbackLocale: 'zh',
  messages: { zh, en, es },
})

export default i18n
