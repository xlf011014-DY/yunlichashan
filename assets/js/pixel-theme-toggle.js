/* 雲理茶山 · 像素日夜开关加载器
   使用 assets/toggle 里提供的 PixelToggle（leibox-pixel-toggle-react.zip）。
   组件渲染 720×540 的场景；导航里只露出中间开关，由 .pixel-theme 裁成紧凑胶囊。
   站点主题仍是唯一状态源：html[data-theme] 变化时同步开关，开关变化时交给站点切换主题。 */
(function () {
  "use strict";

  var root = document.documentElement;

  function isDay() {
    return root.getAttribute("data-theme") !== "dark";
  }

  function mount(host, options) {
    if (!host) return null;
    if (host.__ylPixelTheme) return host.__ylPixelTheme;
    var engine = window.LeiBoxPixelToggle;
    if (!engine || typeof engine.mountPixelToggle !== "function") return null;
    options = options || {};

    var stage = host.querySelector(".pixel-theme__stage");
    if (!stage) {
      stage = document.createElement("div");
      stage.className = "pixel-theme__stage";
      host.appendChild(stage);
    }
    var crop = host.querySelector(".pixel-theme__crop");
    if (!crop) {
      crop = document.createElement("div");
      crop.className = "pixel-theme__crop";
      host.insertBefore(crop, stage);
      crop.appendChild(stage);
    }

    var checked = typeof options.checked === "boolean" ? options.checked : isDay();
    var instance = engine.mountPixelToggle(stage, {
      checked: checked,
      sound: false,
      onCheckedChange: function (next) {
        syncAria(next);
        if (typeof options.onChange === "function") options.onChange(next);
      }
    });

    var control = instance.root && instance.root.querySelector
      ? instance.root.querySelector(".pixel-switch")
      : null;

    function syncAria(day) {
      if (!control) return;
      control.setAttribute("aria-label", "日夜模式");
      control.setAttribute("title", day ? "切换到夜间模式" : "切换到日间模式");
    }

    function setChecked(day) {
      var next = !!day;
      var current = control ? control.getAttribute("aria-checked") === "true" : null;
      if (current !== next) instance.update({ checked: next });
      syncAria(next);
    }

    function syncFromDocument() {
      setChecked(isDay());
    }

    if (control) {
      syncAria(checked);
      control.addEventListener("focus", function () {
        window.requestAnimationFrame(function () {
          if (control.matches && control.matches(":focus-visible")) host.classList.add("is-focus");
        });
      });
      control.addEventListener("blur", function () {
        host.classList.remove("is-focus");
      });
    }

    var observer = null;
    if (typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(syncFromDocument);
      observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    }

    var api = {
      instance: instance,
      root: instance.root,
      host: host,
      setChecked: setChecked,
      sync: syncFromDocument,
      destroy: function () {
        if (observer) observer.disconnect();
        instance.destroy();
        delete host.__ylPixelTheme;
      }
    };
    host.__ylPixelTheme = api;
    return api;
  }

  window.YLPixelTheme = { mount: mount, isDay: isDay };
})();
