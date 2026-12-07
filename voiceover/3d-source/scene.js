import * as THREE from './node_modules/three/build/three.module.js';
import { RoundedBoxGeometry } from './node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';

// ---------- timing (matches Eva sentence placement) ----------
const SEG = [[0.0, 3.69], [4.156, 6.536], [7.001, 10.786], [11.25, 14.419], [14.826, 21.571],
  [22.036, 26.691], [27.028, 32.159], [32.624, 37.813], [38.103, 42.678]];
let tot = 0; for (const [a, e] of SEG) tot += e - a;
const G = (44.2 - 0.3 - tot) / 8; const P = [0.3];
for (let i = 0; i < 8; i++) P.push(P[i] + (SEG[i][1] - SEG[i][0]) + G);
export const S = [0, ...P.slice(1).map(p => p - 0.2), 45];

const W = 1080, H = 1920;
const C = { navy: 0x0E191F, turq: 0x58CFCC, white: 0xF1F5F7, gray: 0x5D666B, yel: 0xFFCF50 };
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const lerpV = (a, b, k) => new THREE.Vector3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1820);
scene.fog = new THREE.Fog(0x0b1820, 30, 70);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 200);

const mats = {};
function M(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!mats[key]) mats[key] = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, ...opts });
  return mats[key];
}
let ROUND = 0;
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene) {
  const r = Math.min(ROUND, w / 2.2, h / 2.2, d / 2.2);
  const m = new THREE.Mesh(r > 0.004 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), typeof mat === 'number' ? M(mat) : mat);
  m.position.set(x, y, z); parent.add(m); return m;
}

// ---------- canvas textures ----------
const icon = new Image(); icon.src = 'icon.png';
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.userData = { c, g }; return t;
}
const hex = n => '#' + n.toString(16).padStart(6, '0');
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(0x7fa6c8, 0x1a2228, 0.9));
const moon = new THREE.DirectionalLight(0xbcd4ff, 0.9); moon.position.set(-10, 20, 15); scene.add(moon);
const shopLight = new THREE.PointLight(0xfff1dd, 30, 14, 1.6); shopLight.position.set(-3.5, 3.4, -3); scene.add(shopLight);
const shopTurq = new THREE.PointLight(C.turq, 6, 7, 1.8); shopTurq.position.set(-3.5, 4.2, 1.6); scene.add(shopTurq);
const fill = new THREE.PointLight(0xfff6ee, 14, 10, 1.5); fill.position.set(-2.0, 3.2, 0.2); scene.add(fill);
const nextLight = new THREE.PointLight(0xffc477, 45, 14, 1.6); nextLight.position.set(4, 3.4, -3); scene.add(nextLight);
const lamp1 = new THREE.PointLight(0xffe3b0, 25, 16, 1.7); lamp1.position.set(-9, 5, 4); scene.add(lamp1);
const lamp2 = new THREE.PointLight(0xffe3b0, 25, 16, 1.7); lamp2.position.set(9, 5, 4); scene.add(lamp2);

// ---------- street ----------
box(80, 0.2, 40, 0x1c2a31, 0, -0.1, 0);                     // ground
box(80, 0.02, 8, 0x22313a, 0, 0.01, 8);                      // road
for (let x = -36; x < 36; x += 4) box(1.8, 0.03, 0.18, 0xd8dde0, x, 0.02, 8);
box(80, 0.25, 4, 0x46545c, 0, 0.12, 2);                      // sidewalk
box(80, 0.27, 0.2, 0x5f6e76, 0, 0.13, 4);                    // curb
// background buildings with lit windows
const winTex = canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#1a2a33'; g.fillRect(0, 0, w, h);
  for (let y = 16; y < h; y += 48) for (let x = 16; x < w; x += 48) {
    g.fillStyle = Math.random() < 0.35 ? '#ffd98a' : '#26404d'; g.fillRect(x, y, 26, 30);
  }
});
winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
const bdata = [[-22, 14, 6], [-15, 18, 7], [-8, 12, 6], [0, 20, 7], [8, 15, 6], [15, 22, 7], [22, 13, 6], [-28, 16, 5], [28, 17, 5]];
for (const [x, h, w] of bdata) {
  const t = winTex.clone(); t.needsUpdate = true; t.repeat.set(w / 4, h / 8);
  box(w, h, 5, new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, flatShading: true }), x, h / 2, -16);
}
// street lamps
for (const x of [-9, 9]) {
  box(0.15, 5, 0.15, 0x2c3a42, x, 2.5, 3.6); box(0.9, 0.12, 0.2, 0x2c3a42, x, 5, 3.9);
  box(0.5, 0.15, 0.35, new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffe2a0, emissiveIntensity: 2 }), x, 4.9, 4.1);
}
// plants
function plant(x, z) {
  box(0.5, 0.5, 0.5, 0x8a5a3c, x, 0.5, z);
  const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), M(0x3f8a5a)); c.position.set(x, 1.15, z); scene.add(c);
}
plant(-7.6, 0.8); plant(0.25, 0.8); plant(7.8, 0.8);

