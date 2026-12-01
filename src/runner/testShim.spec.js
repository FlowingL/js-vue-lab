import { describe, it, expect } from 'vitest'
import { buildTestShim } from './testShim'
import { transformTest } from './module'

// 在受控环境里执行 shim + 转译后的测试，验证结果收集
function runTests(testCode, solution = {}) {
  const shim = buildTestShim()
  const transformed = transformTest(testCode)
  if (!transformed.ok) throw new Error('转译失败：' + transformed.error)

  // 收集 postMessage 结果
  let captured = null
  const fakeParent = {
    postMessage: (msg) => {
      captured = msg
    },
  }

  // 用 new Function 构造执行环境
  const fn = new Function(
    'parent',
    '__sol',
    `${shim}\n${transformed.code}\n/* runner 内联 */\n(function(){const results=[];let passed=0,failed=0,skipped=0;for(const t of __tests){if(t.skipped){skipped++;results.push({name:t.name,status:"skip"});continue;}try{t.fn();passed++;results.push({name:t.name,status:"pass"});}catch(e){failed++;results.push({name:t.name,status:"fail",kind:e.__assertion?"assertion":"error",message:e.message});}}parent.postMessage({summary:{passed,failed,skipped,total:results.length},results});})();`,
  )

  fn(fakeParent, solution)
  return captured
}

describe('testShim 结果收集', () => {
  it('通过的测试', () => {
    const result = runTests(
      "test('1+1', () => { expect(1 + 1).toBe(2); });",
    )
    expect(result.summary.passed).toBe(1)
    expect(result.summary.failed).toBe(0)
    expect(result.results[0].status).toBe('pass')
  })

  it('失败的断言', () => {
    const result = runTests(
      "test('fail', () => { expect(1).toBe(2); });",
    )
    expect(result.summary.failed).toBe(1)
    expect(result.results[0].status).toBe('fail')
    expect(result.results[0].kind).toBe('assertion')
  })

  it('跳过的测试（xtest）', () => {
    const result = runTests(
      "xtest('skip', () => {}); test('run', () => { expect(true).toBeTruthy(); });",
    )
    expect(result.summary.skipped).toBe(1)
    expect(result.summary.passed).toBe(1)
    const skipResult = result.results.find((r) => r.status === 'skip')
    expect(skipResult).toBeTruthy()
  })

  it('toEqual 深比较数组', () => {
    const result = runTests(
      "test('array', () => { expect([1,2,3]).toEqual([1,2,3]); });",
    )
    expect(result.summary.passed).toBe(1)
  })

  it('toEqual 数组不等', () => {
    const result = runTests(
      "test('array', () => { expect([1,2]).toEqual([1,2,3]); });",
    )
    expect(result.summary.failed).toBe(1)
  })

  it('运行错误（throw）', () => {
    const result = runTests(
      "test('throw', () => { throw new Error('boom'); });",
    )
    expect(result.summary.failed).toBe(1)
    expect(result.results[0].kind).toBe('error')
    expect(result.results[0].message).toContain('boom')
  })
})
