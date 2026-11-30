/* ==========================================================================
   Problem charts · Animated storyboard · Software architecture demos
   ========================================================================== */
(function () {
  const CFG = window.SITE_CONFIG || {};
  const NAME = CFG.robotName || "[NAME]";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fill = (s) => s.replaceAll("{N}", NAME);

  /* ======================= 1. animated problem charts ======================= */
  function countUp(el) {
    const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = to.toFixed(dec) + suf; return; }
    const t0 = performance.now(), dur = 1400;
    (function tick(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (to * e).toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  $$(".dots").forEach((d) => {
    for (let i = 0; i < 5; i++) {
      const s = document.createElement("i");
      // 5 dots each = "1×"; the reference row fills one
      if (i < +d.dataset.n) s.className = "on";
      s.style.transitionDelay = i * 160 + "ms";
      d.appendChild(s);
    }
  });
  const chartObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("play");
    $$(".count", e.target).forEach(countUp);
    chartObs.unobserve(e.target);
  }), { threshold: 0.35 });
  $$(".chart-card").forEach((c) => chartObs.observe(c));

  /* ======================= 2. animated storyboard ======================= */
  const STORY = [
    { t: "The challenge", d: "Driving feels harder lately, and there's no clear plan for what comes next.", s: "", f: "60% 45%" },
    { t: "Plan together", d: "At the kitchen table, goals become a first outing recipe — at their own pace.", s: "Let's plan Saturday's market trip. You choose the pace.", f: "70% 60%" },
    { t: "Attach & go", d: "A magnetic dock on the dashboard; a clip for the bag later on.", s: "Docked and ready. I'll keep it short while you drive.", f: "30% 50%" },
    { t: "On the road", d: "Brief, timely voice prompts — never a screen to read.", s: "In half a mile, turn right.", f: "80% 55%" },
    { t: "Stay safe", d: "Early, calm alerts when traffic gets complicated.", s: "Car merging on the left — easy does it.", f: "70% 65%" },
    { t: "Park & transition", d: "Parking spot saved. The companion moves from car to bag.", s: "Row C, saved. Clip me on and let's walk.", f: "50% 55%" },
    { t: "Stay connected", d: "Sharing the day with family — by invitation, not surveillance.", s: "Want to send Jamie a photo from the market?", f: "65% 45%" },
    { t: "A new way forward", d: "Practiced routes make the bus a confident option — before driving ends.", s: "Route 12 is here. Front seats on the left.", f: "70% 55%" },
  ];
  const imgs = CFG.storyImages || STORY.map((_, i) => `assets/images/story/panel-${i + 1}.jpg`);
  const frames = $("#storyFrames"), thumbs = $("#storyThumbs");
  if (frames) {
    STORY.forEach((st, i) => {
      const im = document.createElement("img");
      im.src = imgs[i]; im.alt = `Scene ${i + 1}: ${st.t}. ${st.d}`;
      im.style.transformOrigin = st.f;
      im.loading = i < 2 ? "eager" : "lazy";
      frames.appendChild(im);
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("role", "tab");
      b.innerHTML = `<img src="${imgs[i]}" alt="" loading="lazy"/><span><b>${String(i + 1).padStart(2, "0")}</b> ${st.t}</span><i class="tprog"></i>`;
      b.addEventListener("click", () => { go(i); restart(); });
      thumbs.appendChild(b);
    });
    let cur = -1, playing = !reduce, timer = null, inView = false;
    const DUR = 6000;
    const playBtn = $("#storyPlay");
    function go(i) {
      cur = (i + STORY.length) % STORY.length;
      $$("img", frames).forEach((im, k) => im.classList.toggle("on", k === cur));
      $$("button", thumbs).forEach((b, k) => {
        b.classList.toggle("on", k === cur); b.classList.toggle("seen", k < cur);
        b.setAttribute("aria-selected", k === cur);
        const p = $(".tprog", b); p.style.animation = "none"; void p.offsetWidth;
        p.style.animation = k === cur && playing ? `tprog ${DUR}ms linear forwards` : "";
      });
      const st = STORY[cur], ov = $(".story-overlay");
      ov.classList.remove("in"); void ov.offsetWidth; ov.classList.add("in");
      $("#storyStep").textContent = `${String(cur + 1).padStart(2, "0")} / 08`;
      $("#storyTitle").textContent = st.t;
      $("#storyText").textContent = st.d;
      $("#storySays").textContent = st.s ? fill(st.s) : "";
      $("#storySaysWrap").hidden = !st.s;
      $("#moodBar").style.width = 8 + (cur / 7) * 92 + "%";
    }
    function restart() {
      clearInterval(timer);
      if (playing && inView) timer = setInterval(() => go(cur + 1), DUR);
    }
    function setPlaying(on) {
      playing = on;
      playBtn.textContent = on ? "❚❚" : "▶";
      playBtn.setAttribute("aria-label", on ? "Pause" : "Play");
      go(cur); restart();
    }
    playBtn.addEventListener("click", () => setPlaying(!playing));
    $("#storyPrev").addEventListener("click", () => { go(cur - 1); restart(); });
    $("#storyNext").addEventListener("click", () => { go(cur + 1); restart(); });
    $("#story").addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { go(cur + 1); restart(); }
      if (e.key === "ArrowLeft") { go(cur - 1); restart(); }
    });
    $("#story").tabIndex = 0;
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) go(cur < 0 ? 0 : cur); restart(); }, { threshold: 0.4 }).observe($("#story"));
    go(0);
  }

  /* ======================= 3. software architecture ======================= */
  const NODES = {
    mic: ["Sense", "Mic array + DSP", "Two microphones with noise suppression and echo cancellation, so speech is clear in a moving car.", "2-mic HAT with on-board DSP"],
    imu: ["Sense", "IMU motion", "Accelerometer + gyroscope. Tells driving, walking and resting apart, and notices when the robot is lifted.", "6-axis IMU over I²C"],
    dock: ["Sense", "Dock sensor", "Detects which dock it's on — dashboard, seatbelt or none — through magnet and contact pins.", "Hall sensor + pogo pins"],
    gps: ["Sense", "GPS", "Position for parking memory and outing practice. Stored on the robot only.", "u-blox class GNSS module"],
    wake: ["Understand", "Wake word + VAD", "Listens only for its name; nothing is recorded or processed before that.", "openWakeWord or Porcupine (candidate)"],
    stt: ["Understand", "Speech-to-text", "Turns speech into text fully offline — no internet needed on rural roads.", "Vosk or whisper.cpp (candidate)"],
    intent: ["Understand", "Intent parser", "Maps phrases like “where did I park?” to actions. Small and predictable by design.", "Rule/grammar-based, LLM optional later"],
    ctx: ["Understand", "Context detector", "Fuses dock, motion and time to decide: home, driving, parked or walking.", "Sensor-fusion rules"],
    loc: ["Understand", "Location & parking memory", "Saves where you parked and where you are in an outing recipe.", "Local geofences"],
    state: ["Decide", "State manager", "The heart of the robot: a finite-state machine that knows the current situation and what's allowed in it.", "Python finite-state machine"],
    policy: ["Decide", "Behavior policy", "Driving rules: brief voice, minimal face, no large head motion, haptics for routine cues. Relaxed when parked or walking.", "Context → output rules"],
    recipe: ["Decide", "Outing recipe engine", "Steps, rest stops and backups for each outing; tracks practice progress over weeks.", "Recipe JSON + scheduler"],
    store: ["Decide", "Local storage", "Recipes, parking spots and travel logs stay on the robot, encrypted.", "SQLite, encrypted at rest"],
    tts: ["Act", "Voice (TTS)", "A warm, clear voice at a comfortable pace and volume for older listeners.", "Piper offline TTS (candidate)"],
    face: ["Act", "Face display", "Renders the handful of expressions: greeting, listening, concern, thinking, calm.", "TFT over SPI"],
    motion: ["Act", "Head motion", "Pitch ±20° nods, yaw ±45° turns toward the person being addressed.", "2 servos via PWM driver"],
    haptic: ["Act", "Seatbelt haptics", "Breathing rhythms and tap patterns through the seatbelt dock — no eyes needed.", "Vibration motor, BLE link"],
    share: ["Act · opt-in", "Opt-in sharing", "Shares a photo or “I'm home” with family, or hands off to a ride service — only after you confirm.", "Companion app / phone call"],
  };
  const EDGES = [["mic", "wake"], ["wake", "stt"], ["stt", "intent"], ["intent", "state"], ["imu", "ctx"], ["dock", "ctx"], ["ctx", "state"], ["gps", "loc"],
    ["loc", "recipe"], ["state", "policy"], ["recipe", "policy"], ["recipe", "store"], ["loc", "store"], ["policy", "tts"], ["policy", "face"], ["policy", "motion"], ["policy", "haptic"], ["policy", "share"]];
  const arch = $("#arch");
  if (arch) {
    const svg = $("#archEdges"), NS = "http://www.w3.org/2000/svg";
    const nodeEl = (id) => $(`.node[data-id="${id}"]`, arch);
    function drawEdges() {
      const R = arch.getBoundingClientRect();
      svg.setAttribute("viewBox", `0 0 ${R.width} ${R.height}`);
      svg.innerHTML = "";
      EDGES.forEach(([a, b]) => {
        const A = nodeEl(a).getBoundingClientRect(), B = nodeEl(b).getBoundingClientRect();
        let d;
        if (Math.abs(A.left - B.left) < 10) { // same lane → vertical link
          const x = A.right - R.left - 14, y1 = A.bottom - R.top, y2 = B.top - R.top;
          d = `M${x} ${y1} L${x} ${y2}`;
        } else {
          const x1 = A.right - R.left, y1 = A.top + A.height / 2 - R.top, x2 = B.left - R.left, y2 = B.top + B.height / 2 - R.top, m = (x1 + x2) / 2;
          d = `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
        }
        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", d); p.dataset.a = a; p.dataset.b = b;
        svg.appendChild(p);
      });
    }
    new ResizeObserver(drawEdges).observe(arch);
    addEventListener("load", drawEdges);

    const showNode = (id) => {
      const [k, t, d, tech] = NODES[id];
      $("#niK").textContent = k; $("#niT").textContent = t; $("#niD").textContent = d;
      $("#niTech").textContent = "Built with: " + tech;
      $$(".node", arch).forEach((n) => n.classList.toggle("sel", n.dataset.id === id));
    };
    $$(".node", arch).forEach((n) => n.addEventListener("click", () => showNode(n.dataset.id)));

    const highlight = (ids) => {
      const set = new Set(ids);
      arch.classList.toggle("focus", ids.length > 0);
      $$(".node", arch).forEach((n) => n.classList.toggle("lit", set.has(n.dataset.id)));
      $$("path", svg).forEach((p) => p.classList.toggle("lit", set.has(p.dataset.a) && set.has(p.dataset.b)));
    };

    // --- trace a request ---
    const TRACES = [
      { label: "“Hey {N}, where did I park?”", steps: [
        ["mic", "audio frame captured (noise-suppressed)"], ["wake", "wake word detected → start listening"],
        ["stt", "transcript: “where did I park”"], ["intent", "intent = parking.recall"],
        ["state", "state = PARKED_WALKING → allowed"], ["store", "lookup last_parking → Lot B, row C"],
        ["policy", "walking: full voice + face OK"], ["tts", "say: “Lot B, row C — about 3 minutes back.”"],
        ["face", "expression = greeting"], ["motion", "nod()"]] },
      { label: "70 minutes of driving (no voice)", steps: [
        ["imu", "continuous vehicle motion for 70 min"], ["dock", "docked: dashboard"], ["ctx", "context = DRIVING, long stint"],
        ["state", "trigger fatigue_check"], ["policy", "driving: one short prompt, no head motion"],
        ["haptic", "seatbelt: two soft taps"], ["tts", "say: “Rest stop with a café in 4 miles — stop there?”"], ["face", "expression = concern (static)"]] },
      { label: "Turn coming up on a recipe", steps: [
        ["gps", "position update"], ["loc", "0.5 mi before turn on recipe ‘Market’"], ["recipe", "next step: right into Lot B"],
        ["state", "state = DRIVING_SEATBELT"], ["policy", "seatbelt dock → haptics first, voice brief"],
        ["haptic", "pattern: three taps"], ["tts", "say: “Right turn ahead.”"]] },
      { label: "“Send Jamie a photo”", steps: [
        ["mic", "audio frame captured"], ["wake", "wake word detected"], ["stt", "transcript: “send Jamie a photo”"],
        ["intent", "intent = share.photo(contact=Jamie)"], ["state", "state = WALKING"], ["policy", "sharing needs spoken confirmation"],
        ["tts", "ask: “Send the market photo to Jamie?” → “yes”"], ["share", "sent to Jamie only · nothing else shared"], ["face", "expression = greeting"]] },
    ];
    const box = $("#traceBtns"), con = $("#console");
    let runId = 0;
    TRACES.forEach((tr) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = fill(tr.label);
      b.addEventListener("click", async () => {
        const id = ++runId;
        $$(".chip", box).forEach((x) => x.classList.toggle("active", x === b));
        con.textContent = `> ${fill(tr.label)}\n`;
        const done = [];
        for (let i = 0; i < tr.steps.length; i++) {
          if (id !== runId) return;
          const [node, msg] = tr.steps[i];
          done.push(node);
          highlight(done);
          $$(".node", arch).forEach((n) => n.classList.toggle("pulse", n.dataset.id === node));
          con.textContent += `[${String(i * 120).padStart(4, "0")}ms] ${node.padEnd(7)} ${fill(msg)}\n`;
          con.scrollTop = con.scrollHeight;
          await new Promise((r) => setTimeout(r, reduce ? 60 : 650));
        }
        if (id === runId) con.textContent += "✓ done — all on-device";
      });
      box.appendChild(b);
    });

    // --- context-aware behavior ---
    const POLICY = {
      home: { expr: "greeting", rows: [["Voice", "Full conversation", 3], ["Face", "Fully expressive", 3], ["Head motion", "Free", 3], ["Haptics", "Off", 0], ["Prompts", "Planning & practice", 2]] },
      dash: { expr: "listening", rows: [["Voice", "Brief, one prompt at a time", 1], ["Face", "Minimal, static", 1], ["Head motion", "Slow turns only", 1], ["Haptics", "Optional", 1], ["Prompts", "Safety & route only", 1]] },
      belt: { expr: "calm", rows: [["Voice", "Rare, very brief", 1], ["Face", "Off (out of view)", 0], ["Head motion", "None", 0], ["Haptics", "Primary channel", 3], ["Prompts", "Taps & breathing rhythm", 2]] },
      park: { expr: "greeting", rows: [["Voice", "Full", 3], ["Face", "Expressive", 3], ["Head motion", "Free", 3], ["Haptics", "Off", 0], ["Prompts", "Parking memory, next step", 2]] },
      walk: { expr: "listening", rows: [["Voice", "Conversational", 2], ["Face", "Glanceable", 2], ["Head motion", "Small", 1], ["Haptics", "Off", 0], ["Prompts", "Rests, crossings, buses", 3]] },
    };
    const MODS = { home: ["mic", "wake", "stt", "intent", "state", "policy", "recipe", "store", "tts", "face", "motion"],
      dash: ["mic", "wake", "stt", "intent", "imu", "dock", "ctx", "gps", "loc", "state", "policy", "recipe", "tts", "face"],
      belt: ["imu", "dock", "ctx", "gps", "loc", "state", "policy", "recipe", "haptic", "tts"],
      park: ["dock", "imu", "ctx", "gps", "loc", "state", "policy", "store", "tts", "face", "motion"],
      walk: ["mic", "wake", "stt", "intent", "imu", "ctx", "gps", "loc", "state", "policy", "recipe", "tts", "face", "motion", "share"] };
    const ctxRobot = new Robot($("#ctxRobot"), { expression: "greeting" });
    const tbody = $("#policyTbl tbody");
    function setCtx(s) {
      $$("#ctxChips .chip").forEach((c) => c.classList.toggle("active", c.dataset.s === s));
      const P = POLICY[s];
      ctxRobot.setExpression(P.expr);
      ctxRobot.haptic(s === "belt");
      if (s === "home" || s === "park") ctxRobot.nod();
      tbody.innerHTML = P.rows.map(([k, v, n]) =>
        `<tr><th>${k}</th><td>${v}</td><td class="lvl" aria-label="level ${n} of 3">${[1, 2, 3].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</td></tr>`).join("");
      runId++; highlight(MODS[s]);
    }
    $$("#ctxChips .chip").forEach((c) => c.addEventListener("click", () => setCtx(c.dataset.s)));
    setCtx("home");

    // --- key functions ---
    const FEATS = [
      ["🎙", "Voice assist", "Hands-free questions and reminders.", ["mic", "wake", "stt", "intent", "tts"]],
      ["➜", "Guidance", "Short, early route prompts.", ["gps", "loc", "recipe", "policy", "tts", "haptic"]],
      ["⚠", "Safety alerts", "Calm, early warnings; fatigue checks.", ["imu", "ctx", "state", "policy", "haptic", "face"]],
      ["P", "Parking memory", "Remembers where you parked.", ["gps", "dock", "loc", "store", "tts"]],
      ["♥", "Stay connected", "Share the day — by invitation.", ["intent", "policy", "share"]],
      ["▣", "New mobility practice", "Try buses and rides before you need them.", ["recipe", "loc", "store", "tts"]],
      ["☰", "Outing recipes", "Plans with rests, backups and people.", ["recipe", "store", "state", "policy"]],
    ];
    const grid = $("#featGrid");
    FEATS.forEach(([ic, t, d, mods]) => {
      const el = document.createElement("button");
      el.type = "button"; el.className = "feat";
      el.innerHTML = `<span class="f-ic" aria-hidden="true">${ic}</span><b>${t}</b><span>${d}</span>`;
      const on = () => { runId++; highlight(mods); };
      el.addEventListener("mouseenter", on); el.addEventListener("focus", on); el.addEventListener("click", on);
      el.addEventListener("mouseleave", () => highlight([]));
      grid.appendChild(el);
    });
  }
})();
