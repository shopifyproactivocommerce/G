/**
 * Hero light tubes: glowing light trails that follow the cursor and keep
 * moving on their own when it is idle.
 *
 * Reproduces the hero effect on yogya.ai (a "tubes cursor"): 16 thin
 * metallic tubes lit by 4 corner point lights and run through a full-screen
 * bloom. Each tube's head eases toward a target point (with a little noise
 * wobble) and every following point eases toward the one in front of it,
 * which produces the luminous trails. The target is the cursor while it is
 * over the hero; otherwise it traces a slow figure-8 on its own.
 *
 * Built on the project's existing three.js (no extra dependency).
 * Lazy-loaded; see src/sections/home/Story.jsx.
 */
import {
  CatmullRomCurve3,
  Clock,
  Color,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  NoToneMapping,
  PerspectiveCamera,
  Plane,
  PointLight,
  Raycaster,
  Scene,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

/**
 * Defaults. Motion (count, segments, lerp, idle path, camera) follows the
 * reference; line weight, light and glow are tuned for fine, delicate rays,
 * and colours use the site palette (off-white → cyan #17c1fe → blue #0c6fb8).
 */
export const TUBES_DEFAULTS = {
  count: 16,
  colors: ['#f5f5f2', '#cfefff', '#8fdcff', '#17c1fe'],
  lights: { intensity: 60, colors: ['#ffffff', '#dff5ff', '#8fdcff', '#17c1fe'] },
  clickColors: ['#ffffff', '#bfeaff', '#4fd2ff', '#1a8fd6'],
  clickLightColors: ['#ffffff', '#dff5ff', '#4fd2ff', '#1a8fd6'],
  minRadius: 0.0025,
  maxRadius: 0.014,
  minTubularSegments: 32,
  maxTubularSegments: 128,
  material: { metalness: 1, roughness: 0.2 },
  lerp: 0.5,
  noise: 0.06,
  bloom: { threshold: 0.12, strength: 0.55, radius: 0.35 },
  maxSubsteps: 4, // simulation catch-up per frame (fixed 60 Hz steps)
  sleepRadiusX: 300, // px, idle figure-8 size
  sleepRadiusY: 150,
  sleepTimeScale1: 1,
  sleepTimeScale2: 2,
  fov: 50,
  cameraZ: 5,
  cameraMaxAspect: 1.5,
  pixelRatio: 2,
  maxPixels: 8.3e6, // cap for very large screens
};

/* ── 3D simplex noise with analytic gradient ─────────────────────────────
   Kernel (0.5 − d²)³ with 39.5 scaling, the same shape/amplitude as
   psrdnoise (Gustavson & McEwan). Written for this project.           */
const GRAD = [
  [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
  [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
  [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1],
];
const PERM = (() => {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let seed = 0x9e3779b9;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  const out = new Uint8Array(512);
  for (let i = 0; i < 512; i++) out[i] = p[i & 255];
  return out;
})();
const F3 = 1 / 3;
const G3 = 1 / 6;

function noiseGradient(x, y, z, out) {
  const s = (x + y + z) * F3;
  const i = Math.floor(x + s);
  const j = Math.floor(y + s);
  const k = Math.floor(z + s);
  const t = (i + j + k) * G3;
  const x0 = x - (i - t);
  const y0 = y - (j - t);
  const z0 = z - (k - t);
  let i1, j1, k1, i2, j2, k2;
  if (x0 >= y0) {
    if (y0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 1, 0];
    else if (x0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 0, 1];
    else [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 1, 0, 1];
  } else if (y0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 0, 1, 1];
  else if (x0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 0, 1, 1];
  else [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 1, 1, 0];

  const corners = [
    [x0, y0, z0, 0, 0, 0],
    [x0 - i1 + G3, y0 - j1 + G3, z0 - k1 + G3, i1, j1, k1],
    [x0 - i2 + 2 * G3, y0 - j2 + 2 * G3, z0 - k2 + 2 * G3, i2, j2, k2],
    [x0 - 1 + 3 * G3, y0 - 1 + 3 * G3, z0 - 1 + 3 * G3, 1, 1, 1],
  ];
  const ii = i & 255;
  const jj = j & 255;
  const kk = k & 255;
  let value = 0;
  let gx = 0;
  let gy = 0;
  let gz = 0;
  for (const [dx, dy, dz, oi, oj, ok] of corners) {
    const w = 0.5 - dx * dx - dy * dy - dz * dz;
    if (w <= 0) continue;
    const g = GRAD[PERM[ii + oi + PERM[jj + oj + PERM[kk + ok]]] % 12];
    const dot = g[0] * dx + g[1] * dy + g[2] * dz;
    const w2 = w * w;
    const w3 = w2 * w;
    value += w3 * dot;
    const f = -6 * w2 * dot;
    gx += w3 * g[0] + f * dx;
    gy += w3 * g[1] + f * dy;
    gz += w3 * g[2] + f * dz;
  }
  out[0] = 39.5 * gx;
  out[1] = 39.5 * gy;
  out[2] = 39.5 * gz;
  return 39.5 * value;
}

/* ── Tube with tapered ends, rebuilt in place every frame ─────────────── */
class LightTube extends Mesh {
  constructor({ radius, tubularSegments }, material) {
    const points = Array.from({ length: tubularSegments + 1 }, (_, i) => new Vector3(0, 0, (-i / tubularSegments) * 2));
    const curve = new CatmullRomCurve3(points);
    super(new TubeGeometry(curve, tubularSegments, radius, 8, false), material);
    this.curve = curve;
    this.points = points;
    this.radius = radius;
    this.segments = tubularSegments;
    this.timeDelta = 100 * Math.random();
    this.to = new Vector3();
    this.noiseIn = [0, 0, 0];
    this.noiseOut = [0, 0, 0];
    this.updateGeometry();
  }

  updateGeometry() {
    const { curve, points, segments, radius } = this;
    const frames = curve.computeFrenetFrames(points.length, false);
    const position = this.geometry.getAttribute('position');
    const normal = this.geometry.getAttribute('normal');
    const radial = 8;
    const n = new Vector3();
    for (let i = 0; i <= segments; i++) {
      const r = Math.sin((i / segments) * Math.PI) * radius; // taper both ends
      const p = points[i];
      const N = frames.normals[i];
      const B = frames.binormals[i];
      let idx = i * (radial + 1);
      for (let j = 0; j <= radial; j++) {
        const v = (j / radial) * Math.PI * 2;
        const sin = Math.sin(v);
        const cos = -Math.cos(v);
        n.set(cos * N.x + sin * B.x, cos * N.y + sin * B.y, cos * N.z + sin * B.z).normalize();
        position.setXYZ(idx, p.x + r * n.x, p.y + r * n.y, p.z + r * n.z);
        normal.setXYZ(idx, n.x, n.y, n.z);
        idx++;
      }
    }
    position.needsUpdate = true;
    normal.needsUpdate = true;
  }

  /** One simulation step: head eases toward target (+ noise), each point eases toward the previous one. */
  step(target, lerp, noise, elapsed) {
    const nIn = this.noiseIn;
    nIn[0] = 0.01 * target.x + 0.04 * elapsed + this.timeDelta;
    nIn[1] = 0.01 * target.y + 0.048 * elapsed + this.timeDelta;
    nIn[2] = 0.01 * target.z + 0.06 * elapsed + this.timeDelta;
    noiseGradient(nIn[0], nIn[1], nIn[2], this.noiseOut);
    this.to.copy(target);
    this.to.x += this.noiseOut[0] * noise;
    this.to.y += this.noiseOut[1] * noise;
    this.to.z += this.noiseOut[2] * noise;
    this.points[0].lerp(this.to, lerp);
    for (let i = 1; i < this.points.length; i++) this.points[i].lerp(this.points[i - 1], lerp);
  }
}

const colorRamp = (colors, t, out = new Color()) => {
  const list = colors.map((c) => new Color(c));
  const x = MathUtils.clamp(t, 0, 1) * (list.length - 1);
  const i = Math.floor(x);
  if (i >= list.length - 1) return out.copy(list[list.length - 1]);
  return out.copy(list[i]).lerp(list[i + 1], x - i);
};

/** Final pass: glow brightness becomes alpha so the light composites over the page behind (≈ screen blend). */
const GlowAlphaShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader:
    'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float a = clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0); gl_FragColor = vec4(min(c.rgb, vec3(a)), a); }',
};

/**
 * @param {HTMLCanvasElement} canvas  sized by its parent element
 * @param {Partial<typeof TUBES_DEFAULTS>} options
 */
export function mountHeroTubes(canvas, options = {}) {
  const o = { ...TUBES_DEFAULTS, ...options, lights: { ...TUBES_DEFAULTS.lights, ...options.lights }, bloom: { ...TUBES_DEFAULTS.bloom, ...options.bloom } };

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance', premultipliedAlpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(o.fov, 1, 0.1, 100);
  camera.position.set(0, 0, o.cameraZ);
  camera.lookAt(0, 0, 0);

  // Lights at the four corners.
  const lights = [];
  for (let i = 0; i < 4; i++) {
    const light = new PointLight(o.lights.colors[i], o.lights.intensity);
    light.position.set(i < 2 ? -5 : 5, i % 2 === 0 ? -5 : 5, 5);
    lights.push(light);
    scene.add(light);
  }

  // Tubes.
  const tubes = [];
  for (let i = 0; i < o.count; i++) {
    const tube = new LightTube(
      {
        radius: MathUtils.randFloat(o.minRadius, o.maxRadius),
        tubularSegments: MathUtils.randInt(o.minTubularSegments, o.maxTubularSegments),
      },
      new MeshStandardMaterial(o.material),
    );
    tubes.push(tube);
    scene.add(tube);
  }
  const setColors = (colors) => tubes.forEach((t, i) => colorRamp(colors, i / (tubes.length - 1), t.material.color));
  const setLightsColors = (colors) => lights.forEach((l, i) => l.color.set(colors[i]));
  setColors(o.colors);

  // Bloom post-processing.
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(1, 1), o.bloom.strength, o.bloom.radius, o.bloom.threshold);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(new ShaderPass(GlowAlphaShader));

  // Size (follows the parent element).
  const size = { width: 1, height: 1, wWidth: 1, wHeight: 1 };
  const resize = () => {
    const parent = canvas.parentElement;
    const width = Math.max(1, parent.offsetWidth);
    const height = Math.max(1, parent.offsetHeight);
    size.width = width;
    size.height = height;
    camera.aspect = width / height;
    camera.fov =
      camera.aspect > o.cameraMaxAspect
        ? 2 * MathUtils.radToDeg(Math.atan(Math.tan(MathUtils.degToRad(o.fov / 2)) / (camera.aspect / o.cameraMaxAspect)))
        : o.fov;
    camera.updateProjectionMatrix();
    size.wHeight = 2 * Math.tan(MathUtils.degToRad(camera.fov) / 2) * camera.position.length();
    size.wWidth = size.wHeight * camera.aspect;
    const ratio = Math.min(o.pixelRatio, Math.sqrt(o.maxPixels / (width * height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(ratio);
    composer.setSize(width, height);
  };

  // Pointer: tracked on the document, "hover" = pointer inside the canvas bounds.
  // The canvas itself stays pointer-events: none and never blocks the page.
  const pointer = new Vector2();
  const raycaster = new Raycaster();
  const plane = new Plane(new Vector3(0, 0, 1), 0);
  const hit = new Vector3();
  const target = new Vector3();
  let hover = false;
  const onPointerMove = (e) => {
    const r = canvas.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    hover = inside;
    if (!inside) return;
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(plane, hit);
  };
  const onPointerLeave = () => {
    hover = false;
  };

  // Loop.
  const clock = new Clock(false);
  let elapsed = 0;
  let raf = 0;
  let visible = true;
  let active = true;
  let disposed = false;
  const STEP = 1 / 60;
  let pending = 0;
  let simTime = 0;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    const delta = clock.getDelta();
    elapsed += delta;
    if (hover) target.copy(hit);
    else {
      const k = size.wWidth / size.width; // px → world units
      target.set(o.sleepRadiusX * k * Math.cos(elapsed * o.sleepTimeScale1), o.sleepRadiusY * k * Math.sin(elapsed * o.sleepTimeScale2), 0);
    }
    // Fixed 60 Hz simulation steps → identical trail length on 60/120/144 Hz screens.
    pending = Math.min(pending + delta, o.maxSubsteps * STEP);
    while (pending >= STEP) {
      pending -= STEP;
      simTime += STEP;
      for (const tube of tubes) tube.step(target, o.lerp, o.noise, simTime);
    }
    for (const tube of tubes) tube.updateGeometry();
    composer.render();
  };
  const sync = () => {
    const run = visible && active && !document.hidden && !disposed;
    if (run && !raf) {
      clock.start();
      raf = requestAnimationFrame(frame);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      clock.stop();
    }
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  io.observe(canvas);
  let resizeTimer = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 100);
  });
  ro.observe(canvas.parentElement);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeave);

  resize();
  sync();

  return {
    setColors,
    setLightsColors,
    /** Swap to the reference's alternate palette (it does this on click). */
    swapPalette: () => {
      setColors(o.clickColors);
      setLightsColors(o.clickLightColors);
    },
    /** Pause/resume, e.g. when the hero has scrolled out of view. */
    setActive(value) {
      active = value;
      sync();
    },
    dispose() {
      disposed = true;
      sync();
      clearTimeout(resizeTimer);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', sync);
      document.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      tubes.forEach((t) => {
        t.geometry.dispose();
        t.material.dispose();
      });
      bloom.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
