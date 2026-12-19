import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CafeCrest } from './CafeCrest';
import {
  afterSoftwareDraw,
  createCoffeeBeanGeometry,
  createMetallicNineGroup,
  createSteamShaderMaterial,
  createStudioSetup,
  detectSoftwareWebGL,
} from '../three/webglUtils';

interface IntroOverlayProps {
  forceOpenKey?: number;
  onFinish?: () => void;
}

const INTRO_DURATION_MS = 4400;

export function IntroOverlay({ forceOpenKey = 0, onFinish }: IntroOverlayProps) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<'particles' | 'nine' | 'crest' | 'tagline'>('particles');
  const canvasMountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (forceOpenKey > 0) {
      setVisible(true);
      setFading(false);
      setProgress(0);
      setStage('particles');
    }
  }, [forceOpenKey]);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(false);
      onFinish?.();
      return;
    }

    const startTime = performance.now();
    let rafId = 0;

    const updateTimeline = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / INTRO_DURATION_MS) * 100);
      setProgress(pct);

      if (elapsed >= 2500) {
        setStage('tagline');
      } else if (elapsed >= 1950) {
        setStage('crest');
      } else if (elapsed >= 850) {
        setStage('nine');
      } else {
        setStage('particles');
      }

      if (elapsed >= INTRO_DURATION_MS) {
        setFading(true);
        window.setTimeout(() => {
          setVisible(false);
          onFinish?.();
        }, 420);
        return;
      }

      rafId = requestAnimationFrame(updateTimeline);
    };

    rafId = requestAnimationFrame(updateTimeline);
    return () => cancelAnimationFrame(rafId);
  }, [visible, forceOpenKey, onFinish]);

  useEffect(() => {
    if (!visible) return;
    const mount = canvasMountRef.current;
    if (!mount) return;

    let disposed = false;
    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;
    const scheduleRef = { id: 0 };

    try {
      const setup = createStudioSetup(mount, isSoftwareGl);
      renderer = setup.renderer;
      const scene = setup.scene;
      scene.fog = new THREE.FogExp2(0x080808, 0.065);

      const width = mount.clientWidth || window.innerWidth;
      const height = mount.clientHeight || window.innerHeight;
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0.1, 7.2);

      // Lighting + sweeping golden light
      const hemi = new THREE.HemisphereLight(0xf5ebdd, 0x171717, 0.7);
      scene.add(hemi);

      const sweepLight = new THREE.SpotLight(0xf5c400, 12, 22, Math.PI / 4, 0.65, 1.4);
      sweepLight.position.set(-7, 3, 5);
      scene.add(sweepLight);

      const rimLight = new THREE.PointLight(0xc58a25, 3.5, 18);
      rimLight.position.set(4, -2, 3);
      scene.add(rimLight);

      // Golden dust particles
      const pCount = 160;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount * 3; i += 3) {
        pPos[i] = (Math.random() - 0.5) * 14;
        pPos[i + 1] = (Math.random() - 0.5) * 9;
        pPos[i + 2] = (Math.random() - 0.5) * 6;
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0xf5c400,
        size: 0.055,
        transparent: true,
        opacity: 0,
      });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      // Floating 3D coffee beans (InstancedMesh)
      const beanCount = 24;
      const beanGeo = createCoffeeBeanGeometry();
      const beanMat = new THREE.MeshStandardMaterial({
        color: 0x3b2110,
        roughness: 0.55,
        metalness: 0.08,
      });
      const beans = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
      beans.frustumCulled = false;

      const beanData = Array.from({ length: beanCount }, () => ({
        x: (Math.random() - 0.5) * 10,
        y: (Math.random() - 0.5) * 6,
        z: (Math.random() - 0.5) * 4 - 0.5,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.7,
        scale: 0.7 + Math.random() * 0.65,
      }));
      const dummy = new THREE.Object3D();
      scene.add(beans);

      // Metallic 3D Number 9
      const nineObj = createMetallicNineGroup();
      nineObj.group.scale.setScalar(0.01);
      nineObj.group.position.set(0, 0.2, 0);
      scene.add(nineObj.group);

      // Steam ribbons behind the crest/9
      const steamMat = createSteamShaderMaterial();
      steamMat.uniforms.uOpacity.value = 0.24;
      const steamGeo = new THREE.PlaneGeometry(2.6, 3.2, 12, 20);
      const steamMesh = new THREE.Mesh(steamGeo, steamMat);
      steamMesh.position.set(0, 0.4, -0.8);
      scene.add(steamMesh);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      const start = performance.now();
      const tick = () => {
        if (disposed || !renderer) return;
        const elapsed = (performance.now() - start) / 1000;

        // 1. Particles fade in
        pMat.opacity = Math.min(0.75, elapsed * 0.9);
        particles.rotation.y = elapsed * 0.06;

        // 2. Golden light sweep across screen
        sweepLight.position.x = -7 + Math.min(14, elapsed * 4.5);

        // 3. Tumbling floating coffee beans
        for (let i = 0; i < beanCount; i++) {
          const b = beanData[i];
          dummy.position.set(
            b.x + Math.sin(elapsed * b.speed + i) * 0.25,
            b.y + Math.cos(elapsed * b.speed * 0.8 + i) * 0.25,
            b.z
          );
          dummy.rotation.set(
            b.rx + elapsed * b.speed,
            b.ry + elapsed * b.speed * 0.8,
            0
          );
          const beanScale = Math.min(1, Math.max(0.001, (elapsed - 0.25) * 1.4)) * b.scale;
          dummy.scale.setScalar(beanScale);
          dummy.updateMatrix();
          beans.setMatrixAt(i, dummy.matrix);
        }
        beans.instanceMatrix.needsUpdate = true;

        // 4. Metallic 3D #9 reveal + rotation
        const nineReveal = THREE.MathUtils.clamp((elapsed - 0.8) / 1.1, 0, 1);
        const nineEase = 1 - Math.pow(1 - nineReveal, 3);
        const crestFade = THREE.MathUtils.clamp((elapsed - 2.0) / 0.8, 0, 1);
        const nineScale = nineEase * (1 - crestFade * 0.45);
        nineObj.group.scale.setScalar(Math.max(0.001, nineScale));
        nineObj.group.rotation.y = (1 - nineEase) * -Math.PI * 0.85 + elapsed * 0.45;
        nineObj.group.position.z = crestFade * -2.2;

        // 5. Steam shader time
        steamMat.uniforms.uTime.value = elapsed;

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterSoftwareDraw(renderer, tick, scheduleRef);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      const handleResize = () => {
        if (!mount || !renderer) return;
        const w = mount.clientWidth || window.innerWidth;
        const h = mount.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(scheduleRef.id);
        window.removeEventListener('resize', handleResize);
        pGeo.dispose();
        pMat.dispose();
        beanGeo.dispose();
        beanMat.dispose();
        beans.dispose();
        nineObj.dispose();
        steamGeo.dispose();
        steamMat.dispose();
        setup.envTexture.dispose();
        renderer?.dispose();
        if (renderer?.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
      };
    } catch {
      return undefined;
    }
  }, [visible, forceOpenKey]);

  const handleSkip = () => {
    setFading(true);
    window.setTimeout(() => {
      setVisible(false);
      onFinish?.();
    }, 260);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 bg-deep-black flex flex-col items-center justify-between p-6 md:p-10 transition-opacity duration-400 ease-out ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Isolated WebGL 3D Canvas Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Controls Bar */}
      <div className="relative z-10 w-full max-w-6xl flex items-center justify-start gap-4">
        <span className="font-label text-xs text-on-surface-variant tracking-[0.18em] uppercase">
          Umarkhed · Maharashtra
        </span>
      </div>

      {/* Center Crest & Tagline Reveal */}
      <div className="relative z-10 flex flex-col items-center gap-6 text-center max-w-lg my-auto pointer-events-none">
        <div
          className={`transition-all duration-700 ease-out ${
            stage === 'crest' || stage === 'tagline'
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-90'
          }`}
        >
          <div className="relative flex items-center justify-center w-32 h-32 rounded-full bg-deep-black border-2 border-secondary shadow-[0_0_60px_rgba(245,196,0,0.32)]">
            <CafeCrest
              className="w-28 h-28"
              dashedRing
              ariaLabel="Cafe #9 Official Crest"
            />
          </div>
        </div>

        <div
          className={`flex flex-col gap-2 transition-all duration-700 ease-out ${
            stage === 'tagline'
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-4'
          }`}
        >
          <p className="font-headline text-2xl sm:text-3xl md:text-4xl font-bold text-primary tracking-wide">
            CAFE #9 IS ALWAYS FINE.
          </p>
          <p className="font-label text-xs text-on-surface-variant tracking-[0.2em] uppercase">
            Good Food · Great Vibes · Unforgettable Moments
          </p>
        </div>
      </div>

      {/* Bottom Progress & Skip Intro */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-4">
        <div className="w-full h-0.5 bg-outline-variant/60 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-[width] duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="px-6 py-2 rounded-full bg-surface-container/90 border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary font-label text-xs font-medium tracking-wide transition-colors duration-150 cursor-pointer whitespace-nowrap"
        >
          Skip Intro
        </button>
      </div>
    </div>
  );
}
