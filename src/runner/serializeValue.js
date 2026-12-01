// 把任意 JS 值转成人类可读的字符串，用于展示「期望值 / 实际值」。
// 与 JSON.stringify 的区别：
//   - 字符串会加双引号（和 Jest 的展示一致）
//   - undefined / NaN / Infinity 等 JSON 无法表示的值有专门处理
//   - 函数显示为 [Function: name]

export function serializeValue(value) {
  if (value === undefined) return 'undefined'
  if (value === null) return 'null'

  const type = typeof value
  if (type === 'string') return JSON.stringify(value)
  if (type === 'number') {
    if (Number.isNaN(value)) return 'NaN'
    if (value === Infinity) return 'Infinity'
    if (value === -Infinity) return '-Infinity'
    return String(value)
  }
  if (type === 'boolean') return String(value)
  if (type === 'bigint') return `${value}n`
  if (type === 'symbol') return String(value)
  if (type === 'function') {
    return `[Function${value.name ? ': ' + value.name : ''}]`
  }

  // 对象 / 数组 / Error 等
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    try {
      return String(value)
    } catch {
      return '[无法显示的值]'
    }
  }
}
