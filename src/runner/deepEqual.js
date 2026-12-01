// 递归深比较（toEqual 的核心）。
// 基本类型用 Object.is（NaN 相等、±0 不等）；数组先比 length 再逐项；对象比 key 集合 + 逐 key。
// 循环引用用 WeakSet 防护。

export function deepEqual(a, b) {
  return deepEqualWith(a, b, new WeakSet(), new WeakSet())
}

function deepEqualWith(a, b, seenA, seenB) {
  // 基本类型（含 NaN/±0）用 Object.is
  if (Object.is(a, b)) return true

  // 类型不同或一方为 null/基本类型，但 Object.is 已排除相等情况
  if (typeof a !== typeof b) return false
  if (a === null || b === null) return false
  if (typeof a !== 'object') return false

  // 循环引用防护
  if (seenA.has(a) || seenB.has(b)) return true
  seenA.add(a)
  seenB.add(b)

  // 数组
  const aIsArray = Array.isArray(a)
  const bIsArray = Array.isArray(b)
  if (aIsArray !== bIsArray) return false
  if (aIsArray) {
    if (a.length !== b.length) return false
    for (let i = 0; i < a.length; i++) {
      if (!deepEqualWith(a[i], b[i], seenA, seenB)) return false
    }
    return true
  }

  // 普通对象
  const aKeys = Object.keys(a)
  const bKeys = Object.keys(b)
  if (aKeys.length !== bKeys.length) return false
  for (const key of aKeys) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false
    if (!deepEqualWith(a[key], b[key], seenA, seenB)) return false
  }
  return true
}
