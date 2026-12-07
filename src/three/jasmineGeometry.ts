import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * Normalizes a geometry to non-indexed with position, normal, uv, and per-vertex RGB color
 * so multiple botanical sub-parts (petals, calyx, corolla tube, stamen core) can be merged cleanly.
 */
function preparePartGeometry(
  rawGeom: THREE.BufferGeometry,
  colorFn: (x: number, y: number, z: number, u: number, v: number) => THREE.Color,
): THREE.BufferGeometry {
  const geom = rawGeom.index ? rawGeom.toNonIndexed() : rawGeom.clone();
  if (!geom.attributes.normal) {
    geom.computeVertexNormals();
  }
  const pos = geom.attributes.position;
  let uv = geom.attributes.uv;
  if (!uv) {
    const uvArr = new Float32Array(pos.count * 2);
    geom.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    uv = geom.attributes.uv;
  }

  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const c = colorFn(
      pos.getX(i),
      pos.getY(i),
      pos.getZ(i),
      uv.getX(i),
      uv.getY(i),
    );
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  // Keep strictly matching attribute set for mergeGeometries
  for (const key of Object.keys(geom.attributes)) {
    if (key !== 'position' && key !== 'normal' && key !== 'uv' && key !== 'color') {
      geom.deleteAttribute(key);
    }
  }
  return geom;
}

/**
 * Builds a TRUE 3D solid volumetric curved surface (top face + bottom face + closed perimeter wall)
 * so every petal and leaf has genuine visible thickness and realistic highlights even viewed edge-on.
 */
