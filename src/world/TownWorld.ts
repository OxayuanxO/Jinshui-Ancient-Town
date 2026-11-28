import * as THREE from 'three';
import { createTextureBundle } from './textures';
import { createMaterialLibrary } from './materials';
import { CollisionSystem } from './collision';
import { AudioSystem } from './audio';
import { LightingSystem } from './lighting';
import { InteractionSystem } from './interaction';
import { CanalWater, createCanalWater } from './water';
import { buildTownTerrain } from './terrain';
import {
  WorldBuilderDeps,
  buildFestivalPlazaStall,
  buildFudeTemple,
  buildFumanlouShop,
  buildHanmoStudio,
  buildPaifangArchway,
  buildQingningResidence,
  buildStoneArchBridge,
  buildStreetscapeDecor,
  buildWatersidePavilion,
  buildYingfuTavern,
  buildZuiyueTeahouse,
} from './buildings';
import { PlayerController } from './player';
import { HudState, SwayItem } from './types';

export class TownWorld {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;

  private collision: CollisionSystem;
  private audio: AudioSystem;
  private lighting: LightingSystem;
  private interactions: InteractionSystem;
  private player: PlayerController;
  private water: CanalWater;

  private swayList: SwayItem[] = [];
  private snowPoints: THREE.Points | null = null;
  private snowPositions: Float32Array | null = null;

  private animId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private disposed = false;

  private started = false;
  private paused = false;
  private pointerLocked = false;
  private isDraggingLook = false;
  private lastZoneId = '';
  private locationCounter = 0;
  private hudEmitTimer = 0;

  private onHudUpdate: (state: HudState) => void;

  private currentHud: HudState = {
    started: false,
    paused: false,
    promptText: null,
    promptKey: 'E',
    isSeated: false,
    inspecting: null,
    reading: null,
    locationName: '錦水古鎮 · 迎春牌坊',
    locationSubtitle: '江南冬夜歲朝遊',
    locationKey: 0,
    muted: false,
    volume: 0.7,
    bloomEnabled: true,
    sensitivity: 1.0,
  };

  constructor(container: HTMLElement, onHudUpdate: (state: HudState) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    // Renderer with ACES Filmic tone mapping & soft shadows
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      62,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.08,
      240
    );

    // Initialize modular systems
    this.collision = new CollisionSystem();
    this.audio = new AudioSystem();
    this.lighting = new LightingSystem(this.scene);
    this.interactions = new InteractionSystem(this.audio);
    this.player = new PlayerController(this.camera, this.collision, this.audio);

    this.interactions.setSeatHandler((pos, yaw) => {
      this.player.sitAt(pos, yaw);
    });

    // Generate procedural PBR textures & materials
    const textures = createTextureBundle();
    const mats = createMaterialLibrary(textures);

    // Setup night sky, lighting & post-processing
    this.lighting.setupEnvironment();
    this.lighting.setupPostProcessing(this.renderer, this.camera);

    // Reflective Jinshui Canal water
    this.water = createCanalWater(this.scene);

    // Ground, curved canal stone embankments & Jiangnan town walls
    buildTownTerrain(this.scene, mats, this.collision);

    // Build all 6 enterable buildings + arch bridge + archway + pavilion + plaza stalls + trees
    const waterReflectionPoints: { pos: THREE.Vector3; color: THREE.Color }[] = [];
    const deps: WorldBuilderDeps = {
      scene: this.scene,
      mats,
      collision: this.collision,
      interactions: this.interactions,
      lighting: this.lighting,
      swayList: this.swayList,
      waterReflectionPoints,
    };

    buildZuiyueTeahouse(deps);
    buildFumanlouShop(deps);
    buildFudeTemple(deps);
    buildStoneArchBridge(deps);
    buildQingningResidence(deps);
    buildHanmoStudio(deps);
    buildYingfuTavern(deps);
    buildPaifangArchway(deps);
    buildWatersidePavilion(deps);
    buildFestivalPlazaStall(deps);
    buildStreetscapeDecor(deps);

    this.water.setLanternReflections(waterReflectionPoints);
    this.createWinterSnowParticles();

    // Bind browser events
    this.bindEvents();

