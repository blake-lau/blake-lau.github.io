---
layout: page
title: 每日 Todo
subtitle: "按天记录重点与待办事项。"
permalink: /todo/
raw_layout: true
---
{% assign todos = site.data.todos %}
{% assign total_days = todos | size %}
{% assign total_items = 0 %}
{% assign done_items = 0 %}

{% for day in todos %}
  {% for it in day.items %}
    {% assign total_items = total_items | plus: 1 %}
    {% if it.done %}{% assign done_items = done_items | plus: 1 %}{% endif %}
  {% endfor %}
{% endfor %}

<div class="toolbar-row">
  <div class="filter-tabs" role="group" aria-label="任务状态筛选">
    <button type="button" class="filter-tab is-active" data-todo-filter="all">全部</button>
    <button type="button" class="filter-tab" data-todo-filter="pending">未完成</button>
    <button type="button" class="filter-tab" data-todo-filter="done">已完成</button>
  </div>
  <span class="toolbar-meta">共 {{ total_days }} 天 · 已完成 {{ done_items }} / {{ total_items }}</span>
</div>

<div class="todo-timeline" id="todo-timeline">
  {% for day in todos %}
  {% assign d_total = day.items | size %}
  {% assign d_done = 0 %}
  {% for it in day.items %}{% if it.done %}{% assign d_done = d_done | plus: 1 %}{% endif %}{% endfor %}
  <article class="todo-day-block" id="todo-{{ day.date }}">
    <header class="todo-day-head">
      <h2 class="todo-day-date">{{ day.date }}</h2>
      <span class="todo-day-ratio">{{ d_done }} / {{ d_total }}</span>
    </header>

    {% if day.focus %}
    <p class="todo-day-focus">{{ day.focus }}</p>
    {% endif %}

    <progress value="{{ d_done }}" max="{{ d_total }}" aria-label="{{ day.date }} 任务进度"></progress>

    <ul class="todo-items-list">
      {% for item in day.items %}
      <li
        class="todo-item-row{% if item.done %} is-done{% endif %}"
        data-done="{% if item.done %}true{% else %}false{% endif %}"
        data-tag="{{ item.tag | escape }}"
      >
        <span class="todo-item-state" aria-label="{% if item.done %}已完成{% else %}未完成{% endif %}">{% if item.done %}✓{% else %}○{% endif %}</span>
        <span class="todo-item-text">{{ item.text }}</span>
        {% if item.tag %}
        <span class="todo-item-tag">{{ item.tag }}</span>
        {% endif %}
      </li>
      {% endfor %}
    </ul>

    {% if day.summary and day.summary != "" %}
    <p class="todo-day-summary">小结：{{ day.summary }}</p>
    {% endif %}
  </article>
  {% endfor %}
</div>

<details class="helper-drawer">
  <summary>+ 记录今日 Todo（生成 YAML 片段）</summary>
  <div class="helper-body">
    <p class="helper-hint">在这里勾选并整理今天的待办（暂存本地浏览器），完成后复制到仓库 <code>_data/todos.yml</code> 顶部即可发布。</p>
    <div class="helper-field">
      <label for="draft-focus">今日重点</label>
      <input type="text" id="draft-focus" class="text-input" placeholder="今天最想推进的一件事">
    </div>
    <form id="todo-draft-form" class="helper-grid">
      <div class="helper-field">
        <label for="draft-item-input">事项内容</label>
        <input type="text" id="draft-item-input" class="text-input" placeholder="输入待办并回车添加">
      </div>
      <div class="helper-field">
        <label for="draft-item-tag">分类（可选）</label>
        <input type="text" id="draft-item-tag" class="text-input" placeholder="学习 / 工作 / 阅读 / 生活">
      </div>
      <div class="helper-field helper-field-end">
        <button type="submit" class="btn btn-primary">添加</button>
      </div>
    </form>
    <ul id="todo-draft-list" class="draft-list"></ul>
    <pre id="todo-draft-yaml" class="helper-output"></pre>
    <div class="helper-actions">
      <button type="button" id="todo-draft-copy" class="btn btn-primary">复制为 YAML</button>
      <button type="button" id="todo-draft-clear" class="btn">清空</button>
    </div>
  </div>
</details>
