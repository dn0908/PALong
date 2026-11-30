/* ==========================================================================
   Scroll-driven 3D robot (Three.js via CDN — see importmap in index.html)
   - Builds a placeholder robot from simple shapes, OR loads your .glb
     when SITE_CONFIG.modelUrl is set.
   - Scroll progress comes from main.js (window.__showcase.p, 0..1).
   - If this file fails to load, the SVG fallback robot stays visible.
   ========================================================================== */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const CFG = window.SITE_CONFIG || {};
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const host = document.getElementById("scCanvas");
const labelsEl = document.getElementById("scLabels");
const fallback = document.getElementById("scFallback");

/* ---------- helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const seg = (p, a, b) => smooth(clamp((p - a) / (b - a)));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.prepend(renderer.domElement);
renderer.domElement.setAttribute("aria-hidden", "true");

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 2.8, 11);

const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(4, 8, 6);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = -4; key.shadow.camera.right = 4;
key.shadow.camera.top = 6; key.shadow.camera.bottom = -2;
key.shadow.radius = 6;
scene.add(key);
scene.add(new THREE.HemisphereLight(0xffffff, 0xc9d2de, 0.6));
const rim = new THREE.DirectionalLight(0x9fd3ff, 1.2);
rim.position.set(-5, 4, -4);
scene.add(rim);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.13 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

/* ---------- materials ---------- */
const M = {
  shell: new THREE.MeshPhysicalMaterial({ color: 0xf6f7f9, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
  bodyShell: new THREE.MeshPhysicalMaterial({ color: 0xf1f3f6, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3, transparent: true }),
  grey: new THREE.MeshStandardMaterial({ color: 0xb9c3cf, metalness: 0.45, roughness: 0.35 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2b3545, roughness: 0.55 }),
  blue: new THREE.MeshPhysicalMaterial({ color: 0x6fb6ff, roughness: 0.22, clearcoat: 1 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x0e1520, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
  led: new THREE.MeshStandardMaterial({ color: 0x7fd8ff, emissive: 0x7fd8ff, emissiveIntensity: 1.6 }),
  pcb: new THREE.MeshStandardMaterial({ color: 0x2f8a4b, roughness: 0.6 }),
  chip: new THREE.MeshStandardMaterial({ color: 0x1b1f24, roughness: 0.4, metalness: 0.3 }),
  battery: new THREE.MeshStandardMaterial({ color: 0x3a6fe0, roughness: 0.45 }),
  servo: new THREE.MeshStandardMaterial({ color: 0x2e4fa8, roughness: 0.5 }),
  ring: new THREE.MeshStandardMaterial({ color: 0x7fd8ff, emissive: 0x7fd8ff, emissiveIntensity: 0.8, transparent: true }),
};
const mesh = (geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos); m.rotation.set(...rot);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
};

/* ---------- animated face (canvas texture) ---------- */
const faceCanvas = document.createElement("canvas");
faceCanvas.width = 512; faceCanvas.height = 300;
const fctx = faceCanvas.getContext("2d");
const faceTex = new THREE.CanvasTexture(faceCanvas);
faceTex.colorSpace = THREE.SRGBColorSpace;
faceTex.anisotropy = 4;
const faceMat = new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, toneMapped: false });
const face = { expr: "greeting", lx: 0, ly: 0 };

function drawFace(t) {
  const c = fctx, cx = 256, cy = 150;
  c.clearRect(0, 0, 512, 300);
  c.save();
  c.translate(face.lx, face.ly);
  const sky = "#7fd8ff", amber = "#ffc35c";
  c.lineCap = "round"; c.lineJoin = "round";
  c.shadowBlur = 22;
  c.shadowColor = face.expr === "concern" ? amber : sky;
  c.strokeStyle = c.fillStyle = face.expr === "concern" ? amber : sky;
  c.lineWidth = 22;
  const blink = (t % 4600) > 4380 ? 0.12 : 1;
  const P = (pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); c.stroke(); };
  switch (face.expr) {
    case "greeting":
      P([cx - 150, 160, cx - 100, 80, cx - 50, 160]);
      P([cx + 50, 160, cx + 100, 80, cx + 150, 160]);
      c.lineWidth = 18; P([cx - 45, 208, cx, 244, cx + 45, 208]);
      break;
    case "listening":
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * 100, 145, 30, 52 * blink, 0, 0, Math.PI * 2); c.fill(); }
      break;
    case "concern":
      c.beginPath(); c.moveTo(cx - 140, 98); c.lineTo(cx - 62, 145); c.lineTo(cx - 140, 192); c.stroke();
      c.beginPath(); c.moveTo(cx + 140, 98); c.lineTo(cx + 62, 145); c.lineTo(cx + 140, 192); c.stroke();
      break;
    case "thinking": {
      const rr = (x, y, w, h) => { c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill(); };
      rr(cx - 160, 118, 106, 28); rr(cx + 54, 118, 106, 28);
      [-45, 0, 45].forEach((dx, i) => {
        const b = Math.max(0, Math.sin(t / 220 - i * 0.7)) * 12;
        c.globalAlpha = 0.5 + b / 24;
        c.beginPath(); c.arc(cx + dx, 212 - b, 13, 0, Math.PI * 2); c.fill();
      });
      c.globalAlpha = 1;
      break;
    }
    case "calm":
      P([cx - 148, 130, cx - 100, 186, cx - 52, 130]);
      P([cx + 52, 130, cx + 100, 186, cx + 148, 130]);
      break;
    default: // sleep
      c.beginPath(); c.moveTo(cx - 145, 150); c.lineTo(cx - 55, 150); c.moveTo(cx + 55, 150); c.lineTo(cx + 145, 150); c.stroke();
  }
  c.restore();
  faceTex.needsUpdate = true;
}

