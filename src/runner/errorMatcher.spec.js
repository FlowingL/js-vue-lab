import { describe, it, expect } from 'vitest'
import { matchError } from './errorMatcher'

describe('matchError 错误匹配', () => {
  it('识别变量未定义（Chrome/Firefox 措辞）', () => {
    expect(matchError({ name: 'ReferenceError', message: 'x is not defined' }).id).toBe(
      'not-defined',
    )
    expect(matchError({ name: 'ReferenceError', message: 'x is not defined' }).id).toBe(
      'not-defined',
    )
  })

  it('识别调用的不是函数', () => {
    expect(matchError({ name: 'TypeError', message: 'x is not a function' }).id).toBe(
      'not-a-function',
    )
  })

  it('识别读取 undefined/null 的属性（两种措辞）', () => {
    expect(
      matchError({
        name: 'TypeError',
        message: "Cannot read properties of undefined (reading 'name')",
      }).id,
    ).toBe('cant-read-property')
    expect(
      matchError({
        name: 'TypeError',
        message: "Cannot read properties of null (reading 'name')",
      }).id,
    ).toBe('cant-read-property')
  })

  it('识别给常量重新赋值（两种措辞）', () => {
    expect(
      matchError({ name: 'TypeError', message: 'Assignment to constant variable.' }).id,
    ).toBe('invalid-const-assignment')
    expect(
      matchError({ name: 'TypeError', message: 'invalid assignment to const `x`' }).id,
    ).toBe('invalid-const-assignment')
  })

  it('识别意外的符号', () => {
    expect(matchError({ name: 'SyntaxError', message: 'Unexpected token }' }).id).toBe(
      'unexpected-token',
    )
  })

  it('识别代码意外结束并指向 Unexpected_token 页', () => {
    const result = matchError({ name: 'SyntaxError', message: 'Unexpected end of input' })
    expect(result.id).toBe('unexpected-end-of-input')
    expect(result.mdnSlug).toBe('Unexpected_token')
  })

  it('识别栈溢出（两种措辞）', () => {
    expect(
      matchError({ name: 'RangeError', message: 'Maximum call stack size exceeded' }).id,
    ).toBe('too-much-recursion')
    expect(
      matchError({ name: 'InternalError', message: 'too much recursion' }).id,
    ).toBe('too-much-recursion')
  })

  it('未匹配的错误返回 null', () => {
    expect(matchError({ name: 'Error', message: 'something else' })).toBeNull()
  })
})
