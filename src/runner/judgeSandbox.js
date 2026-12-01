// 判题沙箱：拼装「前导 + shim + 解答 + 测试 + runner」的 HTML，并计算行号映射。
//
// 结构（5 段 script，顺序执行）：
//   1. PRELUDE（console/error/rejection 钩子 + send()）
//   2. SHIM（__sol 命名空间 + describe/test/expect + 结果收集）
//   3. SOLUTION（转译后解答代码 + 死循环保护）
//   4. TEST（转译后测试代码 + 死循环保护）
//   5. RUNNER（遍历 __tests 执行、收集结果、postMessage 回传）

import { PRELUDE } from './sandbox.js'
import { buildTestShim } from './testShim.js'

// 生成判题沙箱 HTML
// 入参 solutionCode/testCode 已经过转译（普通脚本，无 import/export）。
// 注意：解答段包进 IIFE，避免转译后的函数/const 声明泄漏到全局，
// 与测试段的 `const { x } = __sol` 解构产生「重复声明」冲突。
export function buildJudgeSandboxHtml({ solutionCode, testCode }) {
  const prelude = PRELUDE.join('\n')
  const shim = buildTestShim()
  const runner = buildRunner()

  // 解答段包 IIFE（(function(){ 占一行，行号偏移 +1）
  const wrappedSolution = '(function(){\n' + solutionCode + '\n})();'

  // 逐段拼接，精确计算每段起始行。
  // 用「记录每段 script 标签前已占用的行数」来定位代码首行。
  let before = '<!doctype html>\n<html><head><meta charset="utf-8"></head><body>\n'
  before += '<script>\n' + prelude + '\n</script>\n'
  before += '<script>\n' + shim + '\n</script>\n'

  // 此时 before 以 '\n' 结尾，下一行是 <script> 标签
  const solutionScriptLine = before.split('\n').length // <script> 标签所在行
  const solutionStartLine = solutionScriptLine + 2 // 代码在 <script>\n + (function(){ 之后
  before += '<script>\n' + wrappedSolution + '\n</script>\n'

  const testScriptLine = before.split('\n').length
  const testStartLine = testScriptLine + 1
  before += '<script>\n' + testCode + '\n</script>\n'

  before += '<script>\n' + runner + '\n</script>\n'
  const html = before + '</body></html>'

  return { html, solutionStartLine, testStartLine }
}

// runner 段：遍历 __tests 执行，收集结果，postMessage 回传
function buildRunner() {
  return [
    '(function(){',
    '  function errInfo(e){',
    '    if (e && e.__assertion) {',
    '      return { kind: "assertion", matcher: e.matcher, expected: e.expected, received: e.received, message: e.message };',
    '    }',
    '    return { kind: "error", name: (e && e.name) || "Error", message: (e && e.message) || String(e), line: (e && e.lineNumber) || null };',
    '  }',
    '  const results = [];',
    '  let passed = 0, failed = 0, skipped = 0;',
    '  for (const t of __tests) {',
    '    if (t.skipped) {',
    '      skipped++;',
    '      results.push({ name: t.name, status: "skip" });',
    '      continue;',
    '    }',
    '    try {',
    '      const r = t.fn();',
    '      if (r && typeof r.then === "function") {',
    '        // 异步测试：Promise 结果由 unhandledrejection 兜底',
    '        r.then(() => { passed++; results.push({ name: t.name, status: "pass" }); },',
    '          (e) => { failed++; results.push(Object.assign({ name: t.name, status: "fail" }, errInfo(e))); }',
    '        );',
    '      } else {',
    '        passed++;',
    '        results.push({ name: t.name, status: "pass" });',
    '      }',
    '    } catch (e) {',
    '      failed++;',
    '      results.push(Object.assign({ name: t.name, status: "fail" }, errInfo(e)));',
    '    }',
    '  }',
    '  const summary = { passed, failed, skipped, total: results.length };',
    '  try {',
    '    parent.postMessage({ source: "js-vue-lab-sandbox", type: "testResults", payload: { summary, results } }, "*");',
    '  } catch (e) {}',
    '})();',
  ].join('\n')
}

// 把沙箱回传的行号换算到「解答」或「测试」段
export function toJudgeLine(line, { solutionStartLine, testStartLine }) {
  if (!line || line < 1) return { segment: null, line: null }
  if (line >= testStartLine) {
    return { segment: 'test', line: line - testStartLine + 1 }
  }
  if (line >= solutionStartLine) {
    return { segment: 'solution', line: line - solutionStartLine + 1 }
  }
  return { segment: 'shim', line: null }
}
