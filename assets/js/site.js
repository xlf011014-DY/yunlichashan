/* 雲理茶山 · 站点脚本
   1) 等高线山雾  2) 导航与移动菜单  3) 内容淡入
   4) 到店信息注入  5) 线上渠道弹层  6) 茶品详情
   —— 无依赖，直接以文件方式打开也能工作。 */
(function () {
  "use strict";

  var CONFIG = window.YL_CONFIG || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initMenu();
    initTheme();
    initHeroVideo();
    initContours();
    hydrate();
    initSocial();
    initChannels();
    initProducts();
    initOriginAccordion();
    initCopy();
    initVideo();
    initGalleryLightbox();
    initFilters();
    ready();
  });

  function initTheme() {
    var host = document.querySelector("[data-pixel-theme-toggle]");
    if (!host) return;
    /* 开关是 PixelToggle；页面主题转场（墨汁，WebGL2 不可用时退回湖面波涛）由 LeiBoxTheme.turn 负责 */
    window.__YL_THEME_DELEGATED = true;
    var root = document.documentElement;
    var meta = document.querySelector('meta[name="theme-color"]');
    var toggle = null;
    var turning = false;
    var current = function () {
      return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    };
    var sync = function () {
      var dark = current() === "dark";
      if (meta) meta.setAttribute("content", dark ? "#050c08" : "#f3eee3");
    };
    var apply = function (next) {
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("yl-theme", next);
      } catch (e) {}
      sync();
      if (toggle) toggle.sync();
      window.dispatchEvent(new Event("yl:theme"));
    };
    var toggleTo = function (next) {
      var now = current();
      if (next === now) return;
      if (turning) {
        if (toggle) toggle.setChecked(now === "light");
        return;
      }
      if (!reduceMotion && window.LeiBoxTheme && typeof window.LeiBoxTheme.turn === "function") {
        turning = true;
        var timing = window.LeiBoxTheme.timing || {};
        var run = timing.run || 2700;
        window.setTimeout(function () { turning = false; }, run + 300);
        window.LeiBoxTheme.turn(next, host, function () { apply(next); });
      } else {
        apply(next);
      }
    };
    if (window.YLPixelTheme && typeof window.YLPixelTheme.mount === "function") {
      toggle = window.YLPixelTheme.mount(host, {
        checked: current() === "light",
        onChange: function (checked) { toggleTo(checked ? "light" : "dark"); }
      });
    }
    sync();
  }

  function ready() {
    var done = function () { document.documentElement.classList.add("is-ready"); };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(done);
      setTimeout(done, 700);
    } else {
      requestAnimationFrame(done);
    }
  }

  /* ---------------- 1. 等高线 ---------------- */
  function field(x, y) {
    // 坐标轻微扰动 + 多峰叠加 + 低频起伏，得到像山地等高线的走向
    var wx = x + 0.045 * Math.sin(y * 4.2) + 0.02 * Math.cos(y * 8.6 + 1.2);
    var wy = y + 0.035 * Math.sin(x * 3.8 + 0.6) + 0.018 * Math.cos(x * 9.4);
    function g(cx, cy, sx, sy) {
      var dx = (wx - cx) / sx;
      var dy = (wy - cy) / sy;
      return Math.exp(-(dx * dx + dy * dy));
    }
    var v =
      g(0.74, 0.56, 0.4, 0.52) * 1 +
      g(0.46, 0.8, 0.3, 0.3) * 0.55 +
      g(0.98, 0.3, 0.3, 0.36) * 0.42 +
      g(0.58, 0.26, 0.22, 0.2) * 0.3 +
      0.05 * (Math.sin(wx * 5.4 + wy * 2.2) + Math.cos(wy * 4.6 - wx * 2.8));
    return v / 2.4;
  }

  function contourPaths(w, h, cols, rows) {
    var vals = new Float32Array((cols + 1) * (rows + 1));
    var i, j, k;
    for (j = 0; j <= rows; j++) {
      for (i = 0; i <= cols; i++) {
        vals[j * (cols + 1) + i] = field(i / cols, j / rows);
      }
    }
    var levels = [];
    for (k = 0.08; k < 0.96; k += 0.052) levels.push(k);

    var cw = w / cols;
    var ch = h / rows;
    var out = [];
    for (k = 0; k < levels.length; k++) {
      var L = levels[k];
      var d = "";
      for (j = 0; j < rows; j++) {
        for (i = 0; i < cols; i++) {
          var x0 = i * cw,
            y0 = j * ch,
            x1 = x0 + cw,
            y1 = y0 + ch;
          var v00 = vals[j * (cols + 1) + i];
          var v10 = vals[j * (cols + 1) + i + 1];
          var v11 = vals[(j + 1) * (cols + 1) + i + 1];
          var v01 = vals[(j + 1) * (cols + 1) + i];
          var pts = [];
          if (v00 < L !== v10 < L) pts.push([x0 + ((L - v00) / (v10 - v00)) * cw, y0]);
          if (v10 < L !== v11 < L) pts.push([x1, y0 + ((L - v10) / (v11 - v10)) * ch]);
          if (v11 < L !== v01 < L) pts.push([x0 + ((L - v01) / (v11 - v01)) * cw, y1]);
          if (v01 < L !== v00 < L) pts.push([x0, y0 + ((L - v00) / (v01 - v00)) * ch]);
          if (pts.length === 2) {
            d += "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1) +
              "L" + pts[1][0].toFixed(1) + " " + pts[1][1].toFixed(1);
          } else if (pts.length === 4) {
            d += "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1) +
              "L" + pts[1][0].toFixed(1) + " " + pts[1][1].toFixed(1) +
              "M" + pts[2][0].toFixed(1) + " " + pts[2][1].toFixed(1) +
              "L" + pts[3][0].toFixed(1) + " " + pts[3][1].toFixed(1);
          }
        }
      }
      out.push({ level: L, d: d });
    }
    return out;
  }

  function mountContour(el) {
    if (el.__raf) cancelAnimationFrame(el.__raf);
    el.innerHTML = "";
    var dark =
      el.hasAttribute("data-contour-dark") ||
      document.documentElement.getAttribute("data-theme") === "dark";
    var W = 1000,
      H = 640;
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.setAttribute("aria-hidden", "true");
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    var paths = contourPaths(W, H, 300, 192);
    for (var i = 0; i < paths.length; i++) {
      var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", paths[i].d);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", dark ? "rgba(150,225,185,0.9)" : "rgba(30,45,37,0.9)");
      p.setAttribute("stroke-width", "1.7");
      p.setAttribute("vector-effect", "non-scaling-stroke");
      var t = (paths[i].level - 0.08) / 0.88;
      p.setAttribute("stroke-opacity", (dark ? 0.1 + t * 0.3 : 0.13 + t * 0.3).toFixed(2));
      g.appendChild(p);
    }
    svg.appendChild(g);
    el.appendChild(svg);
    if (reduceMotion) return;

    // 极慢的雾移，只移动整组，不逐帧重算
    var t0 = performance.now();
    function tick(now) {
      var t = (now - t0) / 1000;
      var x = Math.sin(t * 0.055) * 9;
      var y = Math.cos(t * 0.043) * 6;
      g.setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")");
      el.__raf = requestAnimationFrame(tick);
    }
    el.__raf = requestAnimationFrame(tick);
  }

  function initContours() {
    var nodes = document.querySelectorAll("[data-contour]");
    var mountAll = function () {
      for (var i = 0; i < nodes.length; i++) mountContour(nodes[i]);
    };
    mountAll();
    window.addEventListener("yl:theme", mountAll);
  }

  /* ---------------- 2. 导航 / 菜单 ---------------- */
  function initNav() {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    var onScroll = function () {
      nav.classList.toggle("is-solid", window.scrollY > 16);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initMenu() {
    var menu = document.querySelector(".menu");
    var burger = document.querySelector("[data-menu-open]");
    var close = document.querySelector("[data-menu-close]");
    if (!menu || !burger) return;
    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      menu.classList.add("is-open");
      menu.setAttribute("aria-hidden", "false");
      burger.setAttribute("aria-expanded", "true");
      document.documentElement.classList.add("is-locked");
      var f = menu.querySelector("a,button");
      if (f) f.focus();
    }
    function shut() {
      menu.classList.remove("is-open");
      menu.setAttribute("aria-hidden", "true");
      burger.setAttribute("aria-expanded", "false");
      document.documentElement.classList.remove("is-locked");
      if (lastFocus) lastFocus.focus();
    }
    burger.addEventListener("click", open);
    if (close) close.addEventListener("click", shut);
    menu.addEventListener("click", function (e) {
      if (e.target === menu) shut();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) shut();
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", shut);
    });
  }

  /* ---------------- 3. 淡入 ---------------- */
  function initReveal() {
    var nodes = document.querySelectorAll("[data-fade]");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ---------------- 4. 信息注入 ---------------- */
  function get(obj, path) {
    var v = path.split(".").reduce(function (a, k) {
      return a && a[k] != null ? a[k] : "";
    }, obj);
    if (typeof v === "string") {
      v = v.replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, "").trim();
    }
    return v;
  }

  function hydrate() {
    document.querySelectorAll("[data-yl]").forEach(function (el) {
      var v = get(CONFIG, el.getAttribute("data-yl"));
      if (v) {
        el.textContent = v;
        el.classList.remove("pending");
        if (el.hasAttribute("data-yl-title")) el.removeAttribute("title");
      } else if (!el.textContent.trim()) {
        el.textContent = "待确认";
        el.classList.add("pending");
        el.title = "此项待品牌提供后填入 assets/js/site-data.js";
      }
    });

    // 微信 / 电话：配置后自动出现
    document.querySelectorAll("[data-yl-copy]").forEach(function (el) {
      var v = get(CONFIG, el.getAttribute("data-yl-copy"));
      if (v) {
        el.setAttribute("data-copy", v);
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });
    document.querySelectorAll("[data-phone]").forEach(function (el) {
      var p = get(CONFIG, "space.phone");
      if (p) {
        el.setAttribute("href", "tel:" + p);
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });
    document.querySelectorAll("[data-mailto]").forEach(function (el) {
      var v = get(CONFIG, el.getAttribute("data-mailto"));
      if (!v) {
        el.setAttribute("href", "#");
        el.classList.add("pending");
        return;
      }
      el.classList.remove("pending");
      if (v.indexOf("@") > -1) {
        el.setAttribute("href", "mailto:" + v);
        el.textContent = v;
      } else {
        el.setAttribute("href", "#");
        el.setAttribute("data-copy", v);
        el.textContent = "微信：" + v;
        el.setAttribute("title", "点击复制");
      }
    });

    // 地图：有地址才生成高德搜索链接
    document.querySelectorAll("[data-map]").forEach(function (el) {
      var q = get(CONFIG, "space.mapQuery") || get(CONFIG, "space.address");
      if (q) {
        el.setAttribute("href", "https://uri.amap.com/search?keyword=" + encodeURIComponent(q));
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
      } else {
        el.setAttribute("href", "#visit");
      }
    });

    // 线上店铺：有链接就直连
    var shop = document.querySelectorAll("[data-shop]");
    var url = get(CONFIG, "links.shop.url");
    shop.forEach(function (el) {
      if (url) {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
      }
    });

    // 页脚年份
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------------- 5. 社交链接 ---------------- */
  function initSocial() {
    document.querySelectorAll("[data-social]").forEach(function (el) {
      var key = el.getAttribute("data-social");
      var url = get(CONFIG, "social." + key + ".url");
      var handle = get(CONFIG, "social." + key + ".handle");
      var label = get(CONFIG, "social." + key + ".label") || el.textContent.replace(/ · 待配置$/, "");
      if (url) {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
        el.classList.remove("pending");
        el.textContent = label;
        el.title = "打开" + label;
      } else if (handle) {
        el.setAttribute("href", "#");
        el.removeAttribute("target");
        el.setAttribute("data-copy", handle);
        el.classList.remove("pending");
        el.textContent = label + " · " + handle;
        el.title = "点击复制";
      } else {
        el.setAttribute("href", "#");
        el.classList.add("pending");
        el.textContent = label + " · 待配置";
        el.title = "待品牌提供";
      }
    });
  }

  /* ---------------- 5. 线上渠道 ---------------- */
  function initChannels() {
    var triggers = document.querySelectorAll("[data-shop]");
    if (!triggers.length) return;
    var dlg = document.createElement("dialog");
    dlg.className = "modal";
    dlg.id = "channels";
    dlg.setAttribute("aria-label", "线上购买渠道");
    var shop = CONFIG.links && CONFIG.links.shop ? CONFIG.links.shop : {};
    var social = CONFIG.social || {};
    var channels = [
      { name: shop.label || "抖音店铺", desc: shop.desc || "短视频与直播，私信可咨询批次", url: shop.url, handle: shop.handle },
      { name: "微信", desc: "添加茶顾问，一对一选茶", url: social.wechat && social.wechat.url, handle: CONFIG.space && CONFIG.space.wechat },
      { name: "小红书", desc: "茶山记录与冲泡笔记", url: social.xiaohongshu && social.xiaohongshu.url, handle: social.xiaohongshu && social.xiaohongshu.handle }
    ];
    var html = '<div class="modal__panel"><button class="modal__close" data-close aria-label="关闭"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 1l12 12M13 1L1 13"/></svg></button>' +
      '<p class="label">线上店铺</p><h2 class="h3" style="margin:10px 0 6px">目前在这些地方可以买到</h2>' +
      '<p style="font-size:13px;color:var(--moss);margin-bottom:26px">独立商城的筹备中，现阶段以既有渠道为主。</p>';
    channels.forEach(function (c) {
      var state = c.url ? "前往" : c.handle ? "复制" : "待接入";
      html += '<div class="channel"><div><div class="channel__name">' + c.name + "</div><div class=\"channel__desc\">" + c.desc + "</div></div>" +
        (c.url
          ? '<a class="link" href="' + c.url + '" target="_blank" rel="noopener">' + state + "</a>"
          : c.handle
            ? '<button class="link" data-copy="' + c.handle + '">复制账号</button>'
            : '<span class="channel__state">' + state + "</span>") +
        "</div>";
    });
    html += '<p class="modal__note">直营渠道与批次以品牌确认为准。渠道信息可随时在 <code>assets/js/site-data.js</code> 中更新，无需改动页面。</p></div>';
    dlg.innerHTML = html;
    document.body.appendChild(dlg);

    triggers.forEach(function (t) {
      if (get(CONFIG, "links.shop.url")) return;
      t.addEventListener("click", function (e) {
        e.preventDefault();
        dlg.showModal();
      });
    });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
    });
    bindCopy(dlg);
  }

  /* ---------------- 6. 茶品详情 ---------------- */
  function productList() {
    var raw = (CONFIG && CONFIG.products) || [];
    if (Array.isArray(raw)) return raw;
    return Object.keys(raw).map(function (k) {
      var p = raw[k];
      if (!p.id) p.id = k;
      return p;
    });
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function productCard(p) {
    var meta = [p.category, p.origin || p.region].filter(Boolean).join(" / ");
    var badge = p.series || p.form || (p.pending ? "待确认" : "");
    var tree = p.tree && p.tree.indexOf("待确认") === -1 ? p.tree : "";
    var tag = p.year && p.year !== "年份待确认" ? p.year : tree || p.form;
    return (
      '<article class="p-card" id="p-' + esc(p.id) + '" data-name="' + esc(p.name) +
      '" data-cat="' + esc(p.category) + '" data-series="' + esc(p.series) +
      '" data-form="' + esc(p.form) + '">' +
      '<button class="p-card__media" type="button" data-product="' + esc(p.id) +
      '" aria-label="查看 ' + esc(p.name) + '">' +
      '<img src="' + esc(p.image) + '" alt="' + esc(p.name) +
      '" width="900" height="900" loading="lazy">' +
      (badge ? '<span class="p-card__badge">' + esc(badge) + "</span>" : "") +
      "</button>" +
      '<div class="p-card__body">' +
      '<p class="p-card__meta">' + esc(meta) + "</p>" +
      '<h3 class="p-card__name">' + esc(p.name) + "</h3>" +
      '<p class="p-card__note">' + esc(p.intro) + "</p>" +
      '<div class="p-card__foot"><button class="link" type="button" data-product="' +
      esc(p.id) + '">看详情<span class="link__line"></span></button>' +
      '<span class="p-card__tag">' + esc(tag) + "</span></div>" +
      "</div></article>"
    );
  }

  function renderProductGrid() {
    var grid = document.querySelector("[data-products]");
    if (!grid) return;
    var all = productList();
    grid.innerHTML = all.map(productCard).join("");
    var count = document.querySelector("[data-count]");
    if (count) count.textContent = "共 " + all.length + " 款";
  }

  /* 首页：用 AlbumCoverTunnel 把 42 款茶挂成隧道；茶品页仍是一张一张的卡片 */
  function initHomeTunnel(byId, openProduct) {
    var host = document.querySelector("[data-product-tunnel]");
    if (!host || !window.YLProductTunnel || typeof window.YLProductTunnel.mount !== "function") return;
    var currentId = "bingdao-laozhai";
    var nameEl = document.querySelector("[data-tunnel-current]");
    var openBtn = document.querySelector("[data-tunnel-open]");
    var openCover = function (cover) {
      var p = cover ? byId[cover.id] : null;
      if (p) openProduct(p);
    };
    var remember = function (cover) {
      if (!cover) return;
      if (byId[cover.id]) currentId = cover.id;
      if (nameEl && cover.name) nameEl.textContent = cover.name;
    };
    if (openBtn) {
      openBtn.addEventListener("click", function () {
        var p = byId[currentId];
        if (p) openProduct(p);
      });
    }
    window.YLProductTunnel.mount(host, {
      onActive: remember,
      onSelect: function (cover, index, source) {
        remember(cover);
        if (source === "pointer") openCover(cover);
      },
      onClick: function (cover) {
        remember(cover);
        openCover(cover);
      }
    });
  }

  /* 首页“茶山与原料”：五个山头的手风琴，和茶品隧道共用同一份产品数据 */
  var ORIGIN_FEATURED = [
    { id: "bingdao-laozhai", short: "冰岛", tag: "冰糖甜 · 兰花香" },
    { id: "bai-cha-yuan", short: "白茶园", tag: "易武最细的一口汤" },
    { id: "bo-he-tang", short: "薄荷塘", tag: "清凉感 · 高杆古树" },
    { id: "xiao-huang-tian", short: "小荒田", tag: "山野花香 · 苦凉喉韵" },
    { id: "lao-ban-zhang", short: "老班章", tag: "茶气强 · 苦尽甘来" }
  ];

  function initOriginAccordion() {
    var host = document.querySelector("[data-origin-accordion]");
    if (!host) return;
    var byId = {};
    productList().forEach(function (p) { byId[p.id] = p; });
    var items = ORIGIN_FEATURED.map(function (item) {
      return { short: item.short, tag: item.tag, product: byId[item.id] };
    }).filter(function (item) { return item.product; });
    if (!items.length) return;
    host.innerHTML = items.map(function (item, i) {
      var p = item.product;
      return (
        '<button class="acc' + (i === 0 ? " is-active" : "") + '" type="button" data-product="' +
        esc(p.id) + '" aria-expanded="' + (i === 0 ? "true" : "false") +
        '" aria-label="查看 ' + esc(p.name) + '">' +
        '<img src="' + esc(p.image) + '" alt="' + esc(p.name) +
        '" width="900" height="900" loading="' + (i < 3 ? "eager" : "lazy") + '">' +
        '<span class="acc__index">' + ("0" + (i + 1)).slice(-2) + "</span>" +
        '<span class="acc__tab">' + esc(item.short) + "</span>" +
        '<span class="acc__body">' +
        '<span class="acc__name">' + esc(p.name) + "</span>" +
        '<span class="acc__meta">' + esc(item.tag) + "</span>" +
        '<span class="acc__text">' + esc(p.intro) + "</span>" +
        '<span class="acc__link">看这款茶 ↗</span>' +
        "</span></button>"
      );
    }).join("");
    var panels = host.querySelectorAll(".acc");
    var activate = function (panel) {
      Array.prototype.forEach.call(panels, function (p) {
        var on = p === panel;
        p.classList.toggle("is-active", on);
        p.setAttribute("aria-expanded", on ? "true" : "false");
      });
    };
    Array.prototype.forEach.call(panels, function (panel) {
      panel.addEventListener("mouseenter", function () {
        if (window.matchMedia("(min-width: 981px)").matches) activate(panel);
      });
      panel.addEventListener("focus", function () { activate(panel); });
    });
  }

  function initProducts() {
    var dlg = document.querySelector("[data-product-dialog]");
    var all = productList();
    var byId = {};
    all.forEach(function (p) { byId[p.id] = p; });
    renderProductGrid();
    if (!dlg || !all.length) return;
    var body = dlg.querySelector("[data-product-body]");

    function openProduct(p) {
      var label = [p.series || "茶品", p.category].filter(Boolean).join(" / ");
      var facts = [
        ["年份", p.year],
        ["树龄", p.tree],
        ["产地", p.origin || p.region],
        ["形态", p.form],
        ["工艺", p.craft],
        ["规格", p.weight || p.spec]
      ].filter(function (r) { return r[1]; });
      var html =
        '<div class="p-dialog">' +
        '<div class="p-dialog__side">' +
        '<div class="p-dialog__media"><img src="' + esc(p.image) + '" alt="' +
        esc(p.name) + '"></div>' +
        '<dl class="p-dialog__facts">' +
        facts.map(function (r) {
          return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
        }).join("") +
        "</dl></div>" +
        '<div class="p-dialog__main">' +
        '<p class="label">' + esc(label) + "</p>" +
        '<h2 class="p-dialog__name">' + esc(p.name) + "</h2>" +
        '<p class="p-dialog__intro">' + esc(p.intro) + "</p>" +
        '<div class="p-dialog__block"><span>来源</span><p>' + esc(p.source) + "</p></div>" +
        '<div class="p-dialog__block"><span>产区</span><p>' + esc(p.regionIntro) + "</p></div>" +
        (p.aroma ? '<div class="p-dialog__block"><span>香气</span><p>' + esc(p.aroma) + "</p></div>" : "") +
        '<div class="p-dialog__block"><span>口感</span><p>' + esc(p.taste) + "</p></div>" +
        '<div class="p-dialog__block"><span>泡法</span><p>' + esc(p.brew) + "</p></div>" +
        (p.basis ? '<p class="p-dialog__note">' + esc(p.basis) + "</p>" : "") +
        '<p class="p-dialog__note">风味为审评方向，具体以本批次为准；年份、树龄与规格以品牌确认为准。</p>' +
        '<div class="p-dialog__actions">' +
        '<a class="btn btn--sm" href="' + (get(CONFIG, "links.shop.url") || "#") +
        '" data-shop>购买方式</a>' +
        '<button class="link" type="button" data-close>关闭<span class="link__line"></span></button>' +
        "</div></div></div>";
      body.innerHTML = html;
      dlg.showModal();
      hydrate();
      body.querySelectorAll("[data-shop]").forEach(function (el) {
        if (!get(CONFIG, "links.shop.url")) {
          el.addEventListener("click", function (ev) {
            ev.preventDefault();
            var c = document.getElementById("channels");
            if (c) c.showModal();
          });
        }
      });
    }

    document.addEventListener("click", function (e) {
      var trigger = e.target.closest("[data-product]");
      if (!trigger) return;
      var p = byId[trigger.getAttribute("data-product")];
      if (!p) return;
      e.preventDefault();
      openProduct(p);
    });

    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
    });

    initHomeTunnel(byId, openProduct);
  }

  /* ---------------- 7. 视频 ---------------- */
  function initVideo() {
    var box = document.querySelector("[data-video]");
    if (!box) return;
    var btn = box.querySelector("[data-video-play]");
    var frame = box.querySelector(".video__frame");
    var src = box.getAttribute("data-video-src");
    var srcSmall = box.getAttribute("data-video-src-mobile");
    if (srcSmall && window.matchMedia("(max-width: 1024px)").matches) src = srcSmall;
    if (!btn || !frame) return;
    btn.addEventListener("click", function () {
      if (src) {
        var v = document.createElement("video");
        v.src = src;
        v.controls = true;
        v.autoplay = true;
        v.setAttribute("playsinline", "");
        var poster = frame.querySelector("img");
        if (poster && poster.currentSrc) v.poster = poster.currentSrc;
        frame.innerHTML = "";
        frame.appendChild(v);
        var started = v.play();
        if (started && typeof started.catch === "function") {
          started.catch(function () {
            /* 慢网下若自动播放被拦截，原生控件仍可手动播放 */
          });
        }
        return;
      }
      showNote();
    });

    function showNote() {
      var dlg = document.createElement("dialog");
      dlg.className = "modal";
      dlg.innerHTML =
        '<div class="modal__panel">' +
        '<button class="modal__close" data-close aria-label="关闭"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 1l12 12M13 1L1 13"/></svg></button>' +
        '<p class="label">品牌影像</p>' +
        '<h2 class="h3" style="margin:10px 0 14px">宣传片还在剪</h2>' +
        '<p style="font-size:13.5px;line-height:2;color:var(--moss)">视频上传后，这里会替换成可播放的成片。把 mp4 放进 <code>assets/video/</code>，再给 <code>.video</code> 加上 <code>data-video-src="assets/video/film.mp4"</code> 即可。</p>' +
        '<div style="margin-top:22px"><button class="btn btn--sm" data-close>知道了</button></div>' +
        "</div>";
      document.body.appendChild(dlg);
      dlg.showModal();
      dlg.addEventListener("click", function (e) {
        if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
      });
      dlg.addEventListener("close", function () { dlg.remove(); });
    }
  }

  /* ---------------- 7c. 首页首屏背景视频 ---------------- */
  function initHeroVideo() {
    var hero = document.querySelector("[data-hero-video]");
    if (!hero) return;
    var video = hero.querySelector(".hero__video");
    var toggle = hero.querySelector("[data-hero-motion]");
    if (!video) return;

    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var lowData = connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || ""));
    if (motion.matches || lowData) {
      hero.classList.add("hero--still");
      return;
    }

    var small = window.matchMedia("(max-width: 1024px)");
    var src = small.matches ? video.getAttribute("data-src-mobile") : video.getAttribute("data-src-desktop");
    if (!src) return;

    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.src = src;

    var userPaused = false;
    var inView = true;

    function syncToggle() {
      if (!toggle) return;
      var paused = video.paused;
      hero.classList.toggle("hero--paused", paused);
      var label = toggle.querySelector("[data-hero-motion-label]");
      if (label) label.textContent = paused ? "播放" : "暂停";
      toggle.setAttribute("aria-label", paused ? "播放背景影像" : "暂停背景影像");
    }

    function play() {
      var started = video.play();
      if (started && typeof started.catch === "function") {
        started.catch(function () {
          /* 自动播放被拦截或网络失败时保留海报，并允许手动播放 */
          hero.classList.add("hero--still");
          hero.classList.add("hero--paused");
          if (toggle) toggle.hidden = false;
          syncToggle();
        });
      }
    }

    video.addEventListener("playing", function () {
      hero.classList.add("is-video-playing");
      hero.classList.remove("hero--still");
      if (toggle) toggle.hidden = false;
      syncToggle();
    });
    video.addEventListener("play", syncToggle);
    video.addEventListener("pause", syncToggle);
    video.addEventListener("error", function () {
      hero.classList.add("hero--still");
      hero.classList.remove("is-video-playing");
      if (toggle) toggle.hidden = true;
    });

    if (toggle) {
      toggle.addEventListener("click", function () {
        if (video.paused) {
          userPaused = false;
          play();
        } else {
          userPaused = true;
          video.pause();
        }
      });
    }

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (!inView) {
          video.pause();
        } else if (!userPaused && !document.hidden) {
          play();
        }
      }, { threshold: 0.2 });
      observer.observe(hero);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        video.pause();
      } else if (!userPaused && inView) {
        play();
      }
    });

    play();
  }

  /* ---------------- 7b. 图集：点击查看大图 ---------------- */
  function initGalleryLightbox() {
    var images = Array.prototype.slice.call(document.querySelectorAll("#scenes .frame img"));
    if (!images.length) return;
    var captions = images.map(function (img) {
      var figure = img.closest("figure");
      var caption = figure ? figure.querySelector("figcaption") : null;
      return caption ? caption.textContent.trim() : (img.getAttribute("alt") || "");
    });
    var lastFocus = null;
    var active = 0;

    var dlg = document.createElement("dialog");
    dlg.className = "lightbox";
    dlg.setAttribute("aria-label", "图片查看");
    dlg.innerHTML =
      '<div class="lightbox__stage">' +
      '<button class="lightbox__btn lightbox__close" type="button" aria-label="关闭"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13"/></svg></button>' +
      '<button class="lightbox__btn lightbox__prev" type="button" aria-label="上一张"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12.5 3.5 6 10l6.5 6.5"/></svg></button>' +
      '<img class="lightbox__img" alt="">' +
      '<button class="lightbox__btn lightbox__next" type="button" aria-label="下一张"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7.5 3.5 14 10l-6.5 6.5"/></svg></button>' +
      '<div class="lightbox__meta"><span class="lightbox__count"></span><p class="lightbox__caption"></p></div>' +
      "</div>";
    document.body.appendChild(dlg);

    var imgEl = dlg.querySelector(".lightbox__img");
    var captionEl = dlg.querySelector(".lightbox__caption");
    var countEl = dlg.querySelector(".lightbox__count");
    var closeBtn = dlg.querySelector(".lightbox__close");
    var prevBtn = dlg.querySelector(".lightbox__prev");
    var nextBtn = dlg.querySelector(".lightbox__next");
    if (images.length < 2) dlg.classList.add("is-single");

    function show(index) {
      active = (index + images.length) % images.length;
      var source = images[active];
      imgEl.src = source.currentSrc || source.src;
      imgEl.alt = source.getAttribute("alt") || "";
      captionEl.textContent = captions[active];
      countEl.textContent = (active + 1) + " / " + images.length;
    }

    function open(index) {
      lastFocus = document.activeElement;
      show(index);
      if (!dlg.open) dlg.showModal();
      document.documentElement.classList.add("is-locked");
      closeBtn.focus();
    }

    images.forEach(function (img, i) {
      img.classList.add("is-zoomable");
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-haspopup", "dialog");
      img.setAttribute("aria-label", "查看大图：" + captions[i]);
      img.addEventListener("click", function () { open(i); });
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(i);
        }
      });
    });

    closeBtn.addEventListener("click", function () { dlg.close(); });
    prevBtn.addEventListener("click", function () { show(active - 1); });
    nextBtn.addEventListener("click", function () { show(active + 1); });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.classList.contains("lightbox__stage")) dlg.close();
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        show(active - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        show(active + 1);
      }
    });
    dlg.addEventListener("close", function () {
      document.documentElement.classList.remove("is-locked");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    });
  }

  /* ---------------- 8. 筛选 ---------------- */
  function initFilters() {
    var groups = document.querySelectorAll("[data-filter-group]");
    for (var g = 0; g < groups.length; g++) {
      (function (group) {
        var sel = group.getAttribute("data-filter-group");
        var items = Array.prototype.slice.call(document.querySelectorAll(sel));
        var count = document.querySelector("[data-count]");
        var unit = group.getAttribute("data-count-unit") || "款";
        var chips = group.querySelectorAll("[data-filter]");
        for (var i = 0; i < chips.length; i++) {
          chips[i].addEventListener("click", function () {
            var f = this.getAttribute("data-filter");
            for (var j = 0; j < chips.length; j++) {
              chips[j].setAttribute("aria-pressed", chips[j] === this ? "true" : "false");
            }
            var n = 0;
            items.forEach(function (it) {
              var name = it.getAttribute("data-name") || "";
              var ok =
                f === "all" ||
                it.getAttribute("data-cat") === f ||
                it.getAttribute("data-series") === f ||
                it.getAttribute("data-form") === f ||
                name.indexOf(f) > -1;
              it.hidden = !ok;
              if (ok) n++;
            });
            if (count) count.textContent = "共 " + n + " " + unit;
          });
        }
      })(groups[g]);
    }
  }

  /* ---------------- 9. 复制 ---------------- */  function initCopy() {
    bindCopy(document);
  }
  function bindCopy(root) {
    root.querySelectorAll("[data-copy]").forEach(function (btn) {
      if (btn.__bound) return;
      btn.__bound = true;
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var text = btn.getAttribute("data-copy");
        if (!text) return;
        var done = function () { toast("已复制：" + text); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
        } else {
          fallback(text, done);
        }
      });
    });
  }
  function fallback(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (err) { /* noop */ }
    document.body.removeChild(ta);
  }
  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(t.__timer);
    t.__timer = setTimeout(function () { t.classList.remove("is-on"); }, 2200);
  }
})();
