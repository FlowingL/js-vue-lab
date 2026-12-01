import { describe, it, expect } from 'vitest'
import { serializeValue } from './serializeValue.js'

describe('serializeValue', () => {
  it('字符串加双引号', () => {
    expect(serializeValue('Hello, World!')).toBe('"Hello, World!"')
  })

  it('数字原样', () => {
    expect(serializeValue(42)).toBe('42')
  })

  it('布尔原样', () => {
    expect(serializeValue(true)).toBe('true')
    expect(serializeValue(false)).toBe('false')
  })

  it('undefined / null 有专门处理', () => {
    expect(serializeValue(undefined)).toBe('undefined')
    expect(serializeValue(null)).toBe('null')
  })

  it('NaN / Infinity 有专门处理', () => {
    expect(serializeValue(NaN)).toBe('NaN')
    expect(serializeValue(Infinity)).toBe('Infinity')
    expect(serializeValue(-Infinity)).toBe('-Infinity')
  })

  it('对象 JSON 序列化', () => {
    expect(serializeValue({ a: 1 })).toBe('{\n  "a": 1\n}')
  })

  it('数组 JSON 序列化', () => {
    expect(serializeValue([1, 2, 3])).toBe('[\n  1,\n  2,\n  3\n]')
  })

  it('函数显示为 [Function: name]', () => {
    function foo() {}
    expect(serializeValue(foo)).toBe('[Function: foo]')
  })

  it('bigint 加 n 后缀', () => {
    expect(serializeValue(10n)).toBe('10n')
  })
})
