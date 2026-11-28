import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { DynamicLightNode } from './types';

export class LightingSystem {
  public scene: THREE.Scene;
  public nodes: DynamicLightNode[] = [];
  private lightPool: THREE.PointLight[] = [];
  private readonly poolSize = 20;
  public composer: EffectComposer | null = null;
  public bloomPass: UnrealBloomPass | null = null;
  private nextId = 1;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  public setupEnvironment(): void {
    // Deep winter indigo night sky & warm-horizon atmospheric fog
    this.scene.background = new THREE.Color(0x09101f);
    this.scene.fog = new THREE.FogExp2(0x0c1324, 0.0135);

    // Hemisphere night-sky fill (cool moonlight blue sky + subtle warm lantern bounce from ground)
    const hemi = new THREE.HemisphereLight(0x4b6a9b, 0x3b2418, 0.72);
    this.scene.add(hemi);

    // Soft cool winter moonlight casting building & eave shadows
    const moonLight = new THREE.DirectionalLight(0x88aae0, 1.05);
    moonLight.position.set(-34, 48, -28);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(2048, 2048);
    moonLight.shadow.camera.near = 5;
    moonLight.shadow.camera.far = 140;
    const d = 56;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    moonLight.shadow.bias = -0.0005;
    moonLight.shadow.normalBias = 0.025;
    this.scene.add(moonLight);

    // Subtle warm bounce fill from opposite horizon so shaded walls never turn pitch black
    const bounce = new THREE.DirectionalLight(0xff9b54, 0.24);
    bounce.position.set(26, 14, 30);
    this.scene.add(bounce);

    // Build starry winter night sky dome + luminous crescent/full winter moon + distant Jiangnan hills
    this.buildSkyAndMountains();

    // Allocate reusable pooled PointLights (WebGL uniform friendly, super smooth performance)
    for (let i = 0; i < this.poolSize; i++) {
      const pl = new THREE.PointLight(0xff9040, 0, 14, 1.65);
      pl.castShadow = false;
      pl.visible = false;
      this.scene.add(pl);
      this.lightPool.push(pl);
    }
  }

  private buildSkyAndMountains(): void {
    // Gradient sky dome
    const skyGeo = new THREE.SphereGeometry(180, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x050914) },
        midColor: { value: new THREE.Color(0x0d1a33) },
        horizonColor: { value: new THREE.Color(0x231d2c) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = mix(horizonColor, midColor, smoothstep(-0.05, 0.24, h));
          col = mix(col, topColor, smoothstep(0.22, 0.78, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(sky);

    // Crisp winter starfield
    const starCount = 750;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.18 + Math.random() * 0.82);
      const r = 155;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xdce8ff,
      size: 0.72,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    this.scene.add(new THREE.Points(starGeo, starMat));

    // Soft glowing winter moon in the northwest sky
    const moonGroup = new THREE.Group();
    moonGroup.position.set(-72, 68, -76);
    const moonDisc = new THREE.Mesh(
      new THREE.SphereGeometry(5.2, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xf6f0dc })
    );
    moonGroup.add(moonDisc);
    const moonHalo = new THREE.Mesh(
      new THREE.SphereGeometry(9.5, 24, 24),
      new THREE.MeshBasicMaterial({
        color: 0x89a9dd,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      })
    );
    moonGroup.add(moonHalo);
    this.scene.add(moonGroup);

    // Distant layered misty Jiangnan mountain silhouettes surrounding the horizon
    const mtnMat = new THREE.MeshBasicMaterial({
      color: 0x0b1222,
      fog: true,
    });
    const ringCount = 28;
    for (let i = 0; i < ringCount; i++) {
      const angle = (i / ringCount) * Math.PI * 2;
      const radius = 104 + (i % 3) * 14;
      const h = 16 + ((i * 19) % 24);
      const w = 22 + ((i * 13) % 18);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(w, h, 7), mtnMat);
      cone.position.set(Math.cos(angle) * radius, h * 0.35 - 2, Math.sin(angle) * radius);
      cone.rotation.y = i * 0.7;
      this.scene.add(cone);
    }
  }

  public setupPostProcessing(
    renderer: THREE.WebGLRenderer,
    camera: THREE.PerspectiveCamera
  ): void {
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(this.scene, camera);
    composer.addPass(renderPass);

    // Tasteful Bloom: illuminates lanterns, warm glowing paper windows & candles without washing out detail
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.42, // strength
      0.58, // radius
      0.78  // threshold
    );
    composer.addPass(bloom);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    this.composer = composer;
    this.bloomPass = bloom;
  }

  public setBloomEnabled(enabled: boolean): void {
    if (this.bloomPass) {
      this.bloomPass.enabled = enabled;
    }
  }

  public resize(width: number, height: number): void {
    if (this.composer) {
      this.composer.setSize(width, height);
    }
  }

  /**
   * Register a light source (lantern cluster, interior lamp, candle, shopfront glow).
   */
  public addLightNode(
    position: THREE.Vector3,
    colorHex: number,
    intensity: number,
    distance = 13,
    priority = 1,
    flickerAmp = 0.08,
    enabled = true
  ): DynamicLightNode {
    const node: DynamicLightNode = {
      id: `lgt_${this.nextId++}`,
      position: position.clone(),
      color: new THREE.Color(colorHex),
      baseIntensity: intensity,
      distance,
      decay: 1.65,
      flickerSpeed: 2.1 + Math.random() * 2.2,
      flickerAmp,
      flickerPhase: Math.random() * Math.PI * 2,
      enabled,
      priority,
      assignedLight: null,
    };
    this.nodes.push(node);
    return node;
  }

  /**
   * Assign the 20 hardware PointLights smoothly to the closest/highest-priority active light nodes.
   */
  public update(playerPos: THREE.Vector3, time: number): void {
    // Rank active nodes by distance weighted by priority
    const ranked = this.nodes
      .filter((n) => n.enabled)
      .map((n) => {
        const dist = n.position.distanceTo(playerPos);
        return { node: n, score: dist - n.priority * 4.5, dist };
      })
      .sort((a, b) => a.score - b.score);

    const activeCount = Math.min(this.poolSize, ranked.length);

    for (let i = 0; i < this.poolSize; i++) {
      const pl = this.lightPool[i];
      if (i < activeCount) {
        const { node, dist } = ranked[i];
        // Smooth distance fade at outer edge so lights never pop abruptly
        const fade = THREE.MathUtils.clamp(1 - (dist - 36) / 14, 0.0, 1.0);
        const flicker =
          1 +
          Math.sin(time * node.flickerSpeed + node.flickerPhase) * node.flickerAmp +
          Math.sin(time * node.flickerSpeed * 2.3 + node.flickerPhase) * (node.flickerAmp * 0.4);

        pl.visible = fade > 0.01;
        pl.position.copy(node.position);
        pl.color.copy(node.color);
        pl.distance = node.distance;
        pl.decay = node.decay;
        pl.intensity = node.baseIntensity * flicker * fade;
      } else {
        pl.visible = false;
        pl.intensity = 0;
      }
    }
  }
}