function buildThickCurvedSurface(options: {
  segU: number;
  segV: number;
  pointAt: (u: number, v: number) => { x: number; y: number; z: number; thickness: number };
  colorAt: (u: number, v: number, isBack: boolean) => THREE.Color;
}): THREE.BufferGeometry {
  const { segU, segV, pointAt, colorAt } = options;
  const cols = segU + 1;
  const rows = segV + 1;
  const gridCount = cols * rows;

  const basePos: THREE.Vector3[] = new Array(gridCount);
  const thickArr: number[] = new Array(gridCount);
  const uvArr: [number, number][] = new Array(gridCount);

  for (let r = 0; r < rows; r++) {
    const v = r / segV;
    for (let c = 0; c < cols; c++) {
      const u = c / segU; // [0, 1]
      const pt = pointAt(u, v);
      const idx = r * cols + c;
      basePos[idx] = new THREE.Vector3(pt.x, pt.y, pt.z);
      thickArr[idx] = Math.max(0.004, pt.thickness);
      uvArr[idx] = [u, v];
    }
  }

  // Estimate smooth local normal at every grid point using finite differences
  const normals: THREE.Vector3[] = new Array(gridCount);
  const du = new THREE.Vector3();
  const dv = new THREE.Vector3();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const cPrev = Math.max(0, c - 1);
      const cNext = Math.min(cols - 1, c + 1);
      const rPrev = Math.max(0, r - 1);
      const rNext = Math.min(rows - 1, r + 1);

      du.subVectors(basePos[r * cols + cNext], basePos[r * cols + cPrev]);
      dv.subVectors(basePos[rNext * cols + c], basePos[rPrev * cols + c]);

      const n = new THREE.Vector3().crossVectors(du, dv);
      if (n.lengthSq() < 1e-8) {
        n.set(0, 0, 1);
      } else {
        n.normalize();
      }
      normals[idx] = n;
    }
  }

  const topVerts: THREE.Vector3[] = new Array(gridCount);
  const botVerts: THREE.Vector3[] = new Array(gridCount);
  for (let i = 0; i < gridCount; i++) {
    const halfT = thickArr[i] * 0.5;
    topVerts[i] = basePos[i].clone().addScaledVector(normals[i], halfT);
    botVerts[i] = basePos[i].clone().addScaledVector(normals[i], -halfT);
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];

  const pushTri = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    uvA: [number, number],
    uvB: [number, number],
    uvC: [number, number],
    colA: THREE.Color,
    colB: THREE.Color,
    colC: THREE.Color,
  ) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    uvs.push(uvA[0], uvA[1], uvB[0], uvB[1], uvC[0], uvC[1]);
    colors.push(colA.r, colA.g, colA.b, colB.r, colB.g, colB.b, colC.r, colC.g, colC.b);
  };

  // Precompute top and back colors
  const topCols = uvArr.map(([u, v]) => colorAt(u, v, false));
  const botCols = uvArr.map(([u, v]) => colorAt(u, v, true));

  // Top & bottom grids
  for (let r = 0; r < segV; r++) {
    for (let c = 0; c < segU; c++) {
      const i00 = r * cols + c;
      const i10 = r * cols + (c + 1);
      const i01 = (r + 1) * cols + c;
      const i11 = (r + 1) * cols + (c + 1);

      // Top face (CCW)
      pushTri(topVerts[i00], topVerts[i10], topVerts[i11], uvArr[i00], uvArr[i10], uvArr[i11], topCols[i00], topCols[i10], topCols[i11]);
      pushTri(topVerts[i00], topVerts[i11], topVerts[i01], uvArr[i00], uvArr[i11], uvArr[i01], topCols[i00], topCols[i11], topCols[i01]);

      // Bottom face (CW for outward bottom normal)
      pushTri(botVerts[i00], botVerts[i11], botVerts[i10], uvArr[i00], uvArr[i11], uvArr[i10], botCols[i00], botCols[i11], botCols[i10]);
      pushTri(botVerts[i00], botVerts[i01], botVerts[i11], uvArr[i00], uvArr[i01], uvArr[i11], botCols[i00], botCols[i01], botCols[i11]);
    }
  }

  // Stitch closed thick perimeter rim around all 4 boundaries
  const stitchEdge = (idxA: number, idxB: number) => {
    const tA = topVerts[idxA];
    const tB = topVerts[idxB];
    const bA = botVerts[idxA];
    const bB = botVerts[idxB];
    pushTri(tA, bA, bB, uvArr[idxA], uvArr[idxA], uvArr[idxB], topCols[idxA], botCols[idxA], botCols[idxB]);
    pushTri(tA, bB, tB, uvArr[idxA], uvArr[idxB], uvArr[idxB], topCols[idxA], botCols[idxB], topCols[idxB]);
  };

  // Left & Right rims
  for (let r = 0; r < segV; r++) {
    stitchEdge((r + 1) * cols, r * cols);
    stitchEdge(r * cols + segU, (r + 1) * cols + segU);
  }
  // Bottom & Top rims
  for (let c = 0; c < segU; c++) {
    stitchEdge(c, c + 1);
    stitchEdge(segV * cols + (c + 1), segV * cols + c);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Helper to create a single sculpted, thick, organically irregular white jasmine petal
 * oriented along +Y from base (y=0) to tip (y=length), ready to be positioned into a blossom or floated detached.
 */
function buildSingleJasminePetal(params: {
  length: number;
  width: number;
  cupDepth: number;
  archBack: number;
  tipPointiness: number;
  asymmetry: number;
  baseThickness: number;
  innerAO?: number;
}): THREE.BufferGeometry {
  const {
    length,
    width,
    cupDepth,
    archBack,
    tipPointiness,
    asymmetry,
    baseThickness,
    innerAO = 0.0,
  } = params;

  const baseCream = new THREE.Color('#ECDCA6'); // warm creamy-yellow jasmine throat tint
  const midIvory = new THREE.Color('#FBF8F1'); // lush jasmine ivory
  const tipPure = new THREE.Color('#FFFFFF'); // luminous porcelain white rim
  const backMist = new THREE.Color('#DFE4EA'); // cool-tinted shaded petal underside for crisp 3D depth

  return buildThickCurvedSurface({
    segU: 8,
    segV: 10,
    pointAt: (u, v) => {
      const su = (u - 0.5) * 2; // [-1, 1]
      const vc = clamp01(v);

      // Authentic Bunga Melati (Jasminum sambac) rounded-ovate spoon contour:
      // narrow claw at throat, full plush upper-middle, gently rounded blunt-ovate apex (not spiky!)
      const envArg = Math.pow(vc, 0.62) * Math.PI;
      const baseTaper = Math.pow(Math.max(0, Math.sin(envArg)), tipPointiness);
      const upperFullness = 1 + 0.16 * Math.sin(Math.pow(vc, 1.35) * Math.PI);
      const asymFactor = 1 + asymmetry * su * Math.sin(vc * Math.PI);
      const x = su * 0.5 * width * Math.max(0.07, baseTaper * upperFullness) * asymFactor;
      const y = vc * length;

      // Natural spoon cupping + graceful outward recurve + delicate organic edge wave
      const cup = (1 - su * su) * -cupDepth * Math.sin(vc * Math.PI);
      const arch = -Math.pow(vc, 1.9) * archBack + Math.sin(vc * Math.PI) * (archBack * 0.36);
      const ruffle = Math.sin(su * Math.PI * 1.35 + vc * 2.8) * 0.014 * vc * Math.abs(su);
      const z = cup + arch + ruffle;

      // Visible fleshy jasmine petal thickness tapering smoothly toward edge
      const midribBoost = (1 - Math.abs(su) * 0.62) * (1 - vc * 0.52);
      const thickness = baseThickness * (0.38 + 0.72 * midribBoost);

      return { x, y, z, thickness };
    },
    colorAt: (u, v, isBack) => {
      const vc = clamp01(v);
      const c = new THREE.Color();
      if (vc < 0.28) {
        c.lerpColors(baseCream, midIvory, vc / 0.28);
      } else {
        c.lerpColors(midIvory, tipPure, (vc - 0.28) / 0.72);
      }
      if (isBack) {
        c.lerp(backMist, 0.44);
      }
      // Sculpted throat ambient occlusion so overlapping petals have rich depth even in soft skylight
      const ao = 1 - innerAO * Math.pow(1 - vc, 2.0) * 0.34;
      c.multiplyScalar(ao);
      // Subtle concave cup shading along center fold
      const midDist = Math.abs(u - 0.5) * 2;
      c.multiplyScalar(0.955 + 0.045 * midDist);
      return c;
    },
  });
}

/**
 * Builds the slender pale-green tubular jasmine corolla tube & 5-pointed sepal calyx underneath each blossom.
 * Crucial for unmistakable 3D volume when flowers rotate sideways or face away from the camera!
 */
function buildJasmineCalyxAndTube(tubeLength: number, tubeRadius: number): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  const greenBase = new THREE.Color('#5E8048');
  const paleTube = new THREE.Color('#D3DFB6');
  const throatWhite = new THREE.Color('#F3ECD0');

  // Slender corolla tube extending along -Z (behind flower face)
  const tube = new THREE.CylinderGeometry(tubeRadius * 1.18, tubeRadius * 0.72, tubeLength, 10, 3);
  tube.rotateX(Math.PI / 2);
  tube.translate(0, 0, -tubeLength * 0.52);
  parts.push(
    preparePartGeometry(tube, (_x, _y, z) => {
      const t = clamp01((z + tubeLength) / Math.max(0.001, tubeLength));
      const c = new THREE.Color();
      if (t < 0.45) {
        c.lerpColors(greenBase, paleTube, t / 0.45);
      } else {
        c.lerpColors(paleTube, throatWhite, (t - 0.45) / 0.55);
      }
      return c;
    }),
  );
  tube.dispose();

  // Calyx cup & 5 tiny pointed green sepals hugging the lower tube
  const calyxCup = new THREE.SphereGeometry(tubeRadius * 1.48, 8, 6);
  calyxCup.scale(1, 1, 1.32);
  calyxCup.translate(0, 0, -tubeLength * 0.86);
  parts.push(preparePartGeometry(calyxCup, () => greenBase.clone()));
  calyxCup.dispose();

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + 0.2;
    const sepal = new THREE.ConeGeometry(tubeRadius * 0.42, tubeLength * 0.56, 5);
    sepal.rotateX(Math.PI * 0.36);
    sepal.rotateZ(angle);
    sepal.translate(
      Math.cos(angle) * tubeRadius * 1.1,
      Math.sin(angle) * tubeRadius * 1.1,
      -tubeLength * 0.62,
    );
    parts.push(preparePartGeometry(sepal, () => new THREE.Color('#4E6F3C')));
    sepal.dispose();
  }

  return parts;
}

