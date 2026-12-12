# 浏览器验收

`scripts/visual-qa.mjs` 用 Playwright 打开生成后的静态文件。它拦截测试域名的请求，从指定输出目录提供资源。脚本会记录加载失败和页面异常，出现错误时以非零状态退出。

## 复现

使用 Node.js 22.23.4+（推荐 Node.js 24）。浏览器测试额外需要 Playwright 和 Chromium。可通过 `PLAYWRIGHT_PATH` 指向已安装的 Playwright 模块，`BROWSER_PATH` 指向本地 Chromium 或 Chrome。

```sh
npm ci
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run build
npm run check:links
node scripts/visual-qa.mjs dist
```

离线预览可在具备浏览器测试环境的机器上执行以下命令。

```sh
npm run build:offline
node scripts/check-links.mjs offline-preview
node scripts/visual-qa.mjs offline-preview
```

构建与检查必须使用相同的 `PAGES_BASE`。测试截图写入被忽略的 `qa/final/`。

## 本次本地验收

- 根路径与 `/portfolio/` 下的离线构建均生成 42 个 HTML 页面，内部链接、资源和锚点检查通过。
- Chrome 在 `/portfolio/` 下分别以 1440、768、390 和 320 像素宽度访问全部 42 页，共 168 组。检查页面宽度、主标题数量、控件关联和脚本异常。
- 交互检查覆盖像素宇航员、项目筛选与布局切换、关于和科研导航、床日预算两端的可行组合、点选流程节点、四种光雕形态切换、全屏键盘操作与退出、技术栈滚动条、暂停和恢复、跨语言搜索、键盘选择与跳转、两项首页流程演示、移动端菜单、主题记忆、语言切换、项目与笔记互链、全文筛选、浏览器返回、清空无结果查询、店铺问答引用和项目图集。
- 额外检查系统减少动态效果、WebGL 不可用时的静态图和项目演示，以及关闭 JavaScript 后的导航、首页图和笔记入口。

## 正式构建检查

GitHub Actions 使用 Node 24 构建 Astro 站点，并在 `dist/` 上执行相同的浏览器测试。每轮构建的链接计数、浏览器结果和依赖审计可查阅 [Check portfolio 记录](https://github.com/llulu-llulu/portfolio/actions/workflows/check.yml)。
