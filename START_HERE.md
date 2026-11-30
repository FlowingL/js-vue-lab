# 使用说明（先看这里）

这个文件夹是一份给 AI 编程助手看的「项目说明书」。你不用自己写代码：按下面的步骤，让 Claude Code、Codex 或 WorkBuddy 照着说明书，一个阶段一个阶段地把学习网站做出来，你负责验收。

## 文件清单

| 文件 | 给谁看 | 作用 |
|---|---|---|
| `START_HERE.md` | 你 | 本说明 |
| `AGENTS.md` | AI | 项目总规则，所有 AI 工具共用 |
| `CLAUDE.md` | AI | 只有一行，保证 Claude Code 一定能读到 AGENTS.md |
| `docs/PLAN.md` | AI 和你 | 7 个阶段（0～6）的计划，每个阶段都有验收清单 |
| `docs/PROGRESS.md` | AI 和你 | 进度记录，AI 每次做完都会更新 |
| `docs/RESOURCES.md` | AI | 已核实的学习资源链接 |
| `CREDITS.md` | 所有人 | 文献来源与技术来源 |

## 第一步：准备（只做一次）

1. 新建一个文件夹，比如 `js-vue-lab`，把这些文件放进去，保持 `docs` 文件夹的结构
2. Windows 用户：先安装 [Git for Windows](https://git-scm.com/downloads/win)，Claude Code 官方推荐在 Windows 上装它
3. 安装 AI 工具（都需要相应的订阅或账号，以官方说明为准）：
   - Claude Code：https://code.claude.com/docs/en/quickstart
   - Codex：https://developers.openai.com/codex/cli/
   - 从没用过终端？先看 Claude Code 官方的终端入门：https://code.claude.com/docs/en/terminal-guide
4. 在这个文件夹里打开终端：
   - Windows 11：在文件夹空白处点右键 →「在终端中打开」
   - 通用方法：打开终端（Windows 用 PowerShell，Mac 用「终端」App），输入 `cd`，再输入一个空格，把文件夹拖进窗口，按回车
5. 输入 `claude` 启动 Claude Code，或者输入 `codex` 启动 Codex

Node.js 的安装、GitHub 登录这些，阶段 0 里 AI 会带你一步步完成。

## 如果用 WorkBuddy

WorkBuddy 是桌面软件（官网 workbuddy.cn 有 Windows 和 Mac 版），不需要上面第 3～5 步的终端操作。要注意这几点：

1. **新建任务时选好工作空间**：选这个项目文件夹。不选的话，WorkBuddy 每次会自动建一个临时文件夹在里面干活，就看不到这些说明文件了
2. **项目文件夹不要放在桌面或「下载」里**：WorkBuddy 对这类目录有额外的安全限制（比如每批最多处理 10 个文件），建项目、装依赖时会很麻烦。建议放在「文档」里
3. **模式**：WorkBuddy 默认是 Craft 模式，发了消息就直接开干。每次开始一个阶段前，先切到 Plan 模式：它会先列计划，等你确认后才动手。审查别的工具写的代码时也用 Plan 模式，它能读文件，没有你的确认不会改。Ask 模式只适合问问题，有教程说它不读文件，没法用来审查代码
4. **记忆**：WorkBuddy 会在项目里生成 `.workbuddy` 记忆文件夹，只在你这台电脑上有用。阶段 0 会把它加进 `.gitignore`，不会传到 GitHub。进度以 `docs/PROGRESS.md` 为准，这样换回 Claude Code 或 Codex 也能接着做

下面第二步里的每句话都会让 AI 先读 AGENTS.md，所以不管哪个工具会不会自动读取，规则都能生效。Git 和 Node.js 还是要装，阶段 0 里 AI 会带你装。

## 第二步：对 AI 说的话

**第一次（阶段 0）**，复制这段发给 AI：

> 请先读 AGENTS.md、docs/PLAN.md 和 docs/PROGRESS.md，然后带我完成阶段 0。我从没手动用过 Git，请每一步都用中文解释。

**之后每个阶段**（把 N 换成阶段编号）：

> 先读 AGENTS.md、docs/PROGRESS.md 和 docs/PLAN.md，然后开始阶段 N。

**中途断了，或者换了另一个工具**：

> 先读 AGENTS.md 和 docs/PROGRESS.md，告诉我现在做到哪了，然后继续。

**看不懂 AI 在做什么**：

> 停一下，用简单的话解释你刚才做了什么，为什么这样做。

## 第三步：让另一个 AI 检查（推荐）

一个阶段做完后，换另一个工具来检查（比如用 Claude Code 写的，就用 Codex 或 WorkBuddy 检查；WorkBuddy 记得用 Plan 模式），发这段话：

> 请按 AGENTS.md 第 10 节的要求，审查阶段 N 的改动。先只列问题，不要改代码。

拿到问题清单后，可以交给原来的工具去改，也可以在你同意后让审查的工具直接改。

## 第四步：验收

`docs/PLAN.md` 里每个阶段都有「验收」清单。AI 说做完以后，你按清单自己试一遍：
- 在本地看效果：让 AI 运行 `npm run dev`，然后在浏览器里打开它给出的地址
- 阶段 1 完成以后，网站会自动部署到 GitHub Pages，也可以直接打开在线地址

都没问题，再让 AI 推送代码，进入下一个阶段。

## 注意事项

- AI 要执行命令、安装软件或联网时，工具会先问你是否允许。看不懂就先别同意，让它解释清楚
- 登录 GitHub 这类必须你本人操作的步骤，AI 会停下来教你
- 不要把密码、验证码或 token 发给 AI，也不要让它写进文件
- 想改需求：直接告诉 AI，让它先改 `docs/PLAN.md`，再动手
- 这份说明书本身也会提交到 GitHub，成为项目文档的一部分
