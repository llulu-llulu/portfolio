# 陆万里 · Wanli Lu

[中文主页](https://llulu-llulu.github.io/portfolio/) · [English](https://llulu-llulu.github.io/portfolio/en/) · [项目目录](https://llulu-llulu.github.io/portfolio/projects/) · [技术笔记](https://llulu-llulu.github.io/portfolio/notes/) · [科研演示](https://llulu-llulu.github.io/portfolio/projects/icu-optimization/#case-lab) · [关于我](https://llulu-llulu.github.io/portfolio/about/)

我在大连理工大学读管理科学与工程硕士，做 Java 后端和 AI 应用开发，也研究 ICU 资源分配。这个静态站点收录了 5 个项目和 12 篇中英文笔记。

![首页预览](qa/homepage.jpg)

## 交互体验

- 首页和项目画廊的像素城市会随主题在日景、夜景之间切换。点一下小宇航员，看看它的飞行动作。
- [项目画廊](https://llulu-llulu.github.io/portfolio/projects/)支持按技术方向筛选，切换画廊和列表时，网址会记住选择。详情页可以点流程图节点，看每一步接收到什么、输出了什么。
- 三个小实验分别演示行情源中断、床日预算变化、调仓先后顺序。所有示例都在本地计算，科研示例仅用虚构数据说明约束。
- [技术笔记](https://llulu-llulu.github.io/portfolio/notes/)可以全文搜索。文章目录支持段落定位，文末可进入对应项目或翻阅相邻笔记。
- [关于我](https://llulu-llulu.github.io/portfolio/about/)里的北京和大连地标可以跳转到对应的教育经历。

- 首页会在黑洞、光结、焰环和星球之间自动变形。拖动旋转，轻点激起粒子波纹，双击复位。手动切换形态或旋转后会保留你的选择。
- 点「全屏探索」进入全屏视图，数字键 `1–4` 切换形态，方向键旋转，滑块缩放，`Esc` 退出。手机可以直接拖动。
- 移动指针连接星点，悬停项目卡片查看罗盘指针和服务器光路。点击暂停或开启系统减少动态效果，自动轮播、流星、技术栈滚动和卡片动画都会停下。
- 按 `Ctrl + K`、`⌘ + K` 或 `/` 搜索，中英文标题和技术栈都能匹配。用上下键选择，回车打开。手机可点导航栏的放大镜。
- 首页用原生 WebGL 2 绘制参数曲面上的光丝和粒子，在离屏缓冲区叠加后做泛光与色调映射。首屏滚出视野、切换标签页或打开搜索与项目演示时暂停渲染。WebGL 不可用时显示同一程序渲染的静态图。

## 从一个问题开始

| 想了解的问题 | 项目 | 相关笔记 |
| --- | --- | --- |
| 多个智能体的结论不一致时，报告怎么生成？ | [研策罗盘](https://llulu-llulu.github.io/portfolio/projects/research-compass/) | [工具调用边界](https://llulu-llulu.github.io/portfolio/notes/bounded-agents/) |
| 订单已经入库，消息又投了一次怎么办？ | [食刻引擎](https://llulu-llulu.github.io/portfolio/projects/food-engine/) | [RocketMQ 重复投递](https://llulu-llulu.github.io/portfolio/notes/order-redelivery/) |
| 店铺问答如何处理空检索结果？ | [智能本地生活平台](https://llulu-llulu.github.io/portfolio/projects/local-life/) | [沿着 Java 源码追踪一次回答](https://llulu-llulu.github.io/portfolio/notes/rag-evidence/) |
| 床日预算如何影响 ICU 持续照护的分配？ | [ICU 智能资源配置](https://llulu-llulu.github.io/portfolio/projects/icu-optimization/) | [人数与床日约束](https://llulu-llulu.github.io/portfolio/notes/capacity-budget/) |
| 每次交易都会改变下一步预算，怎样检查调仓前后资产守恒？ | [衡量](https://llulu-llulu.github.io/portfolio/projects/portfolio-studio/) | [公开实现](https://github.com/llulu-llulu/portfolio-studio) |

![项目画廊](qa/projects.jpg)

首页可以直接播放前两个项目的流程。各项目详情页可用方向键切换步骤。笔记页支持中英文混合搜索，切换语言或从文章返回时保留筛选条件。

## 本地运行

使用 Node.js 22.23.4+（推荐 Node.js 24） 和 npm。站点由 Astro 7.5.1 静态生成，使用 TypeScript 与 Tailwind CSS。所有搜索和演示均在浏览器内运行。

```sh
npm ci
npm run dev
```

正式构建及验证可运行以下命令。

```sh
npm run build
npm run check:links
npm run preview
```

无法安装依赖时可用 `npm run build:offline` 和 `npm run preview:offline` 生成同源预览。这个模式共用数据和页面渲染器，跳过 Astro 打包与 Tailwind 处理。详见[部署说明](DEPLOY.md)和[浏览器验收](qa/REPORT.md)。

## 维护内容

- `src/content/profile.json` 管理个人信息、教育和技术栈。邮箱和简历地址留空时不显示对应入口。
- `src/content/projects/` 下每个 JSON 文件对应一个项目。`slug` 决定路径，`number` 决定顺序。`src/lib/project-flows.ts` 定义流程节点、步骤和每步的输入输出。
- `src/content/notes.json` 使用 `project` 关联项目的 `slug`。项目页和笔记页由此生成双向链接。
- `src/lib/casebook-home.ts` 和 `public/sculpture.js` 控制首页与光雕。`src/lib/quick-search.ts` 生成双语搜索索引，`public/quick-search.js` 处理检索和键盘操作。`src/lib/note-index.ts` 和 `public/note-index.js` 控制笔记目录。
- `public/pixel-scene.js` 绘制日夜天际线，`src/lib/cases.ts` 和 `src/lib/case-lab.ts` 负责项目画廊与实验，`src/lib/note-reader.ts` 排版文章，`src/lib/about.ts` 绘制城市与教育路径。
- `src/pages/[...route].astro` 为中英文静态入口，`src/lib/render.ts` 负责共享页面与元数据，`src/lib/content.ts` 处理子路径与语言路由。

公开仓库仅展示允许公开的代码片段和示例。研策罗盘的数字来自个人简历。黑马点评扩展示例使用模拟模型。ICU 项目介绍研究方案，半合成实验无法证明真实治疗效果。
