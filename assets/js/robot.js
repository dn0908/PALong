/* ==========================================================================
   Robot component — a placeholder SVG robot with expressive face + pitch/yaw.
   Usage:  const r = new Robot(el, { size: "lg" });
           r.setExpression("greeting" | "listening" | "concern" | "thinking" | "calm" | "sleep")
           r.setPose(pitch, yaw)   // pitch ±20°, yaw ±45°
           r.nod(); r.shake(); r.lookAt(nx, ny)  // nx, ny in -1..1
           r.speak(true|false)
   Replace this file (or set heroImage in config.js) when the final design is ready.
   ========================================================================== */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let uid = 0;

  const TEMPLATE = (id) => `
  <svg viewBox="0 0 400 440" class="robot-svg" role="img" aria-label="Companion robot illustration">
    <defs>
      <linearGradient id="shell${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3e8ef"/>
      </linearGradient>
      <linearGradient id="body${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9e0e9"/>
      </linearGradient>
      <linearGradient id="ear${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#9fd3ff"/><stop offset="1" stop-color="#3f8fe0"/>
      </linearGradient>
      <radialGradient id="glass${id}" cx="0.3" cy="0.2" r="0.9">
        <stop offset="0" stop-color="#26324a"/><stop offset="1" stop-color="#101724"/>
      </radialGradient>
      <filter id="glow${id}" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <clipPath id="screenClip${id}"><rect x="98" y="98" width="204" height="124" rx="38"/></clipPath>
    </defs>

    <ellipse class="r-shadow" cx="200" cy="414" rx="120" ry="14" fill="#1b2430" opacity=".12"/>

    <g class="r-all">
      <!-- body -->
      <g class="r-body">
        <path d="M122 292 Q122 262 154 262 H246 Q278 262 278 292 L292 370 Q295 394 270 394 H130 Q105 394 108 370 Z"
              fill="url(#body${id})" stroke="#5f6f84" stroke-width="2.5"/>
        <rect x="112" y="384" width="176" height="20" rx="10" fill="#3a4556"/>
        <g fill="#5f6f84" opacity=".55">
          ${Array.from({ length: 20 }, (_, i) => `<circle cx="${140 + (i % 5) * 9}" cy="${300 + Math.floor(i / 5) * 9}" r="2"/>`).join("")}
        </g>
        <rect class="r-led" x="182" y="334" width="36" height="14" rx="7" fill="#7fd8ff" filter="url(#glow${id})"/>
      </g>
      <!-- neck -->
      <rect x="176" y="238" width="48" height="30" rx="6" fill="#b9c3cf" stroke="#5f6f84" stroke-width="2"/>
      <!-- head -->
      <g class="r-head">
        <ellipse class="r-ear r-ear-l" cx="72" cy="160" rx="16" ry="38" fill="url(#ear${id})" stroke="#5f6f84" stroke-width="2"/>
        <ellipse class="r-ear r-ear-r" cx="328" cy="160" rx="16" ry="38" fill="url(#ear${id})" stroke="#5f6f84" stroke-width="2"/>
        <rect x="70" y="68" width="260" height="184" rx="72" fill="url(#shell${id})" stroke="#5f6f84" stroke-width="2.5"/>
        <g class="r-turn">
          <rect x="92" y="92" width="216" height="136" rx="44" fill="#cfd7e2" opacity=".6"/>
          <rect x="98" y="98" width="204" height="124" rx="38" fill="url(#glass${id})"/>
          <g clip-path="url(#screenClip${id})">
            <g class="r-face" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow${id})">
              <g class="r-look">
                <g class="expr" data-expr="sleep" stroke="#7fd8ff" stroke-width="9" fill="none">
                  <path d="M138 166 H176"/><path d="M224 166 H262"/>
                </g>
                <g class="expr" data-expr="greeting" stroke="#7fd8ff" stroke-width="10" fill="none">
                  <path d="M136 170 Q157 138 178 170"/><path d="M222 170 Q243 138 264 170"/>
                  <path d="M182 194 Q200 208 218 194"/>
                </g>
                <g class="expr" data-expr="listening" fill="#7fd8ff">
                  <ellipse class="blink" cx="160" cy="160" rx="13" ry="22"/>
                  <ellipse class="blink" cx="240" cy="160" rx="13" ry="22"/>
                </g>
                <g class="expr" data-expr="concern" stroke="#ffc35c" stroke-width="10" fill="none">
                  <path d="M140 140 L172 160 L140 180"/><path d="M260 140 L228 160 L260 180"/>
                </g>
                <g class="expr" data-expr="thinking" fill="#7fd8ff">
                  <rect x="136" y="146" width="44" height="12" rx="6"/>
                  <rect x="220" y="146" width="44" height="12" rx="6"/>
                  <circle class="dot d1" cx="182" cy="190" r="6"/>
                  <circle class="dot d2" cx="200" cy="190" r="6"/>
                  <circle class="dot d3" cx="218" cy="190" r="6"/>
                </g>
                <g class="expr" data-expr="calm" stroke="#7fd8ff" stroke-width="9" fill="none">
                  <path d="M138 156 Q157 176 176 156"/><path d="M224 156 Q243 176 262 156"/>
                </g>
              </g>
            </g>
          </g>
          <!-- screen glare -->
          <path d="M122 108 Q170 100 214 104" stroke="#fff" stroke-opacity=".12" stroke-width="6" fill="none" stroke-linecap="round"/>
        </g>
        <!-- voice waves -->
        <g class="r-waves" stroke="#2f6fdb" stroke-width="5" fill="none" stroke-linecap="round">
          <path class="w1" d="M352 136 Q364 160 352 184"/>
          <path class="w2" d="M368 122 Q388 160 368 198"/>
        </g>
      </g>
    </g>
    <!-- haptic rings (seatbelt mode) -->
    <g class="r-haptic" fill="none" stroke="#2f6fdb" stroke-width="3">
      <ellipse class="h1" cx="200" cy="396" rx="130" ry="20"/>
      <ellipse class="h2" cx="200" cy="396" rx="130" ry="20"/>
    </g>
  </svg>`;

  class Robot {
    constructor(el, opts = {}) {
      this.el = el;
      this.id = ++uid;
      el.innerHTML = TEMPLATE(this.id);
      el.classList.add("robot");
      this.svg = el.querySelector("svg");
      this.head = el.querySelector(".r-head");
      this.turn = el.querySelector(".r-turn");
      this.look = el.querySelector(".r-look");
      this.earL = el.querySelector(".r-ear-l");
      this.earR = el.querySelector(".r-ear-r");
      this.body = el.querySelector(".r-all");
      this.cur = { pitch: 0, yaw: 0, lx: 0, ly: 0 };
      this.tgt = { pitch: 0, yaw: 0, lx: 0, ly: 0 };
      this.busy = false;
      this.t0 = performance.now();
      this.setExpression(opts.expression || "listening");
      this._loop = this._loop.bind(this);
      requestAnimationFrame(this._loop);
    }

    setExpression(name) {
      this.expression = name;
      this.el.dataset.expr = name;
      this.el.querySelectorAll(".expr").forEach((g) =>
        g.classList.toggle("on", g.dataset.expr === name)
      );
      this.el.dispatchEvent(new CustomEvent("robot:expr", { detail: name }));
    }

    setPose(pitch = 0, yaw = 0) {
      this.tgt.pitch = Math.max(-20, Math.min(20, pitch));
      this.tgt.yaw = Math.max(-45, Math.min(45, yaw));
      if (reduce) Object.assign(this.cur, this.tgt);
    }

    lookAt(nx, ny) {
      if (this.busy) return;
      this.tgt.lx = nx * 14;
      this.tgt.ly = ny * 8;
      this.setPose(ny * 10, nx * 28);
    }

    speak(on) { this.el.classList.toggle("is-speaking", !!on); }
    haptic(on) { this.el.classList.toggle("is-haptic", !!on); }

    _sequence(frames, step = 260) {
      if (this.busy) return Promise.resolve();
      this.busy = true;
      return new Promise((res) => {
        frames.forEach(([p, y], i) => setTimeout(() => this.setPose(p, y), i * step));
        setTimeout(() => {
          this.setPose(0, 0);
          this.busy = false;
          res();
        }, frames.length * step);
      });
    }
    nod() { return this._sequence([[16, 0], [-4, 0], [14, 0], [0, 0]]); }
    shake() { return this._sequence([[0, -32], [0, 30], [0, -24], [0, 18], [0, 0]], 220); }

    _loop(t) {
      const k = reduce ? 1 : 0.14;
      for (const key of ["pitch", "yaw", "lx", "ly"]) {
        this.cur[key] += (this.tgt[key] - this.cur[key]) * k;
      }
      const { pitch, yaw, lx, ly } = this.cur;
      const y = yaw / 45; // -1..1
      this.head.setAttribute("transform", `rotate(${(pitch * 0.9).toFixed(2)} 200 250)`);
      this.turn.setAttribute("transform", `translate(${(y * 34).toFixed(2)} ${(pitch * 0.5).toFixed(2)}) scale(${(1 - Math.abs(y) * 0.12).toFixed(3)} 1)`);
      this.turn.style.transformOrigin = "200px 160px";
      this.look.setAttribute("transform", `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`);
      // ears: the one we turn toward slides behind the head
      this.earL.setAttribute("transform", `translate(${(y * 10).toFixed(2)} 0) scale(${(1 + Math.min(0, y) * 0.8).toFixed(3)} 1)`);
      this.earR.setAttribute("transform", `translate(${(y * 10).toFixed(2)} 0) scale(${(1 - Math.max(0, y) * 0.8).toFixed(3)} 1)`);
      this.earL.style.transformOrigin = "72px 160px";
      this.earR.style.transformOrigin = "328px 160px";
      if (!reduce) {
        const b = Math.sin((t - this.t0) / 900) * 2.2;
        this.body.setAttribute("transform", `translate(0 ${b.toFixed(2)})`);
      }
      requestAnimationFrame(this._loop);
    }
  }

  window.Robot = Robot;
})();
