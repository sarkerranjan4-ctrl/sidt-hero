import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/* ------------------------------------------------------------------ setup */

const hero = document.querySelector('.hero');
const canvas = hero.querySelector('canvas');
const params = new URLSearchParams(location.search);
const FREEZE = params.has('t') ? parseFloat(params.get('t')) : null; // ?t=4 renders one frame at 4 s (screenshots, poster)

const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
const LITE = matchMedia('(max-width: 768px), (pointer: coarse)').matches || params.has('lite');
const LOOP = 12; // seconds; every motion is a whole-number multiple of this phase

const fail = () => hero.classList.add('no-webgl');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !LITE, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('no context');
} catch (e) {
  fail();
  throw e; // stop: the poster image stays in place
}
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(); });

renderer.setPixelRatio(Math.min(devicePixelRatio, LITE ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const BG = new THREE.Color('#E9E6F4');
const scene = new THREE.Scene();
scene.background = BG;
scene.fog = new THREE.Fog(BG, 16, 36);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.42;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
const target = new THREE.Vector3(0.4, 1.1, 0);

/* ----------------------------------------------------------------- lights */

scene.add(new THREE.HemisphereLight('#EFEAFF', '#9A90CC', 0.4));

const sun = new THREE.DirectionalLight('#FFF0DE', 2.9);
sun.position.set(7, 13, -6);
sun.castShadow = true;
sun.shadow.mapSize.set(LITE ? 1024 : 2048, LITE ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 3;
scene.add(sun);

/* -------------------------------------------------------------- materials */

const pearl = new THREE.MeshPhysicalMaterial({
  color: '#F4F2FB', roughness: 0.42, metalness: 0,
  clearcoat: 0.6, clearcoatRoughness: 0.25,
  sheen: 0.6, sheenColor: new THREE.Color('#E7DEFF'), sheenRoughness: 0.5,
});

const glass = LITE
  ? new THREE.MeshPhysicalMaterial({ // no transmission pass on phones
      color: '#E4DEF8', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1,
      transparent: true, opacity: 0.72, ior: 1.45, specularIntensity: 1,
    })
  : new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF', roughness: 0.15, metalness: 0,
      transmission: 1, thickness: 1.4, ior: 1.45,
      attenuationColor: new THREE.Color('#D8CFF6'), attenuationDistance: 2.4,
      clearcoat: 1, clearcoatRoughness: 0.12, specularIntensity: 1,
    });

const ringGlass = glass.clone();
if (!LITE) { ringGlass.thickness = 2.2; ringGlass.attenuationDistance = 3.2; }

const neonMagenta = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#EC4899', emissiveIntensity: 14, toneMapped: false });
const neonViolet = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#A855F7', emissiveIntensity: 14, toneMapped: false });

const gold = new THREE.MeshPhysicalMaterial({
  color: '#F1BE55', metalness: 1, roughness: 0.25,
  clearcoat: 0.5, clearcoatRoughness: 0.2,
  emissive: '#6A4000', emissiveIntensity: 0.55, envMapIntensity: 1.5,
});

/* ------------------------------------------------------------------ floor */

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(120, 120),
  new THREE.MeshStandardMaterial({ color: '#DCD7EF', roughness: 0.95 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Layers: each drifts at its own rate so the scene reads in depth.
const layerFloor = new THREE.Group();
const layerRing = new THREE.Group();
const layerBack = new THREE.Group();
const layerDust = new THREE.Group();
scene.add(layerFloor, layerRing, layerBack, layerDust);

const field = new THREE.Group(); // slabs share one diagonal, like the reference's tilted tiles
field.rotation.y = -0.52;
layerFloor.add(field);

function slab(w, h, d, x, z, mat, y = 0) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.06), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  field.add(m);
  return m;
}

function strip(len, x, y, z, rotY, mat) {
  const s = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.06), mat);
  s.position.set(x, y, z);
  s.rotation.y = rotY;
  field.add(s);
  return s;
}

// A terraced field of matrix tiles. Tops at different heights read like a stepped grid.
const G = 3.3; // grid pitch
const tiles = [
  // [col, row, height, material]
  [-1, -1, 0.55, pearl], [0, -1, 0.9, pearl], [1, -1, 0.7, glass], [2, -1, 0.5, pearl],
  [-1, 0, 0.75, glass], /* 0,0: matrix block */ [1, 0, 1.05, pearl], [2, 0, 0.6, pearl],
  [-1, 1, 0.5, pearl], [0, 1, 0.65, pearl], [1, 1, 0.45, glass], [2, 1, 0.8, pearl],
  [-2, 0, 0.6, pearl], [-2, -1, 0.4, pearl], [3, 0, 0.5, glass], [0, 2, 0.4, pearl],
];
const tileTops = new Map();
for (const [c, r, h, mat] of tiles) {
  if (LITE && (c === 3 || c === -2 || r === 2)) continue;
  slab(G - 0.1, h, G - 0.1, c * G, r * G, mat);
  tileTops.set(`${c},${r}`, h);
}

