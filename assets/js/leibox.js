/* ==========================================================================
   LeiBox 组件适配（旧站）
   --------------------------------------------------------------------------
   · 主题切换：墨汁（WebGL2 实时转场，见 assets/js/ink-transition.js）
     WebGL2 不可用时退回湖面波涛（浪层涌起 → 换主题 → 浪层退回）
   · 导航里的开关本身是 assets/toggle 的 PixelToggle（像素日月）
   · glass-button / glass-button-group / glass-card / glass-dialog / glass-toast
     的材质与交互语言，用零依赖 CSS + JS 落在这个静态站里。
   · 原 Liquid Glass 引擎与主题配色：Bilal Abdullah Gürşen（MIT），
     https://github.com/bilalgursen/liquid-glass
   · LeiBox：https://ui.byunie.com  原始许可证见 assets/leibox/LICENSE
   ========================================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* 湖面波涛兜底节奏：浪层涌起 → 盖住换主题 → 浪层退回 */
  var TURN = {
    rise: 780,
    hold: 90,
    fall: 1030,
    run: 1900
  };
  /* 原配色：a + b × cos(2π(c × t + d))；dark = 去夜间，light = 去日间 */
  var PALETTE = {
    dark: {
      a: [0.6845, 0.4668, 0.5485],
      b: [0.3523, 0.3275, 0.4449],
      c: [0.5, 0.5, 0.5],
      d: [0.8777, 0.2144, 0.525]
    },
    light: {
      a: [0.2145, 0.5587, 0.8347],
      b: [0.258, 0.2285, 0.173],
      c: [0.5, 0.5, 0.5],
      d: [0.3511, 0.9302, 0.6401]
    }
  };

  function clamp01(n) {
    return Math.min(1, Math.max(0, n));
  }
  function paletteColor(p, t) {
    var out = [];
    for (var i = 0; i < 3; i++) {
      var v = p.a[i] + p.b[i] * Math.cos(Math.PI * 2 * (p.c[i] * t + p.d[i]));
      out.push(Math.round(clamp01(v) * 255));
    }
    return "rgb(" + out.join(",") + ")";
  }
  function paletteStops(theme) {
    var p = PALETTE[theme] || PALETTE.dark;
    return [0.04, 0.26, 0.5, 0.74, 0.96].map(function (t) {
      return paletteColor(p, t);
    });
  }

  var running = false;

  /**
   * 切换主题。
   * @param {"light"|"dark"} next 目标主题
   * @param {HTMLElement} control 触发按钮
   * @param {Function} apply 真正改主题的回调（由站点提供）
   */
  function lakeTurn(next, control, apply) {
    if (typeof apply !== "function") return;
    if (running) return;
    if (reduce || !control || !document.body || !document.documentElement.animate) {
      apply();
      return;
    }
    running = true;
    var html = document.documentElement;

    /* 浪顶曲线：一个视口宽度一个周期，重复两遍，横向平移后无缝衔接 */
    var waveTop =
      "M0,84 C120,24 250,15 380,66 C500,114 610,123 720,84 " +
      "C830,42 950,24 1080,75 C1210,129 1320,141 1440,84 " +
      "C1560,24 1690,15 1820,66 C1940,114 2050,123 2160,84 " +
      "C2270,42 2390,24 2520,75 C2650,129 2760,141 2880,84";
    var waveFill = waveTop + " L2880,900 L0,900 Z";
    var layers = [
      { name: "far", shift: 0 },
      { name: "mid", shift: 22 },
      { name: "near", shift: 44 }
    ];
    var markup = "";
    layers.forEach(function (layer) {
      var defs = "";
      var fill = "";
      if (layer.name === "near") {
        defs =
          "<defs>" +
          '<linearGradient id="lgLakeWater" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" style="stop-color:var(--lg-c1)"/>' +
          '<stop offset="0.26" style="stop-color:var(--lg-c2)"/>' +
          '<stop offset="0.5" style="stop-color:var(--lg-c3)"/>' +
          '<stop offset="0.74" style="stop-color:var(--lg-c4)"/>' +
          '<stop offset="1" style="stop-color:var(--lg-c5)"/>' +
          "</linearGradient>" +
          "</defs>";
        fill = ' fill="url(#lgLakeWater)"';
      }
      markup +=
        '<div class="lg-lake__wave lg-lake__wave--' + layer.name + '">' +
        '<svg viewBox="0 0 2880 900" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
        defs +
        '<g transform="translate(0 ' + layer.shift + ')">' +
        '<path class="lg-lake__fill lg-lake__fill--' + layer.name + '"' + fill + ' d="' + waveFill + '"/>' +
        '<path class="lg-lake__foam" d="' + waveTop + '"/>' +
        "</g>" +
        "</svg>" +
        "</div>";
    });

    var sweep = document.createElement("div");
    sweep.className = "lg-sweep lg-lake";
    sweep.setAttribute("aria-hidden", "true");
    sweep.innerHTML = '<div class="lg-lake__body">' + markup + "</div>";
    document.body.appendChild(sweep);

    paletteStops(next).forEach(function (color, i) {
      sweep.style.setProperty("--lg-c" + (i + 1), color);
    });

    var tide = sweep.querySelector(".lg-lake__body");
    var waves = sweep.querySelectorAll(".lg-lake__wave");
    for (var i = 0; i < waves.length; i++) {
      waves[i].style.animationDelay = (-(Math.random() * 9 + i * 1.4)).toFixed(2) + "s";
    }
    if (tide) tide.style.transform = "translate3d(0, 100%, 0)";

    control.classList.add("is-turning");
    control.setAttribute("aria-busy", "true");

    void sweep.offsetWidth;
    html.classList.add("lg-sweeping");

    if (tide && tide.animate) {
      tide.animate(
        [
          {
            transform: "translate3d(0, 100%, 0)",
            offset: 0,
            easing: "cubic-bezier(0.42, 0, 0.58, 1)"
          },
          {
            transform: "translate3d(0, -20%, 0)",
            offset: TURN.rise / TURN.run,
            easing: "linear"
          },
          {
            transform: "translate3d(0, -20%, 0)",
            offset: (TURN.rise + TURN.hold) / TURN.run,
            easing: "cubic-bezier(0.42, 0, 0.58, 1)"
          },
          { transform: "translate3d(0, 100%, 0)", offset: 1 }
        ],
        { duration: TURN.run, fill: "both" }
      );
    }

    // 浪层盖住画面时换主题；瞬间关闭颜色过渡，避免旧主题拖尾
    window.setTimeout(function () {
      html.classList.add("lg-instant");
      apply();
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          html.classList.remove("lg-instant");
        });
      });
    }, TURN.rise + 40);

    // 浪层开始退去，页面慢慢浮回原位
    window.setTimeout(function () {
      html.classList.add("lg-releasing");
    }, TURN.rise + TURN.hold);

    // 收尾
    window.setTimeout(function () {
      html.classList.remove("lg-sweeping", "lg-releasing");
      if (sweep.parentNode) sweep.parentNode.removeChild(sweep);
      control.classList.remove("is-turning");
      control.removeAttribute("aria-busy");
      running = false;
    }, TURN.run + 240);
  }
  /**
   * 主题切换入口。
   * 优先使用 ink-transition.js 的墨汁转场；不可用时退回湖面波涛。
   */
  function turn(next, control, apply) {
    if (typeof apply !== "function") return;
    if (running) return;
    if (reduce || !control || !document.body) {
      apply();
      return;
    }
    if (window.LeiBoxInk && typeof window.LeiBoxInk.play === "function") {
      running = true;
      var started = false;
      try {
        started = window.LeiBoxInk.play(next, control, apply, function () {
          running = false;
        });
      } catch (err) {
        started = false;
      }
      if (started) return;
      running = false;
    }
    if (!document.documentElement.animate) {
      apply();
      return;
    }
    lakeTurn(next, control, apply);
  }

  window.LeiBoxTheme = { turn: turn, palette: paletteStops, timing: TURN };

  /* ---------- 给原生按钮补上 GlassButton 的指针与拖拽手感 ---------- */
  function initGlassButtons() {
    if (reduce) return;
    $$(".lg-button").forEach(function (el) {
      var down = false;
      var pid = null;
      var sx = 0;
      var sy = 0;

      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--lg-mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        el.style.setProperty("--lg-my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
        if (!down || e.pointerId !== pid || e.pointerType !== "mouse") return;
        // 只做一点“橡皮”跟随，不阻止点击
        var dx = Math.max(-5, Math.min(5, (e.clientX - sx) * 0.18));
        var dy = Math.max(-5, Math.min(5, (e.clientY - sy) * 0.18));
        el.style.setProperty("--lg-pull-x", dx.toFixed(2) + "px");
        el.style.setProperty("--lg-pull-y", dy.toFixed(2) + "px");
      });
      el.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        down = true;
        pid = e.pointerId;
        sx = e.clientX;
        sy = e.clientY;
        el.classList.add("is-pulling");
        if (el.setPointerCapture) {
          try { el.setPointerCapture(pid); } catch (err) {}
        }
      });
      var end = function (e) {
        if (!down) return;
        down = false;
        el.classList.remove("is-pulling");
        el.style.removeProperty("--lg-pull-x");
        el.style.removeProperty("--lg-pull-y");
        if (e && el.releasePointerCapture && pid != null) {
          try { el.releasePointerCapture(pid); } catch (err) {}
        }
        pid = null;
      };
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
      el.addEventListener("pointerleave", function () {
        if (!down) end();
      });
    });
  }

  function initComponents() {
    // GlassButton
    $$(".btn, .nav__cta").forEach(function (el) {
      el.classList.add("lg-button");
    });
    // GlassButtonGroup：导航中的主题 + 菜单（HTML 里已包成 .lg-group--nav）
    // GlassThemeToggle
    $$(".theme-toggle").forEach(function (el) {
      el.classList.add("lg-theme-toggle");
    });
    // GlassCard：已有玻璃卡加高光
    $$(".tenet, .origin__map, .poster, .post-feature__img").forEach(function (el) {
      el.classList.add("lg-card");
    });
    // GlassDialog
    var panel = document.querySelector("[data-product-dialog] .modal__panel");
    if (panel) panel.classList.add("lg-dialog");

    initGlassButtons();

    // 如果站点没有自己接管主题点击（旧站由 site.js 接管），这里兜底
    if (!window.__YL_THEME_DELEGATED) {
      var btn = document.querySelector("[data-theme-toggle]");
      if (btn) {
        var meta = document.querySelector('meta[name="theme-color"]');
        var sync = function () {
          var dark = document.documentElement.getAttribute("data-theme") === "dark";
          btn.setAttribute("aria-pressed", dark ? "true" : "false");
          btn.setAttribute("aria-label", dark ? "切换到日间模式" : "切换到夜间模式");
          if (meta) meta.setAttribute("content", dark ? "#050c08" : "#f3eee3");
        };
        var apply = function (next) {
          document.documentElement.setAttribute("data-theme", next);
          try { localStorage.setItem("yl-theme", next); } catch (e) {}
          sync();
          window.dispatchEvent(new Event("yl:theme"));
        };
        sync();
        btn.addEventListener("click", function () {
          var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
          turn(next, btn, function () { apply(next); });
        });
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initComponents);
  } else {
    initComponents();
  }
})();
