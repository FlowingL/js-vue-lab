# 文献来源与技术来源（CREDITS）

本项目不复制外部教程和题目的内容，只提供链接或在运行时读取公开数据。下面列出本项目用到或链接到的所有资源。

> 维护规则：新增依赖、题库、教程来源或参考文档时，**在同一次提交里**更新本文件。许可证必须看过对方仓库的 LICENSE 文件后再填写。

## 一、学习资料（只链接，不复制）

| 名称 | 链接 | 用途 | 许可证 / 说明 |
|---|---|---|---|
| 现代 JavaScript 教程（中文版） | https://zh.javascript.info | JS 学习路线 | CC BY-NC-SA 4.0，仅链接 |
| Vue.js 官方中文文档 | https://cn.vuejs.org | Vue 学习路线、错误码参照 | 仅链接 |
| MDN Web Docs（中文） | https://developer.mozilla.org/zh-CN/ | 参考资料、报错说明链接 | 仅链接 |

## 二、练习题库

| 名称 | 链接 | 用途 | 许可证 |
|---|---|---|---|
| Exercism JavaScript Track | https://github.com/exercism/javascript | JS 练习题（链接，或运行时读取） | MIT |
| vuejs-challenges | https://github.com/webfansplz/vuejs-challenges | Vue 练习题（链接） | MIT |

## 三、技术组件

已核实许可证（阶段 1 实际使用，许可证均来自各仓库的 LICENSE 文件）：

| 名称 | 链接 | 用途 | 许可证 |
|---|---|---|---|
| Vue 3 | https://github.com/vuejs/core | 网站框架 | MIT |
| Vue Router | https://github.com/vuejs/router | 页面路由 | MIT |
| Vite | https://github.com/vitejs/vite | 构建工具 | MIT |
| @vitejs/plugin-vue | https://github.com/vitejs/vite-plugin-vue | Vite 的 Vue 插件 | MIT |
| Vitest | https://github.com/vitest-dev/vitest | 单元测试 | MIT |
| @vue/test-utils | https://github.com/vuejs/test-utils | Vue 组件测试工具 | MIT |
| jsdom | https://github.com/jsdom/jsdom | 测试环境（浏览器 DOM 模拟） | MIT |
| ESLint | https://github.com/eslint/eslint | 代码检查 | MIT |
| @eslint/js | https://github.com/eslint/eslint | ESLint 基础规则集 | MIT |
| eslint-plugin-vue | https://github.com/vuejs/eslint-plugin-vue | Vue 的 ESLint 规则 | MIT |
| vue-eslint-parser | https://github.com/vuejs/vue-eslint-parser | 解析 .vue 文件供 ESLint 检查 | MIT |
| eslint-config-prettier | https://github.com/prettier/eslint-config-prettier | 关闭与 Prettier 冲突的规则 | MIT |
| Prettier | https://github.com/prettier/prettier | 代码格式化 | MIT |
| globals | https://github.com/sindresorhus/globals | ESLint 的全局变量定义 | MIT |
| Monaco Editor | https://github.com/microsoft/monaco-editor | JS 练习场编辑器 | MIT |
| acorn | https://github.com/acornjs/acorn | 语法解析、语法错误定位、死循环保护 | MIT |
| acorn-walk | https://github.com/acornjs/acorn | 遍历 AST 定位循环 | MIT |
| magic-string | https://github.com/rich-harris/magic-string | 原位字符串插入，保持行号不偏移 | MIT |
| lychee-action | https://github.com/lycheeverse/lychee-action | 链接自动检查（GitHub Actions） | MIT / Apache-2.0 |
| @vue/repl | https://github.com/vuejs/repl | Vue 练习场（SFC 编译与预览） | MIT |
| js-yaml | https://github.com/nodeca/js-yaml | 生成脚本解析 YAML 元数据 | MIT |
| marked | https://github.com/markedjs/marked | 判题页题目说明 Markdown 渲染 | MIT |
| DOMPurify | https://github.com/cure53/DOMPurify | 渲染题目说明前的 HTML 消毒 | MPL-2.0 OR Apache-2.0 |
| vue-i18n | https://github.com/intlify/vue-i18n | 多语言支持（中/英/西班牙语） | MIT |

> Vue 练习场固定使用 Vue **3.5.46**（`useStore({ vueVersion: '3.5.46' })`），编译器与运行时均从 CDN 按此版本加载，不自动跟随最新版。

脚手架 `create-vue`（MIT）仅用于参考官方依赖清单，本项目未直接引入 TypeScript 相关依赖。

后续阶段计划使用，接入时由 AI 核对版本和许可证后填入上表：

| 名称 | 链接 | 用途 |
|---|---|---|
| （暂无） | | |

## 四、开发参考文档

- Vite：部署静态站点（GitHub Pages）：https://vite.dev/guide/static-deploy
- 其他参考链接见 `docs/RESOURCES.md`

## 五、设计说明

- 界面风格受 Claude 网页版启发，只借鉴简洁、温暖的整体感觉；没有使用 Anthropic 的商标、logo、字体或界面素材
- 只使用系统字体，不包含任何外部字体文件

## 六、开发方式

本项目的代码主要由 AI 编程助手（Claude Code、Codex、WorkBuddy 等）在项目所有者的指导和验收下编写。每个阶段具体用了哪个工具，记录在 `docs/PROGRESS.md` 里。

## 更新记录

- 2026-11-30：创建本文件
- 2026-11-30：阶段 1 补全实际使用的依赖、版本与许可证（Vue 3、Vue Router、Vite、Vitest、ESLint、Prettier 等，均为 MIT）
- 2026-11-30：阶段 2 新增 Monaco Editor、acorn、acorn-walk、magic-string（均为 MIT）
- 2026-11-30：阶段 4 新增 @vue/repl（MIT），Vue 练习场固定 Vue 3.5.46
- 2026-12-01：阶段 5 新增 js-yaml（MIT），练习题数据由生成脚本从 Exercism JavaScript（MIT）和 vuejs-challenges（MIT）仓库生成
- 2026-12-01：阶段 6 新增 marked（MIT）和 DOMPurify（MPL-2.0 OR Apache-2.0），用于判题页题目说明渲染
- 2026-12-01：阶段 7 新增 vue-i18n（MIT），实现中/英/西班牙语多语言支持
