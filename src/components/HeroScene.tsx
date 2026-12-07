import { MutableRefObject, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createDetachedJasminePetalGeometry,
  createFullJasmineBlossomGeometry,
  createJasmineLeafGeometry,
  createJasmineLeafTextures,
  createJasminePetalTextures,
  createPartialJasmineBlossomGeometry,
  createSoftGlowParticleTexture,
  createStarJasmineBlossomGeometry,
} from '../three/jasmineGeometry';
import {
  computeBoundaryScaleFactor,
  createJasmineEnvironment,
  DESKTOP_JASMINE_DENSITY,
  FloatingJasmineState,
  JasmineKind,
  MOBILE_JASMINE_DENSITY,
  stepJasmineElement,
} from '../three/jasmineSimulation';

interface HeroSceneProps {
  scrollProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function HeroScene({ scrollProgressRef, reducedMotion }: HeroSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareWebGL();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const width = mountEl.clientWidth || window.innerWidth;
    const height = mountEl.clientHeight || window.innerHeight;
    const isMobileViewport = width < 768;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // Atmospheric sky-matched perspective fog so distant white jasmine blossoms soften naturally into depth
    scene.fog = new THREE.FogExp2(0x4f7ea8, 0.032);

    const camera = new THREE.PerspectiveCamera(46, width / Math.max(1, height), 0.1, 65);
    const initialCameraZ = reducedMotionRef.current ? 10.2 : 11.4;
    camera.position.set(0, 0, initialCameraZ);

    // Procedural Studio Environment Reflections (PMREM RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Sculptural 3-Point Daylight Rig tailored for White Jasmine volume & inter-petal shadow contrast:
    // Deep atmospheric slate-blue bounce vs. warm golden-ivory key sun + soft translucent rim backlight.
    const hemiLight = new THREE.HemisphereLight(0xb8dbf8, 0x263f5b, 0.88);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff2d6, 3.05);
    keyLight.position.set(7.5, 10.5, 8.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 34;
    keyLight.shadow.camera.left = -11;
    keyLight.shadow.camera.right = 11;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 3.5;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffdfa8, 1.45);
    rimLight.position.set(-8.5, -3.0, -7.5);
    scene.add(rimLight);

    const softFillLight = new THREE.DirectionalLight(0x7aa9d4, 0.58);
    softFillLight.position.set(-6.0, 4.0, 5.5);
    scene.add(softFillLight);

    // Procedural Botanical Textures & PBR Materials
    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const petalTex = createJasminePetalTextures();
    petalTex.map.anisotropy = maxAniso;
    petalTex.bumpMap.anisotropy = maxAniso;

    const leafTex = createJasmineLeafTextures();
    leafTex.map.anisotropy = maxAniso;
    leafTex.bumpMap.anisotropy = maxAniso;