// ---------- shops ----------
function signTex(text, fg, bg) {
  return canvasTex(1024, 192, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = fg; g.font = '700 110px Readex'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 6);
  });
}
const glass = new THREE.MeshStandardMaterial({ color: 0x9fd8e8, transparent: true, opacity: 0.12, roughness: 0.1 });
function shop(x0, x1, wallCol, floorCol, sign, signFg, signBg, glowCol) {
  const cx = (x0 + x1) / 2, w = x1 - x0, d = 7;
  box(w, 0.05, d, floorCol, cx, 0.27, -d / 2);                          // floor
  box(w, 4.2, 0.2, wallCol, cx, 2.1, -d);                               // back wall
  box(0.2, 4.2, d, wallCol, x0, 2.1, -d / 2); box(0.2, 4.2, d, wallCol, x1, 2.1, -d / 2);
  box(w, 0.2, d, 0x2a3940, cx, 4.2, -d / 2);                            // ceiling
  box(w + 0.4, 1.2, 0.5, 0x23343d, cx, 4.6, 0);                          // fascia
  const s = box(w - 0.6, 0.9, 0.06, new THREE.MeshStandardMaterial({ map: signTex(sign, signFg, signBg), emissive: 0xffffff, emissiveMap: signTex(sign, signFg, signBg), emissiveIntensity: 0.9 }), cx, 4.6, 0.28);
  for (const px of [x0, x1]) box(0.35, 4.2, 0.4, 0x23343d, px, 2.1, 0); // pillars
  box(w, 0.6, 0.3, 0x23343d, cx, 0.55, 0);                               // base
  const g = box(w, 3.3, 0.05, glass, cx, 2.5, 0);
  const strip = box(w, 0.06, 0.06, new THREE.MeshStandardMaterial({ color: glowCol, emissive: glowCol, emissiveIntensity: 2 }), cx, 4.0, 0.25);
  return { s, g };
}
const shopA = shop(-7, -0.2, 0x2e4a57, 0x8a9aa2, 'CLIP & CUT', hex(C.turq), hex(C.navy), C.turq);
const shopB = shop(0.6, 7.4, 0x6b4a3a, 0xb79a7a, 'STYLE HOUSE', '#ffd27a', '#3a2418', 0xffb45a);
// door gap in glass (visual): darker door frame
box(1.3, 3.0, 0.08, 0x1d2b31, -3.6, 1.8, 0.05).material = new THREE.MeshStandardMaterial({ color: 0x9fd8e8, transparent: true, opacity: 0.05 });

// barbershop interior
function barberChair(x, z, rotY = 0) {
  const g = new THREE.Group(); g.position.set(x, 0.27, z); g.rotation.y = rotY; scene.add(g);
  box(0.6, 0.4, 0.6, 0x333a3f, 0, 0.2, 0, g); box(0.9, 0.25, 0.9, 0x1d2b31, 0, 0.6, 0, g);
  box(0.9, 1.0, 0.2, 0x1d2b31, 0, 1.1, -0.4, g); box(0.15, 0.15, 0.9, 0x58CFCC, -0.45, 0.85, 0, g); box(0.15, 0.15, 0.9, 0x58CFCC, 0.45, 0.85, 0, g);
  return g;
}
barberChair(-5.2, -4.6); barberChair(-2.6, -4.6);
for (const mx of [-5.2, -2.6]) {
  box(1.3, 1.8, 0.06, new THREE.MeshStandardMaterial({ color: 0xbfe3ec, metalness: 0.6, roughness: 0.15 }), mx, 2.4, -6.85);
  box(1.5, 0.1, 0.5, 0xdfe6ea, mx, 1.35, -6.6);
}
// waiting bench (empty)
const wchair = new THREE.Group(); wchair.position.set(-1.2, 0.27, -2.4); scene.add(wchair);
box(1.6, 0.12, 0.7, 0x58CFCC, 0, 0.55, 0, wchair); box(1.6, 0.8, 0.12, 0x3b8f8d, 0, 0.95, -0.3, wchair);
box(0.1, 0.5, 0.6, 0x2a2f33, -0.7, 0.25, 0, wchair); box(0.1, 0.5, 0.6, 0x2a2f33, 0.7, 0.25, 0, wchair);
// counter + QR stand
box(1.8, 1.0, 0.8, 0x1d2b31, -5.5, 0.77, -1.6); box(1.9, 0.08, 0.9, 0xdfe6ea, -5.5, 1.3, -1.6);
let qrImg = null;
const qrStandTex = canvasTex(512, 640, () => {});
function drawQRStand() {
  const g = qrStandTex.userData.g; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 640);
  g.fillStyle = hex(C.navy); rr(g, 0, 0, 512, 110, 0); g.fill();
  if (icon.complete) g.drawImage(icon, 24, 20, 72, 70);
  g.fillStyle = hex(C.white); g.font = '600 46px Readex'; g.fillText('CLIP & CUT', 116, 72);
  if (qrImg) g.drawImage(qrImg, 76, 140, 360, 360);
  g.fillStyle = hex(C.turq); g.font = '700 52px Readex'; g.textAlign = 'center'; g.fillText('SCAN ME', 256, 590); g.textAlign = 'left';
  qrStandTex.needsUpdate = true;
}
const qrStand = box(0.42, 0.52, 0.03, new THREE.MeshStandardMaterial({ map: qrStandTex, emissive: 0xffffff, emissiveMap: qrStandTex, emissiveIntensity: 0.35 }), -5.5, 1.62, -1.25);
qrStand.rotation.x = -0.15;
box(0.2, 0.08, 0.2, 0x58CFCC, -5.5, 1.36, -1.3);
// loyalty poster near counter
const posterTex = canvasTex(512, 720, (g, w, h) => { });
function drawPoster() {
  const g = posterTex.userData.g; g.fillStyle = hex(C.navy); g.fillRect(0, 0, 512, 720);
  if (icon.complete) g.drawImage(icon, 186, 40, 140, 136);
  g.fillStyle = hex(C.white); g.textAlign = 'center'; g.font = '700 54px Readex'; g.fillText('DIGITAL', 256, 250); g.fillText('LOYALTY CARD', 256, 312);
  for (let i = 0; i < 10; i++) { const x = 96 + (i % 5) * 80, y = 400 + Math.floor(i / 5) * 90; g.beginPath(); g.arc(x, y, 30, 0, 7);
    if (i < 9) { g.fillStyle = hex(C.turq); g.fill(); } else { g.fillStyle = hex(C.yel); g.fill(); } }
  g.fillStyle = hex(C.yel); g.font = '700 44px Readex'; g.fillText('10TH CUT FREE', 256, 640); g.textAlign = 'left';
  posterTex.needsUpdate = true;
}
box(0.9, 1.26, 0.04, new THREE.MeshStandardMaterial({ map: posterTex, emissive: 0xffffff, emissiveMap: posterTex, emissiveIntensity: 0.5 }), -6.85, 2.5, -1.8).rotation.y = Math.PI / 2;
// barber pole
box(0.18, 1.2, 0.18, 0xe6eef0, -0.6, 2.6, 0.35);
// neighbor shop interior: chairs + counter
const shopBChair = (x) => barberChair(x, -4.6);
shopBChair(2.5); shopBChair(5.2);
box(1.8, 1.0, 0.8, 0x3a2418, 4.0, 0.77, -1.8);

