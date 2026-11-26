# Wanli Lu · Java / AI Developer Portfolio

陆万里的双语个人求职网站，面向 Java 后端开发、AI 应用开发和 AI Agent 开发实习。设计采用克制的灰白与墨绿配色、非对称 Bento Grid、图解技术架构与清晰的证据边界。无服务端 API、外部字体、跟踪器或需要提交到仓库的 API Key。

## 1. 快速启动

建议 Node.js 22.12+（GitHub Actions 使用 Node 22）、npm。

```bash
npm ci
npm run dev
```

打开终端显示的本地地址（通常为 `http://localhost:4321/`）。正式构建和检查：

```bash
npm run build
npm run check:links
npm run preview
```

正式构建输出到 `dist/`，由 Astro 静态预渲染；`@tailwindcss/vite` 集成 Tailwind CSS v4，TypeScript 管理内容模型与渲染逻辑。样式同时采用自定义设计 tokens。

本版本已通过正式 Astro 构建。交互架构图集由 TypeScript 生成 SVG，通过四个项目按钮或左右方向键切换，支持减少动态效果的系统设置。锁文件用于本地及 GitHub Actions 的 `npm ci`。部署与验收见 [DEPLOY.md](DEPLOY.md) 和 [审查报告](qa/REPORT.md)。

## 2. 功能与页面

| 中文路径 | 英文路径 | 用途 |
|---|---|---|
| `/` | `/en/` | 首页、教育、技术栈、科研、笔记与联系 |
| `/projects/` | `/en/projects/` | 项目索引 |
| `/projects/research-compass/` | `/en/projects/research-compass/` | 研策罗盘 |
| `/projects/food-engine/` | `/en/projects/food-engine/` | 食刻引擎 |
| `/projects/local-life/` | `/en/projects/local-life/` | 智能本地生活平台 |
| `/projects/icu-optimization/` | `/en/projects/icu-optimization/` | ICU 智能资源配置 |
| `/notes/` | `/en/notes/` | 技术学习与研究笔记 |
| `/notes/<slug>/` | `/en/notes/<slug>/` | 独立笔记页 |

主题默认跟随系统设置，也可点击导航按钮切换，并保留于浏览器本地存储。中英文是独立静态路由，切换时保留当前详情页面；移动端通过可键盘操作的折叠菜单导航。无需后端服务。

## 3. 项目结构

```text
src/content/profile.json        个人信息、联系方式、教育、技术栈
src/content/projects/*.json    每个项目独立数据文件
src/content/notes.json          双语学习笔记
src/lib/content.ts              类型、内容加载、路由与 base 处理
src/lib/atlas.ts                四类轴测项目图与键盘交互视图
src/lib/render.ts               共享页面视图与详情
src/pages/[...route].astro      Astro 静态路由入口
src/styles/global.css           Tailwind 入口、主题 tokens、响应式布局
public/site.js                  主题、移动端菜单等轻量交互
public/assets/                  公开版简历 PDF 与未来媒体资源
scripts/resume.html             公开版简历的可维护源文件
scripts/build-offline.mjs       无网络环境用的同源预览生成器
scripts/check-links.mjs         内部链接、锚点与静态资源检查
scripts/visual-qa.mjs           真浏览器多视口验证、截图与 PDF 生成
qa/                             分轮截图及机器检查结果
.github/workflows/deploy.yml    自动部署至 GitHub Pages
```

### 添加或维护项目

复制 `src/content/projects/local-life.json` 作为模板，修改以下字段。新增 JSON 会由加载器自动发现，生成双语首页卡片、作品索引和详情页，无需修改 Astro 页面组件。`number` 决定顺序，`slug` 必须唯一。

| 字段 | 用途 |
|---|---|
| `slug`, `number`, `kind` | 路径、排序、图解类型；kind 可选 agent/backend/local/research |
| `title`, `subtitle`, `summary`, `period`, `status` | 双语项目基本信息 |
| `tags`, `metrics` | 技术栈、核实过的指标（没有证据就使用空数组） |
| `problem`, `role`, `highlights` | 背景、职责边界与关键设计 |
| `architecture`, `sequence` | 图解与关键流程步骤 |
| `github`, `evidence` | 公开仓库及可追溯材料说明 |
| `media`, `code` | 真实截图、视频、脱敏源码节选，可留空 |

在 `public/assets/projects/<slug>/` 放入已脱敏截图或演示，更新对应 JSON，例如：

