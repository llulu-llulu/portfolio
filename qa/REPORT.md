# V2 构建与界面验收

本版通过 npm ci 的锁文件固定依赖，使用 Astro、TypeScript 与 Tailwind CSS 输出 20 个静态页面。项目 JSON 与笔记数据沿用已核实的材料。

## 设计

Brittany Chiang 的 [featured.js](https://github.com/bchiang7/v4/blob/master/src/components/sections/featured.js) 使用分栏和移动端重排展示项目。Bruno Simon 的 [World 场景](https://github.com/brunosimon/folio-2019/blob/master/src/javascript/World/index.js) 将项目探索做成交互体验。本版为四个项目专门绘制轴测概念图，以手动切换、键盘切换和详情入口组织探索。ICU 图形为概念示意。

## 验收范围

- 正式生产构建的根路径与 `/portfolio/` 路径均检查路由、资源和锚点。
- Chromium 在 1440、768、390、320 px 宽度打开全部 20 页，共 80 组。记录见 `qa/v2/report.json`。
- 在首页切换四个项目，用方向键切换图集，测试跨语言主题记忆，实际下载 PDF 并校验文件头。
- 第一轮截图检查桌面图文配比与小屏布局。第二轮调大手机图集触控区和注释字，校正插图从顶层产出到基础工具的标签。
- 生产产物在本地 HTTP 服务中验收。远端首次部署以 GitHub Actions 运行结果与 Pages 实际网址为准。

## 复现

安装依赖后执行 `npm run build`、`npm run check:links`。启动 `node scripts/serve.mjs dist`。在含 Playwright 的环境中，可设置 `REVIEW_URL`、`PLAYWRIGHT_PATH`、`BROWSER_PATH` 后执行 `node scripts/review-v2.cjs`。脚本使用本机 Chrome 或 Playwright 已安装的 Chromium。
