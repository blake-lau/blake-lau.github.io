---
layout: page
title: 思考碎片
subtitle: "随手记下的想法、读书感悟与阶段性复盘。"
permalink: /thoughts/
raw_layout: true
---
{% assign thoughts = site.data.thoughts %}
{% assign all_tags_str = "" %}
{% for item in thoughts %}
  {% for t in item.tags %}
    {% assign tag_marker = "|" | append: t | append: "|" %}
    {% unless all_tags_str contains tag_marker %}
      {% assign all_tags_str = all_tags_str | append: tag_marker %}
    {% endunless %}
  {% endfor %}
{% endfor %}

<div class="toolbar-row">
  <div class="filter-tabs" role="group" aria-label="按标签筛选思考">
    <button type="button" class="filter-tab is-active" data-thought-tag="all">全部</button>
    {% assign unique_tags = all_tags_str | split: "|" %}
    {% for t in unique_tags %}
      {% if t != "" %}
      <button type="button" class="filter-tab" data-thought-tag="{{ t | escape }}">{{ t }}</button>
      {% endif %}
    {% endfor %}
  </div>
  <span class="toolbar-meta">共 {{ thoughts.size }} 条</span>
</div>

<div class="thoughts-stream" id="thoughts-stream">
  {% for item in thoughts %}
  <article
    class="thought-item"
    id="thought-{{ forloop.index }}"
    data-tags="{{ item.tags | join: '|' | escape }}"
  >
    <header class="thought-meta">
      <time datetime="{{ item.date }}">{{ item.date }}{% if item.time %} {{ item.time }}{% endif %}</time>
      {% if item.tags.size > 0 %}
      <span aria-hidden="true">·</span>
      <span>{{ item.tags | join: " / " }}</span>
      {% endif %}
    </header>

    <div class="thought-body">
      {{ item.content | markdownify }}
    </div>

    {% if item.image and item.image != "" %}
    {% assign img_alt = item.caption | default: "思考配图" %}
    <figure class="clip-figure clip-figure-single">
      <button type="button" class="lightbox-trigger" data-lightbox-src="{{ item.image | relative_url }}" data-lightbox-caption="{{ img_alt | escape }}" aria-label="点击放大查看：{{ img_alt | escape }}">
        <img src="{{ item.image | relative_url }}" alt="{{ img_alt | escape }}" loading="lazy">
      </button>
      {% if item.caption %}<figcaption>{{ item.caption }}</figcaption>{% endif %}
    </figure>
    {% endif %}

    {% if item.ref_title %}
    <p class="thought-ref">
      相关：
      {% if item.ref_url and item.ref_url != "" %}
      <a href="{{ item.ref_url }}" target="_blank" rel="noopener noreferrer">{{ item.ref_title }} ↗</a>
      {% else %}
      <span>{{ item.ref_title }}</span>
      {% endif %}
    </p>
    {% endif %}
  </article>
  {% endfor %}
</div>

<p id="thoughts-empty" class="empty-state" hidden>暂无匹配的思考记录。</p>
