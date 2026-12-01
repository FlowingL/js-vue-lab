import { describe, it, expect } from 'vitest'
import { transform } from './transform'

describe('transform 语法错误检测', () => {
  it('检测未完成的语句', () => {
    const result = transform('const x =')
    expect(result.ok).toBe(false)
    expect(result.error).toBeTruthy()
    expect(result.error.line).toBeGreaterThanOrEqual(1)
  })

  it('检测多余的括号', () => {
    const result = transform('console.log(1 + 1))')
    expect(result.ok).toBe(false)
  })

  it('module 模式下允许 export 语法', () => {
    const result = transform('export function hello() { return 1 }', {
      sourceType: 'module',
    })
    expect(result.ok).toBe(true)
  })

  it('script 模式下 export 是语法错误（默认）', () => {
    const result = transform('export function hello() {}')
    expect(result.ok).toBe(false)
  })
})

describe('transform 死循环保护', () => {
  it('无循环代码不注入，原样返回', () => {
    const code = 'console.log(1)\nconsole.log(2)'
    const result = transform(code)
    expect(result.ok).toBe(true)
    expect(result.code).toBe(code)
  })

  it('while 循环注入变量声明和超时检查', () => {
    const result = transform('while (true) { doSomething(); }')
    expect(result.ok).toBe(true)
    expect(result.code).toContain('var __lp=Date.now();')
    expect(result.code).toContain('if(Date.now()-__lp>1000)break;')
  })

  it('for 循环也注入', () => {
    const result = transform('for (let i = 0; i < 10; i++) { console.log(i); }')
    expect(result.ok).toBe(true)
    expect(result.code).toContain('if(Date.now()-__lp>1000)break;')
  })

  it('do-while 循环也注入', () => {
    const result = transform('do { console.log(1); } while (true)')
    expect(result.ok).toBe(true)
    expect(result.code).toContain('if(Date.now()-__lp>1000)break;')
  })

  it('单语句循环体（无大括号）也能正确包裹', () => {
    const result = transform('while (true) foo();')
    expect(result.ok).toBe(true)
    // 用 new Function 验证变换后代码可运行（至少语法正确）
    expect(() => new Function(result.code)).not.toThrow()
  })

  it('用户已使用 __lp 时自动换名', () => {
    const result = transform('const __lp = 1;\nwhile (true) { console.log(__lp); }')
    expect(result.ok).toBe(true)
    expect(result.code).toContain('__lp1')
  })

  it('注入不改变换行符数量（行号不偏移）', () => {
    const code = 'let a = 1;\nwhile (a < 5) {\n  a++;\n}\nconsole.log(a);'
    const result = transform(code)
    expect(result.ok).toBe(true)
    expect(result.code.split('\n').length).toBe(code.split('\n').length)
  })

  it('死循环在超时后能被 break 终止', () => {
    // 用很小的 timeoutMs，配合变换后的代码验证 while(true) 能退出
    const result = transform('while (true) { let x = 1 + 1; }', { timeoutMs: 20 })
    expect(result.ok).toBe(true)
    const fn = new Function(result.code)
    const started = Date.now()
    fn()
    const elapsed = Date.now() - started
    // 应在合理时间内结束（远小于无限循环），且明显超过了 20ms 阈值
    expect(elapsed).toBeLessThan(2000)
  })
})
