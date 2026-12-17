/* ==========================================================================
   Ink theme transition
   --------------------------------------------------------------------------
   An organic ink front pours out of the theme switch, covers the page, flips
   the theme underneath, and then recedes to reveal it. The ink is rendered
   in a transparent WebGL2 canvas so the page itself stays visible around it.

   Visual direction inspired by the "Ink Theme Toggle" component on Framer
   Marketplace (wobbly ink frontier, tendrils, droplets). This implementation
   is original, with no runtime dependencies.
   ========================================================================== */
(function (global) {
  "use strict";

  var VERT = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

  var FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;

uniform vec2 uRes;
uniform vec2 uOrigin;
uniform float uRadius;
uniform float uTime;
uniform float uPresence;

float hash12(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p){
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    s += a * vnoise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    a *= 0.5;
  }
  return s;
}

float smin(float a, float b, float k){
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float sdTaper(vec2 p, float ang, float len, float r0, float r1){
  vec2 dir = vec2(cos(ang), sin(ang));
  float t = clamp(dot(p, dir) / max(len, 1e-4), 0.0, 1.0);
  vec2 c = dir * len * t;
  return length(p - c) - mix(r0, r1, t);
}

void main(){
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (uv - 0.5) * aspect;
  vec2 o = (uOrigin - 0.5) * aspect;
  vec2 rel = p - o;
  float R = max(uRadius, 0.0);
  float scale = smoothstep(0.0, 0.42, R);

  // Slow domain warp keeps the frontier liquid rather than a perfect circle.
  float wt = uTime;
  vec2 warp = vec2(
    0.030 * sin(rel.y * 3.4 + wt * 1.15) + 0.016 * sin(rel.x * 5.1 - rel.y * 2.2 + 1.3 + wt * 0.85),
    0.028 * sin(rel.x * 2.9 - wt * 0.95) + 0.014 * sin(rel.y * 5.7 + rel.x * 2.4 + 2.1 - wt * 0.65)
  ) * (0.35 + 0.65 * scale);
  vec2 wp = rel + warp;

  // One broad wobble and one finer ragged edge.
  float n0 = fbm(wp * 3.1 + vec2(wt * 0.23, -wt * 0.17));
  float n1 = vnoise(wp * 10.5 + vec2(-wt * 0.32, wt * 0.26));
  float rough = (n0 - 0.5) * 0.048 + (n1 - 0.5) * 0.015;
  rough *= smoothstep(0.015, 0.25, R);

  float d = length(wp) - R;

  // Tendrils: tapered arms growing out of the button, weighted toward the page.
  d = smin(d, sdTaper(wp, 1.42 + 0.07 * sin(wt * 0.8 + 0.4), R * 1.17, R * 0.027, R * 0.009), 0.028);
  d = smin(d, sdTaper(wp, 2.08 + 0.08 * sin(wt * 0.7 + 2.0), R * 1.10, R * 0.022, R * 0.008), 0.028);
  d = smin(d, sdTaper(wp, 2.78 + 0.07 * sin(wt * 0.9 + 4.2), R * 1.22, R * 0.030, R * 0.010), 0.028);
  d = smin(d, sdTaper(wp, 3.38 + 0.08 * sin(wt * 0.75 + 1.2), R * 1.08, R * 0.020, R * 0.007), 0.028);
  d = smin(d, sdTaper(wp, 4.02 + 0.07 * sin(wt * 0.85 + 3.0), R * 1.15, R * 0.026, R * 0.009), 0.028);
  d = smin(d, sdTaper(wp, 4.62 + 0.06 * sin(wt * 0.8 + 5.1), R * 1.06, R * 0.018, R * 0.006), 0.028);
  d = smin(d, sdTaper(wp, 5.24 + 0.06 * sin(wt * 0.9 + 4.0), R * 1.12, R * 0.022, R * 0.007), 0.028);
  d += rough;

  // Detached droplets / spray.
  float drop = 1e3;
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float h1 = hash12(vec2(fi * 1.37 + 2.1, 4.2));
    float h2 = hash12(vec2(fi * 2.73 + 1.7, 9.1));
    float a = 1.62 + fi * 0.49 + 0.20 * sin(wt * 0.55 + fi * 1.7);
    float dist = R * (1.12 + 0.22 * h1) + 0.002;
    float size = R * (0.006 + 0.010 * h2) + 0.0007;
    vec2 c = vec2(cos(a), sin(a)) * dist;
    drop = min(drop, length(wp - c) - size);
  }
  drop += rough * 0.30;
  d = min(d, drop);

  float aa = 1.15 / min(uRes.x, uRes.y);
  float body = 1.0 - smoothstep(-aa * 1.4, aa * 1.4, d);

  float rimW = 0.014;
  float rim = smoothstep(-rimW, -aa, d);
  float grain = vnoise(wp * 7.0 + vec2(0.0, wt * 0.22));
  vec3 ink = vec3(0.010, 0.016, 0.012) * (0.86 + 0.28 * grain);
  vec3 rimCol = vec3(0.42, 0.46, 0.42);
  vec3 col = mix(ink, rimCol, rim);

  float haloW = 0.012;
  float halo = (1.0 - smoothstep(0.0, haloW, d)) * 0.42;
  float alpha = max(body, halo) * uPresence;

  fragColor = vec4(col, clamp(alpha, 0.0, 1.0));
}`;

  var TIMING = { run: 1900 };
  var Q_FULL = 0.36;
  var Q_COMMIT = 0.36;
  var Q_RETRACT = 0.38;
  var Q_GONE = 0.94;

  function clamp01(x) {
    return Math.min(1, Math.max(0, x));
  }

  function smoothstep(a, b, x) {
    var t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  }

  function easeOutCubic(t) {
    t = clamp01(t);
    var inv = 1 - t;
    return 1 - inv * inv * inv;
  }

  function prefersReduced() {
    try {
      return !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) {
      return false;
    }
  }

  function createEngine(canvas) {
    var gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance"
    });
    if (!gl) throw new Error("WebGL2 unavailable");

    function compile(type, source) {
      var s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        var log = gl.getShaderInfoLog(s);
        gl.deleteShader(s);
        throw new Error("shader compile failed: " + log);
      }
      return s;
    }

    var vs = compile(gl.VERTEX_SHADER, VERT);
    var fs = compile(gl.FRAGMENT_SHADER, FRAG);
    var program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error("program link failed: " + gl.getProgramInfoLog(program));
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.useProgram(program);

    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var attr = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);

    var uniforms = {};
    ["uRes", "uOrigin", "uRadius", "uTime", "uPresence"].forEach(function (name) {
      uniforms[name] = gl.getUniformLocation(program, name);
    });

    return {
      gl: gl,
      canvas: canvas,
      draw: function (s) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
        gl.uniform2f(uniforms.uOrigin, s.originX, s.originY);
        gl.uniform1f(uniforms.uRadius, s.radius);
        gl.uniform1f(uniforms.uTime, s.time);
        gl.uniform1f(uniforms.uPresence, s.presence);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      resize: function (w, h, dpr) {
        var rw = Math.max(1, Math.round(w * dpr));
        var rh = Math.max(1, Math.round(h * dpr));
        if (canvas.width !== rw || canvas.height !== rh) {
          canvas.width = rw;
          canvas.height = rh;
        }
      },
      lost: function () {
        try {
          return gl.isContextLost();
        } catch (e) {
          return true;
        }
      }
    };
  }

  var engine = null;
  var engineFailed = false;
  var layer = null;
  var canvas = null;
  var active = false;

  function createLayer() {
    if (layer) return layer;
    layer = document.createElement("div");
    layer.className = "lg-ink";
    layer.setAttribute("aria-hidden", "true");
    canvas = document.createElement("canvas");
    canvas.className = "lg-ink__canvas";
    layer.appendChild(canvas);
    canvas.addEventListener("webglcontextlost", function () {
      engineFailed = true;
      engine = null;
    }, false);
    return layer;
  }

  function getEngine() {
    if (engine && !engine.lost()) return engine;
    if (engine && engine.lost()) {
      engine = null;
      engineFailed = true;
    }
    if (engineFailed) return null;
    try {
      createLayer();
      engine = createEngine(canvas);
    } catch (err) {
      engine = null;
      engineFailed = true;
      if (global.console && console.warn) console.warn("[ink] transition unavailable, using fallback", err);
      return null;
    }
    return engine;
  }

  function warm() {
    if (prefersReduced()) return null;
    return getEngine();
  }

  function fit(eng) {
    if (!eng || !layer || !layer.parentNode) return;
    var r = layer.getBoundingClientRect();
    var w = Math.max(1, r.width || global.innerWidth);
    var h = Math.max(1, r.height || global.innerHeight);
    var maxDpr = w < 700 ? 1.25 : 1.5;
    var dpr = Math.min(global.devicePixelRatio || 1, maxDpr);
    var budget = Math.min(dpr, Math.sqrt(2600000 / Math.max(1, w * h)));
    eng.resize(w, h, Math.max(0.6, budget));
  }

  function geometry(control) {
    var lr = layer && layer.getBoundingClientRect ? layer.getBoundingClientRect() : null;
    var r = control && control.getBoundingClientRect ? control.getBoundingClientRect() : null;
    var x = 0.5;
    var y = 0.5;
    if (lr && r && lr.width > 0 && lr.height > 0) {
      x = clamp01((r.left + r.width / 2 - lr.left) / lr.width);
      y = 1 - clamp01((r.top + r.height / 2 - lr.top) / lr.height);
    }
    var w = lr && lr.width > 0 ? lr.width : Math.max(1, global.innerWidth);
    var h = lr && lr.height > 0 ? lr.height : Math.max(1, global.innerHeight);
    var aspect = w / h;
    var ox = (x - 0.5) * aspect;
    var oy = y - 0.5;
    var farX = Math.max(Math.abs(ox + aspect / 2), Math.abs(ox - aspect / 2));
    var farY = Math.max(Math.abs(oy + 0.5), Math.abs(oy - 0.5));
    var maxD = Math.sqrt(farX * farX + farY * farY);
    return { x: x, y: y, radiusFull: maxD + 0.18 };
  }

  function stateAt(q, origin, radiusFull, elapsedMs) {
    var R;
    if (q < Q_RETRACT) {
      R = radiusFull * smoothstep(0.0, Q_FULL, q);
    } else {
      R = radiusFull * (1 - easeOutCubic(clamp01((q - Q_RETRACT) / (Q_GONE - Q_RETRACT))));
    }
    return {
      originX: origin.x,
      originY: origin.y,
      radius: R,
      time: elapsedMs / 1000,
      presence: 1 - smoothstep(0.93, 0.97, q)
    };
  }

  function play(next, control, apply, done) {
    if (active) return false;
    if (prefersReduced()) return false;
    if (typeof apply !== "function") return false;
    if (typeof global.requestAnimationFrame !== "function") return false;

    var eng = getEngine();
    if (!eng) return false;

    active = true;
    var layerEl = createLayer();
    document.body.appendChild(layerEl);
    fit(eng);

    var geom = geometry(control);
    var root = document.documentElement;
    var started = (global.performance && performance.now) ? performance.now() : Date.now();
    var applied = false;
    var finished = false;
    var rafId = 0;
    var commitTimer = 0;
    var finishTimer = 0;

    if (control) {
      control.classList.add("is-turning");
      control.setAttribute("aria-busy", "true");
    }

    function commit() {
      if (applied) return;
      applied = true;
      root.classList.add("lg-instant");
      try {
        apply();
      } catch (err) {
        if (global.console && console.warn) console.warn("[ink] theme apply failed", err);
      }
      var clearInstant = function () {
        root.classList.remove("lg-instant");
      };
      if (typeof global.requestAnimationFrame === "function") {
        global.requestAnimationFrame(function () {
          global.requestAnimationFrame(clearInstant);
        });
      }
      global.setTimeout(clearInstant, 180);
    }

    function onResize() {
      if (finished) return;
      fit(engine);
      geom = geometry(control);
    }

    function frame(now) {
      if (finished) return;
      var elapsed = Math.max(0, (now || started) - started);
      var q = clamp01(elapsed / TIMING.run);
      var state = stateAt(q, geom, geom.radiusFull, elapsed);
      if (engine) {
        try {
          engine.draw(state);
        } catch (err) {
          engineFailed = true;
          engine = null;
        }
      }
      if (q < 1) rafId = global.requestAnimationFrame(frame);
    }

    function finish() {
      if (finished) return;
      finished = true;
      if (!applied) commit();
      active = false;
      if (rafId) global.cancelAnimationFrame(rafId);
      global.clearTimeout(commitTimer);
      global.clearTimeout(finishTimer);
      global.removeEventListener("resize", onResize);
      if (layerEl.parentNode) layerEl.parentNode.removeChild(layerEl);
      if (canvas) {
        canvas.width = 1;
        canvas.height = 1;
      }
      if (control) {
        control.classList.remove("is-turning");
        control.removeAttribute("aria-busy");
      }
      if (typeof done === "function") {
        try {
          done();
        } catch (err) {
          if (global.console && console.warn) console.warn("[ink] done callback failed", err);
        }
      }
    }

    global.addEventListener("resize", onResize);
    commitTimer = global.setTimeout(commit, Math.round(TIMING.run * Q_COMMIT));
    finishTimer = global.setTimeout(finish, TIMING.run);

    rafId = global.requestAnimationFrame(frame);
    return true;
  }

  // Compile/warm the shader when the user shows clear intent to toggle the theme.
  function warmOnIntent() {
    var host = document.querySelector("[data-pixel-theme-toggle]");
    if (!host) return;
    var fired = false;
    var run = function () {
      if (fired) return;
      fired = true;
      warm();
    };
    host.addEventListener("pointerenter", run, { passive: true });
    host.addEventListener("pointerdown", run, { passive: true });
    host.addEventListener("focusin", run, { passive: true });
    var idleWarm = function () {
      if (document.visibilityState === "hidden") return;
      warm();
    };
    if (typeof global.requestIdleCallback === "function") {
      global.requestIdleCallback(idleWarm, { timeout: 2500 });
    } else {
      global.setTimeout(idleWarm, 1800);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", warmOnIntent);
  } else {
    warmOnIntent();
  }

  global.LeiBoxInk = {
    timing: TIMING,
    warm: warm,
    play: play,
    reduced: prefersReduced
  };
})(window);
