# 分阶段计划（PLAN）

> 每次只做一个阶段。每个阶段做完都要能运行、能验收。
> 阶段结束时的通用要求见 `AGENTS.md` 第 9 节。

## 总览

| 阶段 | 内容 | 难度 |
|---|---|---|
| 0 | 准备环境：Git、Node.js、GitHub 仓库 | ★ |
| 1 | 项目骨架、界面风格、自动部署到 GitHub Pages | ★★ |
| 2 | JS 练习场：编辑器、运行、报错、死循环保护 | ★★★ |
| 3 | 学习路线、进度记录、链接自动检查 | ★★ |
| 4 | Vue 练习场 | ★★ |
| 5 | 练习题（链接版） | ★★ |
| 6 | 在网站里直接判题 | ★★★★ |

---

## 阶段 0：准备环境

**目标**：电脑上装好 Git 和 Node.js，GitHub 上建好仓库，本地文件夹和 GitHub 连通。

**任务**
1. 检测操作系统，运行 `git --version`、`node --version`、`npm --version`。缺什么就给出官方下载地址和安装步骤（Node.js 选 LTS 版），等用户装好后再检查一次
2. 配置 Git 的用户名和邮箱（`git config --global user.name` / `user.email`）。建议用 GitHub 提供的 noreply 邮箱保护隐私，并教用户在 GitHub 设置里找到它
3. 登录 GitHub：推荐安装 GitHub CLI（`gh`），用 `gh auth login` 登录。登录必须由用户本人操作，给出逐步说明
4. 问用户仓库名（建议：`js-vue-lab`），创建**私有**仓库（按用户要求，由原计划的公开仓库调整）
5. 在当前文件夹运行 `git init`，并创建：
   - `.gitignore`：至少包括 `node_modules/`、`dist/`、`.env*`、`.DS_Store`、`*.log`、`coverage/`、`.lycheecache`，以及 WorkBuddy 的本机记忆目录 `.workbuddy/` 和 `.workbuddy-ai/`
   - `LICENSE`：MIT 协议，版权人填用户愿意公开的名字（可以是 GitHub 用户名）
   - `README.md`：中文，先写一段项目简介
6. 第一次提交并推送（包含已有的 AGENTS.md、CLAUDE.md、CREDITS.md、START_HERE.md 和 docs/）
7. 在 `docs/PROGRESS.md` 里填写仓库地址

**验收**
- [x] 在 GitHub 网页上能看到这些文件
- [x] `git status` 显示没有未提交的改动
- [ ] 用户能用自己的话说出 `git add`、`git commit`、`git push` 分别做什么（2026-11-30 用户选择跳过；本项未验收，不视为已通过）

---

## 阶段 1：项目骨架和自动部署

**目标**：一个能在线访问的网站框架，界面风格到位，以后每次推送都会自动部署。

**任务**
1. 用 Vue 官方脚手架（`npm create vue@latest`）创建项目：JavaScript，勾选 Vue Router、Vitest、ESLint、Prettier；不选 TypeScript，也不选 Pinia
   - 脚手架会生成自己的 `README.md` 和 `.gitignore`，要和已有的合并，不要直接覆盖
   - 如果脚手架不能在非空文件夹里运行，就先在临时文件夹生成，再把需要的文件移过来
2. 路由改为 hash 模式
3. `src/styles/tokens.css` 和 `base.css`：按 AGENTS.md 第 8 节实现浅色和深色两套设计变量
4. 布局：顶部栏（站名 + 导航：首页 / 学习路线 / JS 练习场 / Vue 练习场 / 练习题 / 关于）+ 主题切换按钮；窄屏时导航折叠
5. 页面：
   - 首页：一句话介绍 + 三个入口卡片
   - 关于：项目介绍、MIT 许可证、链接到 GitHub 上的 CREDITS.md
   - 其他页面先显示"建设中"
