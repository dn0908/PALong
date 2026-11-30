/* ==========================================================================
   POV — first-person view of an outing: what the user sees, with the robot
   docked on the dashboard (car) or clipped to the bag strap (on foot).
   pov.show({ scene, view, expr, say, sign, nod }, label)
   scenes: home | car | park | walk | rest | bus | arrive
   ========================================================================== */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LABELS = {
    home: "At home", car: "In the car", park: "Parking lot", walk: "On foot",
    rest: "Rest stop", bus: "Bus stop", arrive: "Arrived",
  };

  const SVG = `
  <svg class="pov-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="povSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcdcf7"/><stop offset="1" stop-color="#eef5fb"/></linearGradient>
      <linearGradient id="povDash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3546"/><stop offset="1" stop-color="#121821"/></linearGradient>
      <linearGradient id="povWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6eedf"/><stop offset="1" stop-color="#eadcc4"/></linearGradient>
      <pattern id="povTiles" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="#d9dde3"/><path d="M0 39.5H80M39.5 0V40" stroke="#c4cad3" stroke-width="2"/></pattern>
    </defs>

    <!-- HOME -->
    <g class="sc sc-home">
      <rect width="800" height="450" fill="url(#povWall)"/>
      <rect x="470" y="50" width="250" height="190" rx="8" fill="url(#povSky)" stroke="#fff" stroke-width="12"/>
      <path d="M595 50V240M470 145H720" stroke="#fff" stroke-width="8"/>
      <circle cx="640" cy="200" r="38" fill="#8cc28a"/><rect x="636" y="200" width="8" height="40" fill="#8a6b4a"/>
      <rect x="60" y="70" width="120" height="90" rx="6" fill="#fff" stroke="#d8c8ac" stroke-width="4"/>
      <path d="M80 135l25-30 20 22 15-12 20 20" fill="none" stroke="#9fc3e6" stroke-width="5"/>
      <path d="M0 300H800V450H0Z" fill="#c9965b"/>
      <path d="M0 300H800" stroke="#b07f45" stroke-width="6"/>
      <rect x="120" y="335" width="150" height="70" rx="4" fill="#fff" transform="rotate(-6 195 370)"/>
      <path d="M140 350h100M140 365h90M140 380h70" stroke="#c9d2de" stroke-width="5" transform="rotate(-6 195 370)"/>
      <g transform="translate(300 320)"><rect width="44" height="52" rx="8" fill="#fff" stroke="#d8c8ac" stroke-width="3"/><path d="M44 14q20 0 20 16t-20 14" fill="none" stroke="#d8c8ac" stroke-width="5"/></g>
    </g>

    <!-- CAR (driver or passenger view through the windshield) -->
    <g class="sc sc-car">
      <rect width="800" height="300" fill="url(#povSky)"/>
      <path d="M0 250Q150 200 300 238T560 228T800 240V300H0Z" fill="#a9cfa4"/>
      <path d="M340 248H460L820 450H-20Z" fill="#5d6776"/>
      <path class="pov-dash-line" d="M400 250V450" stroke="#fff" stroke-width="7" stroke-dasharray="26 30"/>
      <path d="M352 250L40 450M448 250L760 450" stroke="#e9edf2" stroke-width="5"/>
      <g class="pov-tree tl"><rect x="-6" y="0" width="12" height="40" fill="#7c5c3b"/><circle cy="-10" r="34" fill="#6fae73"/></g>
      <g class="pov-tree tr"><rect x="-6" y="0" width="12" height="40" fill="#7c5c3b"/><circle cy="-10" r="34" fill="#5f9e66"/></g>
      <g class="pov-tree tl t2"><rect x="-6" y="0" width="12" height="40" fill="#7c5c3b"/><circle cy="-10" r="30" fill="#7dba80"/></g>
      <!-- windshield frame -->
      <path d="M0 0H800V34Q400 14 0 34Z" fill="#1a222e"/>
      <path d="M0 0L70 0L0 330Z" fill="#1a222e"/><path d="M800 0L730 0L800 330Z" fill="#1a222e"/>
      <rect x="360" y="34" width="80" height="24" rx="8" fill="#2a3546"/>
      <!-- dashboard -->
      <path d="M0 352Q400 296 800 352V450H0Z" fill="url(#povDash)"/>
      <path d="M0 352Q400 296 800 352" fill="none" stroke="#3b4a62" stroke-width="5"/>
      <ellipse class="pov-dock" cx="545" cy="335" rx="58" ry="11" fill="#7fd8ff" opacity=".45"/>
      <ellipse cx="545" cy="333" rx="50" ry="8" fill="#34425a"/>
      <g class="pov-wheel"><circle cx="190" cy="500" r="150" fill="none" stroke="#0b0f15" stroke-width="30"/><circle cx="190" cy="500" r="48" fill="#0b0f15"/><path d="M60 470H320" stroke="#0b0f15" stroke-width="22"/></g>
    </g>

    <!-- PARKING -->
    <g class="sc sc-park">
      <rect width="800" height="260" fill="url(#povSky)"/>
      <rect y="250" width="800" height="200" fill="#8b939e"/>
      <path d="M80 450L210 260M300 450L340 260M520 450L470 260M740 450L600 260" stroke="#fff" stroke-width="6"/>
      <g transform="translate(120 150)"><rect x="-6" width="12" height="110" fill="#8a96a8"/><rect x="-36" y="-50" width="72" height="72" rx="12" fill="#2f6fdb"/><text x="0" y="8" text-anchor="middle" font-size="52" font-weight="700" fill="#fff" font-family="sans-serif">P</text></g>
      <g transform="translate(330 225)"><rect width="190" height="80" rx="26" fill="#eef2f6"/><rect x="18" y="12" width="154" height="30" rx="10" fill="#b8c6d6"/><rect x="10" y="56" width="34" height="12" rx="4" fill="#e2604e"/><rect x="146" y="56" width="34" height="12" rx="4" fill="#e2604e"/><text x="95" y="-14" text-anchor="middle" font-size="22" font-weight="700" fill="#18212d" font-family="monospace">ROW C</text></g>
    </g>

    <!-- WALK -->
    <g class="sc sc-walk">
      <rect width="800" height="300" fill="url(#povSky)"/>
      <path d="M0 40L280 200V300H0Z" fill="#d9b48f"/><path d="M800 60L520 200V300H800Z" fill="#c6d2df"/>
      <path d="M40 90L120 132V200L40 170Z M160 150L230 186V230L160 205Z" fill="#9fc3e6"/>
      <path d="M760 110L680 148V210L760 186Z M640 166L580 194V240L640 222Z" fill="#9fc3e6"/>
      <path d="M280 200H520L800 450H0Z" fill="url(#povTiles)"/>
      <path class="pov-walk-lines" d="M330 240H470M250 300H550M140 380H660" stroke="#c4cad3" stroke-width="4"/>
    </g>

    <!-- REST -->
    <g class="sc sc-rest">
      <rect width="800" height="300" fill="url(#povSky)"/>
      <rect y="260" width="800" height="190" fill="#a9cfa4"/>
      <rect x="120" y="80" width="22" height="200" fill="#7c5c3b"/><circle cx="131" cy="80" r="90" fill="#6fae73"/>
      <path d="M0 300Q400 260 800 300V450H0Z" fill="#d9dde3"/>
      <g transform="translate(230 270)"><rect width="420" height="22" rx="8" fill="#b07f45"/><rect y="-70" width="420" height="18" rx="8" fill="#b07f45"/><rect y="-40" width="420" height="18" rx="8" fill="#c9965b"/><rect x="20" y="22" width="16" height="60" fill="#4a5566"/><rect x="384" y="22" width="16" height="60" fill="#4a5566"/></g>
    </g>

    <!-- BUS -->
    <g class="sc sc-bus">
      <rect width="800" height="300" fill="url(#povSky)"/>
      <rect y="210" width="800" height="90" fill="#c6d2df"/>
      <rect y="290" width="800" height="160" fill="#5d6776"/>
      <path d="M0 370H800" stroke="#fff" stroke-width="6" stroke-dasharray="40 30"/>
      <g class="pov-bus"><rect x="300" y="170" width="460" height="170" rx="26" fill="#3d8ef0"/><rect x="330" y="195" width="300" height="70" rx="10" fill="#cfe6fb"/><rect x="650" y="195" width="80" height="120" rx="10" fill="#cfe6fb"/><circle cx="380" cy="345" r="26" fill="#1b2430"/><circle cx="680" cy="345" r="26" fill="#1b2430"/><rect x="660" y="150" width="90" height="28" rx="6" fill="#18212d"/><text x="705" y="170" text-anchor="middle" font-size="18" font-weight="700" fill="#ffc35c" font-family="monospace">12</text></g>
      <g transform="translate(130 120)"><rect x="-6" width="12" height="190" fill="#4a5566"/><rect x="-40" y="-40" width="80" height="70" rx="12" fill="#2f6fdb"/><rect x="-22" y="-26" width="44" height="34" rx="6" fill="#fff"/><circle cx="-12" cy="14" r="4" fill="#fff"/><circle cx="12" cy="14" r="4" fill="#fff"/></g>
    </g>

    <!-- ARRIVE -->
    <g class="sc sc-arrive">
      <rect width="800" height="300" fill="url(#povSky)"/>
      <rect y="250" width="800" height="200" fill="#e3d6c0"/>
      <g transform="translate(40 120)"><path d="M0 40L30 0H200L230 40Z" fill="#e2604e"/><path d="M30 0L50 40M80 0L90 40M130 0L130 40M180 0L170 40" stroke="#fff" stroke-width="14"/><rect x="10" y="40" width="210" height="110" fill="#f7efe2"/><circle cx="60" cy="110" r="16" fill="#e2604e"/><circle cx="96" cy="112" r="16" fill="#f2b544"/><circle cx="132" cy="110" r="16" fill="#8cc28a"/><circle cx="168" cy="112" r="16" fill="#e2604e"/></g>
      <g transform="translate(320 140)"><path d="M0 40L30 0H200L230 40Z" fill="#2f6fdb"/><path d="M30 0L50 40M80 0L90 40M130 0L130 40M180 0L170 40" stroke="#fff" stroke-width="14"/><rect x="10" y="40" width="210" height="100" fill="#f7efe2"/><circle cx="70" cy="104" r="18" fill="#f2b544"/><circle cx="120" cy="106" r="18" fill="#f2b544"/><circle cx="168" cy="104" r="18" fill="#8cc28a"/></g>
      <g transform="translate(600 110)"><path d="M0 40L30 0H200L230 40Z" fill="#f2b544"/><path d="M30 0L50 40M80 0L90 40M130 0L130 40M180 0L170 40" stroke="#fff" stroke-width="14"/><rect x="10" y="40" width="210" height="120" fill="#f7efe2"/></g>
      <g fill="#ffc35c"><circle cx="150" cy="60" r="5"/><circle cx="420" cy="80" r="4"/><circle cx="700" cy="50" r="5"/></g>
    </g>

    <!-- bag strap (on-foot scenes): the robot clips here -->
    <g class="sc-strap">
      <path d="M560 450L700 230L770 250L650 450Z" fill="#3a4556"/>
      <path d="M575 440L705 245" stroke="#566377" stroke-width="3" stroke-dasharray="8 8"/>
      <rect x="664" y="268" width="34" height="30" rx="8" fill="#d0d8e2" stroke="#5f6f84" stroke-width="3" transform="rotate(33 681 283)"/>
    </g>
  </svg>`;

  class POV {
    constructor(el) {
      this.el = el;
      el.innerHTML = `
        <div class="pov-bar">
          <span class="pov-live" aria-hidden="true"></span>
          <span class="pov-label" id="povLabel">Your view</span>
          <button class="pov-play" id="povPlay" type="button" aria-pressed="false">▶ Play the outing</button>
        </div>
        <div class="pov-stage" data-scene="home">
          ${SVG}
          <div class="pov-robot"></div>
          <div class="pov-sign" aria-hidden="true"></div>
          <div class="pov-view" aria-hidden="true"></div>
          <div class="pov-bubble" role="status" aria-live="polite"><b></b><span></span></div>
        </div>`;
      this.stage = el.querySelector(".pov-stage");
      this.label = el.querySelector(".pov-label");
      this.sign = el.querySelector(".pov-sign");
      this.viewTag = el.querySelector(".pov-view");
      this.bubble = el.querySelector(".pov-bubble");
      this.robot = new Robot(el.querySelector(".pov-robot"), { expression: "listening" });
      this.bubble.querySelector("b").textContent = (window.SITE_CONFIG || {}).robotName || "[NAME]";
      this.t = null;
    }

    show(step, label) {
      const scene = step.scene || "home";
      const prev = this.stage.dataset.scene;
      this.stage.dataset.scene = scene;
      this.stage.dataset.view = step.view || "driver";
      this.label.textContent = `Your view · ${LABELS[scene]}${label ? " — " + label : ""}`;
      this.sign.textContent = step.sign || "";
      this.sign.classList.toggle("on", !!step.sign);
      this.viewTag.textContent = scene === "car" ? (step.view === "pass" ? "Passenger seat · docked on dash" : "Driver's seat · docked on dash") : "";
      // restart one-shot animations (bus pulling in, robot hopping into place)
      if (prev !== scene && !reduce) {
        this.stage.classList.remove("enter"); void this.stage.offsetWidth; this.stage.classList.add("enter");
      }
      const span = this.bubble.querySelector("span");
      this.bubble.classList.add("swap");
      clearTimeout(this.t);
      setTimeout(() => { span.textContent = step.say || ""; this.bubble.classList.remove("swap"); }, 200);
      this.robot.setExpression(step.expr || "listening");
      this.robot.speak(true);
      // while driving, keep the robot restrained: brief speech, no big motion
      this.robot.setPose(0, scene === "car" && step.view !== "pass" ? -18 : 0);
      if (step.nod || (scene !== "car" && !reduce)) setTimeout(() => this.robot.nod(), 350);
      this.t = setTimeout(() => this.robot.speak(false), 2600);
    }
  }
  window.POV = POV;
})();