// proximity rings
const rings = [];
for (let i = 0; i < 3; i++) {
  const r = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 64), new THREE.MeshBasicMaterial({ color: C.turq, transparent: true, opacity: 0, side: THREE.DoubleSide }));
  r.rotation.x = -Math.PI / 2; r.position.set(-3.5, 0.3, 1.5); scene.add(r); rings.push(r);
}

// ---------- characters ----------
const SKIN = 0xf0b48e, SKIN2 = 0xe7a27a;
function person(o) {
  ROUND = 0.045;
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * 0.15, 0.95, 0); body.add(hip);
    box(o.wide ? 0.27 : 0.22, 0.72, 0.24, o.pants, 0, -0.36, 0, hip);
    const knee = new THREE.Group(); knee.position.set(0, -0.72, 0); hip.add(knee);
    box(0.24, 0.12, 0.38, o.shoes, 0, -0.17, 0.07, knee);
    box(o.wide ? 0.27 : 0.22, 0.12, 0.24, o.pants, 0, -0.06, 0, knee);
    legs.push({ hip, knee });
  }
  const torso = new THREE.Group(); torso.position.set(0, 0.95, 0); body.add(torso);
  box(0.62, 0.72, 0.34, o.shirt, 0, 0.36, 0, torso);
  if (o.belt) box(0.64, 0.08, 0.36, 0x5a3a24, 0, 0.04, 0, torso);
  if (o.jacket) { box(0.2, 0.74, 0.37, o.jacket, -0.22, 0.36, 0, torso); box(0.2, 0.74, 0.37, o.jacket, 0.22, 0.36, 0, torso); box(0.64, 0.74, 0.1, o.jacket, 0, 0.36, -0.14, torso); box(0.5, 0.1, 0.38, o.jacket, 0, 0.7, 0, torso); }
  if (o.apron) { box(0.5, 0.9, 0.04, o.apron, 0, 0.12, 0.19, torso); box(0.66, 0.06, 0.37, o.apron, 0, 0.36, 0, torso); }
  if (o.logo) box(0.09, 0.09, 0.02, new THREE.MeshStandardMaterial({ color: C.turq, emissive: C.turq, emissiveIntensity: 0.4 }), o.apron ? 0 : 0.15, o.apron ? 0.42 : 0.55, o.apron ? 0.215 : 0.18, torso);
  if (o.collar) box(0.4, 0.08, 0.36, o.collar, 0, 0.72, 0, torso);
  if (o.backpack) { box(0.48, 0.55, 0.22, o.backpack, 0, 0.38, -0.28, torso); }
  if (o.bag) { box(0.06, 0.7, 0.36, 0x5a3a24, 0.32, 0.4, 0, torso); box(0.34, 0.26, 0.14, o.bag, 0.36, 0.0, 0.05, torso).rotation.y = Math.PI / 2; }
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.41, 0.66, 0); torso.add(sh);
    box(0.17, 0.36, 0.19, o.sleeve ?? o.jacket ?? o.shirt, 0, -0.16, 0, sh);
    const el = new THREE.Group(); el.position.set(0, -0.34, 0); sh.add(el);
    box(0.15, 0.3, 0.17, o.longSleeve ? (o.jacket ?? o.shirt) : SKIN, 0, -0.14, 0, el);
    const hand = new THREE.Group(); hand.position.set(0, -0.32, 0); el.add(hand);
    box(0.15, 0.14, 0.13, SKIN, 0, -0.02, 0, hand);
    const thumb = box(0.05, 0.11, 0.05, SKIN, -s * 0.09, 0.02, 0.04, hand);
    if (o.watch && s === 1) box(0.17, 0.05, 0.19, 0x111111, 0, -0.26, 0, el);
    arms.push({ sh, el, hand, thumb });
  }
  const neck = box(0.18, 0.1, 0.18, SKIN, 0, 0.78, 0, torso);
  const head = new THREE.Group(); head.position.set(0, 0.82, 0); torso.add(head);
  box(0.5, 0.52, 0.46, SKIN, 0, 0.27, 0, head);
  box(0.08, 0.12, 0.1, SKIN2, -0.27, 0.27, 0, head); box(0.08, 0.12, 0.1, SKIN2, 0.27, 0.27, 0, head); // ears
  box(0.09, 0.1, 0.08, SKIN2, 0, 0.24, 0.25, head); // nose
  const eyes = [], brows = [];
  for (const s of [-1, 1]) {
    box(0.1, 0.09, 0.02, 0xffffff, s * 0.12, 0.33, 0.235, head);
    eyes.push(box(0.055, 0.07, 0.02, 0x2a1a10, s * 0.12, 0.33, 0.245, head));
    brows.push(box(0.12, 0.03, 0.03, o.hair, s * 0.12, 0.42, 0.24, head));
  }
  const mouth = new THREE.Group(); mouth.position.set(0, 0.14, 0.24); head.add(mouth);
  const mC = box(0.1, 0.025, 0.02, 0x7a2a22, 0, 0, 0, mouth);
  const mL = new THREE.Group(); mL.position.set(-0.05, 0, 0); mouth.add(mL); box(0.05, 0.025, 0.02, 0x7a2a22, -0.025, 0, 0, mL);
  const mR = new THREE.Group(); mR.position.set(0.05, 0, 0); mouth.add(mR); box(0.05, 0.025, 0.02, 0x7a2a22, 0.025, 0, 0, mR);
  const teeth = box(0.09, 0.022, 0.012, 0xffffff, 0, -0.018, 0.004, mouth); teeth.visible = false;
  // hair
  const hc = o.hair;
  if (o.style === 'owner') {
    box(0.54, 0.16, 0.5, hc, 0, 0.58, -0.01, head); box(0.5, 0.12, 0.2, hc, 0.03, 0.68, 0.12, head);
    box(0.06, 0.26, 0.48, hc, -0.27, 0.42, -0.02, head); box(0.06, 0.26, 0.48, hc, 0.27, 0.42, -0.02, head); box(0.52, 0.3, 0.06, hc, 0, 0.42, -0.24, head);
  } else if (o.style === 'bun') {
    box(0.54, 0.14, 0.5, hc, 0, 0.57, -0.01, head); box(0.06, 0.32, 0.48, hc, -0.27, 0.4, -0.03, head); box(0.06, 0.32, 0.48, hc, 0.27, 0.4, -0.03, head);
    box(0.52, 0.42, 0.08, hc, 0, 0.38, -0.25, head); box(0.3, 0.08, 0.06, hc, 0.1, 0.52, 0.22, head);
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), M(hc)); b.position.set(0, 0.76, -0.08); head.add(b);
    box(0.04, 0.05, 0.04, C.yel, -0.29, 0.2, 0.02, head); box(0.04, 0.05, 0.04, C.yel, 0.29, 0.2, 0.02, head);
  } else if (o.style === 'curly') {
    box(0.52, 0.12, 0.48, hc, 0, 0.56, -0.01, head);
    for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1 + (i % 3) * 0.015, 0), M(hc));
      b.position.set(-0.22 + (i % 5) * 0.11, 0.64 + ((i * 7) % 3) * 0.035, 0.18 - Math.floor(i / 5) * 0.17); b.rotation.set(i, i * 2, 0); head.add(b); }
    box(0.06, 0.2, 0.46, hc, -0.27, 0.45, -0.02, head); box(0.06, 0.2, 0.46, hc, 0.27, 0.45, -0.02, head); box(0.52, 0.3, 0.06, hc, 0, 0.42, -0.24, head);
  } else if (o.style === 'long') {
    box(0.56, 0.16, 0.52, hc, 0, 0.58, -0.01, head); box(0.08, 0.62, 0.48, hc, -0.29, 0.25, -0.03, head); box(0.08, 0.62, 0.48, hc, 0.29, 0.25, -0.03, head);
    box(0.58, 0.82, 0.1, hc, 0, 0.18, -0.26, head); box(0.24, 0.1, 0.06, hc, -0.12, 0.52, 0.22, head);
  } else if (o.style === 'short') {
    box(0.53, 0.12, 0.49, hc, 0, 0.56, -0.01, head); box(0.05, 0.2, 0.47, hc, -0.27, 0.45, -0.02, head); box(0.05, 0.2, 0.47, hc, 0.27, 0.45, -0.02, head); box(0.52, 0.28, 0.06, hc, 0, 0.42, -0.24, head);
  }
  if (o.beard) {
    box(0.52, 0.16, 0.12, hc, 0, 0.07, 0.19, head); box(0.07, 0.24, 0.4, hc, -0.25, 0.14, 0.0, head); box(0.07, 0.24, 0.4, hc, 0.25, 0.14, 0.0, head);
    box(0.3, 0.12, 0.1, hc, 0, 0.0, 0.17, head); box(0.24, 0.035, 0.03, hc, 0, 0.18, 0.245, head);
    mouth.position.z = 0.255;
  }
  // phone (small, in right hand)
  const phone = box(0.09, 0.17, 0.015, 0x111418, 0, -0.1, 0.08, arms[0].hand); phone.visible = !!o.phone; phone.rotation.x = -0.3;
  const tablet = o.tablet ? box(0.5, 0.36, 0.03, 0x15191d, 0, 0, 0, scene) : null;
  if (tablet) tablet.visible = false;
  root.userData = { o }; ROUND = 0;
  return { root, body, legs, torso, arms, head, eyes, brows, mouth, mL, mR, teeth, phone, tablet,
    walk(phase, amt = 1) {
      const s = Math.sin(phase) * 0.55 * amt;
      legs[0].hip.rotation.x = s; legs[1].hip.rotation.x = -s;
      legs[0].knee.rotation.x = Math.max(0, -Math.sin(phase + 0.6)) * 0.7 * amt; legs[1].knee.rotation.x = Math.max(0, Math.sin(phase + 0.6)) * 0.7 * amt;
      arms[0].sh.rotation.x = -s * 0.8; arms[1].sh.rotation.x = s * 0.8; arms[0].el.rotation.x = -0.2; arms[1].el.rotation.x = -0.2;
      body.position.y = Math.abs(Math.cos(phase)) * 0.05 * amt;
    },
    rest() { for (const l of legs) { l.hip.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); }
      for (const a of arms) { a.sh.rotation.set(0, 0, 0); a.el.rotation.set(0, 0, 0); a.hand.rotation.set(0, 0, 0); }
      body.position.y = 0; torso.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); },
    face(smile = 0, worry = 0, open = 0) {
      mL.rotation.z = -smile * 0.6 + worry * 0.35; mR.rotation.z = smile * 0.6 - worry * 0.35;
      teeth.visible = open > 0.5; mouth.scale.y = 1 + open * 0.5;
      brows[0].rotation.z = worry * 0.3; brows[1].rotation.z = -worry * 0.3;
      brows[0].position.y = brows[1].position.y = 0.42 + smile * 0.02 - worry * 0.01;
    },
    blink(t) { const b = (t % 3.1) < 0.12 ? 0.15 : 1; for (const e of eyes) e.scale.y = b; },
    sit(k) { for (const l of legs) { l.hip.rotation.x = -1.5 * k; l.knee.rotation.x = 1.5 * k; } body.position.y = -0.32 * k; },
  };
}
const owner = person({ style: 'owner', hair: 0x3b2416, beard: true, shirt: 0x14284a, collar: 0x14284a, pants: 0x1c2b4a, shoes: 0xf4f4f4, belt: true, logo: true, watch: true, tablet: true });
const barber = person({ style: 'bun', hair: 0x3b2416, shirt: 0xf4f6f8, apron: 0x15284a, pants: 0x1c2b4a, shoes: 0xf4f4f4, logo: true });
const cust = person({ style: 'curly', hair: 0x3b2416, shirt: 0xf6f6f6, jacket: 0xd9c4a5, longSleeve: true, pants: 0x1f2f55, shoes: 0xf4f4f4, backpack: 0x1c2b44, phone: true });
const fem = person({ style: 'long', hair: 0x3b2416, shirt: 0x1a1a1c, pants: 0xd9c4a5, shoes: 0xf4f4f4, belt: true, wide: true, bag: 0xeadfca, phone: true });
const rival = person({ style: 'short', hair: 0x8a8580, shirt: 0x3d4247, pants: 0x75787a, shoes: 0x2a2a2a });
const extras = [
  person({ style: 'short', hair: 0x2a1a10, shirt: 0x8a3b3b, pants: 0x2a2f38, shoes: 0x222222 }),
  person({ style: 'long', hair: 0x6b3e22, shirt: 0x4b6b4a, pants: 0x2a2f38, shoes: 0xf0f0f0 }),
  person({ style: 'short', hair: 0x1a1410, shirt: 0x5a5f8a, pants: 0x3a3a3a, shoes: 0x222222 }),
];
const client = person({ style: 'short', hair: 0x1a1410, shirt: 0x6a7f8a, pants: 0x2a2f38, shoes: 0x222222 });
const client2 = person({ style: 'short', hair: 0x4a2e1a, shirt: 0xb36a3a, pants: 0x2a2f38, shoes: 0x222222 });
// barber cape on clients
for (const c of [client, client2]) box(0.8, 0.9, 0.5, 0xeef3f5, 0, 0.3, 0.02, c.torso);