/* ---------- placeholder robot ---------- */
const root = new THREE.Group();       // whole robot (turntable)
scene.add(root);
const dock = new THREE.Group(); root.add(dock);
const lift = new THREE.Group(); root.add(lift);   // everything that lifts off the dock
const body = new THREE.Group(); lift.add(body);
const internals = new THREE.Group(); lift.add(internals);
const headYaw = new THREE.Group(); lift.add(headYaw);
const headPitch = new THREE.Group(); headYaw.add(headPitch);
const headLift = new THREE.Group(); headPitch.add(headLift);
const facePlate = new THREE.Group(); headLift.add(facePlate);
let earL, earR, bodyMesh, keyring, dockRing;
const anchors = {};

function buildPlaceholder() {
  // dock
  mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.2, 64), M.dark, dock, [0, 0.1, 0]);
  dockRing = mesh(new THREE.TorusGeometry(1.05, 0.04, 12, 80), M.ring, dock, [0, 0.21, 0], [Math.PI / 2, 0, 0]);
  anchors.dock = new THREE.Vector3(1.4, 0.15, 0.6);

  // body (lathe)
  const prof = [[0, 0], [1.12, 0], [1.24, 0.12], [1.24, 0.55], [1.12, 1.05], [0.86, 1.36], [0.5, 1.46], [0, 1.47]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  bodyMesh = mesh(new THREE.LatheGeometry(prof, 72), M.bodyShell, body, [0, 0.24, 0]);
  mesh(new THREE.CylinderGeometry(1.2, 1.18, 0.16, 64), M.dark, body, [0, 0.26, 0]);
  mesh(new RoundedBoxGeometry(0.5, 0.18, 0.12, 4, 0.06), M.led, body, [0, 0.92, 1.12], [-0.25, 0, 0]);
  // speaker grille dots
  const dotG = new THREE.SphereGeometry(0.03, 8, 8);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const a = -0.75 + i * 0.09, y = 0.75 + j * 0.1;
    mesh(dotG, M.dark, body, [Math.sin(a) * 1.2, y, Math.cos(a) * 1.2]);
  }
  // keyring loop (fixed body, back)
  keyring = mesh(new THREE.TorusGeometry(0.26, 0.06, 16, 40), M.grey, body, [0, 1.75, -0.48]);

  // internals (revealed in exploded view)
  const pcb = new THREE.Group(); internals.add(pcb);
  mesh(new THREE.BoxGeometry(1.3, 0.06, 0.9), M.pcb, pcb);
  mesh(new THREE.BoxGeometry(0.32, 0.08, 0.32), M.chip, pcb, [-0.2, 0.07, 0]);
  mesh(new THREE.BoxGeometry(0.28, 0.22, 0.3), M.grey, pcb, [0.48, 0.14, 0.22]);
  mesh(new THREE.BoxGeometry(0.28, 0.22, 0.3), M.grey, pcb, [0.48, 0.14, -0.18]);
  pcb.position.set(0, 1.0, 0); pcb.userData.spread = 1.0;
  const bat = mesh(new RoundedBoxGeometry(1.1, 0.28, 0.65, 3, 0.06), M.battery, internals, [0, 0.55, 0]);
  bat.userData.spread = 0.3;
  const spk = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 32), M.dark, internals, [-0.75, 0.75, 0.55], [Math.PI / 2, 0, 0]);
  spk.userData.spread = 0.55; spk.userData.out = new THREE.Vector3(-0.9, 0, 0.6);
  const gps = mesh(new THREE.BoxGeometry(0.34, 0.06, 0.34), new THREE.MeshStandardMaterial({ color: 0xcaa86a, roughness: 0.5 }), internals, [0.75, 0.85, 0.4]);
  gps.userData.spread = 0.8; gps.userData.out = new THREE.Vector3(0.9, 0, 0.4);
  [-0.3, 0.3].forEach((x) => {
    const mic = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 20), M.chip, internals, [x, 1.3, 0.75], [Math.PI / 2, 0, 0]);
    mic.userData.spread = 1.6; mic.userData.out = new THREE.Vector3(x * 1.5, 0, 0.5);
  });
  internals.children.forEach((c) => (c.userData.base = c.position.clone()));
  anchors.pcb = pcb; anchors.bat = bat; anchors.spk = spk;

  // neck + servos
  mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.4, 32), M.grey, lift, [0, 1.85, 0]);
  const servo = mesh(new RoundedBoxGeometry(0.5, 0.3, 0.3, 2, 0.04), M.servo, lift, [0, 1.85, 0]);
  servo.visible = false; anchors.servo = servo;

  // head
  headYaw.position.set(0, 2.0, 0);
  mesh(new RoundedBoxGeometry(3.1, 2.15, 2.0, 8, 0.72), M.shell, headLift, [0, 1.12, 0]);
  earL = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.22, 48), M.blue, headLift, [-1.6, 1.12, 0], [0, 0, Math.PI / 2]);
  earR = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.22, 48), M.blue, headLift, [1.6, 1.12, 0], [0, 0, Math.PI / 2]);
  earL.scale.set(1.35, 1, 1); earR.scale.set(1.35, 1, 1);
  const bz = new THREE.Shape(), W = 1.275, H = 0.8, R = 0.4;
  bz.moveTo(-W + R, -H); bz.lineTo(W - R, -H); bz.quadraticCurveTo(W, -H, W, -H + R);
  bz.lineTo(W, H - R); bz.quadraticCurveTo(W, H, W - R, H); bz.lineTo(-W + R, H);
  bz.quadraticCurveTo(-W, H, -W, H - R); bz.lineTo(-W, -H + R); bz.quadraticCurveTo(-W, -H, -W + R, -H);
  const bzGeo = new THREE.ExtrudeGeometry(bz, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 16 });
  bzGeo.translate(0, 0, -0.06);
  mesh(bzGeo, M.glass, facePlate, [0, 0, 0]);
  const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.35), faceMat);
  faceMesh.position.set(0, 0, 0.065);
  facePlate.add(faceMesh);
  facePlate.position.set(0, 1.12, 0.97);
  anchors.face = facePlate;
  anchors.ear = earR;
}

