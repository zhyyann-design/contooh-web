/**
 * Deterministic 3D White Jasmine (Bunga Melati) Environment Simulation.
 * Pure TypeScript (no DOM/WebGL dependency) so density, depth layers, negative-space framing,
 * and smooth boundary wrap-around physics are 100% unit-testable.
 */

export type DepthLayer = 'foreground' | 'midground' | 'background';
export type JasmineKind =
  | 'blossom-full'
  | 'blossom-partial'
  | 'blossom-star'
  | 'petal'
  | 'leaf';

export type MotionStyle = 'rise' | 'fall' | 'diagonal' | 'spiral' | 'drift';

export interface FloatingJasmineState {
  kind: JasmineKind;
  layer: DepthLayer;
  motionStyle: MotionStyle;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  vRotX: number;
  vRotY: number;
  vRotZ: number;
  baseScale: number;
  swayAmpX: number;
  swayAmpZ: number;
  swayFreq: number;
  phase: number;
  tintHex: string;
}

export interface JasmineBounds {
  xLimit: number;
  yMin: number;
  yMax: number;
  zMin: number;
  zMax: number;
}

export const DEFAULT_JASMINE_BOUNDS: JasmineBounds = {
  xLimit: 13.5,
  yMin: -8.6,
  yMax: 8.6,
  zMin: -13.0,
  zMax: 6.4,
};

// Subtle organic ivory-white jasmine tint variations (never harsh flat #fff clones)
const JASMINE_WHITE_TINTS = [
  '#FFFFFF',
  '#FDFBF5',
  '#FBF6EC',
  '#F7F2E6',
  '#FFFDF8',
  '#F5F3EE',
] as const;

// Natural botanical jasmine green leaf variations
const JASMINE_LEAF_TINTS = [
  '#C9DCC0',
  '#B6CFAF',
  '#D6E4CC',
  '#A8C3A3',
  '#BED4B5',
] as const;

export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface JasmineDensityConfig {
  fullBlossoms: number;
  partialBlossoms: number;
  starBlossoms: number;
  petals: number;
  leaves: number;
}

export const DESKTOP_JASMINE_DENSITY: JasmineDensityConfig = {
  fullBlossoms: 44,
  partialBlossoms: 30,
  starBlossoms: 24,
  petals: 230,
  leaves: 24,
};

export const MOBILE_JASMINE_DENSITY: JasmineDensityConfig = {
  fullBlossoms: 20,
  partialBlossoms: 15,
  starBlossoms: 12,
  petals: 112,
  leaves: 12,
};

/**
 * Generates an abundant, art-directed 3D white jasmine environment across foreground,
 * midground, and background depth layers while preserving clean negative space around
 * the central hero headline, top navigation bar, and CTA corridor.
 */
