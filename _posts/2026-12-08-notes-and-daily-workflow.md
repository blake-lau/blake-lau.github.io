---
layout: post
title: "我的日常记录与技术笔记工作流"
date: 2026-12-08 10:30:00 +0800
categories: [方法论, 博客]
tags: [写作系统, 数学公式, 每日Todo]
summary: "把个人网站的记录拆分为每日 Todo、思考碎片、文摘引用与长文四个层次，降低日常写作门槛，并验证公式与代码排版。"
---

以前博客很难坚持更新，通常有两个原因：

1. **心理门槛太高**：总觉得只有攒出三五千字的完整长文才配发一篇博客，结果几个月都没动静。
2. **输入与输出割裂**：日常在知乎、小红书、微信群里看到不少好观点，随手点个收藏或截张图，过两天就彻底忘了。

因此，现在的网站把内容按颗粒度拆成四个互补的层次：

| 层次 | 对应栏目 | 典型长度 | 更新频率 |
| :--- | :--- | :--- | :--- |
| 行动层 | [每日 Todo](/todo/) | 3~5 条清单 | 每天 |
| 灵感层 | [思考碎片](/thoughts/) | 50~300 字 | 随时 |
| 输入层 | [文摘引用](/clips/) | 摘录 / 截图 + 批注 | 随时 |
| 沉淀层 | [博客长文](/archive/) | 1000 字以上 | 按主题整理 |

## 数学公式与代码展示

写技术或算法笔记时，清晰展示公式和代码很重要。本站内置了 KaTeX 自动渲染与 Rouge 语法高亮。

例如，回顾分类任务中最常见的交叉熵损失（Cross-Entropy Loss）：

$$\mathcal{L}(y, \hat{y}) = -\sum_{i=1}^{C} y_i \log \hat{y}_i, \qquad \hat{y}_i = \frac{e^{z_i}}{\sum_{j=1}^{C} e^{z_j}}$$

当采用数值稳定的 log-sum-exp 技巧时，可以先减去最大 logit $m = \max_j z_j$，避免指数溢出：

```python
import numpy as np

def log_softmax(logits: np.ndarray) -> np.ndarray:
    shifted = logits - np.max(logits, axis=-1, keepdims=True)
    return shifted - np.log(np.sum(np.exp(shifted), axis=-1, keepdims=True))
```

### 目录与站内检索

只要文章中出现两个及以上的二级/三级标题，正文上方会自动生成可折叠目录；右侧边栏的搜索框会同步检索全站的文章、思考碎片、文摘引用与每日 Todo。

## 下一步

工具已经足够轻量，接下来最重要的是保持持续更新的节奏。日常新增各类记录的模板整理在[记录模板](/guide/)里，方便随时复制使用。