6. `vite.config.js` 的 `base` 设置为 `'/仓库名/'`
7. 新建 `.github/workflows/deploy.yml`，按 Vite 官方的 GitHub Pages 部署指南来写（地址见 `docs/RESOURCES.md` 的「开发参考」）
8. 带用户在 GitHub 仓库的 Settings → Pages 里，把 Source 设为 GitHub Actions（用户本人操作）
9. 更新 README.md：在线地址、本地运行方法（`npm install`、`npm run dev`）、来源声明链接
10. 在 CREDITS.md 里补全本阶段实际用到的依赖、版本和许可证

**验收**
- [ ] 在线地址能打开，导航每一项都能点
- [ ] 在任意页面按 F5 刷新，不出现 404
- [ ] 浅色/深色切换正常，刷新后保持选择
- [ ] 手机宽度下布局不乱
- [ ] `npm run lint`、`npm run test`、`npm run build` 都通过

---

## 阶段 2：JS 练习场

**目标**：在浏览器里写 JS、运行、看输出和报错，出错时有中文说明。

**任务**
1. 集成 Monaco Editor（按其官方说明在 Vite 下配置 worker），只在练习场页面懒加载
2. 两种模式：
   - **纯 JS**：只看控制台输出
   - **网页**：HTML、CSS、JS 三个标签页，右侧实时预览
3. 在 `src/runner/` 里实现运行沙箱：
   - 用 `sandbox="allow-scripts"` 的 iframe 运行代码，用 `postMessage` 回传结果
   - 捕获 console 输出（对象要能展开查看）、未捕获的错误、未处理的 Promise 拒绝
   - 把错误的行号换算回编辑器里的行号（注入的代码会让行号偏移）
   - 死循环保护：用 AST 变换在循环里插入超时检查（默认 1 秒）。可以用成熟的开源库，用之前核对许可证并写进 CREDITS.md
4. 运行前在编辑器里标出语法错误
5. 新建 `src/data/errors.json`：常见 JS 错误 → 中文说明（你自己写的一两句话）+ MDN 页面链接
   - 至少包括：变量未定义、调用的不是函数、读取 undefined/null 的属性、给常量重新赋值、意外的符号（Unexpected token）、代码意外结束、递归过深（栈溢出）
   - 匹配规则要覆盖 Chrome/Edge 和 Firefox 的不同措辞
   - MDN 链接从「JavaScript 错误参考」目录页里逐个找、逐个打开核实（目录页地址见 `docs/RESOURCES.md`）
6. 报错面板：错误类型、原始英文信息、中文说明、"查看 MDN 说明"链接；编辑器高亮出错行
7. 按钮：运行（快捷键 Ctrl/Cmd + Enter）、停止、重置代码、清空控制台；代码自动保存到 localStorage
8. 手机提示（见 AGENTS.md 第 7 节）
9. 单元测试：错误解析、行号换算、死循环保护

**验收**（用户在网站上逐条试）
- [ ] 输入 `console.log(1 + 1)`，控制台显示 `2`
- [ ] 输入 `console.log(x)`，显示 ReferenceError 和中文说明，第 1 行高亮，MDN 链接能打开
- [ ] 删掉一个括号，还没运行编辑器就标红
- [ ] 输入 `while (true) {}` 并运行，大约 1 秒后停止并提示，页面不卡死
- [ ] 输入 `Promise.reject(new Error('出错了'))`，显示未处理的 Promise 错误
- [ ] 网页模式下修改按钮文字，预览里能看到变化
- [ ] 刷新页面后代码还在

---

## 阶段 3：学习路线和进度

**目标**：按顺序学习的路线图，能标记完成、进度不丢，链接定期自动体检。

**任务**
1. 把 `docs/RESOURCES.md` 里的学习路线转换成 `src/data/roadmap.json`。建议结构：模块 → 章节（id、标题、链接、来源、一句话简介、可选的起始代码）
2. 一句话简介由你自己写，不复制原文。起始代码可选，不超过 10 行，只用来让用户在练习场里动手试
3. 学习路线页：按模块折叠展示。每章三个操作：打开教程（新标签页）、在练习场试一试（带入起始代码）、标记完成
4. 进度保存到 localStorage，并提供导出和导入（JSON 文件），方便换电脑
5. 首页显示总进度和"继续学习"入口
6. 新建 `.github/workflows/links.yml`：用 lychee-action 检查 `docs/RESOURCES.md`、`CREDITS.md`、`README.md` 和 `src/data/*.json` 里的链接。每次推送运行一次，每周再定时运行一次
7. 如果某个网站会拦截自动检测（返回 403 或 429），在 lychee 配置里单独处理，并在 PROGRESS.md 写明原因；不要把整个网站都排除掉

