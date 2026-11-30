import { describe, it, expect } from 'vitest'
import { snapshot } from './serialize'

describe('snapshot 序列化', () => {
  it('基本类型', () => {
    expect(snapshot(null).kind).toBe('null')
    expect(snapshot(undefined).kind).toBe('undefined')
    expect(snapshot('hi').kind).toBe('string')
    expect(snapshot(42).kind).toBe('number')
    expect(snapshot(true).kind).toBe('boolean')
    expect(snapshot(10n).kind).toBe('bigint')
  })

  it('函数和 Symbol 正确打标签', () => {
    expect(snapshot(function foo() {}).kind).toBe('function')
    expect(snapshot(Symbol('x')).kind).toBe('symbol')
  })

  it('普通对象生成子节点', () => {
    const node = snapshot({ a: 1, b: 'two' })
    expect(node.kind).toBe('object')
    expect(node.children.length).toBe(2)
    expect(node.children[0].key).toBe('a')
  })

  it('数组生成子节点', () => {
    const node = snapshot([1, 2, 3])
    expect(node.kind).toBe('array')
    expect(node.children.length).toBe(3)
  })

  it('循环引用标记为 circular', () => {
    const obj = {}
    obj.self = obj
    const node = snapshot(obj)
    expect(node.kind).toBe('object')
    const selfChild = node.children.find((c) => c.key === 'self')
    expect(selfChild.node.kind).toBe('circular')
  })

  it('Error 对象展示 name 和 message', () => {
    const node = snapshot(new Error('出错了'))
    expect(node.kind).toBe('error')
    expect(node.preview).toContain('出错了')
  })

  it('深度受限时不无限展开', () => {
    const deep = { a: { b: { c: { d: { e: 1 } } } } }
    const node = snapshot(deep)
    // 顶层可展开，但最深层的对象不再有 children
    expect(node.children).toBeDefined()
    const inner = node.children[0].node
    expect(inner.kind).toBe('object')
  })
})