export function createJasmineEnvironment(
  density: JasmineDensityConfig = DESKTOP_JASMINE_DENSITY,
  seed: number = 202612,
): FloatingJasmineState[] {
  const rand = createSeededRandom(seed);
  const items: FloatingJasmineState[] = [];

  const queue: JasmineKind[] = [
    ...Array<JasmineKind>(density.fullBlossoms).fill('blossom-full'),
    ...Array<JasmineKind>(density.partialBlossoms).fill('blossom-partial'),
    ...Array<JasmineKind>(density.starBlossoms).fill('blossom-star'),
    ...Array<JasmineKind>(density.petals).fill('petal'),
    ...Array<JasmineKind>(density.leaves).fill('leaf'),
  ];

  // Shuffle deterministically so layers receive an organic natural mix
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = queue[i];
    queue[i] = queue[j];
    queue[j] = tmp;
  }

  for (let i = 0; i < queue.length; i++) {
    const kind = queue[i];
    const isBlossom = kind.startsWith('blossom');
    const isLeaf = kind === 'leaf';

    // Depth layer distribution: rich foreground framing, lush midground, abundant distant background
    const layerRoll = rand();
    const layer: DepthLayer =
      layerRoll < 0.19 ? 'foreground' : layerRoll < 0.58 ? 'midground' : 'background';

    let z: number;
    let baseScale: number;
    let xSpread: number;
    let ySpread: number;
    let speedMult: number;

    if (layer === 'foreground') {
      z = 3.1 + rand() * 2.4;
      baseScale = isBlossom
        ? 0.96 + rand() * 0.54
        : isLeaf
          ? 0.82 + rand() * 0.36
          : 0.72 + rand() * 0.44;
      xSpread = 7.4;
      ySpread = 5.2;
      speedMult = 1.15;
    } else if (layer === 'midground') {
      z = -2.8 + rand() * 5.6;
      baseScale = isBlossom
        ? 0.68 + rand() * 0.46
        : isLeaf
          ? 0.60 + rand() * 0.34
          : 0.48 + rand() * 0.38;
      xSpread = 10.4;
      ySpread = 6.7;
      speedMult = 0.86;
    } else {
      z = -11.5 + rand() * 8.2;
      baseScale = isBlossom
        ? 0.38 + rand() * 0.36
        : isLeaf
          ? 0.40 + rand() * 0.28
          : 0.28 + rand() * 0.30;
      xSpread = 12.8;
      ySpread = 8.0;
      speedMult = 0.52;
    }

    let x = (rand() - 0.5) * 2 * xSpread;
    let y = (rand() - 0.5) * 2 * ySpread;

    // Frame the hero headline, top nav bar, logo, and CTAs gracefully:
    // keep large foreground blossoms & leaves around the outer cinematic ring rather than blocking text or nav links.
    if (layer === 'foreground' && (isBlossom || isLeaf)) {
      if (Math.abs(x) < 3.2 && Math.abs(y) < 2.2) {
        const pushRight = x >= 0 ? 1 : -1;
        x = pushRight * (3.3 + rand() * 3.2);
      }
      // Keep top-center header nav band clean of huge foreground flowers
      if (y > 2.2 && Math.abs(x) < 3.9) {
        const pushSide = x >= 0 ? 1 : -1;
        x = pushSide * (4.1 + rand() * 2.6);
      }
    } else if (layer === 'midground' && isBlossom) {
      if (Math.abs(x) < 2.1 && Math.abs(y) < 1.45) {
        const pushUp = y >= 0 ? 1 : -1;
        y = pushUp * (2.1 + rand() * 3.0);
      }
      if (y > 2.8 && Math.abs(x) < 3.2) {
        y = 1.5 + rand() * 1.1;
      }
    }

    // Varied organic motion styles so nothing moves in lockstep
    const styleRoll = rand();
    const motionStyle: MotionStyle = isLeaf
      ? styleRoll < 0.55
        ? 'spiral'
        : 'diagonal'
      : styleRoll < 0.34
        ? 'rise'
        : styleRoll < 0.64
          ? 'fall'
          : styleRoll < 0.84
            ? 'diagonal'
            : 'drift';

    let vx = 0;
    let vy = 0;
    let vz = (rand() - 0.5) * 0.14;

    if (motionStyle === 'rise') {
      vx = (rand() - 0.5) * 0.32 * speedMult;
      vy = (0.24 + rand() * 0.44) * speedMult;
    } else if (motionStyle === 'fall') {
      vx = (rand() - 0.45) * 0.34 * speedMult;
      vy = -(0.22 + rand() * 0.42) * speedMult;
    } else if (motionStyle === 'diagonal') {
      const dir = rand() > 0.5 ? 1 : -1;
      vx = dir * (0.24 + rand() * 0.36) * speedMult;
      vy = (rand() > 0.45 ? 1 : -1) * (0.20 + rand() * 0.34) * speedMult;
    } else if (motionStyle === 'spiral') {
      vx = (rand() - 0.5) * 0.24 * speedMult;
      vy = -(0.18 + rand() * 0.26) * speedMult;
    } else {
      vx = (rand() > 0.5 ? 1 : -1) * (0.20 + rand() * 0.30) * speedMult;
      vy = (rand() - 0.5) * 0.18 * speedMult;
    }

    // Deliberate 3D starting orientations (front, 3/4, side, rear angles so blossoms showcase genuine volume!)
    const rotX = (rand() - 0.5) * Math.PI * 1.8;
    const rotY = (rand() - 0.5) * Math.PI * 1.8;
    const rotZ = rand() * Math.PI * 2;

    const rotScale = isBlossom ? 0.52 : isLeaf ? 0.68 : 0.95;
    const vRotX = (rand() - 0.5) * 0.72 * rotScale;
    const vRotY = (rand() - 0.5) * 0.86 * rotScale;
    const vRotZ = (rand() - 0.5) * 0.58 * rotScale;

    const palette = isLeaf ? JASMINE_LEAF_TINTS : JASMINE_WHITE_TINTS;
    const tintHex = palette[Math.floor(rand() * palette.length)];

    items.push({
      kind,
      layer,
      motionStyle,
      x,
      y,
      z,
      vx,
      vy,
      vz,
      rotX,
      rotY,
      rotZ,
      vRotX,
      vRotY,
      vRotZ,
      baseScale,
      swayAmpX: (isLeaf ? 0.48 : 0.22) + rand() * 0.44,
      swayAmpZ: 0.12 + rand() * 0.28,
      swayFreq: 0.36 + rand() * 0.72,
      phase: rand() * Math.PI * 2,
      tintHex,
    });
  }

  return items;
}

