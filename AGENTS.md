# AGENTS.md · 项目总规则

> Claude Code、Codex、WorkBuddy 等 AI 编程工具共用这份规则。每次开始工作前：先读本文件，再读 `docs/PROGRESS.md`（做到哪了）和 `docs/PLAN.md`（要做什么）。
> 与用户交流一律使用**简体中文**。

## 1. 项目简介

一个开源、纯静态的中文前端学习网站，帮助有 HTML/CSS 基础、JavaScript 基础薄弱的人系统学习 **JavaScript** 和 **Vue 3**。

核心功能：
- **学习路线**：按顺序排列的章节，每章链接到现有的免费中文教程（只放链接，不复制内容）
- **JS 练习场**：在浏览器里随时写代码、运行，看到输出和报错（带中文说明）
- **Vue 练习场**：在浏览器里写 Vue 单文件组件，实时预览
- **练习题**：链接或调用开源题库（Exercism JavaScript、vuejs-challenges）
- **进度记录**：保存在浏览器本地，不需要账号

范围：只做 JavaScript + Vue 3。不做后端、数据库、账号系统、AI 接口和其他框架。

## 2. 关于用户（务必遵守）

项目所有者是初学者：学过 HTML/CSS，JS 只会一点，**从没手动用过 Git 和 GitHub**。代码主要由你来写，用户负责验收，并想借这个项目学会 Git。所以：

- **执行每条 Git 命令前**，用一句中文说明它做什么、为什么现在要做
- **需要用户本人操作的步骤**（登录 GitHub、在网页上改设置、输入验证码等）：停下来，给出编号的中文操作步骤，等用户确认完成后再继续
- **安装软件、删除文件、修改 GitHub 仓库设置、推送代码**之前，先征得用户同意
- 每个阶段结束时，用中文告诉用户：改了哪些文件、每个文件是干什么的、怎么在浏览器里看到效果
- 需求不清楚时先问，不要猜。发现 `docs/PLAN.md` 需要调整时，先提出，用户同意后再改

## 3. 技术栈

不要随意更换。确有必要时，先说明理由，征得用户同意，并记录到 `docs/PROGRESS.md`。

| 用途 | 选择 |
|---|---|
| 框架 | Vue 3（组合式 API，`<script setup>`） |
| 语言 | JavaScript（不用 TypeScript，方便用户读懂代码） |
| 构建 | Vite；包管理用 npm，提交 `package-lock.json` |
| 路由 | Vue Router，**hash 模式**（`createWebHashHistory`），避免 GitHub Pages 刷新后 404 |
| 状态 | 组合式函数 + `localStorage`，不引入 Pinia |
| 样式 | 原生 CSS + CSS 变量，不用 UI 组件库，也不用 Tailwind |
| JS 编辑器 | Monaco Editor（MIT） |
| Vue 编辑器 | `@vue/repl`（Vue 官方，MIT） |
| 测试 | Vitest（测试项目自身的逻辑） |
| 代码规范 | ESLint + Prettier |
| 部署 | GitHub Actions → GitHub Pages（按 Vite 官方指南） |
| 链接检查 | lychee-action（GitHub Actions） |

其他要求：
- 新增任何 npm 依赖前，先说明用途和许可证；能用浏览器原生能力解决的，不加依赖
- npm 脚本必须在 Windows、macOS、Linux 上都能运行，不要写只在 bash 里能跑的命令
- 练习场这类较重的页面用路由懒加载，保证首页打开快

## 4. 目录约定

```
├─ AGENTS.md / CLAUDE.md     AI 规则（CLAUDE.md 只负责导入本文件）
├─ CREDITS.md                文献来源与技术来源
├─ START_HERE.md             给用户的使用说明
├─ docs/
│  ├─ PLAN.md                分阶段计划和验收标准
│  ├─ PROGRESS.md            进度记录（每个阶段都要更新）
│  └─ RESOURCES.md           已核实的学习资源链接
├─ scripts/                  数据生成脚本（如练习题列表）
├─ src/
│  ├─ pages/                 页面
│  ├─ components/            通用组件
│  ├─ composables/           组合式函数（进度、主题等）
│  ├─ runner/                JS 运行沙箱：iframe、console 捕获、错误解析、死循环保护
│  ├─ data/                  roadmap.json、errors.json、练习题数据
│  └─ styles/                tokens.css（设计变量）、base.css
└─ .github/workflows/        deploy.yml（部署）、links.yml（链接检查）
```

## 5. 内容与链接规则

- **不复制**任何外部教程、文档或题目的正文到本仓库。页面上只放：标题、链接、你自己写的一句话中文简介
- 所有外部链接必须来自 `docs/RESOURCES.md`（已核实），或是你本次实际打开核实过的页面。**绝不编造链接**
- 新增链接时，同步写入 `docs/RESOURCES.md`，并在提交前确认能打开
- 外部链接在新标签页打开：`target="_blank" rel="noopener noreferrer"`
- 题库（Exercism JavaScript、vuejs-challenges，均为 MIT 协议）：
  - 优先在运行时从其公开仓库读取，不复制进本仓库
  - 如果必须复制，要同时保留原 LICENSE 文件和版权声明，并在 `CREDITS.md` 注明
