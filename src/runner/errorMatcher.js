import errors from '@/data/errors.json'

// 把沙箱回传的 { name, message } 匹配到 errors.json 里的中文说明条目。
// 匹配用不区分大小写的子串搜索，覆盖 Chrome/Edge 与 Firefox 的不同措辞。
// 命中返回 { id, name, description, mdnUrl, mdnNote }；未命中返回 null。
export function matchError({ name, message }) {
  const text = `${name} ${message}`.toLowerCase()

  for (const entry of errors) {
    const hit = entry.patterns.some((pattern) => text.includes(pattern.toLowerCase()))
    if (hit) {
      return {
        id: entry.id,
        name: entry.name,
        description: entry.description,
        mdnUrl: entry.mdnUrl,
        mdnNote: entry.mdnNote || null,
      }
    }
  }

  return null
}