```json
{
  "media": [
    { "kind": "image", "src": "assets/projects/local-life/overview.png", "caption": { "zh": "实际运行截图", "en": "Actual application screenshot" } },
    { "kind": "video", "src": "assets/projects/local-life/demo.mp4", "caption": { "zh": "功能演示", "en": "Feature demo" } }
  ]
}
```

上述是配置结构示例，不对应现有文件；添加后请重新执行链接检查。源码字段示例见 `local-life.json`，引用原始文件或提交，不展示未经验证的代码。已有课程项目的来源应继续明确标示。扩展新图解类型时，可在 `render.ts` 的 `visual()` 函数加入对应的概念图；详情页系统架构与时序仍直接由 JSON 渲染。

### 修改个人信息、简历和笔记

- 编辑 `src/content/profile.json` 更新姓名、GitHub、邮箱、教育和技术栈。
- 编辑 `src/content/notes.json`，增加唯一 `slug` 和两种语言的标题、简介及正文段落；文章路由会自动生成。
- `public/assets/wanli-lu-resume.pdf` 为依据最新简历、公开仓库及开题报告整理的公开版本，不含额外电话、学号或成绩。需要更新时编辑 `scripts/resume.html` 后用浏览器打印为 A4 PDF，覆盖同名文件。不要公开上传原始开题全文、私有仓库源码、受限数据及凭据。

## 4. GitHub Pages 自动部署（首次例程）

**不要覆盖现有 `llulu-llulu/portfolio-studio`：该仓库是另一份投资组合分析原型，并非个人作品集。** 建议创建新的仓库 `portfolio`，或使用专属用户站点仓库 `llulu-llulu.github.io`（若已存在，请先检查内容）。

1. 在 GitHub 新建空仓库。若希望招聘方直接访问，选择公开仓库；先审核 PDF、联系方式与所有资产允许公开。私有仓库的 Pages 可用性取决于账号方案。
2. 在本项目根目录初始化并推送。将下面的仓库地址替换为刚刚创建的仓库，不要指向现有其他项目。

```bash
git init -b main
git add .
git commit -m "Build bilingual developer portfolio"
git remote add origin https://github.com/llulu-llulu/portfolio.git
git push -u origin main
```

3. 进入仓库 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
4. 进入 **Actions**，运行 `Deploy portfolio to GitHub Pages`（或推送 `main` 自动触发）。工作流安装依赖、正式构建、检查内部链接，上传 `dist/` 并部署。若网络可用，仓库中的锁文件会用于 CI 安装。
5. 等待 workflow 成功，点击 Deploy 任务输出的站点地址。项目站点一般为 `https://llulu-llulu.github.io/portfolio/`，用户站点为 `https://llulu-llulu.github.io/`；`configure-pages` 自动注入 `PAGES_SITE` 和 `PAGES_BASE`，无需手工修改每条路由。

若手动测试子路径：

```powershell
$env:PAGES_BASE = '/portfolio'
$env:PAGES_SITE = 'https://llulu-llulu.github.io'
npm run build
npm run check:links
```

文档参考：[Astro 的 GitHub Pages 部署指南](https://docs.astro.build/en/guides/deploy/github/)。仓库与站点未在本地开发过程中自动创建或公开发布。

## 5. 内容来源与限制

| 内容 | 来源 / 状态 |
|---|---|
| 个人介绍、教育、技能、两项简历项目 | 2026-11-02 最新《实习简历(10).pdf》 |
| 研策罗盘的 7 个数据源、300+ 用户 | 简历自述；未独立压测，不扩展为性能指标 |
| 食刻引擎 | 简历所载设计，不虚构吞吐、耗时、用户规模 |
| 智能本地生活平台 | GitHub `llulu-llulu/heima-review` 的 README、公开实际 RecommendationAgentService.java 片段；初版 Mock LLM |
| ICU 科研 | 2026-11-25 开题报告《陆万里_开题报告_1123_创新点补充版.docx》第 3、4 章；方法计划而非论文发表、临床效果或独立实验结论 |
| 笔记 | 基于上述资料整理的技术思考，不冒充过去已发布博文 |
| 系统架构与时序 | 根据材料制作的信息图，不声称为实际拓扑或完整调用跟踪 |
| 项目媒体 | 尚未获得版本匹配、允许公开的真实运行截图或视频；保留待补充模块 |

详见 [QA 审查记录](qa/REPORT.md)。