/**
 * Builds the delicate warm yellow-white central throat & stamen cluster inside each white jasmine flower.
 */
function buildJasmineCenter(radius: number): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  const warmThroat = new THREE.Color('#E8C964');
  const softCream = new THREE.Color('#FFF1B8');
  const antherGold = new THREE.Color('#DFB542');

  const core = new THREE.SphereGeometry(radius, 10, 7);
  core.scale(1, 1, 0.72);
  core.translate(0, 0, 0.035);
  parts.push(
    preparePartGeometry(core, (_x, _y, z) =>
      z > 0.035 ? softCream.clone() : warmThroat.clone(),
    ),
  );
  core.dispose();

  // Delicate golden-cream stamen tips nestled inside the jasmine throat
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const dot = new THREE.SphereGeometry(radius * 0.34, 6, 5);
    dot.translate(
      Math.cos(a) * radius * 0.64,
      Math.sin(a) * radius * 0.64,
      0.072,
    );
    parts.push(preparePartGeometry(dot, () => antherGold.clone()));
    dot.dispose();
  }

  return parts;
}

/**
 * ARCHETYPE 1: Fully Opened 3D White Jasmine Blossom (Jasminum sambac — Melati Mekar).
 * Double-whorl volumetric rounded-ovate petals (7 outer + 5 inner cupped petals), golden-cream throat,
 * and pale-green tubular calyx underneath. Genuine 3D sculpture from every viewing angle.
 */
