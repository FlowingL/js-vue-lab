# 进度记录（PROGRESS）

> 由 AI 维护。每完成一个阶段，或者每次工作结束时，在「记录」的**最上面**追加一条。
> 换工具（Claude Code、Codex、WorkBuddy 之间）或开新会话时，先读这里，就知道做到哪了。

## 当前状态

- 当前阶段：阶段 1（进行中，在线部署已完成，待用户最终验收）
- 仓库地址：https://github.com/FlowingL/js-vue-lab （公开仓库）
- 在线地址：https://flowingl.github.io/js-vue-lab/
- 待用户处理的事项：无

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

### 2026-11-30 · 阶段 1：项目骨架和自动部署（工具：WorkBuddy）
- 完成了：手工搭建纯 JavaScript 的 Vue 3 项目骨架（Vue、Vue Router hash 模式、Vite、Vitest、ESLint、Prettier），实现浅色/深色设计变量、响应式顶部导航与主题记忆、首页、关于页和四个「建设中」页面（路由懒加载），`vite.config.js` 的 `base` 设为 `/js-vue-lab/`，新增 `.github/workflows/deploy.yml`（按 Vite 官方 GitHub Pages 指南），并更新 README、CREDITS。按用户决定将仓库从私有改为公开，启用 GitHub Pages（Source 设为 GitHub Actions）并完成在线部署。
- 怎么验证的：`npm run lint`、`npm run test`（2 个用例通过）、`npm run build` 全部通过；本地开发服务器正常；GitHub Actions 部署工作流运行成功；在线地址 https://flowingl.github.io/js-vue-lab/ 返回 HTTP 200。
- 遗留问题：在线站点尚未做逐项人工验收（导航、主题切换、刷新、窄屏折叠）。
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
