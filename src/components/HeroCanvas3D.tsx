import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  afterSoftwareDraw,
  createCoffeeBeanGeometry,
  createHeroCoffeeCupGroup,
  createStudioSetup,
  detectSoftwareWebGL,
} from '../three/webglUtils';

export function HeroCanvas3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let disposed = false;
    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;
    const scheduleRef = { id: 0 };

    // Mouse parallax targets
    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    try {
      const setup = createStudioSetup(mount, isSoftwareGl);
      renderer = setup.renderer;
      const scene = setup.scene;

      const width = mount.clientWidth || window.innerWidth;
      const height = mount.clientHeight || window.innerHeight;
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.85, 7.2);

      // 3-point Warm / Cool Studio Lighting Rig
      const hemiLight = new THREE.HemisphereLight(0xf5ebdd, 0x1a1714, 0.85);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
      keyLight.position.set(4.5, 6.5, 5.5);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const goldRimLight = new THREE.PointLight(0xf5c400, 3.2, 22);
      goldRimLight.position.set(-2.5, 2.5, 3.5);
      scene.add(goldRimLight);

      const fillLight = new THREE.PointLight(0xc58a25, 1.5, 18);
      fillLight.position.set(5, -1, 4);
      scene.add(fillLight);

      // Composite 8-part Hero Coffee Cup
      const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
      const heroCup = createHeroCoffeeCupGroup(maxAnisotropy);
      const isDesktop = window.innerWidth >= 1024;
      heroCup.group.position.set(isDesktop ? 2.15 : 0.8, isDesktop ? -0.45 : -0.95, 0);
      heroCup.group.scale.setScalar(isDesktop ? 1.15 : 0.72);
      heroCup.group.rotation.x = 0.22;
      heroCup.group.rotation.y = -0.45;
      scene.add(heroCup.group);

      // Floating 3D Coffee Beans (InstancedMesh)
      const beanCount = isDesktop ? 22 : 12;
      const beanGeo = createCoffeeBeanGeometry();
      const beanMat = new THREE.MeshStandardMaterial({
        color: 0x3b2110,
        roughness: 0.52,
        metalness: 0.08,
      });
      const beans = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
      beans.frustumCulled = false;

      const beanMeta = Array.from({ length: beanCount }, (_, idx) => ({
        baseX: (Math.random() - 0.35) * 9.5,
        baseY: (Math.random() - 0.5) * 5.2,
        baseZ: -0.8 - Math.random() * 3.5,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        speed: 0.35 + (idx % 5) * 0.12,
        scale: 0.55 + Math.random() * 0.5,
      }));
      scene.add(beans);

      // Golden Dust Particles
      const dustCount = isDesktop ? 110 : 55;
      const dustGeo = new THREE.BufferGeometry();
      const dustPositions = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount * 3; i += 3) {
        dustPositions[i] = (Math.random() - 0.5) * 14;
        dustPositions[i + 1] = (Math.random() - 0.5) * 8;
        dustPositions[i + 2] = (Math.random() - 0.5) * 5;
      }
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
      const dustMat = new THREE.PointsMaterial({
        color: 0xf5c400,
        size: 0.048,
        transparent: true,
        opacity: 0.55,
      });
      const dustPoints = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPoints);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      const dummy = new THREE.Object3D();
      const clock = new THREE.Clock();
      const smoothedPointer = { x: 0, y: 0 };

      const tick = () => {
        if (disposed || !renderer) return;
        const delta = Math.min(0.05, clock.getDelta());
        const elapsed = clock.getElapsedTime();

        const scrollProgress = THREE.MathUtils.clamp(
          window.scrollY / Math.max(window.innerHeight, 600),
          0,
          1.3
        );

        smoothedPointer.x = THREE.MathUtils.damp(
          smoothedPointer.x,
          pointer.x,
          4.5,
          delta
        );
        smoothedPointer.y = THREE.MathUtils.damp(
          smoothedPointer.y,
          pointer.y,
          4.5,
          delta
        );

        // Interactive camera parallax + scroll glide
        camera.position.x = smoothedPointer.x * 0.35;
        camera.position.y = 0.85 + smoothedPointer.y * 0.22 - scrollProgress * 0.45;
        camera.lookAt(0, -0.05 - scrollProgress * 0.3, 0);

        // Hero cup idle hover + sliding floating motion
        const desktopNow = window.innerWidth >= 1024;
        const baseX = desktopNow ? 2.15 : 0.85;
        const baseY = desktopNow ? -0.45 : -1.05;

        // Enhanced floating and sliding
        const floatY = Math.sin(elapsed * 1.35) * 0.14 + Math.cos(elapsed * 0.85) * 0.06;
        const slideX = smoothedPointer.x * 0.35;
        
        heroCup.group.position.x = baseX + slideX + scrollProgress * 1.4;
        heroCup.group.position.y = baseY + floatY - scrollProgress * 1.35;
        heroCup.group.position.z = -scrollProgress * 2.2 + Math.sin(elapsed * 0.7) * 0.1;

        heroCup.group.rotation.y =
          -0.45 + elapsed * 0.22 + smoothedPointer.x * 0.4 + scrollProgress * 1.6;
        heroCup.group.rotation.x =
          0.22 - smoothedPointer.y * 0.18 + Math.sin(elapsed * 0.9) * 0.04 + scrollProgress * 0.25;
        heroCup.group.rotation.z = Math.cos(elapsed * 0.6) * 0.04;

        heroCup.steamMaterial.uniforms.uTime.value = elapsed;
        heroCup.steamMaterial.uniforms.uOpacity.value = Math.max(
          0,
          0.32 * (1 - scrollProgress * 0.85)
        );

        // Floating beans
        for (let i = 0; i < beanCount; i++) {
          const b = beanMeta[i];
          dummy.position.set(
            b.baseX + Math.sin(elapsed * b.speed + i) * 0.2 + smoothedPointer.x * 0.25,
            b.baseY + Math.cos(elapsed * b.speed * 0.85 + i) * 0.22 + scrollProgress * 1.1,
            b.baseZ
          );
          dummy.rotation.set(
            b.rx + elapsed * b.speed * 0.65,
            b.ry + elapsed * b.speed * 0.5,
            0
          );
          dummy.scale.setScalar(b.scale);
          dummy.updateMatrix();
          beans.setMatrixAt(i, dummy.matrix);
        }
        beans.instanceMatrix.needsUpdate = true;

        dustPoints.rotation.y = elapsed * 0.025 + smoothedPointer.x * 0.05;
        dustPoints.position.y = scrollProgress * 0.9;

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
        if (w && h) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
          const desktopNow = window.innerWidth >= 1024;
          heroCup.group.scale.setScalar(desktopNow ? 1.15 : 0.72);
        }
      };
      window.addEventListener('resize', handleResize);

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(scheduleRef.id);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('resize', handleResize);
        heroCup.dispose();
        beanGeo.dispose();
        beanMat.dispose();
        beans.dispose();
        dustGeo.dispose();
        dustMat.dispose();
        setup.envTexture.dispose();
        renderer?.dispose();
        if (renderer?.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 z-10 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