**验收**
- [ ] 路线显示完整，模块可以展开和收起
- [ ] 点"在练习场试一试"能带入代码
- [ ] 标记完成后刷新，进度还在；导出再导入后进度一致
- [ ] 链接检查的 GitHub Action 运行通过

---

## 阶段 4：Vue 练习场

**目标**：在浏览器里写 Vue 单文件组件，实时预览。

**任务**
1. 集成 `@vue/repl`。编辑器优先用 Monaco；如果和阶段 2 的 Monaco 冲突，或者打包体积过大，就改用 `@vue/repl` 自带的 CodeMirror 模式，并在 PROGRESS.md 写明原因
2. 固定 Vue 版本（不要自动跟随最新版），版本号写进 CREDITS.md
3. 默认示例：一个计数器组件
4. 显示编译错误和运行错误；错误旁边附上 Vue 官方「错误码参照表」的链接
5. 代码自动保存到 localStorage；提供"重置"按钮
6. 学习路线里 Vue 章节的"在练习场试一试"，打开的是 Vue 练习场

**验收**
- [ ] 计数器示例能运行，点按钮数字会变
- [ ] 在模板里故意写错，能看到编译错误提示
- [ ] 刷新后代码还在
- [ ] 从学习路线进入时能带入起始代码

---

## 阶段 5：练习题（链接版）

**目标**：把两个开源题库按知识点整理好，链接到原题，可以标记完成。

**任务**
1. 在 `scripts/` 下写生成脚本（Node.js），从官方仓库读取数据并生成 JSON。不要手写题目列表：
   - JS：读取 `exercism/javascript` 仓库根目录的 `config.json`，生成 `src/data/exercises-js.json`（知识点 → 题目）
   - Vue：读取 `webfansplz/vuejs-challenges` 仓库的 `questions` 目录，生成 `src/data/exercises-vue.json`，链接到每题的中文说明（`README.zh-CN.md`）
   - 生成的文件里记录数据来源和生成日期
2. 题目链接的格式以实际打开核实为准；生成后跑一次链接检查
3. 练习题页：按知识点分组，显示题目名称、难度（源数据里有的话）、"去做题"链接（新标签页）、标记完成
4. 在学习路线的相关章节下显示对应的练习题（例如"数组"章节下显示数组相关的题）
5. 页面上注明题库来源和 MIT 许可证

**验收**
- [ ] 两个题库都能看到，链接都能打开
- [ ] 标记完成后刷新不丢
- [ ] 重新运行生成脚本，得到同样的结果
- [ ] 链接检查通过

---

## 阶段 6：在网站里直接判题（最难）

**目标**：不离开网站就能做 Exercism 的 JS 题，并看到每个测试是否通过。

**任务**
1. 先做原型：只选 3 道入门题（由你挑选并说明理由），用户确认后再推广
2. 运行时从 GitHub 读取题目说明、起始代码和测试文件（不复制进仓库），并注明来源和许可证
3. 在沙箱 iframe 里实现一个小型测试运行器，兼容 Jest 的常用写法（`describe`、`test`/`it`、`expect` 及常用匹配器）
4. 让题目代码和测试之间的 `import`/`export` 能在浏览器里正常工作
5. 显示每个测试的结果：通过或失败，以及失败原因（保留英文原文，附中文提示）
6. vuejs-challenges 的 Vitest 测试：评估能否在浏览器里运行。可行就做；不可行就保留链接方式，并在 PROGRESS.md 说明原因

**验收**
- [ ] 选定的 3 道题：写对时全部通过，写错时能看到具体是哪个测试失败
- [ ] 死循环和语法错误不会让页面卡死
- [ ] 用户确认原型后，再推广到更多题目

---

## 以后再做（不在本计划内）

- 学习连接数据库：本项目完成后，作为下一个项目
