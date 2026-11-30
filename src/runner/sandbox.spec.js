import { describe, it, expect } from 'vitest'
import { buildSandboxHtml, toEditorLine } from './sandbox'

describe('buildSandboxHtml 纯 JS 模式', () => {
  it('生成包含用户代码的 HTML', () => {
    const { html, jsStartLine } = buildSandboxHtml({ mode: 'js', code: 'console.log(1)' })
    expect(html).toContain('console.log(1)')
    expect(jsStartLine).toBeGreaterThan(1)
  })

  it('jsStartLine 精确等于用户代码第 1 行的实际位置', () => {
    const { html, jsStartLine } = buildSandboxHtml({ mode: 'js', code: 'line1\nline2' })
    const lines = html.split('\n')
    // 用户代码第 1 行（line1）应出现在 jsStartLine-1 索引处
    expect(lines[jsStartLine - 1]).toBe('line1')
  })
})

describe('buildSandboxHtml 网页模式', () => {
  it('包含 HTML、CSS 和 JS', () => {
    const { html, jsStartLine } = buildSandboxHtml({
      mode: 'web',
      html: '<button>hi</button>',
      css: 'button { color: red; }',
      js: 'console.log("hi")',
    })
    expect(html).toContain('<button>hi</button>')
    expect(html).toContain('button { color: red; }')
    expect(html).toContain('console.log("hi")')
    expect(jsStartLine).toBeGreaterThan(1)
  })

  it('网页模式的 jsStartLine 随 HTML 行数变化', () => {
    const short = buildSandboxHtml({ mode: 'web', html: 'a', css: '', js: 'x' })
    const long = buildSandboxHtml({ mode: 'web', html: 'a\nb\nc\nd', css: '', js: 'x' })
    expect(long.jsStartLine).toBeGreaterThan(short.jsStartLine)
  })
})

describe('toEditorLine 行号换算', () => {
  it('把沙箱行号换算回编辑器行号', () => {
    // 用户第 1 行在沙箱里是第 20 行，则沙箱报 20 应换算成 1
    expect(toEditorLine(20, 20)).toBe(1)
    expect(toEditorLine(22, 20)).toBe(3)
  })

  it('小于 1 时收敛到 1', () => {
    expect(toEditorLine(10, 20)).toBe(1)
  })
})