    // Start render loop
    this.lastTime = performance.now();
    this.animate(this.lastTime);
  }

  /** Subtle winter snowfall / atmospheric evening motes drifting gently over the lantern town */
  private createWinterSnowParticles(): void {
    const count = 520;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 68;
      positions[i * 3 + 1] = Math.random() * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 68;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xeaf0ff,
      size: 0.085,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    this.snowPositions = positions;
    this.snowPoints = new THREE.Points(geo, mat);
    this.scene.add(this.snowPoints);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.lighting.resize(w, h);
  };

  private handlePointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    if (this.started && !this.pointerLocked) {
      this.player.clearKeys();
      // If inspecting/reading, cancel overlay or open pause menu gracefully
      this.paused = true;
      this.emitHud();
    } else if (this.started && this.pointerLocked) {
      this.paused = false;
      this.emitHud();
    }
  };

  private handleMouseDown = (e: MouseEvent): void => {
    if (!this.started || this.paused) return;
    if (e.button === 0 && !this.pointerLocked && e.target === this.renderer.domElement) {
      this.isDraggingLook = true;
    }
  };

  private handleMouseUp = (): void => {
    this.isDraggingLook = false;
  };

  private handleMouseMove = (e: MouseEvent): void => {
    if (!this.started || this.paused) return;
    if (this.pointerLocked || this.isDraggingLook) {
      this.player.onMouseMove(e.movementX, e.movementY);
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (!this.started) return;

    if (e.code === 'Escape') {
      if (this.interactions.cancelOverlays()) {
        this.emitHud();
        return;
      }
      if (!this.pointerLocked) {
        this.paused = !this.paused;
        if (this.paused) this.player.clearKeys();
        this.emitHud();
      }
      return;
    }

    if (this.paused) return;

    if (e.code === 'KeyE') {
      e.preventDefault();
      if (this.player.isSeated && !this.interactions.hovered) {
        this.player.standUp();
      } else {
        this.interactions.trigger(this.camera);
      }
      this.emitHud();
      return;
    }

    this.player.onKeyDown(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.player.onKeyUp(e.code);
  };

  /* --- Public UI Controls --- */
  public enterWorld(): void {
    this.audio.init();
    this.started = true;
    this.paused = false;
    this.player.resetToEntrance();
    this.requestPointerLock();
    this.emitHud();
  }

  public resume(): void {
    this.audio.init();
    this.paused = false;
    this.requestPointerLock();
    this.emitHud();
  }

  public requestPointerLock(): void {
    try {
      this.renderer.domElement.requestPointerLock?.();
    } catch {
      // Ignore browser lock errors if triggered outside gesture
    }
  }

  public returnToEntrance(): void {
    this.interactions.cancelOverlays();
    this.player.resetToEntrance();
    this.resume();
  }

  public setMuted(m: boolean): void {
    this.audio.setMuted(m);
    this.currentHud.muted = m;
    this.emitHud();
  }

  public setVolume(v: number): void {
    this.audio.setVolume(v);
    this.currentHud.volume = v;
    this.emitHud();
  }

  public setBloomEnabled(b: boolean): void {
    this.lighting.setBloomEnabled(b);
    this.currentHud.bloomEnabled = b;
    this.emitHud();
  }

  public setSensitivity(mult: number): void {
    this.player.sensitivity = 0.0021 * mult;
    this.currentHud.sensitivity = mult;
    this.emitHud();
  }

  private emitHud(): void {
    this.currentHud = {
      ...this.currentHud,
      started: this.started,
      paused: this.paused,
      promptText: this.interactions.getCurrentPrompt(),
      isSeated: this.player.isSeated,
      inspecting: this.interactions.activeInspect?.info ?? null,
      reading: this.interactions.activeReading,
    };
    this.onHudUpdate({ ...this.currentHud });
  }

  private animate = (now: number): void => {
    if (this.disposed) return;
    this.animId = requestAnimationFrame(this.animate);

    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    if (!this.started) {
      // Serene cinematic overview camera orbiting over the lantern-lit Stone Arch Bridge & Canal
      const angle = this.elapsed * 0.11 + 0.55;
      const cx = 1.5;
      const cz = 2.0;
      const r = 21.5;
      this.camera.position.set(
        cx + Math.cos(angle) * r,
        7.6 + Math.sin(this.elapsed * 0.25) * 0.9,
        cz + Math.sin(angle) * r
      );
      this.camera.lookAt(0.5, 2.2, 0.0);
      this.lighting.update(this.camera.position, this.elapsed);
    } else {
      const frozen =
        this.paused ||
        this.interactions.activeInspect !== null ||
        this.interactions.activeReading !== null;

      this.player.update(dt, frozen);
      this.interactions.update(dt, this.camera);
      this.interactions.updateHover(this.camera);

      // Location zone detection & indoor/outdoor spatial acoustics
      const zone = this.collision.findZone(this.player.position);
      const isIndoor = zone?.indoor ?? false;
      this.audio.update(dt, this.player.position, isIndoor, this.elapsed);
      this.lighting.update(this.player.position, this.elapsed);

      if (zone && zone.id !== this.lastZoneId) {
        this.lastZoneId = zone.id;
        this.locationCounter++;
        this.currentHud.locationName = zone.name;
        this.currentHud.locationSubtitle = zone.subtitle ?? '';
        this.currentHud.locationKey = this.locationCounter;
        this.emitHud();
      }

      // Throttled prompt check (12 Hz) so React HUD stays super responsive & zero-GC
      this.hudEmitTimer += dt;
      if (this.hudEmitTimer > 0.08) {
        this.hudEmitTimer = 0;
        const prompt = this.interactions.getCurrentPrompt();
        if (
          prompt !== this.currentHud.promptText ||
          this.player.isSeated !== this.currentHud.isSeated
        ) {
          this.emitHud();
        }
      }
    }

    // Gentle sway animation for hanging lanterns, wine pennants & bronze wind chimes
    for (let i = 0; i < this.swayList.length; i++) {
      const sw = this.swayList[i];
      if (sw.extraEnergy > 0.001) {
        sw.extraEnergy = Math.max(0, sw.extraEnergy - dt * 0.12);
      }
      const amp = sw.amp + sw.extraEnergy;
      sw.object.rotation.z =
        sw.baseRotZ + Math.sin(this.elapsed * sw.speed + sw.phase) * amp;
      sw.object.rotation.x =
        sw.baseRotX + Math.cos(this.elapsed * sw.speed * 0.78 + sw.phase) * amp * 0.65;
    }

    // Gentle winter snowfall drift
    if (this.snowPositions && this.snowPoints) {
      const posAttr = this.snowPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < this.snowPositions.length; i += 3) {
        this.snowPositions[i] += Math.sin(this.elapsed * 0.4 + i) * 0.006;
        this.snowPositions[i + 1] -= dt * 0.65;
        if (this.snowPositions[i + 1] < 0.1) {
          this.snowPositions[i + 1] = 17.5;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Update reflective canal shader
    this.water.update(this.elapsed, this.camera.position);

    // Render with Post-Processing Composer (Bloom + ACES Filmic ToneMapping)
    if (this.lighting.composer) {
      this.lighting.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.animId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
