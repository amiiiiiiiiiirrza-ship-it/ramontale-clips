import * as THREE from "three";

// Procedural PBR-ish textures drawn on a canvas: no downloads, deterministic (seeded), cached.
// Each returns a colour map; `bump()` turns any of them into a matching roughness/bump map.
// Use with meshStandardMaterial: <meshStandardMaterial map={tex.brick()} roughness={0.9} />

const rand = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

const cache = new Map<string, THREE.CanvasTexture>();

const make = (key: string, size: number, draw: (g: CanvasRenderingContext2D, r: () => number, s: number) => void, repeat: [number, number] = [1, 1], color = true) => {
  const k = `${key}|${repeat.join("x")}|${color}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  draw(g, rand(key.length * 7919 + size), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  cache.set(k, t);
  return t;
};

// Soft blotches: grime, stains, paint wear.
const blotches = (g: CanvasRenderingContext2D, r: () => number, s: number, n: number, rgba: string, rMin: number, rMax: number) => {
  for (let i = 0; i < n; i++) {
    const x = r() * s, y = r() * s, rad = rMin + r() * (rMax - rMin);
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    grd.addColorStop(0, rgba);
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
};
const speckle = (g: CanvasRenderingContext2D, r: () => number, s: number, n: number, dark: number, light: number) => {
  for (let i = 0; i < n; i++) {
    const v = r() < 0.5 ? `rgba(0,0,0,${dark * r()})` : `rgba(255,255,255,${light * r()})`;
    g.fillStyle = v;
    g.fillRect(r() * s, r() * s, 1 + r() * 2, 1 + r() * 2);
  }
};

export const tex = {
  // Red brick in running bond with mortar, per-brick tone shifts and soot towards the bottom.
  brick: (repeat: [number, number] = [1, 1], base = "#9c4a33") =>
    make(`brick${base}`, 1024, (g, r, s) => {
      g.fillStyle = "#b9ad9c";
      g.fillRect(0, 0, s, s);
      const bh = s / 16, bw = s / 4, m = 6;
      const c = new THREE.Color(base);
      for (let row = 0; row < 16; row++) {
        const off = row % 2 ? bw / 2 : 0;
        for (let col = -1; col < 5; col++) {
          const k = 0.8 + r() * 0.35;
          const cc = c.clone().multiplyScalar(k).offsetHSL((r() - 0.5) * 0.03, 0, 0);
          g.fillStyle = cc.getStyle();
          const x = col * bw + off + m / 2, y = row * bh + m / 2;
          g.fillRect(x, y, bw - m, bh - m);
          g.fillStyle = "rgba(255,255,255,0.08)";
          g.fillRect(x, y, bw - m, 3);
          g.fillStyle = "rgba(0,0,0,0.18)";
          g.fillRect(x, y + bh - m - 4, bw - m, 4);
        }
      }
      speckle(g, r, s, 9000, 0.35, 0.15);
      blotches(g, r, s, 40, "rgba(20,12,8,0.25)", 30, 140);
    }, repeat),

  // Poured concrete floor: mottled grey, cracks, oil stains.
  concrete: (repeat: [number, number] = [1, 1], base = "#8d8981") =>
    make(`concrete${base}`, 1024, (g, r, s) => {
      g.fillStyle = base;
      g.fillRect(0, 0, s, s);
      blotches(g, r, s, 120, "rgba(255,255,255,0.07)", 40, 200);
      blotches(g, r, s, 120, "rgba(0,0,0,0.08)", 40, 200);
      blotches(g, r, s, 10, "rgba(20,16,10,0.35)", 30, 110);
      speckle(g, r, s, 30000, 0.3, 0.2);
      g.strokeStyle = "rgba(30,28,24,0.45)";
      for (let i = 0; i < 6; i++) {
        g.lineWidth = 1 + r() * 1.5;
        g.beginPath();
        let x = r() * s, y = r() * s;
        g.moveTo(x, y);
        for (let k = 0; k < 14; k++) {
          x += (r() - 0.5) * 60;
          y += (r() - 0.3) * 40;
          g.lineTo(x, y);
        }
        g.stroke();
      }
      g.fillStyle = "rgba(25,22,18,0.6)";
      g.fillRect(0, 0, s, 4);
      g.fillRect(0, 0, 4, s);
    }, repeat),

  // Painted steel: base colour, chipped paint showing dark metal, streaks of grime running down.
  paint: (base = "#2f6b5e", repeat: [number, number] = [1, 1]) =>
    make(`paint${base}`, 1024, (g, r, s) => {
      g.fillStyle = base;
      g.fillRect(0, 0, s, s);
      blotches(g, r, s, 80, "rgba(255,255,255,0.05)", 50, 220);
      for (let i = 0; i < 160; i++) {
        g.fillStyle = `rgba(40,30,22,${0.08 + r() * 0.12})`;
        const x = r() * s, w = 2 + r() * 6, h = 30 + r() * 220;
        g.fillRect(x, r() * s, w, h);
      }
      for (let i = 0; i < 70; i++) {
        g.fillStyle = r() < 0.6 ? "rgba(60,48,40,0.9)" : "rgba(120,70,40,0.8)";
        g.beginPath();
        g.ellipse(r() * s, r() * s, 2 + r() * 9, 1 + r() * 5, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
      speckle(g, r, s, 15000, 0.25, 0.12);
    }, repeat),

  // Rusty / bare dark metal for pipes, floor plates and gauges.
  metal: (base = "#59595b", repeat: [number, number] = [1, 1]) =>
    make(`metal${base}`, 512, (g, r, s) => {
      g.fillStyle = base;
      g.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 2) {
        g.fillStyle = `rgba(255,255,255,${r() * 0.05})`;
        g.fillRect(0, y, s, 1);
      }
      blotches(g, r, s, 40, "rgba(130,70,30,0.3)", 10, 70);
      speckle(g, r, s, 8000, 0.3, 0.15);
    }, repeat),

  // Worn wooden planks.
  wood: (base = "#8a5a36", repeat: [number, number] = [1, 1]) =>
    make(`wood${base}`, 1024, (g, r, s) => {
      const c = new THREE.Color(base);
      const n = 6, ph = s / n;
      for (let i = 0; i < n; i++) {
        g.fillStyle = c.clone().multiplyScalar(0.82 + r() * 0.3).getStyle();
        g.fillRect(0, i * ph, s, ph);
        for (let k = 0; k < 40; k++) {
          g.strokeStyle = `rgba(40,20,8,${0.05 + r() * 0.12})`;
          g.lineWidth = 1 + r() * 2;
          g.beginPath();
          const y = i * ph + r() * ph;
          g.moveTo(0, y);
          g.bezierCurveTo(s * 0.3, y + (r() - 0.5) * 10, s * 0.7, y + (r() - 0.5) * 10, s, y);
          g.stroke();
        }
        g.fillStyle = "rgba(0,0,0,0.45)";
        g.fillRect(0, i * ph, s, 4);
      }
    }, repeat),

  // Grayscale version for bumpMap / roughnessMap: re-draws the colour map desaturated.
  bump: (src: THREE.CanvasTexture) => {
    const k = `bump|${src.uuid}`;
    const hit = cache.get(k);
    if (hit) return hit;
    const img = src.image as HTMLCanvasElement;
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext("2d")!;
    g.filter = "grayscale(1) contrast(1.6)";
    g.drawImage(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.copy(src.repeat);
    cache.set(k, t);
    return t;
  },

  // Soft round sprite for steam, smoke, dust, glows.
  puff: () =>
    make("puff", 128, (g, _r, s) => {
      const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      grd.addColorStop(0, "rgba(255,255,255,1)");
      grd.addColorStop(0.4, "rgba(255,255,255,0.55)");
      grd.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, s, s);
    }),

  // Vertical fade (bright top → clear bottom) for light shafts.
  shaft: () =>
    make("shaft", 256, (g, _r, s) => {
      const grd = g.createLinearGradient(0, 0, 0, s);
      grd.addColorStop(0, "rgba(255,255,255,0.9)");
      grd.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, s, s);
      const side = g.createLinearGradient(0, 0, s, 0);
      side.addColorStop(0, "rgba(0,0,0,1)");
      side.addColorStop(0.25, "rgba(0,0,0,0)");
      side.addColorStop(0.75, "rgba(0,0,0,0)");
      side.addColorStop(1, "rgba(0,0,0,1)");
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = side;
      g.fillRect(0, 0, s, s);
    }),
};