// ---------- hero phone rig (for close-ups) ----------
const rig = new THREE.Group(); scene.add(rig);
const screenTex = canvasTex(540, 1100, () => {});
const phoneBody = box(0.16, 0.33, 0.016, 0x111418, 0, 0, 0, rig);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.148, 0.31), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
screen.position.z = 0.0085; rig.add(screen);
const rigHand = new THREE.Group(); rig.add(rigHand);
box(0.17, 0.2, 0.06, SKIN, 0, -0.13, -0.03, rigHand); box(0.17, 0.12, 0.07, cust.root.userData.o.jacket, 0, -0.27, -0.03, rigHand);
for (let i = 0; i < 4; i++) box(0.03, 0.08, 0.03, SKIN, 0.085, -0.1 + i * 0.045, 0.0, rigHand);
const rigThumb = new THREE.Group(); rigThumb.position.set(-0.09, -0.08, 0.02); rig.add(rigThumb);
box(0.04, 0.13, 0.04, SKIN, 0, 0.06, 0, rigThumb);
rig.visible = false;

// ---------- screen drawing ----------
function drawScreen(state, k = 0, t = 0) {
  const g = screenTex.userData.g, w = 540, h = 1100;
  g.save(); g.fillStyle = hex(C.white); g.fillRect(0, 0, w, h);
  g.fillStyle = '#111'; g.font = '600 28px Readex'; g.fillText('9:41', 40, 52);
  if (state === 'scan') {
    g.fillStyle = '#20282c'; g.fillRect(0, 80, w, h - 80);
    if (qrImg) g.drawImage(qrImg, 90, 260, 360, 360);
    g.strokeStyle = hex(C.turq); g.lineWidth = 8;
    for (const [x, y, sx, sy] of [[70, 240, 1, 1], [470, 240, -1, 1], [70, 640, 1, -1], [470, 640, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * 60); g.lineTo(x, y); g.lineTo(x + sx * 60, y); g.stroke(); }
    const y = 260 + 360 * ((t * 1.3) % 1); const gr = g.createLinearGradient(0, y - 40, 0, y);
    gr.addColorStop(0, 'rgba(88,207,204,0)'); gr.addColorStop(1, 'rgba(88,207,204,0.85)'); g.fillStyle = gr; g.fillRect(90, y - 40, 360, 40);
    g.fillStyle = hex(C.turq); g.fillRect(90, y, 360, 6);
    g.fillStyle = hex(C.white); g.font = '600 34px Readex'; g.textAlign = 'center'; g.fillText('Point at the QR code', w / 2, 760);
    if (k > 0) { g.globalAlpha = k; g.fillStyle = hex(C.turq); g.fillRect(0, 80, w, h - 80); g.globalAlpha = 1; }
  } else if (state === 'card' || state === 'wallet') {
    g.fillStyle = hex(C.navy); g.font = '700 40px Readex'; g.textAlign = 'center';
    g.fillText(state === 'card' ? 'Your loyalty card' : 'Wallet', w / 2, 150);
    const cy = state === 'wallet' ? 200 + 420 * k : 210;
    if (state === 'wallet') { // wallet stack
      for (let i = 0; i < 2; i++) { g.fillStyle = ['#c9d3d8', '#aab8bf'][i]; rr(g, 40, 820 + i * 40, 460, 230, 30); g.fill(); }
    }
    drawCard(g, 40, cy, 460, 3);
    if (state === 'card') {
      const pr = 1 - 0.06 * Math.sin(Math.PI * k);
      g.fillStyle = hex(C.navy); rr(g, w / 2 - 190 * pr, 640 - 48 * pr, 380 * pr, 96 * pr, 48); g.fill();
      g.fillStyle = hex(C.turq); g.font = '700 36px Readex'; g.fillText('ADD TO WALLET', w / 2, 653);
      g.fillStyle = hex(C.gray); g.font = '400 28px Readex'; g.fillText('No app. No phone number.', w / 2, 780);
    } else if (k >= 1) {
      g.fillStyle = hex(C.turq); g.beginPath(); g.arc(w / 2, 470, 70, 0, 7); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.moveTo(w / 2 - 32, 470); g.lineTo(w / 2 - 6, 496); g.lineTo(w / 2 + 36, 444); g.stroke();
      g.fillStyle = hex(C.navy); g.font = '700 38px Readex'; g.fillText('Added to Wallet', w / 2, 600);
    }
  } else if (state === 'notif') {
    g.fillStyle = '#26343b'; g.fillRect(0, 80, w, h - 80);
    g.fillStyle = hex(C.white); g.font = '300 120px Readex'; g.textAlign = 'center'; g.fillText('9:41', w / 2, 300);
    const yy = 380 - 140 * (1 - k); g.globalAlpha = k;
    g.fillStyle = 'rgba(241,245,247,0.96)'; rr(g, 26, yy, 488, 220, 34); g.fill();
    if (icon.complete) g.drawImage(icon, 50, yy + 30, 74, 72);
    g.textAlign = 'left'; g.fillStyle = hex(C.navy); g.font = '700 30px Readex'; g.fillText("YOU'RE NEAR", 142, yy + 58); g.fillText('CLIP & CUT!', 142, yy + 96);
    g.fillStyle = hex(C.gray); g.font = '600 25px Readex'; g.fillText('ENJOY A SPECIAL', 50, yy + 154); g.fillText('OFFER TODAY.', 50, yy + 190);
    g.globalAlpha = 1;
  } else if (state === 'offer') {
    g.fillStyle = hex(C.navy); g.fillRect(0, 80, w, h - 80);
    if (icon.complete) g.drawImage(icon, w / 2 - 60, 140, 120, 116);
    g.textAlign = 'center'; g.fillStyle = hex(C.yel); g.font = '700 52px Readex'; g.fillText('YOUR SPECIAL', w / 2, 340); g.fillText('OFFER', w / 2, 404);
    g.fillStyle = hex(C.yel); rr(g, 70, 450, 400, 220, 30); g.fill();
    g.fillStyle = hex(C.navy); g.font = '700 96px Readex'; g.fillText('20%', w / 2, 570); g.font = '600 34px Readex'; g.fillText('OFF YOUR NEXT CUT', w / 2, 630);
    // location pin
    g.fillStyle = hex(C.turq); g.beginPath(); g.arc(w / 2, 740, 26, Math.PI, 0); g.lineTo(w / 2, 800); g.closePath(); g.fill();
    g.fillStyle = hex(C.navy); g.beginPath(); g.arc(w / 2, 740, 10, 0, 7); g.fill();
    g.fillStyle = hex(C.white); g.font = '400 28px Readex'; g.fillText('CLIP & CUT · 50 m away', w / 2, 850);
    g.fillStyle = hex(C.turq); rr(g, 90, 900, 360, 96, 48); g.fill(); g.fillStyle = hex(C.navy); g.font = '700 36px Readex'; g.fillText('CLAIM OFFER', w / 2, 960);
  }
  g.restore(); g.textAlign = 'left'; screenTex.needsUpdate = true;
}
function drawCard(g, x, y, w, stamps) {
  const h = w * 0.62; g.fillStyle = hex(C.navy); rr(g, x, y, w, h, 26); g.fill();
  if (icon.complete) g.drawImage(icon, x + 22, y + 20, 64, 62);
  g.textAlign = 'left'; g.fillStyle = hex(C.white); g.font = '700 32px Readex'; g.fillText('CLIP & CUT', x + 100, y + 52);
  g.fillStyle = hex(C.turq); g.font = '600 20px Readex'; g.fillText('LOYALTY CARD', x + 100, y + 80);
  for (let i = 0; i < 10; i++) { const cx = x + 56 + (i % 5) * 87, cy = y + 140 + Math.floor(i / 5) * 62; g.beginPath(); g.arc(cx, cy, 24, 0, 7);
    if (i < stamps) { g.fillStyle = hex(C.turq); g.fill(); } else { g.strokeStyle = hex(C.turq); g.lineWidth = 4; g.stroke(); } }
  g.fillStyle = '#28404c'; rr(g, x + 24, y + h - 36, w - 48, 12, 6); g.fill();
  g.fillStyle = hex(C.yel); rr(g, x + 24, y + h - 36, (w - 48) * stamps / 10, 12, 6); g.fill(); g.textAlign = 'center';
}
// tablet dashboard
const dashTex = canvasTex(720, 520, () => {});
function drawDash(k) {
  const g = dashTex.userData.g; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 720, 520);
  g.fillStyle = hex(C.navy); g.fillRect(0, 0, 720, 90); if (icon.complete) g.drawImage(icon, 20, 14, 64, 62);
  g.fillStyle = hex(C.white); g.font = '600 34px Readex'; g.textAlign = 'left'; g.fillText('WScan Dashboard', 100, 58);
  g.fillStyle = hex(C.gray); g.font = '600 26px Readex'; g.fillText('Returning customers', 30, 140);
  g.fillStyle = hex(C.navy); g.font = '700 54px Readex'; g.fillText('+' + Math.round(38 * k) + '%', 470, 150);
  const v = [0.25, 0.35, 0.42, 0.55, 0.7, 0.92];
  v.forEach((x, i) => { const hh = 300 * x * Math.max(0, Math.min(1, k * 1.6 - i * 0.12)); g.fillStyle = i === 5 ? hex(C.yel) : hex(C.turq); rr(g, 40 + i * 110, 480 - hh, 70, hh, 10); g.fill(); });
  dashTex.needsUpdate = true;
}
owner.tablet.material = [M(0x15191d), M(0x15191d), M(0x15191d), M(0x15191d), new THREE.MeshBasicMaterial({ map: dashTex, toneMapped: false }), M(0x15191d)];

