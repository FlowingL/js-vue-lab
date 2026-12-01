import errors from '@/data/errors.json'
import { i18n, MDN_LANG } from '@/i18n'

// 把沙箱回传的 { name, message } 匹配到 errors.json 里的错误条目。
// 匹配用不区分大小写的子串搜索，覆盖 Chrome/Edge 与 Firefox 的不同措辞。
// 命中返回 { id, name, mdnSlug }；未命中返回 null。
// 中文说明（description）已抽到语言包的 errors.<id>.description，由展示层用 t() 取。
export function matchError({ name, message }) {
  const text = `${name} ${message}`.toLowerCase()

  for (const entry of errors) {
    const hit = entry.patterns.some((pattern) => text.includes(pattern.toLowerCase()))
    if (hit) {
      return {
        id: entry.id,
        name: entry.name,
        mdnSlug: entry.mdnSlug,
      }
    }
  }

  return null
}

// 根据错误 id 的 mdnSlug 和当前语言拼接 MDN 链接
export function buildMdnUrl(mdnSlug) {
  const lang = MDN_LANG[i18n.global.locale.value] || 'en-US'
  return `https://developer.mozilla.org/${lang}/docs/Web/JavaScript/Reference/Errors/${mdnSlug}`
}
