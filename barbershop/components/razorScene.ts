import {
  AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, DirectionalLight,
  ExtrudeGeometry, Group, LatheGeometry, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RepeatWrapping, Scene, Shape, SRGBColorSpace, Vector2, WebGLRenderer,
} from "three";

/**
 * A folding straight razor, modelled in code: a hollow-ground steel blade that
 * swings out of two brass scales. The page's scroll position opens it.
 */

const { lerp, smoothstep, degToRad } = MathUtils;
const ramp = (p: number, a: number, b: number) => smoothstep(p, a, b);

/** Blade: rings of a cross-section lofted along x, from the curved tail through the tang to the nose. */
function bladeGeometry() {
  const STATIONS = 150, HALF = 22;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let s = 0; s <= STATIONS; s++) {
    const k = s / STATIONS;
    const x = -0.95 + 4.55 * k;
    const body = smoothstep(x, 0.72, 1.12);                // tang widens into the blade
    let top = 0.13 + 0.05 * body;
    let bottom = lerp(-0.13, -0.5, body);
    let thick = lerp(0.075, 0.088, body);
    if (x < -0.05) {                                       // tail: thins and curls up
      const t = (-0.05 - x) / 0.9;
      const lift = 0.42 * t * t;
      top = 0.13 - 0.05 * t + lift; bottom = -0.13 + 0.1 * t + lift; thick *= 1 - 0.35 * t;
    }
    const nose = 3.6 - x;                                  // rounded point
    if (nose < 0.34) {
      const c = Math.sqrt(Math.max(0, 1 - ((0.34 - nose) / 0.34) ** 2));
      const mid = top - 0.06;
      bottom = lerp(mid, bottom, c); top = lerp(mid, top, Math.max(c, 0.02)); thick *= Math.max(c, 0.05);
    }
    for (let side = 0; side < 2; side++)
      for (let r = 0; r <= HALF; r++) {
        const v = side ? 1 - r / HALF : r / HALF;          // down one face, back up the other
        const y = lerp(top, bottom, v);
        const slab = Math.min(1, Math.sqrt(1 - (2 * v - 1) ** 4));      // rounded bar for the tang
        const spine = v < 0.16 ? Math.sqrt(Math.max(0, 1 - ((0.16 - v) / 0.16) ** 2)) : 1;
        const hollow = spine * (v < 0.2 ? 1 : 0.02 + 0.98 * Math.pow(1 - (v - 0.2) / 0.8, 2.6)); // ground inward
        const z = thick * lerp(slab, hollow, body);
        pos.push(x, y, side ? -z : z); uv.push(k * 6, v);
      }
  }
  const ring = (HALF + 1) * 2;
  for (let s = 0; s < STATIONS; s++)
    for (let r = 0; r < ring; r++) {
      const a = s * ring + r, b = s * ring + ((r + 1) % ring), c = a + ring, d = b + ring;
      idx.push(a, b, c, b, d, c);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Fine streaks along the metal; used for roughness and a slight bump. */
function brushed(w: number, h: number, vertical: boolean, low: number, high: number) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d")!;
  x.fillStyle = `rgb(${low},${low},${low})`;
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) {
    const v = low + Math.random() * (high - low);
    x.fillStyle = `rgba(${v},${v},${v},0.35)`;
    const len = 40 + Math.random() * 220;
    if (vertical) x.fillRect(Math.random() * w, Math.random() * h - 40, 1, len);
    else x.fillRect(Math.random() * w - 40, Math.random() * h, len, 1);
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

function engraving() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 160;
  const x = c.getContext("2d")!;
  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "serif";
  x.font = `104px ${font}`;
  x.textAlign = "center"; x.textBaseline = "middle";
  (x as unknown as { letterSpacing: string }).letterSpacing = "26px";
  x.fillStyle = "rgba(255,240,210,.7)"; x.fillText("MÄSSING", 512, 88);
  x.fillStyle = "#160d04"; x.fillText("MÄSSING", 512, 85);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Studio for the reflections: a dark room with softboxes. Metal is only as good as what it mirrors. */
function studio() {
  const s = new Scene();
  s.background = new Color(0x26221d);
  const box = (w: number, h: number, x: number, y: number, z: number, color: number, power: number) => {
    const m = new Mesh(new BoxGeometry(w, h, 0.1), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(9, 2.2, 0, 8, 3, 0xfff4e4, 7);
  box(1.4, 8, -8, 1, 4, 0xffffff, 6);
  box(2.4, 5, 8, 2, 1, 0xffe9cc, 4.5);
  box(7, 0.8, 1, -7, 4, 0xffe0b8, 1.8);
  // Behind the camera: broad panels with dark gaps, so flat faces show a gradient instead of a black mirror
  box(13, 5, -2, 5, 11, 0xfff6ea, 2.1);
  box(10, 3, 5, -3.5, 11, 0xfff0dc, 0.8);
  box(3, 9, -11, 0, 8, 0xffffff, 2.4);
  box(3, 9, 11, 0, 8, 0xfff4e6, 2);
  return s;
}

export function createRazor(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio(), 0.02);
  scene.environment = env.texture;
  scene.add(new AmbientLight(0xffe0b0, 0.15));
  const key = new DirectionalLight(0xffe3bd, 1.6);
  key.position.set(-3, 5, 6);
  scene.add(key);

  const steelRough = brushed(256, 512, true, 70, 150);
  const brassRough = brushed(512, 512, true, 120, 165);
  brassRough.repeat.set(1.4, 0.6);
  const steel = new MeshPhysicalMaterial({ color: 0xd9d5cd, metalness: 1, roughness: 0.42, roughnessMap: steelRough, envMapIntensity: 1.1 });
  const brass = new MeshPhysicalMaterial({ color: 0xd6b27a, metalness: 1, roughness: 0.5, roughnessMap: brassRough });
  const pinBrass = new MeshStandardMaterial({ color: 0xf0d091, metalness: 1, roughness: 0.16 });

  const razor = new Group();
  scene.add(razor);

  const blade = new Mesh(bladeGeometry(), steel);
  razor.add(blade);

  // Scales: a long, slightly bowed plate with rounded ends
  const plate = new Shape();
  plate.moveTo(-0.24, 0.02);
  plate.bezierCurveTo(-0.24, 0.24, -0.02, 0.26, 0.2, 0.24);
  plate.bezierCurveTo(1.3, 0.13, 2.7, 0.12, 3.7, 0.2);
  plate.bezierCurveTo(4.1, 0.24, 4.28, 0.1, 4.26, -0.12);
  plate.bezierCurveTo(4.24, -0.38, 3.95, -0.45, 3.6, -0.43);
  plate.bezierCurveTo(2.5, -0.4, 1.4, -0.44, 0.3, -0.3);
  plate.bezierCurveTo(-0.05, -0.26, -0.24, -0.2, -0.24, 0.02);
  const plateGeo = new ExtrudeGeometry(plate, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 5, curveSegments: 40 });
  // Real scales are slightly domed. Leaning the normals outward gives the flat faces that same roll of light.
  const at = plateGeo.getAttribute("position"), nor = plateGeo.getAttribute("normal");
  for (let i = 0; i < at.count; i++) {
    if (Math.abs(nor.getZ(i)) < 0.95) continue;
    const y = (at.getY(i) + 0.12) * 1.5, x = (at.getX(i) - 2) * 0.07;
    const len = Math.hypot(x, y, 1);
    nor.setXYZ(i, x / len, y / len, Math.sign(nor.getZ(i)) / len);
  }
  const front = new Mesh(plateGeo, brass);
  front.position.z = 0.13;
  const back = new Mesh(plateGeo, brass);
  back.position.z = -0.18;
  const spacer = new Mesh(new BoxGeometry(0.42, 0.44, 0.3), brass);
  spacer.position.set(3.93, -0.1, 0);
  razor.add(front, back, spacer);

  const dark = new MeshStandardMaterial({ color: 0x1c130a, roughness: 0.7 });
  const dome = new LatheGeometry([[0.09, -0.02], [0.09, 0], [0.075, 0.03], [0.04, 0.047], [0, 0.05]].map(([a, b]) => new Vector2(a, b)), 32);
  for (const [x, y] of [[0, 0], [2.1, -0.14], [3.98, -0.1]])
    for (const side of [1, -1]) {
      const washer = new Mesh(new CircleGeometry(0.125, 40), dark);
      washer.position.set(x, y, side * 0.2115);
      washer.rotation.y = side > 0 ? 0 : Math.PI;
      razor.add(washer);
      const pin = new Mesh(dome, pinBrass);
      pin.position.set(x, y, side * 0.228);
      pin.rotation.x = (side * Math.PI) / 2;
      razor.add(pin);
    }

  const mark = new Mesh(
    new PlaneGeometry(1.5, 0.234),
    new MeshStandardMaterial({ map: engraving(), transparent: true, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  mark.position.set(1.05, -0.09, 0.2125);
  razor.add(mark);

  let portrait = false;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    portrait = camera.aspect < 0.85;
    camera.updateProjectionMatrix();
  }

  /** p runs 0 to 1: closed, open, then a close pass along the blade at thirty degrees. */
  function draw(p: number) {
    const open = ramp(p, 0.06, 0.5);
    const close = ramp(p, 0.6, 0.96);
    blade.rotation.z = open * degToRad(188);

    const swing = Math.sin(open * Math.PI);                 // step back while the blade is upright
    const centre = lerp(1.9, 0.25, open);                  // keep the whole razor centred as it unfolds
    const target = lerp(centre, -2.3, close);
    razor.position.set(0, 0, 0);
    const tilt = lerp(lerp(-14, 6, open), 30, close) + (portrait ? lerp(lerp(74, 62, open), 34, close) : 0);
    razor.rotation.set(lerp(lerp(0.5, 0.18, open), -0.32, close), lerp(lerp(-0.75, 0.3, open), 0.42, close), degToRad(tilt));

    // Swing around the point we look at, not around the pivot
    razor.updateMatrixWorld();
    const c = front.position.clone().set(target, lerp(-0.08, 0.02, close) + swing * 1.1, 0).applyEuler(razor.rotation);
    razor.position.sub(c);
    const fit = portrait
      ? lerp(lerp(17, 25, open) + swing * 4, 14.5, close)
      : (lerp(lerp(10.4, 12.4, open) + swing * 6, 7.4, close)) * Math.max(1, 1.6 / camera.aspect);
    camera.position.set(0, 0, fit);
    // Leave room for the words: beside the razor on wide screens, under it on tall ones
    camera.setViewOffset(canvas.clientWidth, canvas.clientHeight, portrait ? 0 : -canvas.clientWidth * 0.05, canvas.clientHeight * (portrait ? 0.1 : 0.07), canvas.clientWidth, canvas.clientHeight);
    renderer.render(scene, camera);
  }

  function dispose() {
    scene.traverse((o) => {
      if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshStandardMaterial).dispose(); }
    });
    [steelRough, brassRough].forEach((t) => t.dispose());
    env.dispose(); pmrem.dispose(); renderer.dispose();
  }

  resize();
  return { resize, draw, dispose };
}