- javascript.info 中文版采用 CC BY-NC-SA 4.0 协议：只链接，不复制，也不改写其内容

## 6. 来源声明（CREDITS.md）

`CREDITS.md`（文献来源与技术来源）从第一天开始维护，不要留到最后再补：
- 新增依赖、题库、教程来源或参考文档时，**在同一次提交里**更新 `CREDITS.md`
- 每条写明：名称、链接、用途、许可证。许可证必须看过对方仓库的 LICENSE 文件后再填写
- 网站的"关于"页面链接到 GitHub 上的 `CREDITS.md`

## 7. JS 练习场的安全与体验

- 用户代码只在 `sandbox="allow-scripts"` 的 iframe 里运行（**不要**加 `allow-same-origin`），通过 `postMessage` 与主页面通信
- 要捕获：`console.log/info/warn/error`、未捕获的错误（含行号和列号）、未处理的 Promise 拒绝
- 运行前先在编辑器里标出语法错误
- **死循环保护**：运行前对用户代码做变换，在循环里插入超时检查（默认 1 秒）。超时后终止并给出中文提示，页面不能卡死
- 报错显示：错误类型 + 原始英文信息 + 中文说明 + 高亮出错行 + "查看 MDN 说明"链接（数据放在 `src/data/errors.json`）
- 手机浏览器：Monaco 官方不支持移动端。检测到手机时，练习场显示"请用电脑打开"的提示，学习路线照常可用

## 8. 界面风格

灵感来自 Claude 网页版那种**简洁、温暖、适合长时间阅读**的感觉。
- **不得**使用 Anthropic 或 Claude 的 logo、名称、商标或专有字体，也不要逐像素复刻它的界面
- 设计变量写在 `src/styles/tokens.css`。下面是建议值，可以微调，但文字对比度必须达到 WCAG AA：

| 变量 | 浅色 | 深色 |
|---|---|---|
| 背景 | `#F5F3EE` | `#1F1E1C` |
| 卡片 | `#FFFFFF` | `#2A2926` |
| 正文 | `#2B2A27` | `#ECE9E2` |
| 次要文字 | `#6F6B63` | `#A8A398` |
| 边框 | `#E4DFD6` | `#3A3833` |
| 强调色（陶土橙） | `#A34F32` | `#D9845F` |
| 强调色悬停 | `#8A4129` | `#E59A79` |

- 圆角：卡片 12px，按钮和输入框 8px；阴影极淡；留白充足
- 正文行高 1.7，阅读区最大宽度约 720px
- 只用系统字体，不加载外部字体文件：
  - 正文：`system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`
  - 标题：`ui-serif, Georgia, "Songti SC", "SimSun", serif`
  - 代码：`ui-monospace, "Cascadia Code", "SF Mono", Consolas, monospace`
- 浅色/深色切换：默认跟随系统，并记住用户的选择
- 无障碍：所有操作都能用键盘完成，图标按钮要有 `aria-label`，焦点样式清晰可见
- 界面文字全部用中文；变量名和函数名用英文；**代码注释用中文**，重点解释"为什么这样写"

## 9. 每个阶段的工作流程

1. 读 `docs/PROGRESS.md` 和 `docs/PLAN.md`，确认当前阶段
2. 用中文列出本阶段的计划（不超过 8 行），然后开始
3. 小步提交：每完成一个能运行的小功能，就提交一次
   - 提交信息格式：`类型: 中文描述`，类型用 `feat` `fix` `docs` `style` `refactor` `test` `chore`
   - 例：`feat: 添加 JS 练习场的运行按钮`
4. 阶段结束前必须完成：
   - `npm run lint`、`npm run test`、`npm run build` 全部通过（阶段 0 还没有代码，跳过这一条）
   - 按 `docs/PLAN.md` 里本阶段的"验收"逐条自查，并告诉用户怎么手动验收
   - 更新 `docs/PROGRESS.md`，如有变化同时更新 `CREDITS.md` 和 `docs/RESOURCES.md`
   - 征得同意后推送到 GitHub，并确认 GitHub Actions 运行成功
5. 不要提前做后面阶段的功能
6. 进度只记在 `docs/PROGRESS.md`。工具自带的记忆（比如 WorkBuddy 在项目里生成的 `.workbuddy/`）只在本机有效，不能代替 PROGRESS.md，因为换了工具就读不到

## 10. 交叉审查

用户会同时用多个 AI 工具（Claude Code、Codex、WorkBuddy 等）：一个负责写，另一个负责审查。当用户让你**审查**时：
- 先只读、不修改，列出问题清单，按严重程度排序：会出错 > 安全或许可证问题 > 违反本规则 > 体验问题 > 代码风格
- 对照本文件和 `docs/PLAN.md` 的验收标准逐条检查
- 每个问题写明：文件和行号、问题是什么、建议怎么改
- 用户确认后再动手修改

## 11. 禁止事项

- 引入后端、API Key、AI 接口、广告、统计追踪或登录系统
- 提交 `node_modules`、`dist`、`.env`、AI 工具的本机记忆目录（如 `.workbuddy/`），以及任何密钥或 token
- 使用 `git push --force`，或改写已经推送的历史
- 未经同意删除文件或修改 GitHub 仓库设置
- 编造链接或许可证信息
