# GitHub Pages 部署

站点地址为 [llulu-llulu.github.io/portfolio/](https://llulu-llulu.github.io/portfolio/)。代码仓库为 [llulu-llulu/portfolio](https://github.com/llulu-llulu/portfolio)。

## 发布流程

提交到 `main` 的拉取请求会运行[只读检查](.github/workflows/check.yml)。它会安装锁定依赖、构建正式页面、检查内部链接、在 Chrome 中检查交互，并在 npm 报告高危或严重依赖问题时使检查失败。

推送至 `main` 会触发 [Deploy portfolio to GitHub Pages](.github/workflows/deploy.yml)。工作流使用 Node 24 和 `npm ci`，从 Pages 配置读取 `PAGES_SITE` 与 `PAGES_BASE`，构建 Astro 静态页面并检查内部链接。只有通过检查的 `dist/` 会进入部署步骤。

在 [Actions](https://github.com/llulu-llulu/portfolio/actions) 查看构建和部署结果。如果需要回滚，先还原相关提交，再由同一流程部署，保留已有提交历史。

## 在本地模拟项目子路径

PowerShell 下可运行以下命令。

```powershell
$env:PAGES_SITE = 'https://llulu-llulu.github.io'
$env:PAGES_BASE = '/portfolio'
npm ci
npm run build
npm run check:links
npm run preview
```

测试根路径时清除 `PAGES_BASE` 后重新构建。检查站内链接、主题和语言切换，并分别从首页与笔记详情进入项目页。浏览器测试方法见 [qa/REPORT.md](qa/REPORT.md)。

## 发布内容

`public/` 下的文件会直接公开。邮箱、简历链接当前留空。新增媒体或简历前确认可公开，避免放入访问凭据、原始研究数据、未公开源码或包含私人联系方式的附件。