export function createFullJasmineBlossomGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Outer whorl: 7 lush, rounded-ovate white melati petals with subtle natural irregularity
  const outerCount = 7;
  for (let i = 0; i < outerCount; i++) {
    const angle = (i / outerCount) * Math.PI * 2 + (i % 2 === 0 ? 0.04 : -0.05);
    const lenVar = 0.62 + (i % 3) * 0.04;
    const widVar = 0.48 + ((i + 1) % 2) * 0.04;
    const petal = buildSingleJasminePetal({
      length: lenVar,
      width: widVar,
      cupDepth: 0.095,
      archBack: 0.14 + (i % 2) * 0.03,
      tipPointiness: 0.46,
      asymmetry: (i % 2 === 0 ? 1 : -1) * 0.06,
      baseThickness: 0.045,
      innerAO: 0.85,
    });
    petal.rotateX(-0.18 - (i % 3) * 0.04);
    petal.translate(0, 0.065, 0.01);
    petal.rotateZ(angle);
    parts.push(petal);
  }

  // Inner whorl: 5 more deeply cupped rounded ivory-white petals rising in front of the outer whorl
  const innerCount = 5;
  for (let i = 0; i < innerCount; i++) {
    const angle = (i / innerCount) * Math.PI * 2 + Math.PI / 7 + (i % 2) * 0.06;
    const petal = buildSingleJasminePetal({
      length: 0.47 + (i % 2) * 0.03,
      width: 0.38,
      cupDepth: 0.12,
      archBack: 0.04,
      tipPointiness: 0.44,
      asymmetry: (i % 2 === 0 ? -1 : 1) * 0.05,
      baseThickness: 0.04,
      innerAO: 0.95,
    });
    petal.rotateX(0.42 + (i % 2) * 0.06);
    petal.translate(0, 0.045, 0.05);
    petal.rotateZ(angle);
    parts.push(petal);
  }

  parts.push(...buildJasmineCenter(0.125));
  parts.push(...buildJasmineCalyxAndTube(0.44, 0.078));

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  merged.computeBoundingSphere();
  return merged;
}

/**
 * ARCHETYPE 2: Partially Opened 3D White Jasmine Blossom (Melati Setengah Mekar).
 * Steeply cupped spiraling rounded petals cradling a warm creamy throat above a slender green calyx.
 */
export function createPartialJasmineBlossomGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Outer cupped ring (5 rounded melati petals)
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + 0.1;
    const petal = buildSingleJasminePetal({
      length: 0.54 + (i % 2) * 0.03,
      width: 0.42,
      cupDepth: 0.13,
      archBack: -0.02,
      tipPointiness: 0.48,
      asymmetry: 0.07,
      baseThickness: 0.046,
      innerAO: 0.92,
    });
    petal.rotateX(0.64 + (i % 2) * 0.05);
    petal.rotateY(0.11);
    petal.translate(0, 0.04, 0.02);
    petal.rotateZ(angle);
    parts.push(petal);
  }

  // Inner tightly nested bud petals (4 petals)
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + 0.45;
    const petal = buildSingleJasminePetal({
      length: 0.42,
      width: 0.31,
      cupDepth: 0.11,
      archBack: -0.04,
      tipPointiness: 0.5,
      asymmetry: -0.05,
      baseThickness: 0.042,
      innerAO: 1.0,
    });
    petal.rotateX(0.96);
    petal.rotateY(0.15);
    petal.translate(0, 0.03, 0.05);
    petal.rotateZ(angle);
    parts.push(petal);
  }

  parts.push(...buildJasmineCenter(0.095));
  parts.push(...buildJasmineCalyxAndTube(0.50, 0.074));

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  merged.computeBoundingSphere();
  return merged;
}

