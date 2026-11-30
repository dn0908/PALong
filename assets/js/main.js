/* ==========================================================================
   Page interactions (no build step, no dependencies)
   ========================================================================== */
(function () {
  const CFG = window.SITE_CONFIG || {};
  const NAME = CFG.robotName || "[NAME]";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fill = (s) => s.replaceAll("{N}", NAME);

  /* ---------- 1. config ---------- */
  $$(".rn").forEach((el) => (el.textContent = NAME));
  document.title = `${NAME} — Mobility changes. Independence continues.`;
  if (CFG.explodedImage) $("#explodedImg").src = CFG.explodedImage;
  if (CFG.repoUrl) $("#repoLink").href = CFG.repoUrl;
  if (CFG.contactEmail) { const c = $("#contactLink"); c.href = "mailto:" + CFG.contactEmail; c.textContent = CFG.contactEmail; }

  /* ---------- 2. nav ---------- */
  const nav = $("#nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 30), { passive: true });
  const menuBtn = $("#menuBtn"), links = $("#navLinks");
  menuBtn.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  $$("a", links).forEach((a) => a.addEventListener("click", () => { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", false); }));

  const ts = $("#textSize");
  const setLarge = (on) => { document.documentElement.classList.toggle("large-text", on); ts.setAttribute("aria-pressed", on); };
  try { setLarge(localStorage.getItem("largeText") === "1"); } catch (e) {}
  ts.addEventListener("click", () => {
    const on = ts.getAttribute("aria-pressed") !== "true";
    setLarge(on);
    try { localStorage.setItem("largeText", on ? "1" : "0"); } catch (e) {}
  });

  const navMap = { overview: "overview", meet: "overview", problem: "overview", experience: "experience", recipes: "experience", journey: "experience", design: "design", research: "research", "open-source": "research", team: "team" };
  const secObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const target = navMap[e.target.id];
      $$("a", links).forEach((a) => a.classList.toggle("current", a.getAttribute("href") === "#" + target));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section[id]").forEach((s) => secObs.observe(s));

  /* ---------- 3. reveal ---------- */
  const rev = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); rev.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 60 + "ms"; rev.observe(el); });

  /* ---------- 4. hero robot ---------- */
  const hero = new Robot($("#heroRobot"), { expression: "sleep" });
  if (CFG.heroImage) {
    $("#heroRobot").hidden = true;
    const img = $("#heroImg"); img.src = CFG.heroImage; img.alt = `${NAME} robot`; img.hidden = false;
  }
  const bubble = $("#heroBubble");
  let bubbleT;
  const say = (text) => {
    clearTimeout(bubbleT);
    bubble.classList.add("swap");
    bubbleT = setTimeout(() => { bubble.textContent = fill(text); bubble.classList.remove("swap"); }, 180);
  };

  let tracking = false;
  async function wake() {
    document.body.classList.add("ready");
    await sleep(reduce ? 0 : 500);
    hero.setExpression("listening");
    await sleep(reduce ? 0 : 700);
    hero.setExpression("greeting");
    hero.speak(true);
    say("Hi, I'm {N}. Let's keep you going places.");
    await hero.nod();
    hero.speak(false);
    await sleep(900);
    hero.setExpression("listening");
    tracking = true;
  }

  // intro overlay
  const intro = $("#intro");
  const endIntro = () => { if (intro.classList.contains("done")) return; intro.classList.add("done"); wake(); };
  $(".intro-skip").addEventListener("click", endIntro);
  intro.addEventListener("click", endIntro);
  if (reduce) endIntro(); else setTimeout(endIntro, 2100);

  const heroSec = $("#overview"), heroRobotEl = $("#heroRobot");
  heroSec.addEventListener("pointermove", (e) => {
    if (!tracking) return;
    const r = heroRobotEl.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
    const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.35)) / (innerHeight / 2)));
    hero.lookAt(nx, ny);
  });
  heroSec.addEventListener("pointerleave", () => tracking && hero.lookAt(0, 0));

  const heroActs = {
    greeting: () => { hero.setExpression("greeting"); say("A few warm expressions — easy to read at a glance."); },
    nod: () => { hero.setExpression("greeting"); hero.nod().then(() => hero.shake()); say("I nod to acknowledge, and turn to face whoever I'm talking to."); },
    listening: () => { hero.setExpression("listening"); hero.speak(true); say("Just talk to me. No screens to tap while driving."); setTimeout(() => hero.speak(false), 2200); },
    haptic: () => { hero.setExpression("calm"); hero.haptic(true); say("On the seatbelt I tap gently — breathe in… and out."); setTimeout(() => hero.haptic(false), 3200); },
    bag: () => { hero.setExpression("greeting"); say("Parked! I saved the spot. Clip me on and let's walk."); },
  };
  $$(".callout").forEach((b) => {
    const run = () => { tracking = false; heroActs[b.dataset.act](); setTimeout(() => { tracking = true; }, 2600); };
    b.addEventListener("click", run);
    b.addEventListener("mouseenter", run);
  });

  // gently reveal callout labels one at a time so visitors notice them
  const callouts = $$(".callout");
  let peekI = 0;
  if (!reduce) setInterval(() => {
    callouts.forEach((c, i) => c.classList.toggle("peek", i === peekI));
    peekI = (peekI + 1) % (callouts.length + 1);
  }, 2600);

  const phaseInfo = {
    drive: ["listening", "Drive: I keep it short and calm, and you stay in control."],
    transition: ["thinking", "Transition: let's try the bus to the market — while you still drive."],
    live: ["greeting", "Live: same friends, same places, new ways to get there."],
  };
  $$(".phase").forEach((p) => p.addEventListener("click", () => {
    $$(".phase").forEach((q) => { q.classList.toggle("active", q === p); q.setAttribute("aria-selected", q === p); });
    const [ex, txt] = phaseInfo[p.dataset.phase];
    hero.setExpression(ex); say(txt); hero.nod();
  }));

  /* ---------- 5. simulator window ---------- */
  const sim = new Robot($("#simRobot"), { expression: "listening" });
  const stage = $("#simStage"), capText = $(".cap-text", stage);
  const pitch = $("#pitch"), yaw = $("#yaw"), pOut = $("#pitchOut"), yOut = $("#yawOut");
  const seatD = $(".seat-driver"), seatP = $(".seat-pass");
  const meter = $("#hapticMeter");
  for (let i = 0; i < 18; i++) meter.appendChild(document.createElement("i"));
  const bars = $$("i", meter);

  let hapticMode = null, hapticT0 = 0;
  (function hapticLoop(t) {
    bars.forEach((b, i) => {
      let h = 8;
      if (hapticMode === "breath") {
        const cyc = ((t - hapticT0) / 1000) % 10; // 4s in, 6s out
        const amp = cyc < 4 ? cyc / 4 : 1 - (cyc - 4) / 6;
        h = 8 + amp * 50 * (0.6 + 0.4 * Math.sin(i * 0.7 + t / 300));
      } else if (hapticMode === "taps") {
        const ph = ((t - hapticT0) / 1000) % 2.4;
        const on = [0, 0.4, 0.8].some((s) => ph > s && ph < s + 0.2);
        h = on ? 56 - Math.abs(i - 9) * 3 : 8;
      } else if (hapticMode === "two") {
        const ph = ((t - hapticT0) / 1000) % 2;
        const on = [0, 0.4].some((s) => ph > s && ph < s + 0.2);
        h = on ? 50 - Math.abs(i - 9) * 3 : 8;
      }
      b.style.height = h + "px";
    });
    requestAnimationFrame(hapticLoop);
  })(0);

  const setCaption = (text) => { capText.textContent = fill(text); };
  const setAddr = (who) => { seatD.classList.toggle("addr", who === "driver"); seatP.classList.toggle("addr", who === "pass"); };
  const syncSliders = (p = 0, y = 0) => { pitch.value = p; yaw.value = y; pOut.textContent = p + "°"; yOut.textContent = y + "°"; };
  const setExprChip = (ex) => $$("#exprChips .chip").forEach((c) => c.classList.toggle("active", c.dataset.expr === ex));

  const SCEN = {
    dash: [
      { t: "Start of trip", d: "Greeting + nod", steps: [
        { expr: "greeting", say: "Good morning! Market run? I'll stay quiet while you drive.", nod: true, speak: true, ms: 3200 },
        { expr: "listening", say: "Say “hey {N}” anytime.", ms: 2200 }] },
      { t: "Unfamiliar route", d: "Thinking → one clear prompt", steps: [
        { expr: "thinking", say: "Checking the detour on Elm Street…", ms: 1800 },
        { expr: "listening", say: "In half a mile, turn right on Oak. I'll remind you once more.", speak: true, ms: 3200 }] },
      { t: "Fatigue check", d: "Concern, gently", steps: [
        { expr: "concern", say: "You've been driving 70 minutes. There's a rest stop with a café in 4 miles — stop there?", speak: true, ms: 3600 },
        { expr: "greeting", say: "Great. I'll guide you in.", nod: true, ms: 2000 }] },
      { t: "Passenger present", d: "Turns to show who it's addressing", steps: [
        { expr: "listening", say: "(to driver) Parking lot is on the left after the light.", yaw: -30, addr: "driver", speak: true, ms: 3000 },
        { expr: "greeting", say: "(to passenger) Maria, could you check if they have a bench by the entrance?", yaw: 34, addr: "pass", speak: true, ms: 3400 },
        { expr: "listening", say: "Thanks! Back to the road.", yaw: 0, addr: null, ms: 1800 }] },
    ],
    belt: [
      { t: "Calm breathing", d: "Haptic rhythm, no voice", steps: [
        { expr: "calm", say: "(haptic only) Breathe in for 4 … out for 6.", haptic: "breath", ms: 9000 }] },
      { t: "Turn coming up", d: "Three soft taps", steps: [
        { expr: "listening", say: "(haptic) Three soft taps = your turn is next. Eyes stay on the road.", haptic: "taps", ms: 5000 }] },
      { t: "Gentle reminder", d: "Two taps + short voice", steps: [
        { expr: "listening", say: "(two taps) Mirrors before changing lanes.", haptic: "two", speak: true, ms: 4200 }] },
    ],
    bag: [
      { t: "Leaving the car", d: "Parking memory", steps: [
        { expr: "greeting", say: "Parked on level 2, row C — saved. Shall we walk to the bus stop?", speak: true, nod: true, ms: 3600 }] },
      { t: "Time to rest", d: "Planned break", steps: [
        { expr: "calm", say: "There's a bench by the library in 200 feet. Take a 5-minute break?", speak: true, ms: 3400 }] },
      { t: "Bus arriving", d: "Practice a new route", steps: [
        { expr: "thinking", say: "Checking Route 12…", ms: 1500 },
        { expr: "listening", say: "Route 12 arrives in 6 minutes. Front seats are on the left.", speak: true, ms: 3200 }] },
      { t: "Share the day", d: "Connection, by invitation", steps: [
        { expr: "greeting", say: "Want me to send Jamie a photo from the market? Only if you'd like.", speak: true, nod: true, ms: 3600 }] },
    ],
  };

  let ctx = "dash", runId = 0;
  const scenBox = $("#scenarios");
  function renderScenarios() {
    scenBox.innerHTML = "";
    SCEN[ctx].forEach((s, i) => {
      const b = document.createElement("button");
      b.className = "scen"; b.type = "button";
      b.innerHTML = `<span class="play" aria-hidden="true">▶</span><span><b>${s.t}</b><span class="d">${s.d}</span></span>`;
      b.addEventListener("click", () => play(i, b));
      scenBox.appendChild(b);
    });
  }
  async function play(i, btn) {
    const id = ++runId;
    $$(".scen").forEach((x) => x.classList.toggle("playing", x === btn));
    for (const st of SCEN[ctx][i].steps) {
      if (id !== runId) return;
      sim.setExpression(st.expr); setExprChip(st.expr);
      setCaption(st.say);
      sim.speak(!!st.speak);
      if (st.haptic !== undefined) { hapticMode = st.haptic; hapticT0 = performance.now(); sim.haptic(true); }
      if (st.yaw !== undefined) { sim.setPose(0, st.yaw); syncSliders(0, st.yaw); setAddr(st.addr); }
      if (st.nod) sim.nod();
      await sleep(reduce ? 1200 : st.ms);
    }
    if (id !== runId) return;
    sim.speak(false); sim.haptic(false); hapticMode = null;
    btn.classList.remove("playing");
  }
  function setCtx(c) {
    runId++; ctx = c; stage.dataset.ctx = c;
    sim.speak(false); sim.haptic(false); hapticMode = null; setAddr(null);
    sim.setPose(0, 0); syncSliders();
    $$(".wtab").forEach((t) => { const on = t.dataset.ctx === c; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); });
    const intro = { dash: "On the dashboard: voice-first, short, and turns to face who it's talking to.", belt: "On the seatbelt: gentle haptic rhythms that don't need your eyes.", bag: "On your bag: a walking partner for buses, benches, and new routes." }[c];
    sim.setExpression(c === "belt" ? "calm" : "listening"); setExprChip(sim.expression);
    setCaption(intro);
    renderScenarios();
  }
  $$(".wtab").forEach((t) => t.addEventListener("click", () => setCtx(t.dataset.ctx)));
  $$("#exprChips .chip").forEach((c) => c.addEventListener("click", () => { runId++; sim.setExpression(c.dataset.expr); setExprChip(c.dataset.expr); }));
  $("#btnNod").addEventListener("click", () => { sim.nod(); syncSliders(); setCaption("Nod — “Got it.”"); });
  $("#btnShake").addEventListener("click", () => { sim.shake(); syncSliders(); setCaption("Shake — “Not that exit — the next one.”"); });
  const onSlide = () => { pOut.textContent = pitch.value + "°"; yOut.textContent = yaw.value + "°"; sim.setPose(+pitch.value, +yaw.value); setAddr(+yaw.value < -15 ? "driver" : +yaw.value > 15 ? "pass" : null); };
  pitch.addEventListener("input", onSlide); yaw.addEventListener("input", onSlide);
  setCtx("dash");

  /* ---------- 6. car → bag ---------- */
  const swapRobot = new Robot($("#swapRobot"), { expression: "greeting" });
  const swapScene = $("#swapScene"), swapBtn = $("#swapBtn"), swapSteps = $$(".swap-steps li");
  let swapState = 0, swapBusy = false;
  const showStep = (i) => swapSteps.forEach((li, k) => li.classList.toggle("on", k === i));
  swapBtn.addEventListener("click", async () => {
    if (swapBusy) return; swapBusy = true;
    if (swapState === 0) {
      swapRobot.setExpression("thinking"); swapScene.className = "swap-scene s1"; showStep(1);
      await sleep(reduce ? 50 : 1100);
      swapScene.className = "swap-scene s2"; showStep(2);
      await sleep(reduce ? 50 : 1100);
      swapRobot.setExpression("greeting"); swapRobot.nod();
      swapBtn.innerHTML = 'Back to the car <span aria-hidden="true">↺</span>'; swapState = 1;
    } else {
      swapRobot.setExpression("listening"); swapScene.className = "swap-scene"; showStep(0);
      await sleep(reduce ? 50 : 1100);
      swapBtn.innerHTML = 'Detach &amp; go <span aria-hidden="true">→</span>'; swapState = 0;
    }
    swapBusy = false;
  });

  /* ---------- 7. outing recipes ---------- */
  const DEST = {
    market: { title: "Saturday at the farmers market", place: "Farmers market", walk: 6, social: "Meet Jamie by the flower stand" },
    library: { title: "Tuesday at the library", place: "Public library", walk: 5, social: "Book club with friends at 11:00" },
    cafe: { title: "Coffee with Ruth", place: "Ruth's favorite café", walk: 9, social: "Ruth is saving you a seat" },
    clinic: { title: "Thursday check-up", place: "Community clinic", walk: 7, social: "Text your daughter when you're done" },
  };
  const state = { dest: "market", mode: "bus" };
  const walkMax = $("#walkMax"), walkOut = $("#walkOut"), share = $("#shareToggle");
  let progress = -1;

  // each step: ic icon, t title, s detail, scene (POV view), say (what the robot says), expr, view, sign
  let steps = [];
  function build() {
    const d = DEST[state.dest], wm = +walkMax.value;
    steps = [];
    steps.push({ ic: "⌂", t: "Ready check at home", s: fill("{N} checks the weather, bus pass, water and glasses."),
      scene: "home", expr: "greeting", say: "Good morning! Clear skies today. Bus pass, water, glasses — all set?" });
    const walkLeg = (from, mins) => {
      if (mins > wm) {
        steps.push({ ic: "↗", t: `Walk ${Math.ceil(mins / 2)} min`, s: from, scene: "walk", expr: "listening", say: "Nice and steady. A bench is coming up in a few minutes." });
        steps.push({ ic: "◡", t: "Rest stop", s: "Shaded bench — take 5 minutes.", scene: "rest", expr: "calm", say: "Bench on your right. Take five — there's no rush." });
        steps.push({ ic: "↗", t: `Walk ${Math.floor(mins / 2)} min`, s: "Steady pace, no rush.", scene: "walk", expr: "listening", say: "Rested? Let's keep going — almost there." });
      } else steps.push({ ic: "↗", t: `Walk ${mins} min`, s: from, scene: "walk", expr: "listening", say: "Let's go. I'll let you know about curbs and crossings." });
    };
    if (state.mode === "bus") {
      walkLeg("To the Oak St. bus stop.", d.walk + 4);
      steps.push({ ic: "▣", t: "Route 12 · every 20 min", s: fill("Front seats on the left. {N} taps twice before your stop."),
        scene: "bus", expr: "greeting", say: "Route 12 is arriving. Front seats are on the left — I'll tap twice before our stop." });
    } else if (state.mode === "ride") {
      steps.push({ ic: "☏", t: "Book a ride by phone", s: "A ride service you can simply call (e.g., GoGoGrandparent) — no app needed.",
        scene: "home", expr: "thinking", say: "Shall I remind you to call the ride service at 9:30? It's just a phone call." });
      steps.push({ ic: "◉", t: "Door-to-door pickup", s: fill("{N} reminds you 10 minutes before."),
        scene: "car", view: "pass", expr: "greeting", say: "Your ride is here. I'll sit on the dash — enjoy the view." });
    } else if (state.mode === "friend") {
      steps.push({ ic: "♥", t: "Ruth picks you up at 10:00", s: "Shared plan — she gets a heads-up, nothing more.",
        scene: "car", view: "pass", expr: "calm", say: "Ruth's here! I'll stay quiet so you two can catch up." });
    } else {
      steps.push({ ic: "▭", t: "Drive to a familiar lot", s: "Lot B — short, known route.",
        scene: "car", view: "driver", expr: "listening", sign: "↱  Lot B · 0.5 mi", say: "In half a mile, turn right into Lot B." });
      steps.push({ ic: "P", t: fill("Park & detach {N}"), s: "Spot saved: row C. Clip onto your bag.",
        scene: "park", expr: "greeting", say: "Parked in row C — saved. Lift me off the dock and clip me on." });
      walkLeg("From the lot to the entrance.", d.walk);
    }
    steps.push({ ic: "★", t: d.place, s: share.checked ? d.social : "Enjoy — no rush to head back.",
      scene: "arrive", expr: "greeting", say: share.checked ? `We made it! ${d.social}.` : "We made it! Take your time." });
    const ret = {
      bus: "Bus back at 1:15 pm. <b>Backup:</b> call a ride service.",
      ride: "Return pickup booked for 1:00 pm. <b>Backup:</b> Route 12 bus.",
      friend: "Ruth drives you home. <b>Backup:</b> Route 12 bus or a phone-booked ride.",
      drive: fill("Walk back to Lot B — {N} remembers row C. <b>Backup:</b> ride service."),
    }[state.mode];

    $("#rcTitle").textContent = d.title;
    const walkTotal = steps.filter((s) => s.ic === "↗").reduce((a, s) => a + parseInt(s.t.replace(/\D/g, "")), 0);
    $("#rcMeta").textContent = `${steps.length} steps · ${walkTotal} min walking · rests every ≤ ${wm} min`;
    const ol = $("#rcSteps"); ol.innerHTML = "";
    steps.forEach((s, i) => {
      const li = document.createElement("li");
      li.style.animationDelay = i * 50 + "ms";
      li.innerHTML = `<span class="rc-ic" aria-hidden="true">${s.ic}</span><span><b>${s.t}</b><small>${s.s}</small></span>`;
      li.addEventListener("click", () => { stopAuto(); progress = i; updateProgress(); });
      ol.appendChild(li);
    });
    $("#rcReturn").innerHTML = "<b>Return plan</b> — " + ret.replace("<b>Backup:</b>", "<br/><b>Backup:</b>");
    stopAuto();
    progress = -1; updateProgress();
  }

  const pov = new POV($("#pov"));
  function updateProgress() {
    const lis = $$("#rcSteps li");
    lis.forEach((li, i) => { li.classList.toggle("done", i < progress); li.classList.toggle("now", i === progress); });
    const btn = $("#practiceBtn");
    if (progress < 0) {
      $("#rcProgress").textContent = "Not started"; btn.innerHTML = 'Practice this recipe <span aria-hidden="true">→</span>';
      pov.show({ scene: "home", expr: "listening", say: fill("Pick a recipe, then press Practice — I'll walk you through it.") }, "Preview");
    } else if (progress >= lis.length) {
      $("#rcProgress").textContent = "Practiced ✓ — saved to your recipes"; btn.innerHTML = 'Practice again <span aria-hidden="true">↺</span>';
      pov.show({ scene: "home", expr: "greeting", say: "Home again. Nice outing! I saved this recipe for next time.", nod: true }, "Back home");
    } else {
      $("#rcProgress").textContent = `Step ${progress + 1} of ${lis.length}`; btn.innerHTML = 'Next step <span aria-hidden="true">→</span>';
      pov.show(steps[progress], `Step ${progress + 1} · ${steps[progress].t}`);
    }
  }
  $("#practiceBtn").addEventListener("click", () => {
    stopAuto();
    const n = steps.length;
    progress = progress >= n ? 0 : progress + 1;
    updateProgress();
  });
  // auto-play the whole outing in the first-person view
  let autoT = null;
  const playBtn = $("#povPlay");
  function stopAuto() { clearInterval(autoT); autoT = null; playBtn.innerHTML = "▶ Play the outing"; playBtn.setAttribute("aria-pressed", "false"); }
  playBtn.addEventListener("click", () => {
    if (autoT) return stopAuto();
    playBtn.innerHTML = "❚❚ Pause"; playBtn.setAttribute("aria-pressed", "true");
    if (progress < 0 || progress >= steps.length) progress = 0; else progress++;
    updateProgress();
    autoT = setInterval(() => {
      progress++;
      updateProgress();
      if (progress >= steps.length) stopAuto();
    }, 4600);
  });
  $$("#recipeForm .chips").forEach((g) => $$(".chip", g).forEach((c) => c.addEventListener("click", () => {
    $$(".chip", g).forEach((x) => x.classList.toggle("active", x === c));
    state[g.dataset.name] = c.dataset.v; build();
  })));
  walkMax.addEventListener("input", () => { walkOut.textContent = walkMax.value + " min"; build(); });
  share.addEventListener("change", build);
  build();

  /* ---------- 8. design hotspots (positions are % of the exploded image) ---------- */
  const PARTS = [
    { x: 47, y: 9, c: "product", n: "Head shell", r: "3D-printed, rounded and soft-edged with large blue ‘ears’ so it reads as friendly, not technical.", cost: 6 },
    { x: 37, y: 26, c: "hw", n: "Face display (TFT)", r: "Small, bright, high-contrast screen. Shows a few simple expressions — never dense text while driving.", cost: 18 },
    { x: 47, y: 38, c: "mech", n: "Pitch / yaw servos", r: "Two micro-servos: pitch ±20° for nodding, yaw ±45° to face the driver or passenger.", cost: 12 },
    { x: 46, y: 59, c: "hw", n: "Single-board computer", r: "Raspberry Pi 4 class board runs voice, state management and outing logs on-device.", cost: 45 },
    { x: 34, y: 52, c: "hw", n: "Microphones + DSP", r: "Two mics with noise reduction for clear speech in a moving car.", cost: 14 },
    { x: 33, y: 67, c: "hw", n: "Speaker", r: "Clear, warm voice at a comfortable volume; tuned for older listeners.", cost: 4 },
    { x: 61, y: 54, c: "hw", n: "GPS module", r: "Parking memory and outing practice, stored locally. Location is shared only by choice.", cost: 12 },
    { x: 61, y: 63, c: "hw", n: "IMU sensor", r: "Detects docking, pick-up and walking context so behavior adapts automatically.", cost: 5 },
    { x: 49, y: 72, c: "hw", n: "Battery pack", r: "Rechargeable cell for a day out; charges on the car dock.", cost: 14 },
    { x: 48, y: 87, c: "product", n: "Base & status light", r: "Weighted, stable base; one soft light shows listening and charging status.", cost: 6 },
    { x: 72, y: 82, c: "mech", n: "Magnetic dock", r: "Magnets for easy alignment plus a mechanical latch so it stays put on the road.", cost: 8 },
    { x: 89, y: 82, c: "mech", n: "Bag clip / keyring", r: "Attached to the fixed body (not the moving head) so the neck stays free.", cost: 3 },
    { x: 13, y: 18, c: "sw", n: "Expression & state manager", r: "Switches behavior by context: restrained while driving, more expressive when parked or walking.", cost: 0 },
    { x: 24, y: 38, c: "sw", n: "On-board voice", r: "Pre-built voice prompts and offline speech; no cloud or subscription required for essentials.", cost: 0 },
    { x: 14, y: 70, c: "sw", n: "Outing recipes & log", r: "Saves routes, rest stops and backups you've practiced — yours to share, or not.", cost: 0 },
  ];
  const CAT = { product: "Product design", mech: "Mechanical", hw: "Hardware", sw: "Software" };
  const ex = $("#exploded");
  const total = PARTS.reduce((a, p) => a + p.cost, 0);
  $("#bomTotal").textContent = "≈ $" + total;
  PARTS.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "hot"; b.type = "button"; b.dataset.c = p.c;
    b.style.left = p.x + "%"; b.style.top = p.y + "%";
    b.textContent = i + 1; b.setAttribute("aria-label", p.n);
    b.addEventListener("click", () => {
      $$(".hot", ex).forEach((h) => h.classList.toggle("active", h === b));
      $("#ppCat").textContent = CAT[p.c];
      $("#ppName").textContent = p.n;
      $("#ppRole").textContent = p.r;
      $("#ppCost").textContent = p.cost ? `Est. cost ≈ $${p.cost}` : "Open-source software · $0";
    });
    ex.appendChild(b);
  });
  $$("#designFilter .chip").forEach((c) => c.addEventListener("click", () => {
    $$("#designFilter .chip").forEach((x) => x.classList.toggle("active", x === c));
    $$(".hot", ex).forEach((h) => h.classList.toggle("dim", c.dataset.f !== "all" && h.dataset.c !== c.dataset.f));
  }));

  /* ---------- 9. 3D showcase scroll (drives robot3d.js; SVG fallback if 3D can't load) ---------- */
  const sc = $("#meet"), scSteps = $$("#scSteps li"), scBar = $("#scBar");
  const fb = new Robot($("#scFallback"), { expression: "greeting" });
  const STEP_EXPR = ["greeting", "listening", "thinking", "calm", "greeting"];
  window.__showcase = { p: 0, step: 0, expr: "greeting" };
  let lastStep = -1;
  function onShowcaseScroll() {
    const r = sc.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    window.__showcase.p = p;
    scBar.style.width = (p * 100).toFixed(1) + "%";
    const s = Math.min(4, Math.floor(p * 5));
    if (s !== lastStep) {
      lastStep = s;
      window.__showcase.step = s;
      window.__showcase.expr = STEP_EXPR[s];
      scSteps.forEach((li, i) => li.classList.toggle("on", i === s));
      fb.setExpression(STEP_EXPR[s]);
      if (s === 1) fb.shake(); else if (s === 4) fb.nod();
    }
  }
  addEventListener("scroll", onShowcaseScroll, { passive: true });
  addEventListener("resize", onShowcaseScroll);
  onShowcaseScroll();

  window.__site = { NAME, reduce };
})();
