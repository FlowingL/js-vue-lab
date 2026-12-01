import { describe, it, expect } from 'vitest'
import { transformSolution, transformTest } from './module'

describe('transformSolution 解答代码转译', () => {
  it('export function 剥掉 export 并挂到 __sol', () => {
    const r = transformSolution('export function hello() { return 1; }')
    expect(r.ok).toBe(true)
    expect(r.code).toContain('function hello()')
    expect(r.code).toContain('__sol.hello=hello;')
    expect(r.code).not.toContain('export')
    expect(r.exportNames).toContain('hello')
  })

  it('export const 箭头函数', () => {
    const r = transformSolution('export const twoFer = () => {};')
    expect(r.ok).toBe(true)
    expect(r.code).toContain('const twoFer = () => {};')
    expect(r.code).toContain('__sol.twoFer=twoFer;')
  })

  it('多个 export const（多声明符）', () => {
    const r = transformSolution('export const a = 1, b = 2;')
    expect(r.ok).toBe(true)
    expect(r.code).toContain('__sol.a=a;')
    expect(r.code).toContain('__sol.b=b;')
  })

  it('export { a, b as c }', () => {
    const r = transformSolution('const x = 1;\nexport { x, x as y };')
    expect(r.ok).toBe(true)
    expect(r.code).toContain('__sol.x=x;')
    expect(r.code).toContain('__sol.y=x;')
  })

  it('export default 具名函数', () => {
    const r = transformSolution('export default function foo() {}')
    expect(r.ok).toBe(true)
    expect(r.code).toContain('function foo() {}')
    expect(r.code).toContain('__sol.default=foo;')
  })

  it('export default 匿名表达式', () => {
    const r = transformSolution('export default () => 42;')
    expect(r.ok).toBe(true)
    expect(r.code).toContain('__sol.default=() => 42;')
  })

  it('export * 报错', () => {
    const r = transformSolution("export * from './x';")
    expect(r.ok).toBe(false)
  })

  it('无导出代码原样通过', () => {
    const r = transformSolution('const x = 1;')
    expect(r.ok).toBe(true)
  })

  it('转译后代码可执行且导出正确（挂到 __sol）', () => {
    const r = transformSolution('export const a = 1;\nexport const b = 2;')
    expect(r.ok).toBe(true)
    // 用 new Function 执行，验证 __sol 被正确赋值
    const __sol = {}
    const fn = new Function('__sol', r.code)
    fn(__sol)
    expect(__sol.a).toBe(1)
    expect(__sol.b).toBe(2)
  })
})

describe('transformTest 测试代码转译', () => {
  it('删除 @jest/globals import', () => {
    const r = transformTest("import { describe } from '@jest/globals';\ndescribe('x', () => {});")
    expect(r.ok).toBe(true)
    expect(r.code).not.toContain('@jest/globals')
    expect(r.code).toContain('describe')
  })

  it('相对命名 import 换成 __sol 解构', () => {
    const r = transformTest("import { hello } from './hello-world.js';\ntest('x', () => {});")
    expect(r.ok).toBe(true)
    expect(r.code).toContain('const { hello }=__sol;')
    expect(r.code).not.toContain('./hello-world.js')
  })

  it('默认 import', () => {
    const r = transformTest("import hello from './hello-world.js';")
    expect(r.ok).toBe(true)
    expect(r.code).toContain('const hello=__sol.default;')
  })

  it('命名空间 import', () => {
    const r = transformTest("import * as ns from './x.js';")
    expect(r.ok).toBe(true)
    expect(r.code).toContain('const ns=__sol;')
  })

  it('第三方 import 报错', () => {
    const r = transformTest("import x from 'lodash';")
    expect(r.ok).toBe(false)
  })

  it('转译后换行数不变', () => {
    const code = "import { describe, test } from '@jest/globals';\nimport { hello } from './hello-world.js';\ndescribe('x', () => {});"
    const r = transformTest(code)
    expect(r.ok).toBe(true)
    expect(r.code.split('\n').length).toBe(code.split('\n').length)
  })
})
