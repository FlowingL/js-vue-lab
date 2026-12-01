import { ref, watch } from 'vue'
import { i18n, LANG_ATTR, SUPPORTED_LOCALES } from './index'

const STORAGE_KEY = 'js-vue-lab-locale'

// 单例状态：初始值直接取自 i18n 实例（index.js 已按 localStorage/浏览器算好）
const locale = ref(i18n.global.locale.value)

// 一次同步：i18n locale + <html lang> + 页面标题 + meta description
watch(
  locale,
  (value) => {
    i18n.global.locale.value = value
    document.documentElement.lang = LANG_ATTR[value]
    document.title = i18n.global.t('meta.title')

    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', i18n.global.t('meta.description'))
  },
  { immediate: true, flush: 'sync' },
)

// 切换语言并记住（校验后写 ref，并同步落盘 localStorage）
function setLocale(next) {
  if (!SUPPORTED_LOCALES.includes(next)) return
  locale.value = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // 忽略（隐私模式等）
  }
}

export function useLocale() {
  return { locale, setLocale, availableLocales: SUPPORTED_LOCALES }
}
