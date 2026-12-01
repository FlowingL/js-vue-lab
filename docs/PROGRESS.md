# 进度记录（PROGRESS）

> 由 AI 维护。每完成一个阶段，或者每次工作结束时，在「记录」的**最上面**追加一条。
> 换工具（Claude Code、Codex、WorkBuddy 之间）或开新会话时，先读这里，就知道做到哪了。

## 当前状态

- 当前阶段：阶段 7（开发完成，待用户在线验收）
- 仓库地址：https://github.com/FlowingL/js-vue-lab （公开仓库）
- 在线地址：https://flowingl.github.io/js-vue-lab/
- 待用户处理的事项：在线验收阶段 7 多语言切换（中/英/西班牙语），以及阶段 6 判题（hello-world、two-fer、resistor-color）尚未完成的在线验收

## 记录模板

```
### YYYY-MM-DD · 阶段 N：标题（工具：Claude Code / Codex / WorkBuddy）
- 完成了：
- 怎么验证的：
- 遗留问题：
- 偏离计划的地方及原因：
- 下一步：
- 本次用到的 Git 命令（附一句话解释）：
```

## 记录

### 2026-12-01 · 阶段 7：多语言支持（工具：WorkBuddy）
- 完成了：引入 vue-i18n@11（composition 模式 legacy:false），新增 src/i18n/（index.js 创建实例 + getInitialLocale 语言记忆、useLocale.js 单例 composable、locales/zh/en/es 三个语言包）；顶部导航新增语言切换下拉菜单（LangSwitcher，母语名显示）；语言记忆：用户手动选择后写 localStorage 永久记住，仅首次访问才跟随浏览器语言，无法匹配回退 zh；把 7 类错误的 description 从 errors.json 抽到语言包（matchError 改为返回 id + mdnSlug，新增 buildMdnUrl 按语言拼 MDN 链接）；MATCHER_HINTS、进度导入报错文案等非组件文案改为「返回 key + 展示层 t()」；批量替换 17 个页面/组件的硬编码中文为 t()（含复数、命名插值）；index.html 新增语言防闪烁内联脚本；动态更新 document.title/meta description。
- 怎么验证的：`npm run lint`、`npm run test`（155 个用例通过）、`npm run build` 全部通过；新增 messages.spec（三语 key 集合完全一致、英/西单复数、回退）和 useLocale.spec（语言记忆、跟随浏览器、回退、setLocale 持久化 + 更新 <html lang>/title）。
- 遗留问题：MDN 链接按 zh-CN/en-US/es 切换（西语就是 es 而非 es-ES）；Vue 官方无西班牙语文档，西语下 Vue 章节教程链接回退英文（vuejs.org）；判题题目说明（运行时抓取的 markdown）和练习题标题（来自 Exercism/vuejs-challenges 原文）仍按原样不翻译。
- 偏离计划的地方及原因：用户验收时补充要求——原约定「学习数据不翻译」改为「模块/章节标题、章节简介、来源名称、练习场默认示例代码也三语化」，故新增 roadmap-i18n.json（120 章标题+简介三语）+ useLocalizedRoadmap 工具 + 教程 URL 按语言切换域名。
- 下一步：用户在线验收三种语言切换后，阶段 7 收尾；之后可回到阶段 6 判题的在线验收和推广。
- 本次用到的 Git 命令（附一句话解释）：
  - `git commit -m "chore: 引入 vue-i18n 并搭建 i18n 基础设施"`：提交依赖与 i18n 骨架。
  - `git commit -m "feat: 顶部导航新增语言切换器（记住上次选择）"`：提交语言切换器。
  - `git commit -m "refactor: 错误说明与 matcher 提示抽到语言包"`：提交 errors 拆分。
  - `git commit -m "feat: 进度导入导出报错文案国际化"`：提交进度报错文案。
  - `git commit -m "feat: 批量国际化各页面和组件界面文案"`：提交 17 个页面/组件文案替换。
  - `git commit -m "test: 语言包完整性、复数与语言记忆测试"`：提交 i18n 测试。

