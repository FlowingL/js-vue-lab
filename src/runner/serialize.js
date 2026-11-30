// console 参数的安全快照。
//
// postMessage 的结构化克隆无法传函数、DOM、Symbol、循环引用，且会丢失 undefined。
// 所以在沙箱内先把每个值转成带类型标签的纯数据，再通过 postMessage 传给主页面。
// 主页面根据 kind 渲染成可折叠的树。

const MAX_DEPTH = 3
const MAX_KEYS = 50

// 返回带类型标签的快照节点。
// 顶层入口会新建一个 seen 集合，同一棵对象树共享它，从而能检测循环引用。
export function snapshot(value, depth = 0) {
  return snapshotWith(value, depth, new WeakSet())
}

function snapshotWith(value, depth, seen) {
  if (value === null) return { kind: 'null', preview: 'null' }
  if (value === undefined) return { kind: 'undefined', preview: 'undefined' }

  const type = typeof value
  switch (type) {
    case 'string':
      return { kind: 'string', value, preview: JSON.stringify(value) }
    case 'number':
    case 'boolean':
      return { kind: type, value, preview: String(value) }
    case 'bigint':
      return { kind: 'bigint', value: value.toString(), preview: `${value}n` }
    case 'symbol':
      return { kind: 'symbol', value: String(value), preview: String(value) }
    case 'function':
      return {
        kind: 'function',
        value: `[Function${value.name ? ': ' + value.name : ''}]`,
        preview: `[Function${value.name ? ': ' + value.name : ''}]`,
      }
  }

  // 对象 / 数组 / Error 等
  return snapshotObject(value, depth, seen)
}

function snapshotObject(obj, depth, seen) {
  // 循环引用检测
  if (seen.has(obj)) {
    return { kind: 'circular', preview: '[Circular]' }
  }

  const isError = obj instanceof Error
  const isArray = Array.isArray(obj)
  const kind = isError ? 'error' : isArray ? 'array' : 'object'

  // 构造一行预览
  let preview
  try {
    if (isError) {
      preview = `${obj.name}: ${obj.message}`
    } else if (isArray) {
      preview = `Array(${obj.length})`
    } else {
      const ctor = obj.constructor && obj.constructor.name ? obj.constructor.name : 'Object'
      preview = `${ctor} {}`
    }
  } catch {
    preview = isArray ? 'Array' : 'Object'
  }

  const result = { kind, preview }

  // 到达深度上限时不再展开子节点
  if (depth >= MAX_DEPTH) {
    return result
  }

  seen.add(obj)

  if (isError) {
    // Error 只展示 name / message / stack
    result.children = [
      { key: 'name', node: snapshotWith(obj.name, depth + 1, seen) },
      { key: 'message', node: snapshotWith(obj.message, depth + 1, seen) },
    ]
    if (typeof obj.stack === 'string') {
      result.children.push({ key: 'stack', node: snapshotWith(obj.stack, depth + 1, seen) })
    }
    return result
  }

  // 对象/数组枚举键
  const children = []
  let count = 0
  try {
    for (const key of Object.keys(obj)) {
      if (count >= MAX_KEYS) break
      let childValue
      try {
        childValue = obj[key]
      } catch {
        childValue = undefined
      }
      children.push({ key, node: snapshotWith(childValue, depth + 1, seen) })
      count += 1
    }
  } catch {
    // 某些特殊对象无法枚举，忽略
  }

  result.children = children
  if (count >= MAX_KEYS) {
    result.truncated = true
  }
  return result
}
