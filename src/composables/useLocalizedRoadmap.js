import { useI18n } from 'vue-i18n'
import roadmap from '@/data/roadmap.json'
import i18nData from '@/data/roadmap-i18n.json'

// 学习数据（模块/章节标题、简介、来源名称）的三语本地化工具。
// 原则：roadmap.json 保留中文原文（用于生成脚本、测试、回退），
// roadmap-i18n.json 提供 en/es 翻译；取不到翻译时回退中文原文。

// 取当前语言的模块标题
function moduleTitle(module, locale) {
  return i18nData.modules[module.id]?.[locale] || module.title
}

// 取当前语言的章节标题
function chapterTitle(chapter, locale) {
  return i18nData.chapters[chapter.id]?.[locale] || chapter.title
}

// 取当前语言的章节简介
function chapterSummary(chapter, locale) {
  const en = i18nData.chapters[chapter.id]?.summaryEn
  const es = i18nData.chapters[chapter.id]?.summaryEs
  if (locale === 'en' && en) return en
  if (locale === 'es' && es) return es
  return chapter.summary
}

// 取当前语言的来源名称
function sourceLabel(source, locale) {
  return i18nData.sources[source]?.[locale] || roadmap.sources[source]?.label || source
}

// 取当前语言的教程 URL（按语言切换域名，路径不变）
function chapterUrl(chapter, source, locale) {
  const baseUrl = i18nData.sources[source]?.baseUrl?.[locale]
  if (!baseUrl) return chapter.url
  // 从中文 URL 里提取路径，替换域名
  const defaultBase = roadmap.sources[source]?.baseUrl
  if (defaultBase && chapter.url.startsWith(defaultBase)) {
    return baseUrl + chapter.url.slice(defaultBase.length)
  }
  return chapter.url
}

// 组合式函数：返回绑定当前语言（响应式）的本地化方法
export function useLocalizedRoadmap() {
  const { locale } = useI18n()
  return {
    moduleTitle: (m) => moduleTitle(m, locale.value),
    chapterTitle: (c) => chapterTitle(c, locale.value),
    chapterSummary: (c) => chapterSummary(c, locale.value),
    sourceLabel: (s) => sourceLabel(s, locale.value),
    chapterUrl: (c, s) => chapterUrl(c, s, locale.value),
  }
}
