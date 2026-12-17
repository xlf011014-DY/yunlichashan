/* 雲理茶山 · 首页茶品隧道
   把产品图交给 AlbumCoverTunnel（随站内 assets/tunnel 提供的封面隧道组件）。
   组件与 42 张封面（tunnel-covers.js）都按需加载：滚到产品区附近才开始下载，
   不占用首屏；全部是普通脚本与 data URL，双击 index.html 离线打开也能显示。 */
(function () {
  "use strict";

  var ENGINE_SRC = "assets/tunnel/album-tunnel.bundle.js";
  var COVERS_SRC = "assets/js/tunnel-covers.js";
  var root = document.documentElement;
  var assetPromise = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var scripts = document.querySelectorAll("script[data-tunnel-asset]");
      for (var i = 0; i < scripts.length; i++) {
        if (scripts[i].getAttribute("data-tunnel-asset") === src && scripts[i].dataset.loaded === "1") {
          resolve();
          return;
        }
      }
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.setAttribute("data-tunnel-asset", src);
      script.addEventListener("load", function () {
        script.dataset.loaded = "1";
        resolve();
      });
      script.addEventListener("error", function () {
        reject(new Error("无法加载 " + src));
      });
      document.head.appendChild(script);
    });
  }

  function ensureAssets() {
    if (!assetPromise) {
      assetPromise = Promise.all([loadScript(ENGINE_SRC), loadScript(COVERS_SRC)]);
    }
    return assetPromise;
  }

  function themeName() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function heightFor(width) {
    if (width < 480) return Math.max(220, Math.round(width * 0.6));
    if (width < 768) return Math.round(Math.max(320, width * 0.6));
    return Math.round(Math.min(660, Math.max(420, width * 0.52)));
  }

  function showFallback(host) {
    var state = document.createElement("p");
    state.className = "p-tunnel__state p-tunnel__state--error";
    state.appendChild(document.createTextNode("茶品隧道暂时没有展开，"));
    var link = document.createElement("a");
    link.href = "tea.html";
    link.textContent = "去茶品页一款一款看";
    state.appendChild(link);
    host.innerHTML = "";
    host.appendChild(state);
  }

  function mount(host, options) {
    if (!host || host.dataset.tunnelMount) return null;
    options = options || {};
    host.dataset.tunnelMount = "pending";
    var activeCover = null;
    var activeIndex = 0;
    var covers = [];
    var pointerAt = 0;
    var pointerX = 0;
    var pointerY = 0;
    var pointerMoved = 0;
    var lastSelectAt = 0;

    function now() {
      return window.performance && typeof window.performance.now === "function"
        ? window.performance.now()
        : Date.now();
    }

    host.addEventListener("pointerdown", function (event) {
      pointerAt = now();
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerMoved = 0;
    }, true);
    host.addEventListener("pointermove", function (event) {
      if (!pointerAt || pointerMoved > 6) return;
      var dx = event.clientX - pointerX;
      var dy = event.clientY - pointerY;
      if (Math.sqrt(dx * dx + dy * dy) > 6) pointerMoved = 6.1;
    }, true);
    /* 组件只会在点中非中央封面时回调 onSelect；点中央封面也要能打开详情 */
    host.addEventListener("pointerup", function (event) {
      var downAt = pointerAt;
      pointerAt = 0;
      if (!activeCover) return;
      if (event.button !== undefined && event.button !== 0) return;
      if (pointerMoved > 6) return;
      if (Math.abs(event.clientX - pointerX) > 6 || Math.abs(event.clientY - pointerY) > 6) return;
      var stamp = now();
      if (!downAt || stamp - downAt > 5000) return;
      if (stamp - lastSelectAt < 150) return;
      if (typeof options.onClick === "function") options.onClick(activeCover, activeIndex);
    }, false);
    host.addEventListener("pointercancel", function () {
      pointerAt = 0;
    }, true);

    function start() {
      host.innerHTML = "";
      ensureAssets().then(function () {
        var engine = window.LeiBoxAlbumTunnel;
        covers = (window.YL_TUNNEL_COVERS || []).filter(function (cover) {
          return cover && cover.src;
        });
        if (!engine || typeof engine.mountAlbumCoverTunnel !== "function" || !covers.length) {
          throw new Error("隧道组件不可用");
        }

        var height = heightFor(host.clientWidth || 1200);
        var instance = engine.mountAlbumCoverTunnel(host, {
          images: covers.map(function (cover) {
            return { src: cover.src, alt: cover.name };
          }),
          height: height,
          theme: themeName(),
          autoTravel: true,
          onSelect: function (index) {
            var cover = covers[index];
            if (!cover) return;
            lastSelectAt = now();
            activeCover = cover;
            activeIndex = index;
            var source = pointerAt && lastSelectAt - pointerAt < 5000 ? "pointer" : "keyboard";
            if (typeof options.onSelect === "function") options.onSelect(cover, index, source);
            if (typeof options.onActive === "function") options.onActive(cover, index);
          }
        });
        if (!instance) throw new Error("隧道初始化失败");
        host.dataset.tunnelMount = "ready";

        /* 组件会把停在中央的茶名写进 .aw-status（aria-live），跟着它更新页面上的“当前茶品” */
        var statusEl = instance.root && instance.root.querySelector ? instance.root.querySelector(".aw-status") : null;
        if (statusEl && typeof MutationObserver !== "undefined") {
          var lastLabel = "";
          var syncActive = function () {
            var label = (statusEl.textContent || "").trim();
            if (!label || label === lastLabel) return;
            lastLabel = label;
            for (var i = 0; i < covers.length; i++) {
              if (covers[i].name === label) {
                activeCover = covers[i];
                activeIndex = i;
                if (typeof options.onActive === "function") options.onActive(covers[i], i);
                break;
              }
            }
          };
          new MutationObserver(syncActive).observe(statusEl, {
            childList: true,
            characterData: true,
            subtree: true
          });
          syncActive();
        }

        /* 跟随站点日间 / 夜间主题 */
        if (typeof MutationObserver !== "undefined") {
          new MutationObserver(function () {
            instance.update({ theme: themeName() });
          }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
        }

        /* 跟随容器宽度调整画面高度 */
        var lastHeight = height;
        if (typeof ResizeObserver !== "undefined") {
          new ResizeObserver(function () {
            var next = heightFor(host.clientWidth);
            if (next !== lastHeight) {
              lastHeight = next;
              instance.update({ height: next });
            }
          }).observe(host);
        }
      }).catch(function (error) {
        if (typeof console !== "undefined" && console.warn) {
          console.warn("[雲理茶山] 首页茶品隧道加载失败：", error);
        }
        showFallback(host);
      });
    }

    if (typeof IntersectionObserver !== "undefined") {
      var io = new IntersectionObserver(function (entries) {
        if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
        io.disconnect();
        start();
      }, { rootMargin: "500px 0px" });
      io.observe(host);
    } else {
      start();
    }
    return host;
  }

  window.YLProductTunnel = { mount: mount };
})();
