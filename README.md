# Blake 的记录空间 (`blake-lau.github.io`)

清爽、简洁的个人博客与知识记录站点，集成 **博客长文**、**每日 Todo**、**思考碎片** 与 **知乎 / 小红书 / 微信截图文摘引用**。

## 目录结构

```text
.
├── _config.yml           # 站点信息与基础配置
├── _data/
│   ├── navigation.yml    # 顶部导航
│   ├── todos.yml         # 每日 Todo（/todo/）
│   ├── thoughts.yml      # 思考碎片（/thoughts/）
│   └── clips.yml         # 文摘与截图引用（/clips/）
├── _posts/               # 博客长文（支持 KaTeX 公式与正文引用卡片）
├── _layouts/             # 页面布局
├── _includes/            # 公共组件（含 quote_card.html 引用卡片与灯箱）
├── assets/
│   ├── css/styles.css    # 自适应浅/深色样式
│   ├── js/common.js      # 站内搜索、筛选、图片灯箱、YAML 辅助生成
│   └── img/clips/        # 存放微信截图、小红书截图等本地图片
└── *.md                  # 首页、Todo、思考、文摘、归档、关于、记录模板
```

## 本地预览

```bash
bundle exec jekyll serve --livereload
```

访问 `http://127.0.0.1:4000` 即可实时预览。

## 发布上线

项目兼容 GitHub Pages 原生构建，直接推送到 `main` 分支即可自动部署：

```bash
git add .
git commit -m "feat: 更新个人博客"
git push origin main
```