/**
 * ARCHETYPE 3: Delicate Open White Jasmine (Jasminum officinale — Melati Gambir).
 * 6 graceful oval-lanceolate thick white petals radiating around a golden-cream center and slender corolla tube.
 */
export function createStarJasmineBlossomGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const count = 6;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 2) * 0.05;
    const petal = buildSingleJasminePetal({
      length: 0.65 + (i % 3) * 0.035,
      width: 0.35,
      cupDepth: 0.075,
      archBack: 0.18,
      tipPointiness: 0.58,
      asymmetry: (i % 2 === 0 ? 1 : -1) * 0.07,
      baseThickness: 0.038,
      innerAO: 0.85,
    });
    petal.rotateX(-0.10 + (i % 2) * 0.08);
    petal.rotateY((i % 2 === 0 ? 1 : -1) * 0.09);
    petal.translate(0, 0.055, 0.01);
    petal.rotateZ(angle);
    parts.push(petal);
  }

  parts.push(...buildJasmineCenter(0.11));
  parts.push(...buildJasmineCalyxAndTube(0.54, 0.064));

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  merged.computeBoundingSphere();
  return merged;
}

/**
 * ARCHETYPE 4: Individual Detached 3D White Jasmine Petal (Plump rounded-ovate, cupped, centered at origin).
 */
export function createDetachedJasminePetalGeometry(): THREE.BufferGeometry {
  const petal = buildSingleJasminePetal({
    length: 0.56,
    width: 0.44,
    cupDepth: 0.105,
    archBack: 0.12,
    tipPointiness: 0.46,
    asymmetry: 0.06,
    baseThickness: 0.042,
    innerAO: 0.42,
  });
  petal.translate(0, -0.28, 0);
  petal.computeBoundingSphere();
  return petal;
}

/**
 * ARCHETYPE 5: Real 3D Curved Jasmine Green Leaf with smooth botanical contours, visible thickness,
 * central midrib V-fold, gentle longitudinal arch, pointed oval silhouette, and organic color gradient.
 */
export function createJasmineLeafGeometry(): THREE.BufferGeometry {
  const leafDark = new THREE.Color('#2B4B2E');
  const leafMid = new THREE.Color('#426A3E');
  const leafTip = new THREE.Color('#5C8552');
  const leafVein = new THREE.Color('#6F9860');
  const leafBack = new THREE.Color('#557750');

  const leaf = buildThickCurvedSurface({
    segU: 8,
    segV: 12,
    pointAt: (u, v) => {
      const su = (u - 0.5) * 2; // [-1, 1]
      const vc = clamp01(v);

      // Smooth elongated oval jasmine leaf with classic pointed apex
      const widthEnv = Math.sin(Math.pow(vc, 0.78) * Math.PI) * (1 - 0.22 * Math.pow(vc, 3));
      const x = su * 0.42 * Math.max(0.02, widthEnv);
      const y = (vc - 0.5) * 1.34;

      // Transverse V-fold along central vein + graceful organic S-curve arch
      const midribFold = Math.abs(su) * 0.11 * Math.sin(vc * Math.PI);
      const lengthArch = -Math.pow(vc - 0.35, 2) * 0.26 + Math.sin(vc * Math.PI) * 0.08;
      const twist = su * (vc - 0.5) * 0.085;
      const z = midribFold + lengthArch + twist;

      // Thicker central midrib tapering to crisp leaf margin
      const midribThick = Math.exp(-Math.pow(su * 4.5, 2)) * 0.026;
      const thickness = 0.02 + midribThick * (1 - vc * 0.65);

      return { x, y, z, thickness };
    },
    colorAt: (u, v, isBack) => {
      const vc = clamp01(v);
      const midProximity = Math.exp(-Math.pow((u - 0.5) * 12, 2));
      const c = new THREE.Color();
      if (vc < 0.55) {
        c.lerpColors(leafDark, leafMid, vc / 0.55);
      } else {
        c.lerpColors(leafMid, leafTip, (vc - 0.55) / 0.45);
      }
      c.lerp(leafVein, midProximity * 0.42);
      if (isBack) {
        c.lerp(leafBack, 0.45);
      }
      return c;
    },
  });

  leaf.computeBoundingSphere();
  return leaf;
}

