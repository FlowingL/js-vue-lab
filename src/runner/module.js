// ESM → 普通脚本转译器。
//
// 沙箱 iframe 是 opaque origin，ESM 模块受 CORS 限制无法加载，
// 所以把解答代码的 export 剥掉挂到全局命名空间 __sol，
// 把测试代码的 import 换成从 __sol 解构，转成普通脚本运行。
//
// 用 magic-string 原位操作，保持换行数不变（行号 1:1）。

import { parse } from 'acorn'
import MagicString from 'magic-string'

// 解答代码：剥 export，把导出挂到 __sol。
// 返回 { ok: true, code, exportNames } 或 { ok: false, error }
export function transformSolution(source) {
  let ast
  try {
    ast = parse(source, { ecmaVersion: 'latest', sourceType: 'module' })
  } catch (err) {
    return { ok: false, error: err.message }
  }

  const s = new MagicString(source)
  const exportNames = []

  for (const node of ast.body) {
    if (node.type === 'ExportNamedDeclaration') {
      if (node.declaration) {
        // export function/const/class ...
        s.remove(node.start, node.declaration.start)
        collectDeclarationNames(node.declaration, exportNames)
        // 在声明语句后追加 __sol.xxx = xxx
        s.appendLeft(node.end, '\n' + buildAssignments(node.declaration))
      } else {
        // export { a, b as c }（无声明）
        s.remove(node.start, node.end)
        const assignments = node.specifiers
          .map((spec) => `__sol.${spec.exported.name}=${spec.local.name};`)
          .join('')
        exportNames.push(...node.specifiers.map((spec) => spec.exported.name))
        s.appendLeft(node.end, assignments)
      }
    } else if (node.type === 'ExportDefaultDeclaration') {
      const decl = node.declaration
      if (decl.type === 'FunctionDeclaration' || decl.type === 'ClassDeclaration') {
        // export default function foo(){} / class
        s.remove(node.start, decl.start)
        s.appendLeft(node.end, `\n__sol.default=${decl.id.name};`)
        exportNames.push('default')
      } else {
        // export default <表达式>：替换 export default 为 __sol.default =
        s.overwrite(node.start, decl.start, '__sol.default=')
        exportNames.push('default')
      }
    } else if (node.type === 'ExportAllDeclaration') {
      return { ok: false, error: '暂不支持 export * 语法' }
    }
  }

  const code = s.toString()

  // 二次校验：确保没有 import/export 残留
  try {
    parse(code, { ecmaVersion: 'latest', sourceType: 'script' })
  } catch (err) {
    return { ok: false, error: `转译后仍有语法错误：${err.message}` }
  }

  return { ok: true, code, exportNames }
}

// 测试代码：删 @jest/globals import，相对 import 换成 __sol 解构。
// 返回 { ok: true, code } 或 { ok: false, error }
export function transformTest(source) {
  let ast
  try {
    ast = parse(source, { ecmaVersion: 'latest', sourceType: 'module' })
  } catch (err) {
    return { ok: false, error: err.message }
  }

  const s = new MagicString(source)

  for (const node of ast.body) {
    if (node.type !== 'ImportDeclaration') continue
    const src = node.source.value

    if (src === '@jest/globals') {
      // 由 shim 注入全局，删掉这条 import（用注释占位保持行号）
      s.overwrite(node.start, node.end, '/* jest globals 由 shim 提供 */')
      continue
    }

    if (!src.startsWith('./') && !src.startsWith('../')) {
      return { ok: false, error: `暂不支持第三方 import：${src}` }
    }

    // 相对 import → __sol 解构
    const parts = []
    if (node.specifiers.length === 0) {
      // import './x'（副作用导入，无绑定）
      parts.push('/* side-effect import */')
    } else {
      const defaultSpec = node.specifiers.find((sp) => sp.type === 'ImportDefaultSpecifier')
      const nsSpec = node.specifiers.find((sp) => sp.type === 'ImportNamespaceSpecifier')
      const namedSpecs = node.specifiers.filter((sp) => sp.type === 'ImportSpecifier')

      if (nsSpec) {
        parts.push(`const ${nsSpec.local.name}=__sol;`)
      }
      if (defaultSpec) {
        parts.push(`const ${defaultSpec.local.name}=__sol.default;`)
      }
      if (namedSpecs.length > 0) {
        const bindings = namedSpecs
          .map(
            (sp) =>
              `${sp.imported.name}${sp.imported.name !== sp.local.name ? `: ${sp.local.name}` : ''}`,
          )
          .join(', ')
        parts.push(`const { ${bindings} }=__sol;`)
      }
    }

    // 单行替换，保持换行数不变
    s.overwrite(node.start, node.end, parts.join(' '))
  }

  const code = s.toString()

  try {
    parse(code, { ecmaVersion: 'latest', sourceType: 'script' })
  } catch (err) {
    return { ok: false, error: `转译后仍有语法错误：${err.message}` }
  }

  return { ok: true, code }
}

// 从声明里收集导出名，并生成 __sol.xxx = xxx 赋值
function collectDeclarationNames(decl, exportNames) {
  if (decl.type === 'VariableDeclaration') {
    for (const d of decl.declarations) {
      collectPatternNames(d.id, exportNames)
    }
  } else if (decl.id) {
    exportNames.push(decl.id.name)
  }
}

function collectPatternNames(pattern, names) {
  if (pattern.type === 'Identifier') {
    names.push(pattern.name)
  } else if (pattern.type === 'ObjectPattern') {
    for (const p of pattern.properties) {
      collectPatternNames(p.value, names)
    }
  } else if (pattern.type === 'ArrayPattern') {
    for (const p of pattern.elements) {
      if (p) collectPatternNames(p, names)
    }
  }
}

function buildAssignments(decl) {
  const names = []
  collectDeclarationNames(decl, names)
  return names.map((n) => `__sol.${n}=${n};`).join('')
}