### 2026-12-01 · 阶段 6 收尾修复与体验改进（工具：WorkBuddy）
- 完成了：修复判题沙箱「解答段函数声明泄漏全局、与测试段 const 解构重复声明冲突」导致测试不执行的 bug（解答段包进 IIFE）；练习题页顶部新增醒目的「站内做题」专区（3 道原型题直接列卡片，解决题目藏在折叠分组里难找的问题）；判题失败时醒目展示「期望值 vs 实际值」（新增 serializeValue 序列化，字符串加引号、对象/数组 JSON 化、undefined/NaN/Infinity 专门处理）；控制台输出默认展开、每次运行前清空旧输出。
- 怎么验证的：`npm run lint`、`npm run test`（140 个用例通过）、`npm run build` 全部通过；用 jsdom 完整模拟判题沙箱验证「写对→通过 1、写错→失败 1 且正确回传期望值/实际值」；serializeValue 新增 9 个单元测试。
- 遗留问题：3 题原型仍需用户在线最终确认；确认后改 judge-exercises.json 白名单即可推广到更多题。
- 偏离计划的地方及原因：无。
- 下一步：用户在线验收 3 题后，决定是否推广到更多题目（本计划最后一个阶段）。
- 本次用到的 Git 命令（附一句话解释）：
  - `git commit -m "feat: 练习题页顶部新增站内判题专区"`：提交判题入口专区。
  - `git commit -m "fix: 判题沙箱解答段包 IIFE，避免函数声明与测试解构冲突"`：提交关键 bug 修复。
  - `git commit -m "feat: 判题失败时醒目展示期望值/实际值，控制台默认展开"`：提交输出展示改进。

### 2026-12-01 · 阶段 6：站内直接判题（工具：WorkBuddy）
- 完成了：先做 3 道入门题原型（hello-world、two-fer、resistor-color，覆盖命名函数导出、箭头 const 导出、多导出、嵌套 describe、xtest 跳过、toEqual 深比较）；运行时从 GitHub 抓取题目说明/起始代码/测试文件（raw + jsDelivr 兜底，不复制进仓库）；实现 ESM 转译器（acorn 剥 export/import 挂到 __sol 命名空间，绕开沙箱 opaque origin 的 ESM CORS 限制）；实现迷你 Jest shim（describe/test/it/xtest/expect + toBe/toEqual/toBeTruthy/toThrow 等匹配器）；判题沙箱三段行号映射；判题页（题目说明 markdown 渲染 + Monaco 编辑器 + 测试结果列表 + 控制台输出）；练习题页白名单内题目加「站内做题」入口。
- 怎么验证的：`npm run lint`、`npm run test`（130 个用例通过）、`npm run build` 全部通过；转译器、shim、深比较、行号映射均有单元测试覆盖（含 new Function 实际执行验证导出挂载和测试结果收集）。
- 遗留问题：判题端到端（抓题→转译→沙箱运行→结果回传）需用户在线手动验证；vuejs-challenges 的 Vitest 测试保留链接方式（依赖 Vue SFC 编译 + @vue/test-utils + 模块解析，浏览器内跑 Vitest 成本远超纯 JS 判题，故不做站内判题）。
- 偏离计划的地方及原因：无实质偏离；按计划先做 3 题原型，待用户确认后推广（改 judge-exercises.json 白名单即可）。
- 下一步：用户在线验收 3 题原型后，确认推广到更多题目。
- 本次用到的 Git 命令（附一句话解释）：
  - `git commit -m "chore: 沙箱导出 PRELUDE 并支持直接运行 HTML"`：扩展沙箱基础设施。
  - `git commit -m "feat: 实现深比较函数（toEqual 核心）"`：提交深比较。
  - `git commit -m "feat: 实现 ESM 转译器（export/import 转普通脚本）"`：提交转译器。
  - `git commit -m "feat: 实现测试 shim 和判题沙箱拼装"`：提交 shim 和判题沙箱。
  - `git commit -m "feat: 实现题目运行时抓取（raw + jsDelivr 兜底）"`：提交抓取模块。
  - `git commit -m "feat: 实现站内判题页面（3 道题原型）"`：提交判题页面和入口。

