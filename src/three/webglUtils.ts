import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createStudioSetup(
  container: HTMLElement,
  isSoftwareGl: boolean
): {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  envTexture: THREE.Texture;
} {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  );
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  renderer.setSize(width, height, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  const envTexture = envRenderTarget.texture;
  scene.environment = envTexture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  return { renderer, scene, envTexture };
}

export function afterSoftwareDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  scheduleRef: { id: number }
): void {
  try {
    const gl = renderer.getContext() as WebGL2RenderingContext | null;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          scheduleRef.id = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          scheduleRef.id = window.setTimeout(cb, 80);
        }
      };
      scheduleRef.id = window.setTimeout(poll, 5);
      return;
    }
  } catch {
    // Fallback below
  }
  scheduleRef.id = window.setTimeout(cb, 80);
}

export function createCoffeeBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.18, 22, 18);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Elongate into an oval coffee bean
    y *= 1.48;
    x *= 1.05;
    z *= 0.72;

    // Flatten bottom slightly & sculpt S-crease along +Z face
    if (z > 0) {
      z *= 0.55;
      const creaseCenter = Math.sin(y * 7.5) * 0.022;
      const distFromCrease = Math.abs(x - creaseCenter);
      if (distFromCrease < 0.045) {
        const depth = (1 - distFromCrease / 0.045) * 0.065;
        z -= depth;
      }
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

export function createCoffeeCremaTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    grad.addColorStop(0, '#D49547');
    grad.addColorStop(0.38, '#A96B27');
    grad.addColorStop(0.75, '#683912');
    grad.addColorStop(1, '#3B1E08');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Delicate golden crema swirl rings
    ctx.strokeStyle = 'rgba(245, 235, 221, 0.16)';
    ctx.lineWidth = 3;
    for (let r = 40; r <= 210; r += 26) {
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 1.65);
      ctx.stroke();
    }

    // Subtle microfoam speckles
    for (let i = 0; i < 400; i++) {
      const angle = Math.random() * Math.PI * 2;
      const rad = Math.random() * 230;
      const px = 256 + Math.cos(angle) * rad;
      const py = 256 + Math.sin(angle) * rad;
      ctx.fillStyle =
        i % 3 === 0 ? 'rgba(245, 196, 0, 0.14)' : 'rgba(42, 20, 6, 0.25)';
      ctx.beginPath();
      ctx.arc(px, py, Math.random() * 2.2 + 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCrestTexture(maxAnisotropy: number): THREE.Texture {
  const loader = new THREE.TextureLoader();
  const tex = loader.load('/assets/aistudio/logo_499b0c36.jpg');
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSteamShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.32 },
      uColor: { value: new THREE.Color('#F5EBDD') },
      uWarmColor: { value: new THREE.Color('#F5C400') },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float heightFactor = uv.y;
        pos.x += sin(uv.y * 5.0 - uTime * 1.45) * 0.14 * heightFactor;
        pos.z += cos(uv.y * 4.2 - uTime * 1.15) * 0.1 * heightFactor;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColor;
      uniform vec3 uWarmColor;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        float n1 = noise(vec2(vUv.x * 3.5, vUv.y * 3.0 - uTime * 0.45));
        float n2 = noise(vec2(vUv.x * 6.0 + 1.4, vUv.y * 5.5 - uTime * 0.72));
        float wisp = n1 * 0.6 + n2 * 0.4;

        float edgeFadeX = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
        float edgeFadeY = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
        float alpha = smoothstep(0.28, 0.85, wisp) * edgeFadeX * edgeFadeY * uOpacity;

        vec3 col = mix(uWarmColor, uColor, smoothstep(0.0, 0.6, vUv.y));
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createMetallicNineGroup(): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();

  // Outer shape of sculpted digit "9"
  const shape = new THREE.Shape();
  shape.absarc(0, 0.42, 0.56, 0, Math.PI * 2, false);

  const hole = new THREE.Path();
  hole.absarc(0, 0.42, 0.24, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const outerShape = new THREE.Shape();
  outerShape.moveTo(0.26, 0.42);
  outerShape.absarc(0, 0.42, 0.58, 0, Math.PI * 2, false);

  const tailShape = new THREE.Shape();
  tailShape.moveTo(0.24, 0.34);
  tailShape.quadraticCurveTo(0.58, 0.18, 0.46, -0.45);
  tailShape.quadraticCurveTo(0.32, -0.95, -0.22, -1.04);
  tailShape.quadraticCurveTo(-0.46, -1.07, -0.5, -0.88);
  tailShape.quadraticCurveTo(-0.52, -0.7, -0.22, -0.68);
  tailShape.quadraticCurveTo(0.12, -0.64, 0.2, -0.24);
  tailShape.quadraticCurveTo(0.24, 0.02, 0.18, 0.2);
  tailShape.closePath();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 32,
  };

  const loopGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  loopGeo.translate(0, 0, -0.11);

  const tailGeo = new THREE.ExtrudeGeometry(tailShape, extrudeSettings);
  tailGeo.translate(0, 0, -0.11);

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5c400,
    metalness: 0.94,
    roughness: 0.16,
    clearcoat: 0.7,
    clearcoatRoughness: 0.15,
    emissive: 0x3d2a00,
    emissiveIntensity: 0.35,
  });

  const haloGeo = new THREE.TorusGeometry(1.18, 0.02, 16, 72);
  const haloMat = new THREE.MeshStandardMaterial({
    color: 0xc58a25,
    metalness: 0.9,
    roughness: 0.22,
    emissive: 0xc58a25,
    emissiveIntensity: 0.25,
  });

  const loopMesh = new THREE.Mesh(loopGeo, goldMat);
  const tailMesh = new THREE.Mesh(tailGeo, goldMat);
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.y = -0.05;

  group.add(loopMesh, tailMesh, haloMesh);

  return {
    group,
    dispose: () => {
      loopGeo.dispose();
      tailGeo.dispose();
      haloGeo.dispose();
      goldMat.dispose();
      haloMat.dispose();
    },
  };
}

