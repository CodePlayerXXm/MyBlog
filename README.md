# MyBlog

Ethan 的前端与 AI 技术笔记。用 VitePress 构建，GitHub Actions 自动发布到 Cloudflare Workers。

## 写一篇笔记

```shell
pnpm new "笔记标题"           # 交互式选择分组
pnpm new "笔记标题" TypeScript # 或直接指定分组
```

然后只写正文。**frontmatter 全部可选** —— 元数据从路径和 git 推导：

| 字段 | 来源 |
| --- | --- |
| 标题 | 正文第一个 `# H1` |
| 分组 | 所在目录名（`content/<分组>/`） |
| 日期 | 优先用 `frontmatter.date`，缺失时取该路径的 Git 首次提交时间，未提交时用文件修改时间。页面统一按东八区显示 |
| 摘要 | `frontmatter.summary`，缺失则取正文首段 |
| 版面 | 由路径推导（顶层 md 是站点页，子目录 md 是文章） |

唯一建议手写的是标签：

```markdown
---
tags: [TypeScript, 泛型]
---

# TypeScript 的泛型

正文……
```

## 常用命令

本地开发和部署使用 Node.js 22.19 以上版本，pnpm 版本以 `package.json` 为准。

```shell
pnpm dev       # 本地写作（热更新，仅监听 127.0.0.1）
pnpm build     # 构建，内部会先跑内容校验
pnpm check     # 只跑内容校验：H1 缺失 / 图片不存在 / 目录名不合法
pnpm test      # 测试文章路径和日期推导
pnpm preview   # 预览构建产物
```

`pnpm build` 会先执行 `scripts/check.mjs`：标题缺失、图片引用不存在、分组目录名不合法都会直接**报错中断**，避免这类问题静默上线。

## 目录结构

```
content/
  index.md              首页
  tags.md               标签总览
  archive.md            按年份归档
  <分组>/<文章>.md       文章，URL 形如 /TypeScript/Generic
  public/art/           首页夜景、封面和曲线底图
  public/images/         图片（注意在 content 下：VitePress 的 publicDir 相对 srcDir 解析）
assets/unused/images/   暂未引用的历史图片，不随网站发布
.vitepress/
  config.ts             站点配置 + Vite 配置 + 版面推导
  theme/                RSS / sitemap 生成
src/
  layout/               首页、文章页、标签页和归档页
  components/           列表、元信息、导航等组件
  styles/theme.css      赛博朋克主题（配色、底纹、组件样式）
  utils/meta.ts         元数据推导的纯函数，列表与 RSS 共用
scripts/                新建文章、校验、测试和迁移工具
deploy/                 部署手册（README.md）与备选的自有服务器方案（vps/）
```

## 部署

部署到 **Cloudflare Workers 静态资源**，GitHub Actions 自动构建发布，免费且零运维。

**首次部署**（详细步骤见 `deploy/README.md`）：

1. 域名 NS 改到 Cloudflare（Workers 绑自定义域名要求域名在同一账号下）
2. Cloudflare 建一个 **Edit Cloudflare Workers** 模板的 API Token
3. 仓库里配两个 Secret：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`
4. `git push` 到 `master`

之后每次 push 都会自动构建 + 部署。构建里带了内容校验，校验不过就不会部署。

> 仓库里还保留了一套"自有服务器 + Caddy + rsync"的方案在 `deploy/vps/`，作为备选。
> 注意它需要 80/443 可用（证书签发要求），且不能与占用 443 的服务共存。

## 主题与搜索

全局配色和正文样式在 `src/styles/theme.css`，各页面布局使用组件内的局部样式。
首页的动效开关会记住读者的选择，默认跟随系统的减少动态效果设置。离开首屏或切换浏览器标签页会暂停粒子绘制。

文章可在 frontmatter 中设置 `cover: /images/cover.webp`，也可以使用 `cover.image`。
缺省时优先选取 `PageList.vue` 中的主题配图，其他笔记按路径生成曲线封面。

本地中文搜索索引覆盖标题、正文和行内代码，跳过独立代码块，包括示例日志和长响应。
列表和 RSS 共用 `src/utils/meta.ts`。本地克隆仓库时请保留完整历史，以便推导未填写的日期。
