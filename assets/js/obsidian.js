/* ==========================================================================
   雲理茶山 · Obsidian 交互层
   滚动进度 / 首页跑马灯 / 全屏菜单预览 / 卡片指针高光 / 章节进入
   全部是可降级的渐进增强：JS 不跑，页面仍然完整可读。
   ========================================================================== */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- 1. 顶部滚动进度 ---------- */
  var bar = document.createElement("div");
  bar.className = "obs-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var ticking = false;
  var syncProgress = function () {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    ticking = false;
  };
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(syncProgress);
    }
  }, { passive: true });
  window.addEventListener("resize", syncProgress, { passive: true });
  syncProgress();

  /* ---------- 2. 首页：产品名跑马灯 ---------- */
  var hero = $(".hero");
  if (hero && !reduce) {
    var products = (window.YL_CONFIG && window.YL_CONFIG.products) || [];
    var names = products.map(function (p) { return p.name; }).filter(Boolean);
    var picks = ["冰岛老寨", "白茶园", "薄荷塘", "老班章", "小荒田", "昔归龙团", "景迈山", "麻黑", "弯弓", "蓝靛塘", "白水河"];
    var list = picks.filter(function (n) {
      return names.some(function (m) { return m.indexOf(n) !== -1; });
    });
    if (list.length < 6) list = names.slice(0, 12);
    if (list.length) {
      var ticker = document.createElement("div");
      ticker.className = "obs-ticker";
      ticker.setAttribute("aria-hidden", "true");
      var html = list.map(function (n) {
        return '<span>' + n + '</span><i></i>';
      }).join("");
      ticker.innerHTML = '<div class="obs-ticker__track">' + html + html + "</div>";
      hero.insertAdjacentElement("afterend", ticker);
    }
  }

  /* ---------- 3. 全屏菜单：悬浮换图 ---------- */
  var menu = $(".menu");
  if (menu) {
    var listEl = $(".menu__list", menu);
    if (listEl) {
      var preview = document.createElement("div");
      preview.className = "menu__preview";
      preview.setAttribute("aria-hidden", "true");
      preview.innerHTML = '<img alt="">';
      menu.insertBefore(preview, listEl);
      var previewImg = $("img", preview);
      var map = {
        "index.html": "assets/img/products/bingdao-laozhai.webp",
        "story.html": "assets/img/products/bai-cha-yuan.webp",
        "tea.html": "assets/img/products/xiao-huang-tian.webp",
        "space.html": "assets/img/team-duoduo.jpg",
        "journal.html": "assets/img/products/bai-cha-yuan.webp",
        "about.html": "assets/img/team-duoduo.jpg"
      };
      var current = "";
      var swap = function (href) {
        var key = (href || "").split("#")[0].split("/").pop();
        var src = map[key] || map["index.html"];
        if (!src || src === current) return;
        current = src;
        previewImg.classList.add("is-swapping");
        window.setTimeout(function () {
          previewImg.src = src;
          window.setTimeout(function () { previewImg.classList.remove("is-swapping"); }, 30);
        }, 130);
      };
      previewImg.src = map["index.html"];
      current = map["index.html"];
      $$(".menu__list a", menu).forEach(function (a) {
        a.addEventListener("mouseenter", function () { swap(a.getAttribute("href")); });
        a.addEventListener("focus", function () { swap(a.getAttribute("href")); });
      });
    }
  }

  /* ---------- 4. 卡片指针高光 ---------- */
  if (!reduce) {
    var shine = $$(".p-card, .p-feature, .tenet, .post-feature, .poster, .space__media, .modal__panel, .news__item, .partner, .origin__map");
    shine.forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = ((e.clientX - r.left) / r.width) * 100;
        var y = ((e.clientY - r.top) / r.height) * 100;
        el.style.setProperty("--mx", x.toFixed(1) + "%");
        el.style.setProperty("--my", y.toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", function () {
        el.style.removeProperty("--mx");
        el.style.removeProperty("--my");
      });
    });
  }

  /* ---------- 5. 章节进入 ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    var wraps = $$(".section > .wrap");
    if (wraps.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      wraps.forEach(function (el, i) {
        // 首屏附近的内容不隐藏，避免闪一下
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9) return;
        el.classList.add("obs-init");
        io.observe(el);
      });
    }
  }
})();
