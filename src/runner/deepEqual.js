// 递归深比较（toEqual 的核心）。
// 基本类型用 Object.is（NaN 相等、±0 不等）；数组先比 length 再逐项；对象比 key 集合 + 逐 key。
// 循环引用用 WeakSet 防护。
//
// 注意：这个函数必须是「自包含」的（不依赖任何模块级私有函数），
// 因为 testShim.js 会用 deepEqual.toString() 把它内联进沙箱字符串里。

export function deepEqual(a, b) {
  const seenA = new WeakSet()
  const seenB = new WeakSet()

  function eq(x, y) {
    if (Object.is(x, y)) return true
    if (typeof x !== typeof y) return false
    if (x === null || y === null) return false
    if (typeof x !== 'object') return false

    if (seenA.has(x) || seenB.has(y)) return true
    seenA.add(x)
    seenB.add(y)

    const xArr = Array.isArray(x)
    const yArr = Array.isArray(y)
    if (xArr !== yArr) return false
    if (xArr) {
      if (x.length !== y.length) return false
      for (let i = 0; i < x.length; i++) {
        if (!eq(x[i], y[i])) return false
      }
      return true
    }

    const xKeys = Object.keys(x)
    const yKeys = Object.keys(y)
    if (xKeys.length !== yKeys.length) return false
    for (const key of xKeys) {
      if (!Object.prototype.hasOwnProperty.call(y, key)) return false
      if (!eq(x[key], y[key])) return false
    }
    return true
  }

  return eq(a, b)
}