/**
 * Procedurally generates a subtle velvety jasmine-petal bump & micro-vein albedo texture.
 */
export function createJasminePetalTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Soft ivory-white base with delicate silky sheen gradient
    const grad = cCtx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0, '#f3efdf');
    grad.addColorStop(0.35, '#fbf9f4');
    grad.addColorStop(1, '#ffffff');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Subtle organic longitudinal jasmine petal striations
    for (let i = -6; i <= 6; i++) {
      const startX = size * 0.5 + i * 4;
      const ctrlX = size * 0.5 + i * 15;
      const endX = size * 0.5 + i * 21;

      cCtx.strokeStyle = 'rgba(218, 212, 198, 0.18)';
      cCtx.lineWidth = 1.4;
      cCtx.beginPath();
      cCtx.moveTo(startX, size);
      cCtx.quadraticCurveTo(ctrlX, size * 0.52, endX, 0);
      cCtx.stroke();

      bCtx.strokeStyle = i === 0 ? 'rgba(220,220,220,0.45)' : 'rgba(180,180,180,0.28)';
      bCtx.lineWidth = i === 0 ? 3 : 1.5;
      bCtx.beginPath();
      bCtx.moveTo(startX, size);
      bCtx.quadraticCurveTo(ctrlX, size * 0.52, endX, 0);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Procedurally generates a detailed botanical green jasmine leaf texture & bump map
 * with crisp central midrib and delicate curved secondary veins.
 */
export function createJasmineLeafTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Rich waxy botanical leaf color gradient
    const grad = cCtx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0, '#c8d6be');
    grad.addColorStop(0.5, '#dde8d5');
    grad.addColorStop(1, '#eaf2e2');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#787878';
    bCtx.fillRect(0, 0, size, size);

    // Central midrib vein
    cCtx.strokeStyle = 'rgba(245, 252, 232, 0.72)';
    cCtx.lineWidth = 4;
    cCtx.beginPath();
    cCtx.moveTo(size * 0.5, size);
    cCtx.lineTo(size * 0.5, size * 0.04);
    cCtx.stroke();

    bCtx.strokeStyle = 'rgba(245, 245, 245, 0.9)';
    bCtx.lineWidth = 5;
    bCtx.beginPath();
    bCtx.moveTo(size * 0.5, size);
    bCtx.lineTo(size * 0.5, size * 0.04);
    bCtx.stroke();

    // Arcuate secondary leaf veins branching gracefully toward tip
    for (let i = 1; i <= 7; i++) {
      const y = size * (1 - i * 0.125);
      const reach = size * (0.42 - Math.abs(i - 3.5) * 0.05);
      for (const dir of [-1, 1]) {
        cCtx.strokeStyle = 'rgba(235, 248, 222, 0.45)';
        cCtx.lineWidth = 1.6;
        cCtx.beginPath();
        cCtx.moveTo(size * 0.5, y);
        cCtx.quadraticCurveTo(
          size * 0.5 + dir * reach * 0.55,
          y - size * 0.04,
          size * 0.5 + dir * reach,
          y - size * 0.13,
        );
        cCtx.stroke();

        bCtx.strokeStyle = 'rgba(210, 210, 210, 0.65)';
        bCtx.lineWidth = 2.1;
        bCtx.beginPath();
        bCtx.moveTo(size * 0.5, y);
        bCtx.quadraticCurveTo(
          size * 0.5 + dir * reach * 0.55,
          y - size * 0.04,
          size * 0.5 + dir * reach,
          y - size * 0.13,
        );
        bCtx.stroke();
      }
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

export function createSoftGlowParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, 'rgba(255, 252, 240, 0.92)');
    grad.addColorStop(0.35, 'rgba(255, 244, 214, 0.42)');
    grad.addColorStop(1, 'rgba(255, 244, 214, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