### 2026-12-01 · 阶段 5：练习题（链接版）（工具：WorkBuddy）
- 完成了：在 scripts/ 下写 Node.js 生成脚本（mappings.js + lib/fetch.js + 两个生成器 + 入口），从官方仓库读取数据生成 JSON——JS 从 exercism/javascript 的 config.json 生成 160 题（过滤 deprecated 后），Vue 从 webfansplz/vuejs-challenges 的 questions 目录生成 33 题（解析 info.yml/info.zh-CN.yml，链接到每题中文说明 README.zh-CN.md）；生成文件记录来源、许可证、上游 SHA 和生成日期；支持 --check 幂等校验；新建 useExerciseProgress（独立 key）管理练习题进度；重写练习题页（按知识点分组、显示难度、去做题链接、标记完成、来源和 MIT 说明）；学习路线章节下显示相关练习题（映射表放生成脚本，题目带 chapterId 字段）。
- 怎么验证的：`npm run lint`、`npm run test`（83 个用例通过）、`npm run build` 全部通过；`npm run generate:exercises -- --check` 幂等校验通过；数据完整性测试覆盖 id 唯一、前缀、chapterIds 合法、难度合法、链接格式。
- 遗留问题：exercism 的 160 题中约 42 题因 topic 是自由词（algorithms/math/games 等）未归类到章节，归入「未归类」组；链接检查时 GitHub 对大量并发请求返回 503 限流（3 个链接：exercism 的 LICENSE、vuejs-challenges 的 208-tree-component 和 25-useMouse 的 README.zh-CN.md，经浏览器实测均 HTTP 200 可正常打开），已在 lychee.toml 将 503 加入 accept 并降低并发、提高重试，非链接失效。
- 偏离计划的地方及原因：JS 题库实际为 160 题（计划调研时说的 170 含了 deprecated 题目，脚本按计划过滤了 deprecated）；无其他偏离。
- 下一步：在线验收后进入阶段 6（站内判题）。
- 本次用到的 Git 命令（附一句话解释）：
  - `git commit -m "feat: 新增练习题生成脚本和题库数据（JS 160 题 + Vue 33 题）"`：提交生成脚本和数据。
  - `git commit -m "test: 练习题数据和映射表的完整性测试"`：提交数据测试。
  - `git commit -m "feat: 新增练习题进度管理"`：提交进度 composable。
  - `git commit -m "feat: 实现练习题页面（分组、难度、标记完成、来源说明）"`：提交页面。
  - `git commit -m "feat: 学习路线章节下显示相关练习题"`：提交关联显示。

### 2026-11-30 · 阶段 4：Vue 练习场（工具：WorkBuddy）
- 完成了：集成 @vue/repl（4.7.2），用官方 CodeMirror 编辑器实现 Vue 单文件组件实时预览；固定 Vue 版本 3.5.46（版本徽标显示）；默认示例为计数器组件；自定义错误面板 VueErrorPanel 展示全部编译错误（错误码 + 行/列）+ 错误码参照表链接（#compiler-errors / #runtime-errors）；代码自动保存到 localStorage（key js-vue-lab-vue-playground）+ 重置按钮；学习路线 Vue 章节「试一试」带入起始代码（20 个章节填入 SFC）；保留手机提示。
- 怎么验证的：`npm run lint`、`npm run test`（63 个用例通过）、`npm run build` 全部通过；浏览器实测：页面完整渲染（版本徽标 Vue 3.5.46、CodeMirror、预览 iframe、错误面板、重置按钮）、计数器 SFC 编译成功并在预览渲染出「点击了 0 次」、错误面板显示「没有编译错误」。
- 遗留问题：计数器「点击数字变」和「编译错误展示」因浏览器自动化工具（ego-browser）session 不稳定未能在自动化测试中稳定复现，需用户在线手动验收；预览运行时依赖 jsdelivr CDN（需联网），实测已能正常加载，若后续不稳定再切 npmmirror 镜像。
- 偏离计划的地方及原因：原计划用「Sandbox + 自写编辑器」绕过 Repl 组件，但实现时发现 @vue/repl 的 Sandbox 组件依赖 Repl 组件通过 provide/inject 提供的上下文（autoResize 等，injectKeyProps 未公开导出），无法脱离 Repl 单独使用，故改用 Repl 组件 + 自写 VueErrorPanel 增强错误展示；编辑器按用户决策用官方 CodeMirror 而非 Monaco（避免引入第二套 Monaco，体积更小）。
- 下一步：在线验收后进入阶段 5（练习题链接版）。
- 本次用到的 Git 命令（附一句话解释）：
  - `git commit -m "chore: 引入 @vue/repl 并配置 optimizeDeps"`：安装依赖并排除预构建。
  - `git commit -m "feat: 新增 Vue 练习场默认示例与本地存储逻辑"`：提交纯逻辑模块。
  - `git commit -m "feat: 实现 Vue 练习场（编辑器、预览、固定版本、错误面板）"`：提交页面和错误面板。
  - `git commit -m "feat: 学习路线 Vue 章节带入起始代码到 Vue 练习场"`：提交带入功能。