// ---------- helpers ----------
function place(p, x, z, rotY) { p.root.position.set(x, 0.27, z); p.root.rotation.y = rotY; }
function walkAlong(p, t, t0, t1, a, b, speed = 9) {
  const k = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
  const x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k);
  place(p, x, z, Math.atan2(b[0] - a[0], b[1] - a[1]));
  if (k > 0 && k < 1) p.walk(t * speed); else p.rest();
  return k;
}
function hide(...ps) { for (const p of ps) p.root.visible = false; }
function show(...ps) { for (const p of ps) p.root.visible = true; }
function cam(pos, look) { camera.position.copy(pos); camera.lookAt(look); }
const hw = (p, i = 0) => { const v = new THREE.Vector3(); p.arms[i].hand.getWorldPosition(v); return v; };

// ---------- shots ----------
function frame(T) {
  const all = [owner, barber, cust, fem, rival, client, client2, ...extras];
  for (const p of all) { p.rest(); p.face(0, 0, 0); p.blink(T + p.root.id); p.root.visible = true; p.phone.visible = !!p.root.userData.o.phone; }
  owner.tablet.visible = false; rig.visible = false; rigThumb.position.set(-0.088, -0.1, 0.012); rigThumb.rotation.set(0, 0, 0.15); for (const r of rings) r.material.opacity = 0;
  const lively = seg(T, S[7], S[7] + 1.5);
  shopLight.intensity = 22 + 25 * lively;
  // default placements
  place(client, -5.2, -4.55, 0); client.sit(1);
  place(client2, -2.6, -4.55, 0); client2.sit(1); client2.root.visible = false;
  place(barber, -4.5, -4.2, -0.8);
  place(rival, 3.2, 1.0, 0);
  hide(...extras);
  let i = 0; while (i < 8 && T >= S[i + 1]) i++;
  const t = T - S[i], L = S[i + 1] - S[i];

  if (i === 0) { // street: customers choose the shop next door
    show(...extras); place(owner, -3.4, 1.2, 0.5);
    owner.arms[0].sh.rotation.set(-0.5, -0.9, 0); owner.arms[0].el.rotation.x = -1.7; owner.arms[1].sh.rotation.set(-0.5, 0.9, 0); owner.arms[1].el.rotation.x = -1.7;
    owner.head.rotation.y = 0.5 + 0.25 * seg(t, 1, 3); owner.face(0, 0.4 + 0.6 * seg(t, 1, 3));
    walkAlong(fem, t, 0, 3.6, [11, 2.6], [4.0, -0.6]);
    walkAlong(extras[0], t, 0, 3.0, [14, 3.2], [3.4, -0.4]);
    walkAlong(extras[1], t, 0.4, 4.3, [-12, 3.0], [4.8, -0.5]);
    walkAlong(extras[2], t, 0, 4.3, [-16, 2.4], [-6, 2.4]);
    rival.arms[0].sh.rotation.z = -2.5 + Math.sin(t * 9) * 0.25; rival.face(1); rival.root.rotation.y = 0.3;
    cust.root.visible = false;
    const k = seg(t, 0, L);
    cam(lerpV([0.5, 7.5, 24], [-0.5, 3.6, 12.5], k), lerpV([0.5, 2.6, 0], [-0.2, 2.2, 0], k));
  } else if (i === 1) { // inside the barbershop, empty waiting chair
    hide(fem, rival, cust); place(owner, -4.3, -0.7, 2.11);
    owner.face(0, 0.9); owner.head.rotation.x = 0.15 * seg(t, 0.5, 2);
    owner.arms[0].sh.rotation.x = -0.1;
    barber.arms[0].sh.rotation.x = -1.2 + Math.sin(t * 5) * 0.15; barber.arms[0].el.rotation.x = -0.6;
    barber.arms[1].sh.rotation.x = -1.0; barber.arms[1].el.rotation.x = -0.8 + Math.sin(t * 5 + 1) * 0.2; barber.face(0.6);
    const k = seg(t, 0, L);
    cam(lerpV([-0.9, 2.15, 0.6], [-0.6, 1.9, -0.6], k), lerpV([-4.3, 1.9, -0.7], [-1.3, 0.8, -2.5], seg(t, 1.0, L)));
  } else if (i === 2) { // loyalty idea: QR stand on the counter
    hide(fem, rival); place(owner, -3.5, -1.3, 0.5);
    owner.face(seg(t, 1.6, 2.4), 0.9 * (1 - seg(t, 1.2, 2.2))); owner.head.rotation.y = -1.1 * seg(t, 0.6, 1.4);
    place(barber, -5.5, -2.5, 0); barber.face(1, 0, 1);
    barber.arms[0].sh.rotation.set(-1.0 * seg(t, 0.6, 1.4), 0, -0.3 * seg(t, 0.6, 1.4)); barber.arms[0].el.rotation.x = -0.5;
    place(cust, -5.7, 0.45, Math.PI); cust.face(0.5); cust.head.rotation.x = 0.1;
    const up = seg(t, 2.0, 3.0); cust.arms[0].sh.rotation.x = -0.6 * up; cust.arms[0].el.rotation.x = -1.3 * up;
    const k = seg(t, 0.3, L - 0.3);
    cam(lerpV([-1.7, 2.3, 1.1], [-4.75, 1.9, 1.0], k), lerpV([-3.5, 2.0, -1.3], [-5.5, 1.55, -1.3], k));
  } else if (i === 3 || i === 4) { // scan + wallet close-ups
    hide(fem, rival); place(owner, -3.4, -1.2, -1.4); owner.face(0.8);
    place(barber, -5.5, -2.5, 0); barber.face(1);
    place(cust, -6.05, 0.45, Math.PI); cust.phone.visible = false; cust.arms[0].sh.rotation.x = -0.9; cust.arms[0].el.rotation.x = -0.9;
    rig.visible = true;
    if (i === 3) {
      rig.position.set(-5.55, 1.62, -0.2); rig.rotation.set(-0.12, 0, 0);
      if (t > 1.6) cust.root.visible = false;
      drawScreen('scan', seg(t, 2.1, 2.35) * (1 - seg(t, 2.35, 2.7)), t);
      if (t > 2.5) drawScreen('card', 0, t);
      const k = seg(t, 0, L);
      cam(lerpV([-4.95, 2.3, 1.6], [-5.55, 1.68, 0.22], k), lerpV([-5.55, 1.45, -1.25], [-5.55, 1.62, -0.2], seg(t, 0.4, L)));
    } else {
      rig.position.set(-5.55, 1.62, -0.2); rig.rotation.set(-0.12, 0, 0);
      const press = seg(t, 3.1, 3.4) * (1 - seg(t, 3.4, 3.7)), reach = seg(t, 2.5, 3.0) * (1 - seg(t, 3.7, 4.2));
      rigThumb.position.set(lerp(-0.11, -0.005, reach), lerp(-0.12, -0.055, reach), 0.02 + 0.015 * (1 - press));
      rigThumb.rotation.z = lerp(0.3, -0.7, reach);
      if (t < 3.6) drawScreen('card', press, t); else drawScreen('wallet', seg(t, 3.6, 5.0), t);
      const cut = t >= 5.4, back = cut ? seg(t, 5.4, L) : 0;
      cust.root.visible = cut; cust.face(0.4 + 0.6 * seg(t, 5.0, 5.6), 0, seg(t, 5.0, 5.6));
      if (cut) { cust.arms[0].sh.rotation.x = -0.6; cust.arms[0].el.rotation.x = -1.3; cust.phone.visible = true; rig.visible = false;
        cam(lerpV([-3.7, 2.15, -1.1], [-4.3, 2.05, -0.7], back), new THREE.Vector3(-6.05, 1.95, 0.45)); }
      else cam(lerpV([-5.55, 1.67, 0.27], [-5.55, 1.67, 0.22], seg(t, 0, 5.4)), new THREE.Vector3(-5.55, 1.62, -0.2));
    }
  } else if (i === 5) { // walking nearby + proximity notification
    hide(fem, rival, barber); place(owner, -3.0, -3.0, 0);
    const k = walkAlong(cust, t, 0, 3.0, [-15, 2.6], [-3.6, 2.6]);
    let turn = seg(t, 3.0, 3.4); if (t >= 3.0) { cust.root.rotation.y = lerp(Math.PI / 2, Math.PI, turn); }
    const up = seg(t, 3.1, 3.5); cust.arms[0].sh.rotation.x = cust.arms[0].sh.rotation.x * (1 - up) - 0.7 * up; cust.arms[0].el.rotation.x = -1.4 * up;
    cust.face(seg(t, 4.0, 4.4), 0, seg(t, 4.0, 4.4));
    for (let r = 0; r < 3; r++) { const ph = ((t * 0.55) + r / 3) % 1; rings[r].scale.setScalar(1 + 6 * ph); rings[r].material.opacity = 0.75 * (1 - ph) * seg(t, 0.3, 1.0); }
    const close = seg(t, 3.1, 4.1);
    const cx = cust.root.position.x;
    if (close > 0) {
      rig.visible = true; cust.phone.visible = false;
      rig.position.set(-3.6, 1.6, 2.05); rig.rotation.set(0.15, 0, 0);
      drawScreen('notif', seg(t, 3.4, 3.9), t);
    }
    cam(lerpV([cx + 1.2, 3.0, 11.5], [-3.58, 1.66, 2.5], close), lerpV([cx + 0.6, 1.6, 1.0], [-3.6, 1.6, 2.05], close));
    if (close > 0.6) cust.root.visible = false;
  } else if (i === 6) { // offer screen -> owner's dashboard
    hide(fem, rival);
    if (t < 2.1) {
      hide(barber); place(cust, -3.6, 2.6, Math.PI); cust.phone.visible = false;
      cust.arms[0].sh.rotation.x = -0.7; cust.arms[0].el.rotation.x = -1.4;
      cust.root.visible = false; rig.visible = true; rig.position.set(-3.6, 1.6, 2.05); rig.rotation.set(0.15, 0, 0); drawScreen('offer', 0, t);
      cam(lerpV([-3.58, 1.66, 2.5], [-3.6, 1.64, 2.42], seg(t, 0, 2.1)), new THREE.Vector3(-3.6, 1.6, 2.05));
    } else {
      cust.root.visible = false; place(owner, -2.2, -1.4, 0.15);
      owner.arms[0].sh.rotation.x = -0.6; owner.arms[0].el.rotation.x = -1.0; owner.arms[1].sh.rotation.x = -0.6; owner.arms[1].el.rotation.x = -1.0;
      owner.tablet.visible = true; owner.tablet.position.set(-2.2 + 0.05, 1.55, -0.95); owner.tablet.rotation.set(-0.55, 0.15, 0);
      owner.head.rotation.x = 0.3; owner.face(seg(t, 3.2, 3.8), 0, seg(t, 3.6, 4.0)); drawDash(seg(t, 2.6, 4.6));
      const k = seg(t, 2.1, L);
      cam(lerpV([-0.8, 2.1, 1.7], [-1.3, 2.0, 0.9], k), lerpV([-2.15, 1.6, -1.1], [-2.15, 1.7, -1.1], k));
    }
  } else { // i === 7: customer returns
    hide(fem, rival); client2.root.visible = false;
    let k;
    if (t < 1.3) { k = walkAlong(cust, t, 0, 1.3, [-3.6, 3.2], [-3.6, -0.4]); cust.face(1); }
    else if (t < 2.6) { k = walkAlong(cust, t, 1.3, 2.6, [-3.6, -0.4], [-2.6, -3.7]); cust.face(1); }
    else { place(cust, -2.6, -4.55 + 0.85 * (1 - seg(t, 2.6, 3.4)), lerp(Math.PI, 0, seg(t, 2.6, 3.2))); cust.sit(seg(t, 2.9, 3.5)); cust.face(1, 0, 1); }
    cust.phone.visible = false;
    place(barber, -1.6, -4.0, -0.9); barber.face(1, 0, 1);
    barber.arms[0].sh.rotation.z = -2.4 * seg(t, 0.4, 0.9) * (1 - seg(t, 1.8, 2.3)) + Math.sin(t * 10) * 0.2 * seg(t, 0.6, 1.0) * (1 - seg(t, 1.6, 2.0));
    place(owner, -4.6, -1.6, 0.6); owner.face(1, 0, seg(t, 3.4, 3.8));
    const th = seg(t, 3.5, 4.1); owner.arms[0].sh.rotation.x = -0.4 * th; owner.arms[0].el.rotation.x = -2.0 * th; owner.arms[0].hand.rotation.y = 1.5 * th;
    const c = seg(t, 0, L);
    cam(lerpV([-0.6, 2.4, -2.0], [-0.2, 2.5, -1.6], c), lerpV([-3.6, 1.5, 0.6], [-2.7, 1.2, -4.4], seg(t, 0.5, 3.4)));
  }
  renderer.render(scene, camera);
}

