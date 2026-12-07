/**
 * Image hover effect — reproduction of the reference's project-image hover
 * (aerukart.com "mountExpertiseHover" / "CurvedMedia"):
 *
 *   Square 18px fragments near the pointer are pushed along the pointer's
 *   velocity (each by a random 0.55–1.45×, falling off from 32px to ~228px
 *   around the cursor), then settle back. No hover zoom, no whole-image
 *   translation, no elastic wave. The canvas is shown only while the image is
 *   being disturbed; at rest the normal <img> is visible.
 *
 * Lazy-loaded on the first pointerenter; desktop + fine pointer only.
 */
import { Camera, Mesh, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, WebGLRenderer } from 'three';

const VERTEX = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

const FRAGMENT = `
uniform sampler2D uTexture;
uniform vec2 uCover;
uniform vec2 uOffset;
uniform float uZoom;
uniform vec2 uImageSize;
uniform vec2 uVelocity;
uniform vec2 uMouse;
varying vec2 vUv;
void main(){
  vec2 uv = (vUv - .5) / uZoom + .5;
  if (dot(uVelocity, uVelocity) > 0.) {
    vec2 cellId = floor(vUv * uImageSize / 18.);
    vec2 cell = (cellId + .5) * 18. / uImageSize;
    float radius = min(228., min(uImageSize.x, uImageSize.y) * .475);
    float weight = 1. - smoothstep(32., radius, length((cell - uMouse) * uImageSize));
    float variation = fract(sin(dot(cellId, vec2(127.1, 311.7))) * 43758.5453);
    uv -= uVelocity * weight * mix(.55, 1.45, variation);
  }
  uv = clamp(uv, 0., 1.);
  gl_FragColor = textureGrad(uTexture, uv * uCover + uOffset, dFdx(vUv) * uCover / uZoom, dFdy(vUv) * uCover / uZoom);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const pixelRatio = (dpr, w, h, max) => Math.min(dpr || 1, 2, Math.max(1, Math.sqrt(8e6 / Math.max(1, w * h))), max / Math.max(1, w), max / Math.max(1, h));

/**
 * @param {HTMLElement} container  positioned element that contains the <img>
 * @param {{ zoom?: number, img?: HTMLImageElement }} options
 */
export function mountImageHover(container, { zoom = 1, img: imgOption, imgSelector } = {}) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.className = 'image-hover-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.insertBefore(canvas, container.firstChild?.nextSibling ?? null);

  const uniforms = {
    uTexture: { value: null },
    uCover: { value: new Vector2(1, 1) },
    uOffset: { value: new Vector2() },
    uImageSize: { value: new Vector2(1, 1) },
    uVelocity: { value: new Vector2() },
    uMouse: { value: new Vector2(0.5, 0.5) },
    uZoom: { value: zoom },
  };
  const geometry = new PlaneGeometry(2, 2);
  const material = new ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, depthTest: false, depthWrite: false });
  const scene = new Scene();
  scene.add(new Mesh(geometry, material));
  const camera = new Camera();

  const target = new Vector2();
  const push = new Vector2();
  let raf = 0;
  let last = 0;
  let inside = false;
  let loading = false;
  let disposed = false;
  let texture = null;
  let textureSrc = '';

  const img = () => imgOption || container.querySelector(imgSelector || 'img');

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    uniforms.uVelocity.value.set(0, 0);
    container.classList.remove('is-hover-active');
  };

  const resize = () => {
    stop();
    const { width, height } = container.getBoundingClientRect();
    uniforms.uImageSize.value.set(width, height);
    renderer.setPixelRatio(pixelRatio(window.devicePixelRatio, width, height, renderer.capabilities.maxTextureSize));
    renderer.setSize(width, height, false);
  };

  const frame = (now) => {
    raf = 0;
    const el = img();
    if (disposed || document.hidden || !texture || !el) return stop();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const size = uniforms.uImageSize.value;
    push
      .subVectors(target, uniforms.uMouse.value)
      .multiply(size)
      .multiplyScalar(1.65)
      .clampLength(0, Math.min(128, 0.3 * Math.min(size.x, size.y)))
      .divide(size);
    uniforms.uMouse.value.lerp(target, 1 - Math.exp(-10 * dt));
    uniforms.uVelocity.value.lerp(push, 1 - Math.exp(-8 * dt));
    if (uniforms.uVelocity.value.lengthSq() < 1e-9 && uniforms.uMouse.value.distanceTo(target) < 1e-4) return stop();

    // object-fit: cover framing, honouring object-position.
    const aspect = texture.image.naturalWidth / texture.image.naturalHeight;
    const cx = Math.min(1, size.x / size.y / aspect);
    const cy = Math.min(1, aspect / (size.x / size.y));
    const [px, py] = getComputedStyle(el).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    uniforms.uCover.value.set(cx, cy);
    uniforms.uOffset.value.set((1 - cx) * (Number.isFinite(px) ? px : 0.5), (1 - cy) * (1 - (Number.isFinite(py) ? py : 0.5)));

    renderer.render(scene, camera);
    container.classList.add('is-hover-active');
    raf = requestAnimationFrame(frame);
  };

  const loadTexture = async (src) => {
    if (loading) return;
    loading = true;
    try {
      const t = await new TextureLoader().loadAsync(src);
      if (disposed) return t.dispose();
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      texture?.dispose();
      texture = t;
      textureSrc = src;
      uniforms.uTexture.value = t;
    } catch {
      /* keep the plain image */
    } finally {
      loading = false;
    }
  };

  const onMove = (e) => {
    if (e.pointerType !== 'mouse' || document.hidden) return;
    const el = img();
    if (!el?.complete || !el.naturalWidth) return;
    const src = el.currentSrc || el.src;
    if (src !== textureSrc) {
      loadTexture(src);
      return;
    }
    const r = container.getBoundingClientRect();
    target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    if (!inside) uniforms.uMouse.value.copy(target);
    inside = true;
    if (!raf) {
      last = performance.now() - 16;
      raf = requestAnimationFrame(frame);
    }
  };
  const onLeave = () => {
    inside = false;
  };

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  const io = new IntersectionObserver(([entry]) => !entry.isIntersecting && stop());
  io.observe(container);
  container.addEventListener('pointermove', onMove);
  container.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', stop);
  resize();

  return () => {
    disposed = true;
    stop();
    ro.disconnect();
    io.disconnect();
    container.removeEventListener('pointermove', onMove);
    container.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', stop);
    texture?.dispose();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