export function createHeroCoffeeCupGroup(maxAnisotropy: number): {
  group: THREE.Group;
  steamPlanes: THREE.Mesh[];
  steamMaterial: THREE.ShaderMaterial;
  dispose: () => void;
} {
  const group = new THREE.Group();

  // 1. Outer matte-charcoal porcelain cup (LatheGeometry)
  const outerProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.56, 0.14),
    new THREE.Vector2(0.76, 0.62),
    new THREE.Vector2(0.84, 1.06),
    new THREE.Vector2(0.86, 1.14),
    new THREE.Vector2(0.8, 1.14),
    new THREE.Vector2(0.74, 1.02),
    new THREE.Vector2(0.52, 0.22),
    new THREE.Vector2(0.0, 0.14),
  ];
  const cupGeo = new THREE.LatheGeometry(outerProfile, 48);
  const cupMat = new THREE.MeshPhysicalMaterial({
    color: 0x151413,
    roughness: 0.34,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
  });
  const cupMesh = new THREE.Mesh(cupGeo, cupMat);
  cupMesh.castShadow = true;
  cupMesh.receiveShadow = true;
  group.add(cupMesh);

  // 2. Brushed Gold Rim Ring
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5c400,
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 0.6,
  });
  const rimGeo = new THREE.TorusGeometry(0.83, 0.032, 18, 56);
  const rimMesh = new THREE.Mesh(rimGeo, goldMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 1.13;
  group.add(rimMesh);

  // 3. Sculpted Gold-trimmed Handle (TubeGeometry)
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.76, 0.96, 0),
    new THREE.Vector3(1.18, 0.98, 0),
    new THREE.Vector3(1.24, 0.56, 0),
    new THREE.Vector3(0.95, 0.24, 0),
    new THREE.Vector3(0.62, 0.26, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 32, 0.068, 16, false);
  const handleMesh = new THREE.Mesh(handleGeo, goldMat);
  handleMesh.castShadow = true;
  group.add(handleMesh);

  // 4. Crema Coffee Surface
  const cremaTex = createCoffeeCremaTexture(maxAnisotropy);
  const coffeeGeo = new THREE.CircleGeometry(0.76, 48);
  const coffeeMat = new THREE.MeshStandardMaterial({
    map: cremaTex,
    roughness: 0.28,
    metalness: 0.06,
  });
  const coffeeMesh = new THREE.Mesh(coffeeGeo, coffeeMat);
  coffeeMesh.rotation.x = -Math.PI / 2;
  coffeeMesh.position.y = 1.02;
  group.add(coffeeMesh);

  // 5. Golden Cafe #9 Crest Medallion on front and back of cup
  const crestTex = createCrestTexture(maxAnisotropy);
  const badgeGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.025, 32);
  const badgeMat = new THREE.MeshStandardMaterial({
    map: crestTex,
    roughness: 0.3,
    metalness: 0.4,
  });
  const badgeMeshFront = new THREE.Mesh(badgeGeo, badgeMat);
  badgeMeshFront.rotation.x = Math.PI / 2 - 0.22;
  badgeMeshFront.position.set(0, 0.58, 0.72);
  group.add(badgeMeshFront);

  const badgeMeshBack = new THREE.Mesh(badgeGeo, badgeMat);
  badgeMeshBack.rotation.x = Math.PI / 2 + 0.22;
  badgeMeshBack.rotation.y = Math.PI;
  badgeMeshBack.position.set(0, 0.58, -0.72);
  group.add(badgeMeshBack);

  // 6. Sculpted Saucer with Golden Rim
  const saucerProfile = [
    new THREE.Vector2(0.0, -0.14),
    new THREE.Vector2(0.68, -0.14),
    new THREE.Vector2(1.18, -0.02),
    new THREE.Vector2(1.36, 0.05),
    new THREE.Vector2(1.32, 0.08),
    new THREE.Vector2(0.64, -0.04),
    new THREE.Vector2(0.45, -0.04),
    new THREE.Vector2(0.0, -0.04),
  ];
  const saucerGeo = new THREE.LatheGeometry(saucerProfile, 48);
  const saucerMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1816,
    roughness: 0.3,
    metalness: 0.12,
    clearcoat: 0.6,
  });
  const saucerMesh = new THREE.Mesh(saucerGeo, saucerMat);
  saucerMesh.castShadow = true;
  saucerMesh.receiveShadow = true;
  group.add(saucerMesh);

  const saucerRimGeo = new THREE.TorusGeometry(1.34, 0.022, 16, 64);
  const saucerRimMesh = new THREE.Mesh(saucerRimGeo, goldMat);
  saucerRimMesh.rotation.x = Math.PI / 2;
  saucerRimMesh.position.y = 0.065;
  group.add(saucerRimMesh);

  // 7. Contact Shadow beneath saucer
  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(3.2, 3.2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = -0.17;
  group.add(shadowMesh);

  // 8. Volumetric GLSL Steam Ribbons rising from the cup
  const steamMaterial = createSteamShaderMaterial();
  const steamGeo = new THREE.PlaneGeometry(1.25, 1.85, 12, 24);
  const steamPlanes: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const plane = new THREE.Mesh(steamGeo, steamMaterial);
    plane.position.set(0, 1.98, 0);
    plane.rotation.y = (i * Math.PI) / 3;
    group.add(plane);
    steamPlanes.push(plane);
  }

  return {
    group,
    steamPlanes,
    steamMaterial,
    dispose: () => {
      cupGeo.dispose();
      cupMat.dispose();
      rimGeo.dispose();
      handleGeo.dispose();
      goldMat.dispose();
      coffeeGeo.dispose();
      coffeeMat.dispose();
      cremaTex.dispose();
      badgeGeo.dispose();
      badgeMat.dispose();
      crestTex.dispose();
      saucerGeo.dispose();
      saucerMat.dispose();
      saucerRimGeo.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      steamGeo.dispose();
      steamMaterial.dispose();
    },
  };
}
