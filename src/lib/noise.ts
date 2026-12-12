// Seeded 3D value noise, no dependencies. The same seed always gives the same field.

// Deterministic pseudo-random generator (mulberry32).
function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SIZE = 256;
const MASK = SIZE - 1;

/** Returns noise(x, y, z) in [0, 1], smooth in the three axes. */
export function createNoise3D(seed: number): (x: number, y: number, z: number) => number {
  const random = mulberry32(seed);
  const values = new Float32Array(SIZE);
  const perm = new Uint8Array(SIZE * 2);
  for (let i = 0; i < SIZE; i++) {
    values[i] = random();
    perm[i] = i;
  }
  // Fisher-Yates shuffle, then doubled so lookups never need a second mask.
  for (let i = SIZE - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const swap = perm[i];
    perm[i] = perm[j];
    perm[j] = swap;
  }
  for (let i = 0; i < SIZE; i++) perm[i + SIZE] = perm[i];

  const fade = (t: number) => t * t * (3 - 2 * t);
  const at = (x: number, y: number, z: number) => values[perm[perm[perm[x & MASK] + (y & MASK)] + (z & MASK)]];

  return (x, y, z) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const z0 = Math.floor(z);
    const u = fade(x - x0);
    const v = fade(y - y0);
    const w = fade(z - z0);
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const near = lerp(
      lerp(at(x0, y0, z0), at(x0 + 1, y0, z0), u),
      lerp(at(x0, y0 + 1, z0), at(x0 + 1, y0 + 1, z0), u),
      v,
    );
    const far = lerp(
      lerp(at(x0, y0, z0 + 1), at(x0 + 1, y0, z0 + 1), u),
      lerp(at(x0, y0 + 1, z0 + 1), at(x0 + 1, y0 + 1, z0 + 1), u),
      v,
    );
    return lerp(near, far, w);
  };
}
