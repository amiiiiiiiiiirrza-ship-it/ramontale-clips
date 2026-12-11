import * as THREE from "three";

// Procedural textures for the realistic look: drawn on a canvas, seeded, cached, no downloads.
// Pair the colour map with tex.bump() from ../flat/textures for a matching bump/roughness map.

const rand = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

const cache = new Map<string, THREE.Texture>();
const canvasTex = (key: string, size: number, draw: (g: CanvasRenderingContext2D, r: () => number, s: number) => void, repeat: [number, number], srgb = true) => {
  const k = `${key}|${repeat.join("x")}`;
  const hit = cache.get(k);
  if (hit) return hit as THREE.CanvasTexture;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  draw(g, rand(key.length * 104729 + size), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  cache.set(k, t);
  return t;
};

// Speckle + soft blotches, drawn so it tiles (blotches wrap around the edges).
const speckle = (g: CanvasRenderingContext2D, r: () => number, s: number, base: string, dots: [string, number][], blot: [string, number, number, number][]) => {
  g.fillStyle = base;
  g.fillRect(0, 0, s, s);
  for (const [rgba, n, rMin, rMax] of blot) {
    for (let i = 0; i < n; i++) {
      const x = r() * s, y = r() * s, rad = rMin + r() * (rMax - rMin);
      for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
        const grd = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        grd.addColorStop(0, rgba);
        grd.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grd;
        g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
  }
  for (const [rgba, n] of dots) {
    g.fillStyle = rgba;
    for (let i = 0; i < n; i++) g.fillRect(r() * s, r() * s, 1 + r() * 1.5, 1 + r() * 1.5);
  }
};

export const real = {
  // Road surface: dark aggregate speckle with worn, oily patches.
  asphalt: (repeat: [number, number] = [1, 1]) =>
    canvasTex("asphalt", 512, (g, r, s) =>
      speckle(g, r, s, "#3a3b3d",
        [["rgba(120,120,118,0.55)", 9000], ["rgba(20,20,22,0.6)", 7000], ["rgba(160,155,145,0.35)", 1500]],
        [["rgba(70,70,70,0.25)", 14, 40, 120], ["rgba(15,15,18,0.25)", 10, 30, 90]]), repeat),

  // Grass seen from a distance: mottled greens with dry patches.
  grass: (repeat: [number, number] = [1, 1]) =>
    canvasTex("grass", 512, (g, r, s) =>
      speckle(g, r, s, "#4d7a2f",
        [["rgba(110,150,60,0.6)", 14000], ["rgba(35,70,25,0.6)", 12000], ["rgba(150,150,80,0.35)", 2500]],
        [["rgba(120,130,60,0.35)", 18, 30, 110], ["rgba(30,60,20,0.35)", 18, 30, 100]]), repeat),

  // Packed earth / river-bank rock.
  earth: (repeat: [number, number] = [1, 1]) =>
    canvasTex("earth", 512, (g, r, s) =>
      speckle(g, r, s, "#7b6a55",
        [["rgba(160,145,120,0.6)", 9000], ["rgba(60,50,40,0.6)", 9000]],
        [["rgba(100,95,85,0.4)", 20, 20, 80], ["rgba(70,60,45,0.4)", 16, 20, 70]]), repeat),

  // Tileable water normal map for three's Water: a sum of waves with whole-number frequencies,
  // so it repeats seamlessly. Blue is up (standard tangent-space normal map).
  waterNormals: () => {
    const hit = cache.get("waterNormals");
    if (hit) return hit;
    const N = 256;
    const data = new Uint8Array(N * N * 4);
    const r = rand(9001);
    const waves = Array.from({ length: 24 }, (_, i) => {
      const kx = Math.round((r() - 0.5) * (6 + i * 1.6));
      const ky = Math.round((r() - 0.5) * (6 + i * 1.6)) || 1;
      return { kx, ky, ph: r() * Math.PI * 2, a: 1 / (1 + Math.hypot(kx, ky) * 0.35) };
    });
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let dx = 0, dy = 0;
      for (const w of waves) {
        const t = (2 * Math.PI * (w.kx * x + w.ky * y)) / N + w.ph;
        const c = Math.cos(t) * w.a;
        dx += c * w.kx;
        dy += c * w.ky;
      }
      const s = 0.06;
      const nx = -dx * s, ny = -dy * s, nz = 1;
      const l = Math.hypot(nx, ny, nz);
      const i = (y * N + x) * 4;
      data[i] = ((nx / l) * 0.5 + 0.5) * 255;
      data[i + 1] = ((ny / l) * 0.5 + 0.5) * 255;
      data[i + 2] = ((nz / l) * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
    const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    cache.set("waterNormals", t);
    return t;
  },
};
