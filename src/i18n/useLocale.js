import { ref, watch } from 'vue'
import { i18n, LANG_ATTR, SUPPORTED_LOCALES } from './index'

const STORAGE_KEY = 'js-vue-lab-locale'

// 单例状态：初始值直接取自 i18n 实例（index.js 已按 localStorage/浏览器算好）
const locale = ref(i18n.global.locale.value)

// 一次同步：i18n locale + <html lang> + 页面标题 + meta description + localStorage
watch(
  locale,
  (value) => {
    i18n.global.locale.value = value
    document.documentElement.lang = LANG_ATTR[value]
    document.title = i18n.global.t('meta.title')

    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', i18n.global.t('meta.description'))

    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // 忽略（隐私模式等）
    }
  },
  { immediate: true },
)

// 切换语言并记住（校验后写 ref，watch 会负责落盘和同步 DOM）
function setLocale(next) {
  if (!SUPPORTED_LOCALES.includes(next)) return
  locale.value = next
}

export function useLocale() {
  return { locale, setLocale, availableLocales: SUPPORTED_LOCALES }
}
