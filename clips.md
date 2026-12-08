---
layout: page
title: 文摘引用
subtitle: "收纳来自自己或他人的知乎、小红书、公众号文章与微信截图，点击截图可放大查看。"
permalink: /clips/
raw_layout: true
---
{% assign clips = site.data.clips %}

<div class="toolbar-row">
  <div class="filter-tabs" role="group" aria-label="按来源筛选">
    <button type="button" class="filter-tab is-active" data-clip-source="all">全部</button>
    <button type="button" class="filter-tab" data-clip-source="zhihu">知乎</button>
    <button type="button" class="filter-tab" data-clip-source="xiaohongshu">小红书</button>
    <button type="button" class="filter-tab" data-clip-source="wechat">微信 / 截图</button>
    <button type="button" class="filter-tab" data-clip-source="blog">网页</button>
    <button type="button" class="filter-tab" data-clip-source="paper">论文 / 书摘</button>
  </div>

  <div class="filter-tabs" role="group" aria-label="按归属筛选">
    <button type="button" class="filter-tab is-active" data-clip-owner="all">全部来源</button>
    <button type="button" class="filter-tab" data-clip-owner="self">仅看本人</button>
  </div>
</div>

<div class="clips-stream" id="clips-stream">
  {% for clip in clips %}
  <div id="clip-{{ forloop.index }}">
    {% include quote_card.html
      source=clip.source
      ownership=clip.ownership
      author=clip.author
      date=clip.date
      title=clip.title
      url=clip.url
      excerpt=clip.excerpt
      image=clip.image
      images=clip.images
      caption=clip.caption
      comment=clip.comment
      tags=clip.tags
    %}
  </div>
  {% endfor %}
</div>

<p id="clips-empty" class="empty-state" hidden>当前筛选条件下暂无文摘。</p>

<details class="helper-drawer">
  <summary>+ 新增一条文摘 / 截图引用（生成 YAML 片段）</summary>
  <div class="helper-body">
    <p class="helper-hint">截图文件放到 <code>assets/img/clips/</code> 目录后填相对路径（如 <code>/assets/img/clips/chat.png</code>），生成后粘贴到 <code>_data/clips.yml</code> 顶部。</p>
    <form id="clip-gen-form" class="helper-form">
      <div class="helper-grid">
        <div class="helper-field">
          <label for="cg-source">来源平台</label>
          <select id="cg-source" name="source" class="select-input">
            <option value="zhihu">知乎</option>
            <option value="xiaohongshu">小红书</option>
            <option value="wechat">微信公众号</option>
            <option value="wechat_screenshot">微信截图</option>
            <option value="blog">网页 / 博客</option>
            <option value="paper">论文 / 书籍</option>
          </select>
        </div>
        <div class="helper-field">
          <label for="cg-ownership">归属</label>
          <select id="cg-ownership" name="ownership" class="select-input">
            <option value="other">引用他人</option>
            <option value="self">本人原创 / 同步</option>
          </select>
        </div>
        <div class="helper-field">
          <label for="cg-author">作者 / 备注</label>
          <input id="cg-author" name="author" type="text" class="text-input" placeholder="作者名或群聊来源">
        </div>
      </div>
      <div class="helper-grid">
        <div class="helper-field">
          <label for="cg-title">标题</label>
          <input id="cg-title" name="title" type="text" class="text-input" placeholder="文章标题或截图主题">
        </div>
        <div class="helper-field">
          <label for="cg-url">原文链接（可选）</label>
          <input id="cg-url" name="url" type="url" class="text-input" placeholder="https://...">
        </div>
        <div class="helper-field">
          <label for="cg-image">截图路径（可选）</label>
          <input id="cg-image" name="image" type="text" class="text-input" placeholder="/assets/img/clips/example.png">
        </div>
      </div>
      <div class="helper-field">
        <label for="cg-excerpt">原文摘录</label>
        <textarea id="cg-excerpt" name="excerpt" rows="2" class="text-area" placeholder="摘录核心观点…"></textarea>
      </div>
      <div class="helper-field">
        <label for="cg-comment">批注</label>
        <textarea id="cg-comment" name="comment" rows="2" class="text-area" placeholder="写下自己的想法…"></textarea>
      </div>
    </form>
    <pre id="clip-gen-output" class="helper-output"></pre>
    <div class="helper-actions">
      <button type="button" id="clip-gen-copy" class="btn btn-primary">复制 YAML 片段</button>
    </div>
  </div>
</details>
