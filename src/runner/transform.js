import { parse } from 'acorn'
import { simple as walkSimple } from 'acorn-walk'
import MagicString from 'magic-string'

// 死循环保护 + 语法错误检测。
//
// 思路：
// 1. 用 acorn 解析源码；解析失败说明有语法错误，返回 { ok:false, error:{message,line,column} }。
// 2. 遍历 AST 找出 while / for / do-while 循环，在循环体首部插入一个「超时检查」，
//    超过 timeoutMs 就 break，避免页面被死循环卡死。
// 3. 所有插入片段都不含换行符，用 magic-string 原位插入，
//    保证变换前后的换行符数量一致，运行时的错误行号才能 1:1 对应编辑器行号。
export function transform(source, { timeoutMs = 1000, sourceType = 'script' } = {}) {
  let ast
  try {
    ast = parse(source, {
      ecmaVersion: 'latest',
      sourceType,
      locations: true,
    })
  } catch (err) {
    // acorn 抛出的 SyntaxError 带 loc（行从 1 起、列从 0 起）和 message
    return {
      ok: false,
      error: {
        message: err.message,
        line: err.loc ? err.loc.line : 1,
        column: err.loc ? err.loc.column : 0,
      },
    }
  }

  // 收集源码里出现过的标识符，用于选一个不冲突的守卫变量名
  const usedNames = new Set()
  walkSimple(ast, {
    Identifier(node) {
      usedNames.add(node.name)
    },
  })

  // 选一个用户代码没用到过的变量名，例如 __lp、__lp1、__lp2 …
  let guardName = '__lp'
  let i = 1
  while (usedNames.has(guardName)) {
    guardName = `__lp${i}`
    i += 1
  }

  const s = new MagicString(source)

  // 收集所有循环节点
  const loops = []
  walkSimple(ast, {
    WhileStatement(node) {
      loops.push(node)
    },
    ForStatement(node) {
      loops.push(node)
    },
    DoWhileStatement(node) {
      loops.push(node)
    },
  })

  // 依次注入（按源码位置从后往前处理，避免偏移互相干扰）
  const sorted = [...loops].sort((a, b) => b.start - a.start)
  for (const node of sorted) {
    injectGuard(s, node, guardName, timeoutMs)
  }

  return { ok: true, code: s.toString() }
}

// 在某个循环前插入变量声明，并在循环体首部插入超时检查。
function injectGuard(s, node, guardName, timeoutMs) {
  // 1. 循环语句开始处之前插入：var __lp = Date.now();
  s.appendLeft(node.start, `var ${guardName}=Date.now();`)

  const body = node.body

  if (body.type === 'BlockStatement') {
    // 大括号循环体：在 { 之后插入检查语句
    // body.start 指向 {，其后的内容从 body.start + 1 开始
    s.appendLeft(body.start + 1, `if(Date.now()-${guardName}>${timeoutMs})break;`)
  } else {
    // 单语句循环体（如 while(true) foo();）：包成块再插入检查
    // 注意：用 appendLeft 在 body.start 前插 { ，在 body.end 后插 }
    s.appendLeft(body.start, `{if(Date.now()-${guardName}>${timeoutMs})break;`)
    s.appendRight(body.end, '}')
  }
}