// Neon strips along tile top edges: light that bleeds into the glass. All sit right of the text column;
// the two behind the ring are seen refracted through it.
// edge(col, row, side): side is 'front' | 'back' | 'left' | 'right' of that tile, at its top.
function edge(c, r, side, mat, inset = 0.16) {
  const h = (tileTops.get(`${c},${r}`) ?? 0) + 0.025, half = (G - 0.1) / 2 - 0.03, len = G - 0.1 - inset * 2;
  const x = c * G, z = r * G;
  if (side === 'front') return strip(len, x, h, z + half, 0, mat);
  if (side === 'back') return strip(len, x, h, z - half, 0, mat);
  if (side === 'right') return strip(len, x + half, h, z, Math.PI / 2, mat);
  return strip(len, x - half, h, z, Math.PI / 2, mat);
}
tileTops.set('0,0', 0.3); // matrix block base
edge(1, 0, 'front', neonMagenta);
edge(1, 0, 'right', neonViolet);
edge(0, 0, 'left', neonMagenta);
edge(0, 0, 'back', neonMagenta);
edge(0, -1, 'right', neonViolet);
if (!LITE) edge(1, -1, 'left', neonViolet);

// Matrix block: a 4x4 grid of cells whose heights breathe very slightly, like values being learned.
const N = 4, CELL = 0.7;
const cellGeo = new RoundedBoxGeometry(CELL - 0.06, 1, CELL - 0.06, 2, 0.05);
const cells = new THREE.InstancedMesh(cellGeo, pearl, N * N);
cells.castShadow = true;
cells.receiveShadow = true;
field.add(cells);
slab(G - 0.1, 0.3, G - 0.1, 0, 0, glass);
const cellH = Array.from({ length: N * N }, (_, i) => 0.25 + ((i * 7) % 5) * 0.09);
const tmp = new THREE.Object3D();
function updateCells(phase) {
  for (let i = 0; i < N * N; i++) {
    const cx = (i % N) - (N - 1) / 2, cz = Math.floor(i / N) - (N - 1) / 2;
    const h = cellH[i] * (1 + 0.18 * Math.sin(phase * (1 + (i % 2)) + i * 1.3));
    tmp.position.set(cx * CELL, 0.3 + h / 2, cz * CELL);
    tmp.scale.set(1, h, 1);
    tmp.updateMatrix();
    cells.setMatrixAt(i, tmp.matrix);
  }
  cells.instanceMatrix.needsUpdate = true;
}

/* ------------------------------------------------------------------- ring */

const R = 2.15, TUBE = 0.46;
const ring = new THREE.Mesh(new THREE.TorusGeometry(R, TUBE, LITE ? 32 : 64, LITE ? 96 : 160), ringGlass);
ring.castShadow = true;
layerRing.add(ring);
layerRing.position.set(1.4, R + 0.15, 0.6);
layerRing.rotation.y = 0.55;

// A second, partial ring lying behind: an arc of vector space receding into the fog.
const arc = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.36, 32, 120, Math.PI * 1.25), LITE ? pearl : glass);
arc.castShadow = true;
arc.rotation.set(-Math.PI / 2 + 0.25, 0, 0.9);
layerBack.add(arc);
layerBack.position.set(-5.5, 0.9, -7.5);

if (!LITE) {
  const arc2 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.32, 32, 100, Math.PI * 0.9), pearl);
  arc2.castShadow = true;
  arc2.position.set(13, 1.4, -4);
  arc2.rotation.set(0.1, -0.9, 0.2);
  layerBack.add(arc2);
}

/* -------------------------------------------------------- embedding point */

const coin = new THREE.Group();
const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.075, 72), gold);
disc.rotation.x = Math.PI / 2; // stands on its edge
disc.castShadow = true;
coin.add(disc);
const coinLight = new THREE.PointLight('#FFC873', 3.5, 3.2, 2);
coin.add(coinLight);
layerRing.add(coin);

// Faint halo so the point reads as a light source, not just an object.
const halo = new THREE.Sprite(new THREE.SpriteMaterial({
  map: radialTexture('rgba(255,196,110,0.6)'), transparent: true, depthWrite: false, fog: false,
}));
halo.scale.setScalar(1.9);
coin.add(halo);