/**
 * Smooth edge-attenuation scale factor near vertical/horizontal wrap edges
 * so flowers & petals enter and exit gracefully with zero abrupt popping.
 */
export function computeBoundaryScaleFactor(
  x: number,
  y: number,
  bounds: JasmineBounds = DEFAULT_JASMINE_BOUNDS,
): number {
  const yDist = Math.min(bounds.yMax - y, y - bounds.yMin);
  const xDist = bounds.xLimit - Math.abs(x);
  const yFade = Math.max(0, Math.min(1, yDist / 1.35));
  const xFade = Math.max(0, Math.min(1, xDist / 1.5));
  return Math.min(yFade, xFade);
}

/**
 * Advances a single 3D jasmine element independently through 3D space.
 */
export function stepJasmineElement(
  item: FloatingJasmineState,
  dt: number,
  elapsed: number,
  scrollVelocity: number = 0,
  bounds: JasmineBounds = DEFAULT_JASMINE_BOUNDS,
): void {
  const clampedDt = Math.min(Math.max(dt, 0), 0.1);
  const layerParallax =
    item.layer === 'foreground' ? 1.85 : item.layer === 'midground' ? 1.05 : 0.48;

  const spiralOffset =
    item.motionStyle === 'spiral'
      ? Math.cos(elapsed * (item.swayFreq * 1.45) + item.phase) * 0.55
      : 0;

  item.x +=
    (item.vx +
      Math.sin(elapsed * item.swayFreq + item.phase) * item.swayAmpX * 0.42 +
      spiralOffset) *
    clampedDt;

  item.y += (item.vy + scrollVelocity * 2.8 * layerParallax) * clampedDt;

  item.z +=
    (item.vz + Math.cos(elapsed * item.swayFreq * 0.65 + item.phase) * item.swayAmpZ * 0.22) *
    clampedDt;

  item.rotX += item.vRotX * clampedDt;
  item.rotY += item.vRotY * clampedDt;
  item.rotZ += item.vRotZ * clampedDt;

  // Seamless infinite wrap-around
  const ySpan = bounds.yMax - bounds.yMin;
  if (item.y > bounds.yMax) {
    item.y -= ySpan;
  } else if (item.y < bounds.yMin) {
    item.y += ySpan;
  }

  const xSpan = bounds.xLimit * 2;
  if (item.x > bounds.xLimit) {
    item.x -= xSpan;
  } else if (item.x < -bounds.xLimit) {
    item.x += xSpan;
  }

  // Keep Z within depth layer corridor gently via reflection
  if (item.z > bounds.zMax) {
    item.z = bounds.zMax;
    item.vz = -Math.abs(item.vz);
  } else if (item.z < bounds.zMin) {
    item.z = bounds.zMin;
    item.vz = Math.abs(item.vz);
  }
}
