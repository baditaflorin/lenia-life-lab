import type { LeniaMetrics } from "../features/lenia/metrics";
import type { Colorway } from "../features/lenia/species";
import { FIELD_DRIFT, FIELD_OF_VIEW, FIELD_SIDE, PEAK_HEIGHT, fieldTurns, placeCamera } from "./camera";

export interface LeniaRenderer {
  update(cells: Float32Array, colorway: Colorway, metrics: LeniaMetrics): void;
  resize(): void;
  dispose(): void;
}

const palettes: Record<Colorway, [number, number, number][]> = {
  aurora: [
    [7, 18, 15],
    [33, 144, 141],
    [118, 247, 200],
    [247, 215, 116]
  ],
  ember: [
    [18, 10, 13],
    [140, 44, 52],
    [240, 106, 95],
    [247, 215, 116]
  ],
  reef: [
    [5, 15, 22],
    [41, 117, 132],
    [99, 219, 183],
    [239, 244, 194]
  ],
  violet: [
    [12, 11, 23],
    [91, 72, 168],
    [192, 139, 247],
    [118, 247, 200]
  ],
  solar: [
    [16, 13, 4],
    [128, 97, 24],
    [247, 215, 116],
    [255, 249, 214]
  ]
};

export async function createLeniaRenderer(container: HTMLElement, size: number): Promise<LeniaRenderer> {
  const THREE = await import("three");
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x07120f, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.replaceChildren(renderer.domElement);

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(0x07120f, 2.5, 6);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.01, 10);

  const geometry = new THREE.PlaneGeometry(FIELD_SIDE, FIELD_SIDE, size - 1, size - 1);
  const colors = new Float32Array(size * size * 3);
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.62,
    metalness: 0.08,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const key = new THREE.DirectionalLight(0xf7d774, 1.8);
  key.position.set(0.8, -1, 2.5);
  scene.add(key);

  const fill = new THREE.PointLight(0x76f7c8, 1.8, 5);
  fill.position.set(-1.4, 0.8, 1.6);
  scene.add(fill);

  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(container);

  let turns = true;

  function resize(): void {
    const rect = container.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    turns = fieldTurns(width, height);
    if (!turns) {
      mesh.rotation.z = 0;
    }
    const { position, target, distance } = placeCamera(camera.aspect, turns);
    camera.position.set(...position);
    camera.lookAt(...target);
    camera.far = distance + 10;
    // The fog keeps its place around the field: further away, it would hide everything.
    fog.near = distance - 0.95;
    fog.far = distance + 2.55;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  resize();

  return {
    update(cells, colorway, metrics) {
      const position = geometry.getAttribute("position");
      const color = geometry.getAttribute("color");
      const palette = palettes[colorway];
      // The edges are joined, so the seam may be drawn anywhere: here Orbium swims through the middle.
      const seam = Math.round(size / 3) * size;

      for (let index = 0; index < cells.length; index += 1) {
        const value = cells[(index + seam) % cells.length] ?? 0;
        position.setZ(index, value * PEAK_HEIGHT);
        const [r, g, b] = samplePalette(palette, value);
        color.setXYZ(index, r / 255, g / 255, b / 255);
      }

      position.needsUpdate = true;
      color.needsUpdate = true;
      geometry.computeVertexNormals();
      if (turns) {
        mesh.rotation.z += 0.003 + metrics.movement * 0.45;
      }
      mesh.position.x = (metrics.centroidX - 0.5) * FIELD_DRIFT;
      mesh.position.y = (metrics.centroidY - 0.5) * FIELD_DRIFT;
      renderer.render(scene, camera);
    },
    resize,
    dispose() {
      resizeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      container.replaceChildren();
    }
  };
}

function samplePalette(palette: [number, number, number][], value: number): [number, number, number] {
  const scaled = Math.max(0, Math.min(0.999, value)) * (palette.length - 1);
  const index = Math.floor(scaled);
  const next = Math.min(index + 1, palette.length - 1);
  const mix = scaled - index;
  const left = palette[index];
  const right = palette[next];
  return [
    left[0] + (right[0] - left[0]) * mix,
    left[1] + (right[1] - left[1]) * mix,
    left[2] + (right[2] - left[2]) * mix
  ];
}
