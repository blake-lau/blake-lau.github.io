---
layout: page
title: 记录模板
subtitle: "日常新增 Todo、思考、跨平台文摘与长文的速查模板，复制即用。"
permalink: /guide/
---
## 1. 速查表

| 内容类型 | 编辑文件 |
| :--- | :--- |
| **每日 Todo** | `_data/todos.yml` |
| **思考碎片** | `_data/thoughts.yml` |
| **知乎 / 小红书 / 微信截图文摘** | `_data/clips.yml`（截图放 `assets/img/clips/`） |
| **长文章** | `_posts/YYYY-MM-DD-标题.md` |

## 2. 每日 Todo 模板

打开 `_data/todos.yml` 在最顶部追加（也可直接在 [每日 Todo](/todo/) 底部展开工具生成）：

```yaml
- date: "2026-12-09"
  focus: "今天最重要的一件事"
  items:
    - text: "具体事项 1"
      done: true
      tag: "学习"
    - text: "具体事项 2"
      done: false
      tag: "工作"
  summary: "晚间简短小结（可选）"
```

## 3. 思考碎片模板

打开 `_data/thoughts.yml` 在最顶部追加（正文支持 Markdown 与 `$...$` 公式）：

```yaml
- date: "2026-12-09"
  time: "21:30"
  tags: ["思考", "阅读"]
  content: |
    这里写下想法，支持 **加粗**、列表与数学公式。
  image: "/assets/img/clips/可选配图.png"
  caption: "配图说明（可选）"
  ref_title: "相关链接标题（可选）"
  ref_url: "https://example.com"
```

## 4. 引用知乎、小红书、公众号与微信截图

### 方式 A：加入文摘页（`_data/clips.yml`）

截图放入 `assets/img/clips/` 目录后，在 `_data/clips.yml` 顶部粘贴：

```yaml
- date: "2026-12-09"
  source: "wechat_screenshot"   # zhihu / xiaohongshu / wechat / wechat_screenshot / blog / paper / book
  ownership: "other"            # self（本人原创/同步）或 other（引用他人）
  author: "作者或群聊备注"
  title: "文摘或截图标题"
  url: ""                       # 纯截图可留空
  image: "/assets/img/clips/20261209-wechat.png"
  caption: "截图说明（点击支持放大）"
  excerpt: |
    摘录原文重点（可选）。
  comment: |
    写下自己的批注或延伸思考。
```

多张截图时，把 `image:` 替换为 `images:` 列表即可：

```yaml
  images:
    - src: "/assets/img/clips/chat-1.png"
      caption: "图 1"
    - src: "/assets/img/clips/chat-2.png"
      caption: "图 2"
```

### 方式 B：在文章正文中直接插入引用卡片

{% raw %}
```liquid
{% include quote_card.html
  source="zhihu"
  ownership="self"
  author="Blake Lau"
  date="2026-12-09"
  title="我在知乎上写的一篇笔记"
  url="https://zhuanlan.zhihu.com/p/xxxxxx"
  excerpt="这里摘录核心段落..."
  comment="补充思考..."
%}
```
{% endraw %}

## 5. 本地预览与发布

```bash
# 本地预览
bundle exec jekyll serve --livereload

# 推送到 GitHub Pages 自动部署
git add .
git commit -m "update: 新增日常记录"
git push origin main
```