/* ---------- optional: your own GLB ---------- */
let customModel = null;
async function loadGLB(url) {
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const gltf = await new GLTFLoader().loadAsync(url);
  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const s = 4.2 / Math.max(size.y, 0.001);
  model.scale.setScalar(s);
  box.setFromObject(model);
  model.position.y -= box.min.y;
  model.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true;
      if (/face|screen/i.test(o.name)) o.material = faceMat;
    }
  });
  lift.add(model);
  customModel = model;
  // use a node called "Head" (case-insensitive) for nodding/turning
  let head = null;
  model.traverse((o) => { if (!head && /^head/i.test(o.name)) head = o; });
  customModel.userData.head = head;
  anchors.face = head || model;
}

if (CFG.modelUrl) {
  loadGLB(CFG.modelUrl).catch((e) => { console.warn("GLB failed, using placeholder", e); buildPlaceholder(); });
} else {
  buildPlaceholder();
}

/* ---------- labels ---------- */
const LABELS = [
  { step: 0, text: "Expressive face display", a: () => anchors.face, off: [1.2, 0.7, 0] },
  { step: 1, text: "Yaw ±45°", a: () => anchors.servo, off: [-1.4, 0, 0.3] },
  { step: 1, text: "Pitch ±20°", a: () => anchors.ear, off: [0.3, 0.6, 0] },
  { step: 2, text: "Single-board computer", a: () => anchors.pcb, off: [1.2, 0.1, 0] },
  { step: 2, text: "Battery", a: () => anchors.bat, off: [-1.1, 0, 0] },
  { step: 2, text: "Speaker + mics", a: () => anchors.spk, off: [-0.5, 0.3, 0] },
  { step: 3, text: "Magnetic dock", a: () => dock, off: [1.5, 0.2, 0.8] },
  { step: 3, text: "Keyring loop on fixed body", a: () => keyring, off: [0.2, 0.3, 0] },
];
LABELS.forEach((l) => {
  l.el = document.createElement("span");
  l.el.className = "sc-label";
  l.el.textContent = l.text;
  labelsEl.appendChild(l.el);
});
const tmp = new THREE.Vector3();

