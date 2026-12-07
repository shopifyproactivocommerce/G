/**
 * Real-time 3D "G" mark.
 *
 * Geometry is extruded from the exact front-face outline of the Figma
 * "G Mark/3D" component, bevelled for chrome rim highlights. Reflections come
 * from a custom PMREM environment lit in the brand palette (cyan underlight,
 * blue side panel, white key light), so the metal picks up the same
 * dark-face / cyan-underlight look as the Figma render.
 *
 * Loaded lazily (dynamic import) — never part of the initial bundle.
 */
import {
  ACESFilmicToneMapping,
  BackSide,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';

/** Front-face outline from the Figma SVG (viewBox 300 × 290.5, y down). */
const OUTLINE = [
  [26.0526, 26.8421],
  [239.211, 26.8421],
  [196.579, 83.6842],
  [82.8947, 83.6842],
  [82.8947, 206.842],
  [206.053, 206.842],
  [206.053, 173.684],
  [158.684, 173.684],
  [130.263, 135.789],
  [262.895, 135.789],
  [262.895, 263.684],
  [26.0526, 263.684],
];

function createGeometry() {
  const minX = 26.0526;
  const maxX = 262.895;
  const minY = 26.8421;
  const maxY = 263.684;
  const scale = 2 / (maxX - minX); // model is 2 units wide
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  const shape = new Shape();
  OUTLINE.forEach(([x, y], i) => {
    const px = (x - cx) * scale;
    const py = -(y - cy) * scale; // flip SVG y-down → three y-up
    if (i === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  });
  shape.closePath();

  // Thickness: total depth = depth + 2 × bevelThickness = 0.96 on a 2-unit-wide
  // model → depth/width 0.48, the same proportion as the reference's 3D mark.
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.88,
    curveSegments: 1,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.022,
    bevelSegments: 3,
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

/** Studio environment in brand colours, baked once into a PMREM texture. */
function createEnvironment(renderer) {
  const env = new Scene();

  const sky = new Mesh(
    new SphereGeometry(20, 32, 16),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: new Color('#16426e') },
        mid: { value: new Color('#03080f') },
        bottom: { value: new Color('#0f66aa') },
      },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader:
        'uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0, 0.9, h)) : mix(mid, bottom, smoothstep(0.0, 0.8, -h)); gl_FragColor = vec4(c, 1.0); }',
    }),
  );
  env.add(sky);

  const panel = (w, h, color, intensity, position, lookAt = [0, 0, 0]) => {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: DoubleSide });
    const mesh = new Mesh(new PlaneGeometry(w, h), material);
    mesh.position.set(...position);
    mesh.lookAt(...lookAt);
    env.add(mesh);
    return mesh;
  };

  // Large gradient wall behind the camera: this is what the front face mirrors.
  // Dark navy at the top → bright cyan at the bottom = "dark face, cyan underlight".
  const wall = new Mesh(
    new PlaneGeometry(20, 20),
    new ShaderMaterial({
      side: DoubleSide,
      depthWrite: false,
      uniforms: {
        top: { value: new Color('#02070f') },
        mid: { value: new Color('#0b3a66') },
        bottom: { value: new Color('#17c1fe').multiplyScalar(2.4) },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader:
        // Diagonal: dark at top-left, cyan at bottom-right (mirrored horizontally in the reflection).
        'uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec2 vUv; void main(){ float y = vUv.y + (vUv.x - 0.5) * 0.55; vec3 c = y > 0.5 ? mix(mid, top, smoothstep(0.5, 0.7, y)) : mix(bottom, mid, smoothstep(0.28, 0.5, y)); gl_FragColor = vec4(c, 1.0); }',
    }),
  );
  wall.position.set(0, 0, 11);
  wall.lookAt(0, 0, 0);
  env.add(wall);

  panel(7, 3, '#ffffff', 3.2, [-6, 7, 6]); // key softbox, top-left front
  panel(16, 1.6, '#17c1fe', 5, [0, -7, 4]); // cyan underlight strip
  panel(3, 10, '#0c6fb8', 4, [9, 0, 3]); // blue side panel (right)
  panel(2, 9, '#8fdcff', 1.6, [-9, 1, 1]); // cool rim (left)
  panel(12, 0.8, '#ffffff', 3, [0, 8, 1]); // top rim → silver top edges

  const pmrem = new PMREMGenerator(renderer);
  const texture = pmrem.fromScene(env, 0.035).texture;
  pmrem.dispose();
  env.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  return texture;
}

export function createGMarkScene(canvas, { pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75) } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const environment = createEnvironment(renderer);
  scene.environment = environment;

  const faceMaterial = new MeshPhysicalMaterial({
    color: new Color('#9fd4ff'),
    metalness: 1,
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.25,
  });
  const sideMaterial = new MeshPhysicalMaterial({
    color: new Color('#e6f6ff'),
    metalness: 1,
    roughness: 0.12,
    envMapIntensity: 2,
  });

  const geometry = createGeometry();
  const mesh = new Mesh(geometry, [faceMaterial, sideMaterial]);
  const pivot = new Group();
  pivot.add(mesh);
  scene.add(pivot);

  const camera = new PerspectiveCamera(26, 1, 0.1, 50);
  camera.position.set(0, 0, 9.4);

  const resize = (width, height) => {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  return {
    /** Euler angles in radians. */
    setRotation(x, y, z = 0) {
      pivot.rotation.set(x, y, z);
    },
    render() {
      renderer.render(scene, camera);
    },
    resize,
    dispose() {
      geometry.dispose();
      faceMaterial.dispose();
      sideMaterial.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
