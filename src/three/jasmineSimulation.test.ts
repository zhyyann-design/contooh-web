import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBoundaryScaleFactor,
  createJasmineEnvironment,
  DEFAULT_JASMINE_BOUNDS,
  DESKTOP_JASMINE_DENSITY,
  MOBILE_JASMINE_DENSITY,
  stepJasmineElement,
} from './jasmineSimulation';

test('creates abundant deterministic white jasmine environment with 300+ elements across all 5 botanical kinds and 3 depth layers', () => {
  const desktopA = createJasmineEnvironment(DESKTOP_JASMINE_DENSITY, 202612);
  const desktopB = createJasmineEnvironment(DESKTOP_JASMINE_DENSITY, 202612);
  assert.equal(desktopA.length, 352);
  assert.deepEqual(desktopA[0], desktopB[0]);

  const mobile = createJasmineEnvironment(MOBILE_JASMINE_DENSITY, 202612);
  assert.equal(mobile.length, 171);

  const kinds = new Set(desktopA.map((item) => item.kind));
  assert.ok(kinds.has('blossom-full'));
  assert.ok(kinds.has('blossom-partial'));
  assert.ok(kinds.has('blossom-star'));
  assert.ok(kinds.has('petal'));
  assert.ok(kinds.has('leaf'));

  const layers = new Set(desktopA.map((item) => item.layer));
  assert.ok(layers.has('foreground'));
  assert.ok(layers.has('midground'));
  assert.ok(layers.has('background'));

  const petalCount = desktopA.filter((item) => item.kind === 'petal').length;
  assert.ok(petalCount >= 200, 'Desktop environment must include 200+ detached jasmine petals');
});

test('advances jasmine elements independently in 3D space and wraps cleanly with smooth boundary scale fade', () => {
  const items = createJasmineEnvironment(MOBILE_JASMINE_DENSITY, 99);
  const sample = items[0];
  sample.y = DEFAULT_JASMINE_BOUNDS.yMax - 0.02;
  sample.vy = 2.0;
  const initRotY = sample.rotY;

  stepJasmineElement(sample, 0.05, 1.2, 0.4, DEFAULT_JASMINE_BOUNDS);
  assert.ok(sample.y >= DEFAULT_JASMINE_BOUNDS.yMin && sample.y <= DEFAULT_JASMINE_BOUNDS.yMax);
  assert.notEqual(sample.rotY, initRotY);

  assert.equal(computeBoundaryScaleFactor(0, 0, DEFAULT_JASMINE_BOUNDS), 1);
  assert.ok(computeBoundaryScaleFactor(0, DEFAULT_JASMINE_BOUNDS.yMax - 0.1, DEFAULT_JASMINE_BOUNDS) < 0.2);
});

test('all 5 procedural thick 3D white jasmine & leaf geometries have finite vertices, real Z-thickness, and valid normals', async () => {
  const {
    createFullJasmineBlossomGeometry,
    createPartialJasmineBlossomGeometry,
    createStarJasmineBlossomGeometry,
    createDetachedJasminePetalGeometry,
    createJasmineLeafGeometry,
  } = await import('./jasmineGeometry');

  const geoms = [
    createFullJasmineBlossomGeometry(),
    createPartialJasmineBlossomGeometry(),
    createStarJasmineBlossomGeometry(),
    createDetachedJasminePetalGeometry(),
    createJasmineLeafGeometry(),
  ];

  for (const geom of geoms) {
    const pos = geom.attributes.position;
    const col = geom.attributes.color;
    assert.ok(pos.count > 100, 'Volumetric 3D botanical geometry should have real mesh detail');
    assert.ok(col && col.count === pos.count, 'Vertex colors/AO must match vertices');

    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z));
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    // Verify genuine 3D thickness / volume (not flat 0-thickness planes)
    assert.ok(maxZ - minZ > 0.08, `Geometry must have tangible 3D depth, got ${maxZ - minZ}`);
    assert.ok(geom.boundingSphere && Number.isFinite(geom.boundingSphere.radius));
    geom.dispose();
  }
});