/* ---------- interaction: drag to rotate, hover to look ---------- */
let drag = 0, dragTarget = 0, dragging = false, lastX = 0;
const mouse = { x: 0, y: 0 };
host.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; host.setPointerCapture(e.pointerId); });
host.addEventListener("pointermove", (e) => {
  const r = host.getBoundingClientRect();
  mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  if (dragging) { dragTarget += (e.clientX - lastX) * 0.012; lastX = e.clientX; }
});
const endDrag = () => (dragging = false);
host.addEventListener("pointerup", endDrag);
host.addEventListener("pointercancel", endDrag);
host.addEventListener("pointerleave", () => { mouse.x = mouse.y = 0; });

/* ---------- resize / visibility ---------- */
function resize() {
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
resize();
let visible = true;
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(host);

fallback.style.display = "none";
document.getElementById("scHint").textContent = "Scroll to explore · drag to rotate";

/* ---------- animation loop ---------- */
const S = { p: 0, yaw: 0, pitch: 0 };
function frame(t) {
  requestAnimationFrame(frame);
  if (!visible) return;
  const sc = window.__showcase || { p: 0, step: 0, expr: "greeting" };
  S.p += (sc.p - S.p) * (reduce ? 1 : 0.1);
  const p = S.p;
  face.expr = sc.expr;

  // turntable
  let rotY = -0.7 + 0.7 * seg(p, 0, 0.16) + 0.75 * seg(p, 0.4, 0.47) - 0.75 * seg(p, 0.56, 0.62)
    + 2.7 * seg(p, 0.63, 0.74) - 2.7 * seg(p, 0.8, 0.92);
  if (!reduce && p < 0.02) rotY += Math.sin(t / 2400) * 0.25;
  drag += (dragTarget - drag) * 0.12;
  if (!dragging) dragTarget *= 0.985; // drift back to the scripted angle
  root.rotation.y = rotY + drag;

  // head motion: sweep in step 2 (yaw ±45°, pitch ±20°), nod at the end, else gentle look
  const q = clamp((p - 0.2) / 0.2);
  const inSweep = p > 0.2 && p < 0.4 ? Math.sin(Math.PI * q) : 0;
  let yaw = Math.sin(q * Math.PI * 2) * 0.785 * inSweep;
  let pitch = Math.sin(q * Math.PI * 4) * 0.35 * inSweep * (q > 0.5 ? 1 : 0);
  pitch += Math.sin(Math.PI * seg(p, 0.86, 0.96)) * 0.3;
  if (!inSweep) { yaw += mouse.x * 0.35; pitch += mouse.y * 0.15; }
  S.yaw += (yaw - S.yaw) * 0.15; S.pitch += (pitch - S.pitch) * 0.15;
  const headNode = customModel ? customModel.userData.head : headYaw;
  if (customModel && headNode) {
    headNode.rotation.y = S.yaw; headNode.rotation.x = S.pitch;
  } else if (!customModel) {
    headYaw.rotation.y = S.yaw; headPitch.rotation.x = S.pitch;
  }
  face.lx = mouse.x * 18; face.ly = mouse.y * 10;

  // explode (step 3)
  const e = seg(p, 0.41, 0.49) - seg(p, 0.55, 0.62);
  if (!customModel && bodyMesh) {
    headLift.position.y = 1.3 * e;
    facePlate.position.z = 0.97 + 1.0 * e;
    earL.position.x = -1.6 - 0.7 * e; earR.position.x = 1.6 + 0.7 * e;
    M.bodyShell.opacity = 1 - 0.78 * e;
    M.bodyShell.depthWrite = e < 0.05;
    bodyMesh.castShadow = e < 0.05;
    internals.visible = e > 0.01;
    anchors.servo.visible = e > 0.01;
    anchors.servo.position.y = 1.85 + 0.6 * e;
    internals.children.forEach((c) => {
      c.position.copy(c.userData.base);
      c.position.y += c.userData.spread * e * 1.4;
      if (c.userData.out) c.position.addScaledVector(c.userData.out, e);
    });
  }

  // lift off the dock + keyring (step 4)
  const L = seg(p, 0.62, 0.72);
  lift.position.y = 0.95 * L + (reduce ? 0 : Math.sin(t / 900) * 0.04 * L);
  dock.position.y = -0.1 * L;
  if (dockRing) M.ring.opacity = 1 - 0.8 * L;
  if (keyring) { const k = Math.max(0.001, seg(p, 0.6, 0.7)); keyring.scale.setScalar(k); }

  // camera
  const camZ = 11 + 2.2 * e - 1.6 * seg(p, 0.82, 0.96);
  const camY = 2.8 + 0.8 * e + 0.4 * L;
  camera.position.set(0, camY, camZ);
  camera.lookAt(0, 2.1 + 0.6 * e + 0.5 * L, 0);

  drawFace(t);
  renderer.render(scene, camera);

  // labels
  const w = host.clientWidth, h = host.clientHeight;
  LABELS.forEach((l) => {
    const obj = l.a();
    const on = !!obj && sc.step === l.step && (l.step !== 2 || e > 0.6);
    l.el.classList.toggle("on", on);
    if (!obj || !on) return;
    obj.getWorldPosition(tmp);
    tmp.x += l.off[0]; tmp.y += l.off[1]; tmp.z += l.off[2];
    tmp.project(camera);
    l.el.style.left = ((tmp.x + 1) / 2) * w + "px";
    l.el.style.top = ((1 - tmp.y) / 2) * h + "px";
  });
}
requestAnimationFrame(frame);