// Neighbours: two small indigo points close to the gold one ("related items lie close together").
const neighbourMat = new THREE.MeshPhysicalMaterial({ color: '#8F7FE8', roughness: 0.25, clearcoat: 1, emissive: '#6B4FD8', emissiveIntensity: 0.25 });
const neighbours = [0, 1].map(() => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 20), neighbourMat);
  m.castShadow = true;
  layerRing.add(m);
  return m;
});

// Path of the point inside the ring (ring-local XY plane), analytic so the trail is exact.
const pathAt = (phase, out) => out.set(0.72 * Math.sin(phase), 0.4 * Math.sin(2 * phase), 0);

// Trail: a run of beads that shrink and cool from bright gold to amber behind the point.
const TRAIL = 56, TRAIL_STEP = 0.034;
const trail = new THREE.InstancedMesh(
  new THREE.IcosahedronGeometry(1, 2),
  new THREE.MeshBasicMaterial({ color: '#FFFFFF', fog: false, toneMapped: true }),
  TRAIL,
);
trail.frustumCulled = false;
{
  const head = new THREE.Color('#FFD889').multiplyScalar(1.5), tail = new THREE.Color('#D9962F'), c = new THREE.Color();
  for (let i = 0; i < TRAIL; i++) trail.setColorAt(i, c.copy(head).lerp(tail, i / TRAIL));
}
layerRing.add(trail);
function updateTrail(phase) {
  for (let i = 0; i < TRAIL; i++) {
    const p = phase - (i + 2) * TRAIL_STEP, f = 1 - i / TRAIL;
    pathAt(p, tmp.position);
    tmp.position.y += 0.08 * Math.sin(p * 3);
    tmp.position.z = -0.01;
    tmp.scale.setScalar(0.008 + 0.065 * Math.pow(f, 1.6));
    tmp.updateMatrix();
    trail.setMatrixAt(i, tmp.matrix);
  }
  trail.instanceMatrix.needsUpdate = true;
}

/* ------------------------------------------------------------------- dust */

const DUST = LITE ? 160 : 420;
const dust = new THREE.InstancedMesh(
  new THREE.IcosahedronGeometry(0.022, 0),
  new THREE.MeshBasicMaterial({ color: '#FFFFFF', fog: true }),
  DUST,
);
const dustSeed = [];
const palette = ['#7C5CFF', '#5B5BD6', '#B07CFF', '#FFFFFF', '#8B8BE8'].map((c) => new THREE.Color(c));
for (let i = 0; i < DUST; i++) {
  dustSeed.push({
    x: (Math.random() - 0.5) * 26, y: Math.random() * 6 + 0.3, z: (Math.random() - 0.5) * 18 - 2,
    a: Math.random() * Math.PI * 2, s: 0.4 + Math.random() * 0.8, k: Math.random() < 0.5 ? 1 : 2,
  });
  dust.setColorAt(i, palette[i % palette.length]);
}
layerDust.add(dust);
function updateDust(phase) {
  for (let i = 0; i < DUST; i++) {
    const d = dustSeed[i];
    tmp.position.set(
      d.x + 0.35 * d.s * Math.sin(phase * d.k + d.a),
      d.y + 0.25 * d.s * Math.sin(phase + d.a * 1.7),
      d.z + 0.3 * d.s * Math.cos(phase * d.k + d.a),
    );
    tmp.scale.setScalar(d.s);
    tmp.updateMatrix();
    dust.setMatrixAt(i, tmp.matrix);
  }
  dust.instanceMatrix.needsUpdate = true;
}

/* ----------------------------------------------------------- post effects */

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.85, 2.4);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* ----------------------------------------------------------------- sizing */

let W = 0, H = 0;
function resize(force = false) {
  // Phones fire resize when the URL bar slides; ignore it unless the hero really changed size.
  if (!force && hero.clientWidth === W && hero.clientHeight === H) return false;
  W = hero.clientWidth; H = hero.clientHeight;
  renderer.setSize(W, H, false);
  composer.setSize(W, H);
  if (LITE) bloom.resolution.set(W / 2, H / 2);
  const aspect = W / H;
  camera.aspect = aspect;
  camera.fov = aspect < 0.8 ? 48 : aspect < 1.2 ? 38 : 30;
  // Push the scene right of the text column on wide screens, below the text on tall ones.
  if (aspect >= 1.2) camera.setViewOffset(W, H, -W * 0.17, -H * 0.02, W, H);
  else camera.setViewOffset(W, H, -W * 0.04, -H * 0.16, W, H);
  camera.updateProjectionMatrix();
  return true;
}

/* ------------------------------------------------------------ the frame */

const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
const DEG = Math.PI / 180;
const camBase = { dist: 16.5, az: 0.12, el: 38 * DEG };
const v = new THREE.Vector3();

