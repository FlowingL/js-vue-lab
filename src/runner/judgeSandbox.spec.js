import { describe, it, expect } from 'vitest'
import { buildJudgeSandboxHtml, toJudgeLine } from './judgeSandbox'

describe('buildJudgeSandboxHtml 拼装', () => {
  it('生成包含多段脚本的 HTML', () => {
    const { html, solutionStartLine, testStartLine } = buildJudgeSandboxHtml({
      solutionCode: 'function hello() {}',
      testCode: 'test("x", () => {});',
    })
    expect(html).toContain('function hello() {}')
    expect(html).toContain('test("x", () => {})')
    expect(solutionStartLine).toBeGreaterThan(1)
    expect(testStartLine).toBeGreaterThan(solutionStartLine)
  })

  it('solutionStartLine 精确指向解答脚本首行', () => {
    const { html, solutionStartLine } = buildJudgeSandboxHtml({
      solutionCode: 'line1\nline2',
      testCode: 'test',
    })
    const lines = html.split('\n')
    expect(lines[solutionStartLine - 1]).toBe('line1')
  })

  it('testStartLine 精确指向测试脚本首行', () => {
    const { html, testStartLine } = buildJudgeSandboxHtml({
      solutionCode: 'sol',
      testCode: 'testLine1\ntestLine2',
    })
    const lines = html.split('\n')
    expect(lines[testStartLine - 1]).toBe('testLine1')
  })

  it('解答段包在 IIFE 里，避免函数声明泄漏到全局', () => {
    const { html } = buildJudgeSandboxHtml({
      solutionCode: 'function hello() {}',
      testCode: 'test("x", () => {});',
    })
    // 解答段应被 (function(){ ... })() 包裹
    const solutionScript = html.match(/<script>\n\(function\(\)\{\nfunction hello\(\) \{\}\n\}\)\(\);\n<\/script>/)
    expect(solutionScript).toBeTruthy()
  })
})

describe('toJudgeLine 行号映射', () => {
  const lines = { solutionStartLine: 100, testStartLine: 200 }

  it('solution 段', () => {
    expect(toJudgeLine(100, lines)).toEqual({ segment: 'solution', line: 1 })
    expect(toJudgeLine(105, lines)).toEqual({ segment: 'solution', line: 6 })
  })

  it('test 段', () => {
    expect(toJudgeLine(200, lines)).toEqual({ segment: 'test', line: 1 })
    expect(toJudgeLine(210, lines)).toEqual({ segment: 'test', line: 11 })
  })

  it('shim 段（解答之前）', () => {
    expect(toJudgeLine(50, lines)).toEqual({ segment: 'shim', line: null })
  })

  it('无效行号', () => {
    expect(toJudgeLine(null, lines)).toEqual({ segment: null, line: null })
    expect(toJudgeLine(0, lines)).toEqual({ segment: null, line: null })
  })
})
