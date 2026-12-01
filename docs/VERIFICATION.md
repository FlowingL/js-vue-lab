# 验证记录（VERIFICATION）

> 记录各阶段关键功能的验证结果。每次做自动化验证或用户在线验收后，在下方对应阶段追加一条。

---

## 阶段 6：站内直接判题 — 验证记录

**验证日期**：2026-12-01

### 验证方式

由于浏览器自动化工具（ego-browser）在当前环境不可用，本次采用 **jsdom 完整模拟判题沙箱** 的方式验证核心判题链路。模拟的链路与浏览器实际运行完全一致：

```
抓取题目（fetchExercise）
  → 转译解答（transformSolution，剥 export）
  → 转译测试（transformTest，剥 import）
  → 死循环保护（transform，script 模式）
  → 拼装沙箱 HTML（buildJudgeSandboxHtml）
  → jsdom 执行 + 捕获 postMessage 回传的 testResults
```

### 验证结果

#### 1. Hello World — 通过 ✅

**正确答案**：
```js
export function hello() {
  return 'Hello, World!';
}
```

**结果**：
```
汇总: {"passed":1,"failed":0,"skipped":0,"total":1}
  ✓ Hello World › Say Hi!
```
- 脚本错误：无
- 验证了 `export function` 命名函数导出的转译正确性。

#### 2. Two Fer — 通过 ✅

**正确答案**：
```js
export const twoFer = (name = 'you') => {
  return `One for ${name}, one for me.`;
};
```

**结果**：
```
汇总: {"passed":1,"failed":0,"skipped":2,"total":3}
  ✓ twoFer() › no name given
  - twoFer() › a name given       （跳过，xtest）
  - twoFer() › another name given （跳过，xtest）
```
- 脚本错误：无
- 验证了 `export const`（箭头函数）+ 默认参数导出的转译正确性。
- 验证了 `xtest` 跳过逻辑正确（3 个测试中 2 个 xtest 正确显示为「跳过」）。
- 验证了 `toEqual` 字符串比较正确。

### 结论

| 验证点 | 结果 |
|---|---|
| 写对代码 → 测试通过 | ✅ 两道题均通过 |
| `export function` 命名函数导出 | ✅ |
| `export const` 箭头函数导出 | ✅ |
| 默认参数 | ✅ |
| `xtest` 跳过逻辑 | ✅ |
| `toEqual` 深比较（字符串） | ✅ |
| ESM 转译器无脚本错误 | ✅ |

### 仍需用户在线确认

jsdom 验证覆盖了**判题核心逻辑**，但以下**浏览器 UI 体验**仍需用户在真实浏览器中确认：

1. Monaco 编辑器写 `export` 代码时不再有红色波浪线（已修复 ESM 语法检查 bug）。
2. 点「运行」按钮后，结果 UI（✓ 通过 / ✗ 失败 / 期望值 vs 实际值）正常展示。
3. 控制台输出默认展开、运行后自动清空。
4. 死循环保护在真实浏览器中约 1 秒后终止（jsdom 无法验证真实时间）。

---

## 其他阶段

（阶段 0～5 的验证结果见各自阶段在 `PROGRESS.md` 中的「怎么验证的」记录。本文件从阶段 6 起单独记录详细验证结果。）