### 2026-11-30 · 阶段 3：学习路线和进度（工具：WorkBuddy）
- 完成了：把 RESOURCES.md 的学习路线转成 `src/data/roadmap.json`（12 模块 120 章，含 AI 自写一句话简介和 JS 章节起始代码）；实现 `useProgress` 进度单例（标记完成、总/模块进度、继续学习定位、导出导入）；重写学习路线页（模块折叠、每章「打开教程/试一试/标记完成」三操作）；首页显示总进度和「继续学习」入口；实现「在练习场试一试」带入起始代码（单例交接 + 防覆盖确认，Vue 章节跳建设中占位页）；进度 JSON 导出导入（并集合并、未知 id 丢弃）；新增 lychee-action 链接检查工作流。
- 怎么验证的：`npm run lint`、`npm run test`（56 个用例通过）、`npm run build` 全部通过；浏览器实测：12 模块渲染、模块展开显示章节、标记完成后进度变「1/120」且刷新保留、「试一试」跳转练习场并带入起始代码。
- 遗留问题：lychee 链接检查工作流尚未在 GitHub 上跑通首轮，403/429 站点排除项待首轮结果后按实测补充。
- 偏离计划的地方及原因：按用户决定，Vue 章节（模块 10-12）在阶段 3 也显示「试一试」按钮，点击跳转到「建设中」的 Vue 练习场占位页，阶段 4 再补真正的 Vue 练习场和起始代码。
- 下一步：在线验收后，跑通链接检查工作流并补充 403/429 排除项。
- 本次用到的 Git 命令（附一句话解释）：
  - `git add ...` / `git commit -m "feat: 新增学习路线数据（12 模块 120 章节）"`：提交路线数据。
  - `git commit -m "feat: 新增学习进度状态管理"`：提交进度单例。
  - `git commit -m "feat: 实现学习路线页（模块折叠、三操作、进度条）"`：提交路线页和组件。
  - `git commit -m "feat: 首页显示总进度与继续学习入口"`：提交首页进度区。
  - `git commit -m "feat: 支持在练习场带入起始代码（含防覆盖确认）"`：提交带入代码功能。
  - `git commit -m "chore: 新增链接检查工作流与配置"`：提交 lychee 配置。

### 2026-11-30 · 阶段 2：JS 练习场（工具：WorkBuddy）
- 完成了：集成 Monaco Editor（基础版，仅 JS/HTML/CSS 语法高亮 + editor.worker），实现纯 JS 和网页两种模式；`src/runner/` 下实现运行沙箱（iframe sandbox="allow-scripts" + postMessage）、console 序列化（对象可展开）、未捕获错误和未处理 Promise 拒绝捕获、行号换算；用 acorn + magic-string 自写死循环保护（默认 1 秒，保持行号不偏移）；`src/data/errors.json` 收录 7 类常见 JS 错误的中文说明和 MDN 链接；报错面板（类型+原文+中文+MDN 链接+出错行高亮）；运行/停止/重置/清空按钮 + Ctrl/Cmd+Enter 快捷键 + localStorage 自动保存；手机提示。
- 怎么验证的：`npm run lint`、`npm run test`（33 个用例通过）、`npm run build` 全部通过；用浏览器实测：`console.log(1+1)` 输出 `2`、`console.log(x)` 显示 ReferenceError + 中文说明 + 第 1 行高亮 + MDN 链接、`while(true){}` 页面不卡死。
- 遗留问题：Monaco 打包后单 chunk 约 2.9MB（已通过路由懒加载隔离，不影响首页）。
- 验收：用户已在线逐条验收通过——`console.log(1+1)` 输出 `2`、`console.log(x)` 显示 ReferenceError + 中文说明 + 第 1 行高亮 + MDN 链接、删除括号运行前标红、`while(true){}` 约 1 秒后停止且页面不卡死、未处理 Promise 拒绝有提示、网页模式预览联动、刷新后代码保留。
- 偏离计划的地方及原因：Monaco 0.58.0 的包结构变化，语言注册从 `basic-languages/*/xxx.contribution` 移到 `languages/definitions/*/register`，导入路径相应调整；死循环保护按用户决策采用自写 acorn 方案而非现成库。
- 下一步：在线部署后由用户逐条手动验收，更新本记录，进入阶段 3。
- 本次用到的 Git 命令（附一句话解释）：
  - `git add ...` / `git commit -m "chore: 引入 Monaco、acorn、magic-string 等练习场依赖"`：安装并提交练习场依赖。
  - `git commit -m "feat: 添加常见 JS 错误中文说明与匹配逻辑"`：提交错误数据和匹配逻辑。
  - `git commit -m "feat: 实现语法错误检测与死循环保护变换"`：提交死循环保护核心。
  - `git commit -m "feat: 实现沙箱运行环境与 console 序列化"`：提交运行沙箱。
  - `git commit -m "feat: 实现 JS 练习场编辑器、控制台和报错界面"`：提交界面组件。

