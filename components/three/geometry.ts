import * as THREE from "three";

type P = [number, number];

/** Points along an ellipse arc, for heads and mitres. */
function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number, steps = 14): P[] {
  const out: P[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    out.push([Math.max(0.0001, cx + Math.cos(a) * rx), cy + Math.sin(a) * ry]);
  }
  return out;
}

const BASE: P[] = [
  [0.0001, 0],
  [0.62, 0],
  [0.64, 0.04],
  [0.62, 0.1],
  [0.55, 0.13],
  [0.55, 0.19],
  [0.48, 0.23],
  [0.42, 0.27],
];

const deg = Math.PI / 180;

export const PROFILES: Record<string, P[]> = {
  pawn: [
    ...BASE,
    [0.34, 0.36],
    [0.27, 0.55],
    [0.21, 0.78],
    [0.18, 0.9],
    [0.33, 0.95],
    [0.34, 1.0],
    [0.3, 1.04],
    [0.18, 1.07],
    ...arc(0, 1.34, 0.3, 0.3, -64 * deg, 90 * deg),
  ],
  bishop: [
    ...BASE,
    [0.34, 0.38],
    [0.26, 0.66],
    [0.19, 1.05],
    [0.17, 1.28],
    [0.31, 1.33],
    [0.32, 1.39],
    [0.28, 1.43],
    [0.17, 1.46],
    ...arc(0, 1.86, 0.29, 0.44, -68 * deg, 82 * deg),
    [0.07, 2.32],
    ...arc(0, 2.4, 0.08, 0.08, -60 * deg, 90 * deg, 8),
  ],
  queen: [
    [0.0001, 0],
    [0.7, 0],
    [0.72, 0.05],
    [0.7, 0.11],
    [0.62, 0.15],
    [0.62, 0.22],
    [0.52, 0.27],
    [0.44, 0.33],
    [0.36, 0.45],
    [0.28, 0.8],
    [0.22, 1.3],
    [0.2, 1.62],
    [0.4, 1.68],
    [0.41, 1.75],
    [0.35, 1.8],
    [0.23, 1.84],
    [0.28, 1.98],
    [0.4, 2.2],
    [0.44, 2.28],
    [0.38, 2.3],
    [0.22, 2.32],
    ...arc(0, 2.4, 0.12, 0.12, -40 * deg, 90 * deg, 8),
  ],
  king: [
    [0.0001, 0],
    [0.72, 0],
    [0.74, 0.05],
    [0.72, 0.11],
    [0.64, 0.15],
    [0.64, 0.22],
    [0.54, 0.27],
    [0.45, 0.33],
    [0.37, 0.45],
    [0.29, 0.85],
    [0.23, 1.4],
    [0.21, 1.76],
    [0.42, 1.82],
    [0.43, 1.9],
    [0.36, 1.95],
    [0.24, 1.99],
    [0.3, 2.14],
    [0.4, 2.36],
    [0.36, 2.42],
    [0.14, 2.46],
    [0.0001, 2.47],
  ],
  rook: [
    ...BASE,
    [0.4, 0.34],
    [0.37, 0.5],
    [0.34, 1.12],
    [0.46, 1.18],
    [0.47, 1.26],
    [0.47, 1.52],
    [0.36, 1.52],
    [0.36, 1.44],
    [0.0001, 1.44],
  ],
};

export function latheFromProfile(points: P[], segments = 72) {
  const g = new THREE.LatheGeometry(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
  );
  g.computeVertexNormals();
  return g;
}

/**
 * The rook cut into horizontal slices for the exploded view.
 * Each slice is closed top and bottom so it reads as a solid part.
 */
export const ROOK_SLICES: { profile: P[]; y: number }[] = [
  // crown: merlons get added in the component
  { y: 1.44, profile: [[0.0001, 0], [0.47, 0], [0.47, 0.08], [0.36, 0.08], [0.36, 0.02], [0.0001, 0.02]] },
  // battlement ring
  { y: 1.12, profile: [[0.0001, 0], [0.34, 0], [0.46, 0.06], [0.47, 0.14], [0.47, 0.32], [0.0001, 0.32]] },
  // tower
  { y: 0.5, profile: [[0.0001, 0], [0.37, 0], [0.34, 0.62], [0.0001, 0.62]] },
  // collar
  { y: 0.27, profile: [[0.0001, 0], [0.42, 0], [0.4, 0.07], [0.37, 0.23], [0.0001, 0.23]] },
  // plinth
  {
    y: 0,
    profile: [
      [0.0001, 0],
      [0.62, 0],
      [0.64, 0.04],
      [0.62, 0.1],
      [0.55, 0.13],
      [0.55, 0.19],
      [0.48, 0.23],
      [0.42, 0.27],
      [0.0001, 0.27],
    ],
  },
];

/** A procedural marble texture: veined bone, generated once on the client. */
let marbleCache: THREE.CanvasTexture | null = null;
export function marbleTexture() {
  if (marbleCache) return marbleCache;
  const size = 512;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#efe4d4";
  ctx.fillRect(0, 0, size, size);
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    let x = rnd() * size;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < size) {
      x += (rnd() - 0.5) * 60;
      y += 20 + rnd() * 40;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(${110 + rnd() * 40}, ${70 + rnd() * 30}, ${60 + rnd() * 30}, ${0.06 + rnd() * 0.16})`;
    ctx.lineWidth = 0.6 + rnd() * 2.4;
    ctx.filter = `blur(${rnd() * 1.6}px)`;
    ctx.stroke();
  }
  ctx.filter = "none";
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  marbleCache = tex;
  return tex;
}
