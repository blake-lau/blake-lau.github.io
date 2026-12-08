(function () {
  "use strict";

  /* --------------------------------------------------------------------------
   * 1. Two-state Color Scheme Toggle (per Modern Web Guidance dark-mode-toggle)
   * -------------------------------------------------------------------------- */
  var colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  var themeToggleBtn = document.getElementById("theme-toggle");
  var darkMedia = window.matchMedia("(prefers-color-scheme: dark)");

  function getSystemScheme() {
    return darkMedia.matches ? "dark" : "light";
  }

  function getStoredScheme() {
    try {
      var val = localStorage.getItem("color-scheme");
      return val === "light" || val === "dark" ? val : null;
    } catch (e) {
      return null;
    }
  }

  function applySchemeMeta(stored) {
    if (!colorSchemeMeta) return;
    colorSchemeMeta.content = stored ? stored : "light dark";
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      var stored = getStoredScheme();
      var system = getSystemScheme();
      var currentRendered = stored || system;
      var target = currentRendered === "dark" ? "light" : "dark";

      if (target === system) {
        try {
          localStorage.removeItem("color-scheme");
        } catch (e) {}
        applySchemeMeta(null);
      } else {
        try {
          localStorage.setItem("color-scheme", target);
        } catch (e) {}
        applySchemeMeta(target);
      }
    });
  }

  window.addEventListener("storage", function (event) {
    if (event.key === "color-scheme") {
      applySchemeMeta(event.newValue === "light" || event.newValue === "dark" ? event.newValue : null);
    }
  });

  /* --------------------------------------------------------------------------
   * 2. Mobile Navigation Drawer Toggle
   * -------------------------------------------------------------------------- */
  var navToggle = document.getElementById("mobile-nav-toggle");
  var primaryNav = document.getElementById("primary-nav");
  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  /* --------------------------------------------------------------------------
   * 3. Native <dialog closedby="any"> Lightbox + Safari Light-Dismiss Fallback
   * -------------------------------------------------------------------------- */
  var lightbox = document.getElementById("image-lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "图片放大预览";
    if (lightboxCaption) {
      lightboxCaption.textContent = caption || "图片预览";
    }
    lightbox.showModal();
  }

  if (lightbox) {
    // Mandatory fallback for browsers without native dialog closedby support (e.g. Safari)
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      lightbox.addEventListener("click", function (event) {
        if (event.target !== lightbox) return;
        var rect = lightbox.getBoundingClientRect();
        var inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) {
          lightbox.close();
        }
      });
    }

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest(".lightbox-trigger");
      if (trigger) {
        openLightbox(trigger.dataset.lightboxSrc, trigger.dataset.lightboxCaption);
        return;
      }
      var proseImg = event.target.closest(".prose img");
      if (proseImg && !proseImg.closest(".lightbox-trigger")) {
        openLightbox(proseImg.currentSrc || proseImg.src, proseImg.alt);
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 4. Full-Site Client-Side Search (Posts + Thoughts + Clips + Todo, IME-safe)
   * -------------------------------------------------------------------------- */
  var searchForm = document.getElementById("site-search-form");
  var searchInput = document.getElementById("site-search-input");
  var searchResults = document.getElementById("site-search-results");
  var searchIndexCache = null;

  function loadSearchIndex() {
    if (searchIndexCache) return Promise.resolve(searchIndexCache);
    if (!searchInput || !searchInput.dataset.indexUrl) return Promise.resolve([]);
    return fetch(searchInput.dataset.indexUrl)
      .then(function (res) {
        return res.ok ? res.json() : [];
      })
      .then(function (data) {
        searchIndexCache = Array.isArray(data) ? data : [];
        return searchIndexCache;
      })
      .catch(function () {
        return [];
      });
  }

  function renderSearchResults(query) {
    if (!searchResults) return;
    var trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      searchResults.innerHTML = "";
      searchResults.hidden = true;
      return;
    }

    var terms = trimmed.split(/\s+/).filter(Boolean);
    loadSearchIndex().then(function (items) {
      var matches = items.filter(function (item) {
        var haystack = [item.title, item.tags, item.snippet, item.type, item.date]
          .join(" ")
          .toLowerCase();
        return terms.every(function (t) {
          return haystack.indexOf(t) !== -1;
        });
      });

      searchResults.innerHTML = "";
      searchResults.hidden = false;

      if (matches.length === 0) {
        var empty = document.createElement("p");
        empty.className = "search-empty";
        empty.textContent = "未找到与「" + query.trim() + "」相关的内容";
        searchResults.appendChild(empty);
        return;
      }

      matches.slice(0, 12).forEach(function (item) {
        var link = document.createElement("a");
        link.className = "search-result-item";
        link.href = item.url;

        var head = document.createElement("div");
        head.className = "search-result-head";

        var badge = document.createElement("span");
        badge.className = "search-type-tag";
        badge.textContent = item.type;

        var title = document.createElement("span");
        title.textContent = item.title;

        head.appendChild(badge);
        head.appendChild(title);
        link.appendChild(head);

        if (item.snippet) {
          var snip = document.createElement("div");
          snip.className = "search-result-snippet";
          snip.textContent = (item.date ? item.date + " · " : "") + item.snippet;
          link.appendChild(snip);
        }

        searchResults.appendChild(link);
      });
    });
  }

  if (searchInput && searchForm) {
    searchInput.addEventListener("focus", function () {
      loadSearchIndex();
    }, { once: true });

    searchInput.addEventListener("input", function () {
      renderSearchResults(searchInput.value);
    });

    searchInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        if (event.isComposing || event.keyCode === 229) return;
        renderSearchResults(searchInput.value);
      }
    });

    searchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      renderSearchResults(searchInput.value);
    });
  }

  /* --------------------------------------------------------------------------
   * 5. Automatic Article Table of Contents + Code Block Accessibility/Copy
   * -------------------------------------------------------------------------- */
  var articleProse = document.getElementById("article-prose");
  var tocBox = document.getElementById("post-toc-box");
  var tocNav = document.getElementById("post-toc-nav");

  if (articleProse && tocBox && tocNav) {
    var headings = articleProse.querySelectorAll("h2, h3");
    if (headings.length >= 2) {
      var list = document.createElement("ul");
      headings.forEach(function (h, idx) {
        if (!h.id) {
          h.id = "section-" + (idx + 1);
        }
        var li = document.createElement("li");
        li.className = h.tagName === "H3" ? "toc-h3" : "toc-h2";
        var a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        list.appendChild(li);
      });
      tocNav.appendChild(list);
      tocBox.hidden = false;
    }
  }

  document.querySelectorAll(".prose pre").forEach(function (pre, idx) {
    pre.setAttribute("tabindex", "0");
    pre.setAttribute("role", "region");
    pre.setAttribute("aria-label", "代码块 " + (idx + 1));

    var code = pre.querySelector("code");
    if (!code || !navigator.clipboard) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "code-copy-btn";
    btn.textContent = "复制";
    btn.addEventListener("click", function () {
      navigator.clipboard.writeText(code.innerText).then(function () {
        btn.textContent = "已复制";
        setTimeout(function () {
          btn.textContent = "复制";
        }, 1600);
      });
    });
    pre.appendChild(btn);
  });

  /* --------------------------------------------------------------------------
   * 6. Archive Page Category & Tag Filter (supports ?category=... & ?tag=...)
   * -------------------------------------------------------------------------- */
  var archiveList = document.getElementById("archive-list");
  if (archiveList) {
    var archiveRows = Array.from(archiveList.querySelectorAll(".archive-row"));
    var yearGroups = Array.from(archiveList.querySelectorAll(".archive-year-group"));
    var filterButtons = Array.from(document.querySelectorAll(".archive-filter-panel .filter-tab"));
    var archiveStatus = document.getElementById("archive-filter-status");

    function applyArchiveFilter(type, value) {
      var visibleCount = 0;
      archiveRows.forEach(function (row) {
        var cats = (row.dataset.categories || "").split("|").filter(Boolean);
        var tags = (row.dataset.tags || "").split("|").filter(Boolean);
        var match =
          type === "all" ||
          (type === "category" && cats.indexOf(value) !== -1) ||
          (type === "tag" && tags.indexOf(value) !== -1);
        row.hidden = !match;
        if (match) visibleCount += 1;
      });

      yearGroups.forEach(function (group) {
        var hasVisible = Array.from(group.querySelectorAll(".archive-row")).some(function (r) {
          return !r.hidden;
        });
        group.hidden = !hasVisible;
      });

      filterButtons.forEach(function (btn) {
        var active = btn.dataset.filterType === type && btn.dataset.filterValue === value;
        btn.classList.toggle("is-active", active);
      });

      if (archiveStatus) {
        if (type === "all") {
          archiveStatus.hidden = true;
        } else {
          archiveStatus.hidden = false;
          var label = type === "category" ? "分类「" + value + "」" : "标签 #" + value;
          archiveStatus.textContent = "当前筛选：" + label + "，共 " + visibleCount + " 篇文章";
        }
      }
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyArchiveFilter(btn.dataset.filterType, btn.dataset.filterValue);
      });
    });

    var params = new URLSearchParams(window.location.search);
    if (params.get("category")) {
      applyArchiveFilter("category", params.get("category"));
    } else if (params.get("tag")) {
      applyArchiveFilter("tag", params.get("tag"));
    }
  }

  /* --------------------------------------------------------------------------
   * 7. Clips Page Multi-Facet Filter + Quick YAML/Liquid Generator
   * -------------------------------------------------------------------------- */
  var clipsStream = document.getElementById("clips-stream");
  if (clipsStream) {
    var clipCards = Array.from(clipsStream.querySelectorAll(".clip-item"));
    var sourceBtns = Array.from(document.querySelectorAll("[data-clip-source]"));
    var ownerBtns = Array.from(document.querySelectorAll("[data-clip-owner]"));
    var clipEmpty = document.getElementById("clips-empty");
    var activeSource = "all";
    var activeOwner = "all";

    function filterClips() {
      var visible = 0;
      clipCards.forEach(function (card) {
        var matchSource = activeSource === "all" || card.dataset.source === activeSource;
        var matchOwner = activeOwner === "all" || card.dataset.ownership === activeOwner;
        var show = matchSource && matchOwner;
        card.parentElement.hidden = !show;
        if (show) visible += 1;
      });
      if (clipEmpty) clipEmpty.hidden = visible > 0;
    }

    sourceBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeSource = btn.dataset.clipSource;
        sourceBtns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        filterClips();
      });
    });

    ownerBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeOwner = btn.dataset.clipOwner;
        ownerBtns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        filterClips();
      });
    });

    filterClips();
  }

  /* --------------------------------------------------------------------------
   * 8. Thoughts Page Tag Filter
   * -------------------------------------------------------------------------- */
  var thoughtsStream = document.getElementById("thoughts-stream");
  if (thoughtsStream) {
    var thoughtCards = Array.from(thoughtsStream.querySelectorAll(".thought-item"));
    var thoughtTagBtns = Array.from(document.querySelectorAll("[data-thought-tag]"));
    var thoughtEmpty = document.getElementById("thoughts-empty");
    var activeThoughtTag = "all";

    function filterThoughts() {
      var visible = 0;
      thoughtCards.forEach(function (card) {
        var tags = (card.dataset.tags || "").split("|").filter(Boolean);
        var matchTag = activeThoughtTag === "all" || tags.indexOf(activeThoughtTag) !== -1;
        card.hidden = !matchTag;
        if (matchTag) visible += 1;
      });
      if (thoughtEmpty) thoughtEmpty.hidden = visible > 0;
    }

    thoughtTagBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeThoughtTag = btn.dataset.thoughtTag;
        thoughtTagBtns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        filterThoughts();
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 9. Daily Todo Filter + Local Draft & YAML Copy Helper (IME-safe)
   * -------------------------------------------------------------------------- */
  var todoTimeline = document.getElementById("todo-timeline");
  if (todoTimeline) {
    var todoFilterBtns = Array.from(document.querySelectorAll("[data-todo-filter]"));
    var todoDayCards = Array.from(todoTimeline.querySelectorAll(".todo-day-block"));

    todoFilterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mode = btn.dataset.todoFilter;
        todoFilterBtns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });

        todoDayCards.forEach(function (card) {
          var rows = Array.from(card.querySelectorAll(".todo-item-row"));
          var visibleRows = 0;
          rows.forEach(function (row) {
            var done = row.dataset.done === "true";
            var tag = row.dataset.tag || "";
            var show =
              mode === "all" ||
              (mode === "pending" && !done) ||
              (mode === "done" && done) ||
              tag === mode;
            row.hidden = !show;
            if (show) visibleRows += 1;
          });
          card.hidden = visibleRows === 0;
        });
      });
    });

    // Local Todo Draft Builder (persists in localStorage & exports YAML for _data/todos.yml)
    var draftForm = document.getElementById("todo-draft-form");
    var draftFocus = document.getElementById("draft-focus");
    var draftInput = document.getElementById("draft-item-input");
    var draftTag = document.getElementById("draft-item-tag");
    var draftList = document.getElementById("todo-draft-list");
    var draftYaml = document.getElementById("todo-draft-yaml");
    var draftCopyBtn = document.getElementById("todo-draft-copy");
    var draftClearBtn = document.getElementById("todo-draft-clear");
    var DRAFT_KEY = "blake_blog_todo_draft_v1";

    if (draftForm && draftList && draftYaml) {
      var todayStr = new Date().toISOString().slice(0, 10);
      var draftState = { date: todayStr, focus: "", items: [] };
      try {
        var savedDraft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
        if (savedDraft && Array.isArray(savedDraft.items)) {
          draftState = savedDraft;
          draftState.date = todayStr;
        }
      } catch (e) {}

      if (draftFocus) draftFocus.value = draftState.focus || "";

      function saveDraft() {
        try {
          localStorage.setItem(DRAFT_KEY, JSON.stringify(draftState));
        } catch (e) {}
      }

      function escapeYaml(str) {
        return String(str || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      }

      function renderDraft() {
        draftList.innerHTML = "";
        draftState.items.forEach(function (item, index) {
          var li = document.createElement("li");
          var label = document.createElement("label");
          var cb = document.createElement("input");
          cb.type = "checkbox";
          cb.checked = !!item.done;
          cb.addEventListener("change", function () {
            draftState.items[index].done = cb.checked;
            saveDraft();
            renderDraft();
          });
          var span = document.createElement("span");
          span.textContent = (item.tag ? "[" + item.tag + "] " : "") + item.text;
          label.appendChild(cb);
          label.appendChild(span);

          var del = document.createElement("button");
          del.type = "button";
          del.className = "btn";
          del.textContent = "删除";
          del.addEventListener("click", function () {
            draftState.items.splice(index, 1);
            saveDraft();
            renderDraft();
          });

          li.appendChild(label);
          li.appendChild(del);
          draftList.appendChild(li);
        });

        var lines = [
          '- date: "' + draftState.date + '"',
          '  focus: "' + escapeYaml(draftState.focus || "今日核心主线") + '"',
          "  items:"
        ];
        if (draftState.items.length === 0) {
          lines.push('    - text: "在上方输入框添加今日任务"');
          lines.push("      done: false");
          lines.push('      tag: "日常"');
        } else {
          draftState.items.forEach(function (it) {
            lines.push('    - text: "' + escapeYaml(it.text) + '"');
            lines.push("      done: " + (it.done ? "true" : "false"));
            if (it.tag) lines.push('      tag: "' + escapeYaml(it.tag) + '"');
          });
        }
        lines.push('  summary: ""');
        draftYaml.textContent = lines.join("\n");
      }

      if (draftFocus) {
        draftFocus.addEventListener("input", function () {
          draftState.focus = draftFocus.value;
          saveDraft();
          renderDraft();
        });
      }

      if (draftInput) {
        draftInput.addEventListener("keydown", function (event) {
          if (event.key === "Enter") {
            event.preventDefault();
            if (event.isComposing || event.keyCode === 229) return;
            draftForm.requestSubmit();
          }
        });
      }

      draftForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var text = draftInput ? draftInput.value.trim() : "";
        if (!text) return;
        draftState.items.push({
          text: text,
          done: false,
          tag: draftTag ? draftTag.value.trim() : ""
        });
        draftInput.value = "";
        saveDraft();
        renderDraft();
      });

      if (draftCopyBtn && navigator.clipboard) {
        draftCopyBtn.addEventListener("click", function () {
          navigator.clipboard.writeText(draftYaml.textContent).then(function () {
            draftCopyBtn.textContent = "已复制 YAML，去粘贴到 _data/todos.yml";
            setTimeout(function () {
              draftCopyBtn.textContent = "复制为 YAML";
            }, 2200);
          });
        });
      }

      if (draftClearBtn) {
        draftClearBtn.addEventListener("click", function () {
          draftState.items = [];
          draftState.focus = "";
          if (draftFocus) draftFocus.value = "";
          saveDraft();
          renderDraft();
        });
      }

      renderDraft();
    }
  }

  /* --------------------------------------------------------------------------
   * 10. Clips Quick YAML / Post Snippet Generator
   * -------------------------------------------------------------------------- */
  var clipGenForm = document.getElementById("clip-gen-form");
  var clipGenOut = document.getElementById("clip-gen-output");
  var clipGenCopy = document.getElementById("clip-gen-copy");
  if (clipGenForm && clipGenOut) {
    function updateClipSnippet() {
      var fd = new FormData(clipGenForm);
      var source = fd.get("source") || "zhihu";
      var ownership = fd.get("ownership") || "other";
      var author = String(fd.get("author") || "").trim() || "作者名";
      var title = String(fd.get("title") || "").trim() || "文章或截图标题";
      var url = String(fd.get("url") || "").trim();
      var image = String(fd.get("image") || "").trim();
      var excerpt = String(fd.get("excerpt") || "").trim() || "摘录核心观点...";
      var comment = String(fd.get("comment") || "").trim() || "写下我自己的批注或延伸思考...";
      var today = new Date().toISOString().slice(0, 10);
      var esc = function (s) { return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"'); };

      var lines = [
        '- date: "' + today + '"',
        '  source: "' + source + '"',
        '  ownership: "' + ownership + '"',
        '  author: "' + esc(author) + '"',
        '  title: "' + esc(title) + '"'
      ];
      if (url) lines.push('  url: "' + esc(url) + '"');
      if (image) lines.push('  image: "' + esc(image) + '"');
      lines.push('  excerpt: "' + esc(excerpt) + '"');
      lines.push('  comment: "' + esc(comment) + '"');
      lines.push('  tags: ["摘录"]');
      clipGenOut.textContent = lines.join("\n");
    }

    clipGenForm.addEventListener("input", updateClipSnippet);
    clipGenForm.addEventListener("change", updateClipSnippet);
    updateClipSnippet();

    if (clipGenCopy && navigator.clipboard) {
      clipGenCopy.addEventListener("click", function () {
        navigator.clipboard.writeText(clipGenOut.textContent).then(function () {
          clipGenCopy.textContent = "已复制 YAML，粘贴到 _data/clips.yml 顶部即可";
          setTimeout(function () {
            clipGenCopy.textContent = "复制 YAML 片段";
          }, 2200);
        });
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 11. Back to Top + KaTeX Auto-Render Init
   * -------------------------------------------------------------------------- */
  var backToTop = document.getElementById("back-to-top");
  if (backToTop) {
    window.addEventListener("scroll", function () {
      backToTop.hidden = window.scrollY < 420;
    }, { passive: true });
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  window.addEventListener("load", function () {
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true }
        ],
        throwOnError: false
      });
    }
  });
})();
