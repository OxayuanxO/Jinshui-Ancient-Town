import * as THREE from 'three';

export interface CanalWater {
  mesh: THREE.Mesh;
  update: (time: number, cameraPos: THREE.Vector3) => void;
  setLanternReflections: (points: { pos: THREE.Vector3; color: THREE.Color }[]) => void;
}

/**
 * Helper describing the gentle organic curve of Jinshui Canal along Z.
 * Center X = 2.0 + sin(z * 0.055) * 3.2
 */
export function getCanalCenterX(z: number): number {
  return 2.0 + Math.sin(z * 0.055) * 3.2;
}

export const CANAL_HALF_WIDTH = 4.5;
export const WATER_LEVEL = -0.82;

export function createCanalWater(scene: THREE.Scene): CanalWater {
  // Build custom curved ribbon geometry following the canal path from z = -58 to z = +58
  const lengthSegs = 96;
  const widthSegs = 12;
  const zMin = -58;
  const zMax = 58;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= lengthSegs; iz++) {
    const tz = iz / lengthSegs;
    const z = THREE.MathUtils.lerp(zMin, zMax, tz);
    const cx = getCanalCenterX(z);
    for (let ix = 0; ix <= widthSegs; ix++) {
      const tx = ix / widthSegs;
      const x = cx + (tx - 0.5) * (CANAL_HALF_WIDTH * 2 + 1.2);
      positions.push(x, WATER_LEVEL, z);
      uvs.push(tx, tz * 12);
    }
  }

  for (let iz = 0; iz < lengthSegs; iz++) {
    for (let ix = 0; ix < widthSegs; ix++) {
      const a = iz * (widthSegs + 1) + ix;
      const b = a + 1;
      const c = a + (widthSegs + 1);
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Up to 16 key riverbank/bridge lantern reflection light sources passed to shader
  const maxRefl = 16;
  const reflPos: THREE.Vector3[] = Array.from({ length: maxRefl }, () => new THREE.Vector3(0, -100, 0));
  const reflCol: THREE.Color[] = Array.from({ length: maxRefl }, () => new THREE.Color(0xff6b2b));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uCamPos: { value: new THREE.Vector3() },
      uDeepColor: { value: new THREE.Color(0x06101c) },
      uShallowColor: { value: new THREE.Color(0x0e1f30) },
      uSkyColor: { value: new THREE.Color(0x162848) },
      uMoonDir: { value: new THREE.Vector3(-0.45, 0.65, -0.45).normalize() },
      uFogColor: { value: new THREE.Color(0x0c1324) },
      uFogDensity: { value: 0.0135 },
      uReflPos: { value: reflPos },
      uReflCol: { value: reflCol },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        // Subtle vertical ripple displacement
        p.y += sin(p.z * 0.9 + uTime * 1.35) * 0.016
             + cos(p.x * 1.4 - uTime * 1.1) * 0.012;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uCamPos;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSkyColor;
      uniform vec3 uMoonDir;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform vec3 uReflPos[16];
      uniform vec3 uReflCol[16];

      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        // Multi-layered procedural wave normal for organic canal ripples
        vec2 p = vWorldPos.xz;
        float w1 = sin(p.x * 2.1 + p.y * 1.2 + uTime * 1.3) * 0.045;
        float w2 = cos(p.x * 3.4 - p.y * 2.6 - uTime * 1.8) * 0.032;
        float w3 = sin(p.y * 5.2 + p.x * 0.9 + uTime * 2.4) * 0.02;
        float w4 = cos((p.x + p.y) * 7.5 - uTime * 2.9) * 0.012;

        vec3 N = normalize(vec3(w1 + w2 + w4, 1.0, w2 - w3 + w4));
        vec3 V = normalize(uCamPos - vWorldPos);

        // Edge bank depth variation
        float bankEdge = 1.0 - abs(vUv.x - 0.5) * 2.0;
        vec3 baseCol = mix(uShallowColor, uDeepColor, smoothstep(0.0, 0.5, bankEdge));

        // Fresnel reflection of winter night sky
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
        vec3 col = mix(baseCol, uSkyColor, clamp(fresnel * 0.85, 0.08, 0.85));

        // Cool moonlight specular shimmer
        vec3 Hmoon = normalize(uMoonDir + V);
        float moonSpec = pow(max(dot(N, Hmoon), 0.0), 90.0);
        col += vec3(0.65, 0.8, 1.0) * moonSpec * 0.55;

        // Warm shimmering reflections from lanterns along the bridge, teahouse, pavilion & riverbanks
        for (int i = 0; i < 16; i++) {
          vec3 lp = uReflPos[i];
          if (lp.y < -50.0) continue;
          vec3 toL = lp - vWorldPos;
          float distXZ = length(toL.xz);
          float atten = 1.0 / (1.0 + distXZ * distXZ * 0.022);
          vec3 L = normalize(toL);
          // Reflected shimmer streak perturbed by ripples
          vec3 R = reflect(-L, N);
          float spec = pow(max(dot(R, V), 0.0), 22.0);
          float softGlow = pow(max(dot(R, V), 0.0), 4.0) * 0.34;
          col += uReflCol[i] * (spec * 1.45 + softGlow) * atten * (0.45 + fresnel * 0.95);
        }

        // Subtle dark bank shadow at immediate stone edge
        col *= mix(0.55, 1.0, smoothstep(0.0, 0.12, bankEdge));

        // Exponential distance fog matching scene.fog
        float distCam = length(uCamPos - vWorldPos);
        float fogFactor = 1.0 - exp(-pow(distCam * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, 0.94);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  scene.add(mesh);

  // Dark submerged canal bed underneath for visual depth
  const bedGeo = geo.clone();
  bedGeo.translate(0, -1.1, 0);
  const bedMesh = new THREE.Mesh(
    bedGeo,
    new THREE.MeshStandardMaterial({ color: 0x050a12, roughness: 0.95 })
  );
  scene.add(bedMesh);

  return {
    mesh,
    update: (time: number, cameraPos: THREE.Vector3) => {
      mat.uniforms.uTime.value = time;
      mat.uniforms.uCamPos.value.copy(cameraPos);
    },
    setLanternReflections: (points: { pos: THREE.Vector3; color: THREE.Color }[]) => {
      for (let i = 0; i < maxRefl; i++) {
        if (i < points.length) {
          reflPos[i].copy(points[i].pos);
          reflCol[i].copy(points[i].color);
        } else {
          reflPos[i].set(0, -100, 0);
        }
      }
    },
  };
}