window.ready = (async () => {
  const f = new FontFace('Readex', 'url(readex700.woff2)', { weight: '700' }); const f2 = new FontFace('Readex', 'url(readex600.woff2)', { weight: '600' });
  const f3 = new FontFace('Readex', 'url(readex400.woff2)', { weight: '400' }); const f4 = new FontFace('Readex', 'url(readex400.woff2)', { weight: '300' });
  for (const x of [f, f2, f3, f4]) { await x.load(); document.fonts.add(x); }
  await new Promise(r => icon.complete ? r() : (icon.onload = r));
  qrImg = new Image(); qrImg.src = 'qr.png'; await new Promise(r => (qrImg.onload = r));
  drawQRStand(); drawPoster();
  // rebuild sign textures now that the font is loaded
  for (const [sh, txt, fg, bg] of [[shopA, 'CLIP & CUT', hex(C.turq), hex(C.navy)], [shopB, 'STYLE HOUSE', '#ffd27a', '#3a2418']]) {
    const tx = signTex(txt, fg, bg); sh.s.material.map = tx; sh.s.material.emissiveMap = tx; sh.s.material.needsUpdate = true;
  }
  window.renderAt = (T) => { frame(T); return renderer.domElement.toDataURL('image/jpeg', 0.93); };
  return true;
})();
