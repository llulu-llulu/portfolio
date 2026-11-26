# 部署操作指南 · GitHub Pages

## 0. 上线前确认

- 建议新建 **`llulu-llulu/portfolio`**，不要使用已有的 `portfolio-studio`，那是不同项目。
- 本网站是公开求职版本。检查 `public/assets/wanli-lu-resume.pdf`、邮箱、项目源码节选、未来新增截图/视频是否都允许公开。当前 PDF 未包含额外电话、学号或个人成绩；科研只展示开题阶段方法方案。
- `offline-preview/` 是本次网络受限环境中的静态验收输出，正式部署只使用 Astro 的 `dist/`。

## 1. 在正常网络环境构建

安装 Node.js ≥ 22.12，进入项目根目录：

```bash
npm ci
npm run build
npm run check:links
npm run preview
```

验证浏览器中的页面和下载链接。项目已包含锁文件，部署工作流使用 `npm ci`。

## 2. 新建 GitHub 仓库并推送

登录 [GitHub](https://github.com/)，新建空仓库 `portfolio`。要直接公开给招聘方，确认设置为 Public；私有仓库的 Pages 权限取决于账户方案。

```bash
git init -b main
git add .
git commit -m "Build bilingual Java and AI portfolio"
git remote add origin https://github.com/llulu-llulu/portfolio.git
git push -u origin main
```

如果项目已经有 Git 历史或远程，请先 `git remote -v`，不要重复初始化或覆盖现有项目。

## 3. 启用 Pages

在刚创建的仓库中依次打开 **Settings → Pages → Build and deployment → Source → GitHub Actions**。返回 Actions 页面，运行 `Deploy portfolio to GitHub Pages`。随后 `main` 的每次推送将自动触发工作流。

工作流由 `.github/workflows/deploy.yml` 定义：

1. Checkout 源码与配置 Node.js。
2. Configure Pages：获取官方 Pages origin 和 base path。
3. 安装依赖，执行 Astro build 和内部链接检查。
4. 上传 `dist/`，在 github-pages 环境中部署。

完成后 Actions 的 deploy job 将展示站点 URL。标准项目站点通常为 `https://llulu-llulu.github.io/portfolio/`，专属用户站点为 `https://llulu-llulu.github.io/`。两者的基路径由工作流设置，无需手改 JSON 或路由代码。

## 4. 后续更新

修改 `src/content/profile.json`、`src/content/projects/*.json`、`src/content/notes.json` 或公开资产：

```bash
npm run build
npm run check:links
git add .
git commit -m "Update portfolio content"
git push
```

若 Pages 404，核对所选 GitHub 仓库、Actions 运行状态及 Pages Source 是否为 GitHub Actions；若只有 CSS 或 PDF 404，核对工作流传递的 `PAGES_BASE` 和资产文件路径。根路径与模拟项目路径均已有静态链接检查。

官方参考：[Astro：Deploy to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)。此前开发仅配置了自动化工作流，尚未实际初始化、推送或上线。