function frame(t, dt) {
  const phase = (t / LOOP) * Math.PI * 2;

  // Damped mouse parallax (k = 3/s), clamped to 3 degrees.
  const k = 1 - Math.exp(-3 * dt);
  mouse.x += (mouse.tx - mouse.x) * k;
  mouse.y += (mouse.ty - mouse.y) * k;

  // Camera: slow orbit and dolly on the 12 s loop. Sines are eased at both ends by construction.
  const az = camBase.az + 4 * DEG * Math.sin(phase) + 3 * DEG * mouse.x;
  const el = camBase.el + 1.2 * DEG * Math.sin(phase * 2 + 0.6) + 2 * DEG * mouse.y;
  const dist = camBase.dist * (1 + 0.03 * Math.cos(phase)) * (W / H < 0.8 ? 1.25 : 1);
  camera.position.set(
    target.x + dist * Math.cos(el) * Math.sin(az),
    target.y + dist * Math.sin(el),
    target.z + dist * Math.cos(el) * Math.cos(az),
  );
  camera.lookAt(target);

  // Layers drift at 1x, 0.6x and 1.6x of a common sway.
  const sway = Math.sin(phase + 0.8);
  layerFloor.position.x = 0.10 * sway;
  layerBack.position.x = -5.5 + 0.06 * sway;
  layerRing.position.y = R + 0.15 + 0.06 * Math.sin(phase * 2);
  layerRing.rotation.y = 0.55 + 0.05 * Math.sin(phase);
  layerDust.position.x = 0.16 * sway - 0.3 * mouse.x;

  // Embedding point: spin once every 6 s, float, travel its path, leave a trail.
  pathAt(phase, v);
  coin.position.set(v.x, v.y + 0.08 * Math.sin(phase * 3), 0);
  coin.rotation.y = (t / 6) * Math.PI * 2;
  updateTrail(phase);
  // Neighbours sit just outside the point's path, so it keeps passing close to them.
  neighbours[0].position.set(1.15 + 0.08 * Math.sin(phase + 2), -0.78 + 0.06 * Math.cos(phase * 2), 0.2);
  neighbours[1].position.set(-1.12 + 0.07 * Math.cos(phase + 1), 0.86 + 0.05 * Math.sin(phase * 2 + 1), -0.15);

  updateCells(phase);
  updateDust(phase);

  composer.render(dt);
}

/* ------------------------------------------------------------- run loop */

let running = false, visible = true, onScreen = true, last = 0, time = 0, raf = 0;
const still = () => mqReduce.matches || FREEZE !== null;

// Adaptive resolution: if a 2 s sample averages under ~40 fps, step the pixel ratio down (not below 1).
let sampleT = 0, sampleN = 0;
function adapt(rawDt) {
  sampleT += rawDt; sampleN++;
  if (sampleT < 2) return;
  const fps = sampleN / sampleT, pr = renderer.getPixelRatio();
  sampleT = sampleN = 0;
  if (fps < 40 && pr > 1) {
    const next = Math.max(1, pr - 0.25);
    renderer.setPixelRatio(next);
    composer.setPixelRatio(next);
    resize(true);
  }
}

function tick(now) {
  const raw = (now - last) / 1000;
  const dt = Math.min(raw, 1 / 20);
  last = now;
  time += dt;
  frame(time, dt);
  if (raw < 0.5) adapt(raw); // skip the gap after a pause
  raf = requestAnimationFrame(tick);
}
function setRunning() {
  const should = !still() && visible && onScreen;
  if (should && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
  if (!should && running) { running = false; cancelAnimationFrame(raf); }
}
function renderStill() {
  mouse.x = mouse.tx = mouse.y = mouse.ty = 0;
  frame(FREEZE ?? 2.2, 1);
}

resize();
addEventListener('resize', () => { resize(); if (still()) renderStill(); });
document.addEventListener('visibilitychange', () => { visible = !document.hidden; setRunning(); });
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; setRunning(); }, { threshold: 0 }).observe(hero);
mqReduce.addEventListener('change', () => { if (still()) { setRunning(); renderStill(); } else setRunning(); });

if (matchMedia('(pointer: fine)').matches) {
  addEventListener('pointermove', (e) => {
    if (still()) return;
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
}

// Compile shaders before the first visible frame so nothing hitches, then reveal the canvas.
renderer.compileAsync(scene, camera).catch(() => {}).finally(() => {
  if (still()) renderStill(); else frame(0, 0.016);
  requestAnimationFrame(() => {
    hero.classList.add('gl-ready');
    window.__heroReady = true;
    setRunning();
  });
});

/* ---------------------------------------------------------------- utils */

function radialTexture(inner) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, inner);
  grd.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