    // Velvety physical material for thick white jasmine blossoms & petals
    // Uses vertexColors (carrying calyx green, golden-white throat, and inter-petal AO!)
    const jasmineMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: petalTex.map,
      bumpMap: petalTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.46,
      metalness: 0.0,
      sheen: 0.55,
      sheenRoughness: 0.48,
      sheenColor: new THREE.Color(0xfffaf0),
      clearcoat: 0.12,
      clearcoatRoughness: 0.62,
      envMapIntensity: 0.85,
    });

    // Waxy botanical material for veined green jasmine leaves
    const leafMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: leafTex.map,
      bumpMap: leafTex.bumpMap,
      bumpScale: 0.028,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.28,
      clearcoatRoughness: 0.38,
      envMapIntensity: 0.95,
    });

    // 5 Real 3D Volumetric Geometries
    const geometries: Record<JasmineKind, THREE.BufferGeometry> = {
      'blossom-full': createFullJasmineBlossomGeometry(),
      'blossom-partial': createPartialJasmineBlossomGeometry(),
      'blossom-star': createStarJasmineBlossomGeometry(),
      petal: createDetachedJasminePetalGeometry(),
      leaf: createJasmineLeafGeometry(),
    };

    // Abundant 3D Floral Density (320 on desktop, 161 on mobile)
    const density = isMobileViewport ? MOBILE_JASMINE_DENSITY : DESKTOP_JASMINE_DENSITY;
    const elements: FloatingJasmineState[] = createJasmineEnvironment(density, 202612);

    const groupedIndices: Record<JasmineKind, number[]> = {
      'blossom-full': [],
      'blossom-partial': [],
      'blossom-star': [],
      petal: [],
      leaf: [],
    };
    elements.forEach((el, idx) => {
      groupedIndices[el.kind].push(idx);
    });

    const scratchColor = new THREE.Color();
    const meshes: Record<JasmineKind, THREE.InstancedMesh> = {} as Record<
      JasmineKind,
      THREE.InstancedMesh
    >;

    (Object.keys(geometries) as JasmineKind[]).forEach((kind) => {
      const indices = groupedIndices[kind];
      const mat = kind === 'leaf' ? leafMaterial : jasmineMaterial;
      const mesh = new THREE.InstancedMesh(geometries[kind], mat, Math.max(1, indices.length));
      mesh.frustumCulled = false;
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = !isSoftwareGl;

      indices.forEach((elIdx, instanceIdx) => {
        scratchColor.set(elements[elIdx].tintHex);
        mesh.setColorAt(instanceIdx, scratchColor);
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

      meshes[kind] = mesh;
      scene.add(mesh);
    });

    // Delicate sunlit jasmine pollen motes drifting strictly in midground/background depth
    const moteCount = isMobileViewport ? 32 : 76;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = Math.sin(i * 19.3) * 11.5;
      motePositions[i * 3 + 1] = Math.cos(i * 13.7) * 7.2;
      motePositions[i * 3 + 2] = -8.5 + ((i * 1.618) % 1) * 10.0;
    }
    const moteGeom = new THREE.BufferGeometry();
    moteGeom.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const glowTex = createSoftGlowParticleTexture();
    const moteMat = new THREE.PointsMaterial({
      size: 0.11,
      map: glowTex,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(moteGeom, moteMat);
    scene.add(motes);
    mountEl.dataset.floralCount = String(elements.length);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Zero-GC reusable scratch helpers
    const dummy = new THREE.Object3D();
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let cameraDollyZ = initialCameraZ;

    const updateAllInstances = (scrollProgress: number) => {
      (Object.keys(meshes) as JasmineKind[]).forEach((kind) => {
        const mesh = meshes[kind];
        const indices = groupedIndices[kind];
        for (let i = 0; i < indices.length; i++) {
          const item = elements[indices[i]];
          const scrollLift =
            scrollProgress *
            (item.layer === 'foreground' ? 5.2 : item.layer === 'midground' ? 2.6 : 1.0);
          const edgeScale = computeBoundaryScaleFactor(item.x, item.y);
          const finalScale = item.baseScale * (0.25 + 0.75 * edgeScale);

          dummy.position.set(item.x, item.y + scrollLift, item.z);
          dummy.rotation.set(item.rotX, item.rotY, item.rotZ);
          dummy.scale.setScalar(finalScale);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      });
    };

    // Initial composed frame
    updateAllInstances(0);
    renderer.render(scene, camera);

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reducedMotionRef.current) return;
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleResize = () => {
      if (!mountEl) return;
      const w = mountEl.clientWidth || window.innerWidth;
      const h = mountEl.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      if (reducedMotionRef.current) {
        renderer.render(scene, camera);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    let isHeroVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    observer.observe(mountEl);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastScroll = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 85);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (isHeroVisible && !reducedMotionRef.current) {
        elapsed += dt;
        const currentScroll = scrollProgressRef.current;
        const scrollVelocity = Math.max(-1.2, Math.min(3.0, (currentScroll - lastScroll) * 20));
        lastScroll = currentScroll;

        for (let i = 0; i < elements.length; i++) {
          stepJasmineElement(elements[i], dt, elapsed, scrollVelocity);
        }

        // Smooth opening dolly-in settle + pointer-responsive parallax + gentle scroll camera lift
        cameraDollyZ = THREE.MathUtils.damp(cameraDollyZ, 10.2, 1.35, dt);
        pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 3.0, dt);
        pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 3.0, dt);

        camera.position.x = pointerCurrent.x * 0.85 + Math.sin(elapsed * 0.22) * 0.14;
        camera.position.y =
          -pointerCurrent.y * 0.48 + currentScroll * 1.1 + Math.cos(elapsed * 0.18) * 0.09;
        camera.position.z = cameraDollyZ - currentScroll * 1.35;
        camera.lookAt(0, currentScroll * 0.42, 0);

        motes.rotation.y = elapsed * 0.028;
        motes.position.y = currentScroll * 1.9;

        updateAllInstances(currentScroll);
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (!reducedMotionRef.current) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      (Object.values(geometries) as THREE.BufferGeometry[]).forEach((g) => g.dispose());
      moteGeom.dispose();
      jasmineMaterial.dispose();
      leafMaterial.dispose();
      moteMat.dispose();
      petalTex.map.dispose();
      petalTex.bumpMap.dispose();
      leafTex.map.dispose();
      leafTex.bumpMap.dispose();
      glowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      data-testid="hero-3d-environment"
      data-webgl-active={webglReady ? 'true' : 'false'}
      data-floral-species="white-jasmine"
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #1E4469 0%, #376792 34%, #5B8BB4 68%, #83AAC8 90%, #A2BED2 100%)',
      }}
    >
      {/* Atmospheric sky zenith & sunlit warm center radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 76% 62% at 52% 40%, rgba(255, 250, 238, 0.20) 0%, rgba(88, 136, 178, 0.06) 54%, rgba(16, 36, 58, 0.36) 100%)',
        }}
      />

      {/* Dedicated Three.js WebGL canvas mount */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* Graceful non-WebGL fallback */}
      {!webglReady && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute top-[14%] left-[12%] w-24 h-24 rounded-full bg-[#FDFBF6]/85 blur-[1px]" />
          <div className="absolute top-[22%] right-[14%] w-28 h-28 rounded-full bg-[#FAF6EC]/80" />
          <div className="absolute bottom-[18%] left-[18%] w-32 h-32 rounded-full bg-[#FFFFFF]/75 blur-[2px]" />
          <div className="absolute bottom-[14%] right-[16%] w-24 h-24 rounded-full bg-[#EFEAD8]/80" />
        </div>
      )}

      {/* Subtle atmospheric top-nav contrast scrim keeping white logo & nav links effortlessly sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-32"
        style={{
          background:
            'linear-gradient(180deg, rgba(16, 36, 58, 0.44) 0%, rgba(16, 36, 58, 0.14) 58%, rgba(16, 36, 58, 0) 100%)',
        }}
      />

      {/* Measured central editorial contrast scrim keeping white serif text razor-sharp over abundant jasmine */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 42% at 50% 48%, rgba(18, 41, 66, 0.46) 0%, rgba(18, 41, 66, 0.20) 56%, rgba(18, 41, 66, 0) 84%)',
        }}
      />
    </div>
  );
}