### 2026-11-30 · 阶段 1：项目骨架和自动部署（工具：WorkBuddy）
- 完成了：手工搭建纯 JavaScript 的 Vue 3 项目骨架（Vue、Vue Router hash 模式、Vite、Vitest、ESLint、Prettier），实现浅色/深色设计变量、响应式顶部导航与主题记忆、首页、关于页和四个「建设中」页面（路由懒加载），`vite.config.js` 的 `base` 设为 `/js-vue-lab/`，新增 `.github/workflows/deploy.yml`（按 Vite 官方 GitHub Pages 指南），并更新 README、CREDITS。按用户决定将仓库从私有改为公开，启用 GitHub Pages（Source 设为 GitHub Actions）并完成在线部署。
- 怎么验证的：`npm run lint`、`npm run test`（2 个用例通过）、`npm run build` 全部通过；本地开发服务器正常；GitHub Actions 部署工作流运行成功；在线地址 https://flowingl.github.io/js-vue-lab/ 返回 HTTP 200。
- 遗留问题：无（在线站点已完成逐项人工验收，导航、主题切换、刷新、窄屏折叠均正常）。
- 偏离计划的地方及原因：`create-vue` 当前版本（3.24.0）即使传 `--typescript false` 也强制生成 TypeScript 骨架，与 AGENTS.md「只用 JavaScript」冲突，故改为按官方依赖清单手工搭建纯 JavaScript 骨架，未引入 TypeScript、Pinia、Oxlint、Vue DevTools；仓库按用户要求先私有、后改为公开。
- 下一步：在线站点逐项验收后，更新本记录并进入阶段 2。
- 本次用到的 Git 命令（附一句话解释）：
  - `git add .gitignore ... src .github`：暂存骨架相关文件。
  - `git commit -m "feat: 搭建 Vue 3 项目骨架和基础页面"`：保存骨架快照到本地历史。
  - `git commit -m "docs: 补充阶段1的依赖来源、使用说明和进度记录"`：保存文档更新。
  - `git push`：把阶段 1 的两个提交上传到远程 main。

### 2026-11-30 · 阶段 0：准备环境（工具：WorkBuddy）
- 完成了：检查 Windows、Git 2.55.0、Node.js 22.22.2、npm 10.9.7 和 GitHub CLI 2.105.0；配置 Git 署名 FlowingL 和 GitHub noreply 邮箱；创建并关联私有仓库；新建 `.gitignore`、MIT `LICENSE` 和中文 `README.md`；完成首次提交 `ca7827d` 并推送；用户已在 GitHub 网页确认文件可见。
- 怎么验证的：`git status --short --branch` 显示 `main...origin/main` 且没有未提交改动；远程 `main` 指向首次提交 `ca7827d29bc2934b678f12dc7d6eb8d7fc97b53f`；远程根目录和 `docs/` 文件清单完整。
- 遗留问题：Git 小测未完成，用户明确选择跳过；阶段 1 需要核实当前 GitHub 套餐是否支持私有仓库使用 GitHub Pages。
- 偏离计划的地方及原因：按用户要求将原计划的公开仓库改为私有仓库；按用户要求跳过 Git 小测，本项不标记为验收通过。
- 下一步：提交并推送本进度记录，随后开始阶段 1 的项目骨架和自动部署。
- 本次用到的 Git 命令（附一句话解释）：
  - `git --version`：检查 Git 是否安装及其版本。
  - `git config --global user.name` / `user.email`：设置并核对提交作者与隐私邮箱。
  - `git init -b main`：初始化本地仓库并建立 `main` 主分支。
  - `git remote add origin ...`：将本地仓库关联到 GitHub 私有仓库。
  - `git add .`：把未被忽略的项目文件放入首次提交的暂存区。
  - `git diff --cached` / `git status --short`：在提交前核对暂存内容和工作区状态。
  - `git commit -m "docs: 初始化项目文档和仓库配置"`：在本地保存第一个版本快照。
  - `git push -u origin main`：上传首次提交并建立本地与远程分支的跟踪关系。
