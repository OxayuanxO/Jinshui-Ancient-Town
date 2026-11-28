import * as THREE from 'three';
import { CollisionSystem } from './collision';
import { AudioSystem } from './audio';

export class PlayerController {
  public camera: THREE.PerspectiveCamera;
  public position = new THREE.Vector3(-11.2, 0, 25.5);
  public yaw = 0; // facing -Z initially (straight through Paifang archway!)
  public pitch = -0.02;
  public sensitivity = 0.0021;

  public readonly eyeHeight = 1.64;
  public readonly radius = 0.34;
  public readonly walkSpeed = 3.45;

  public isSeated = false;
  private standBackPos = new THREE.Vector3();
  private seatTargetPos = new THREE.Vector3();
  private currentEyeOffset = 1.64;

  private keys = new Set<string>();
  private stepAccum = 0;
  private bobPhase = 0;
  private currentMaterial: 'stone' | 'wood' = 'stone';

  private collision: CollisionSystem;
  private audio: AudioSystem;

  constructor(
    camera: THREE.PerspectiveCamera,
    collision: CollisionSystem,
    audio: AudioSystem
  ) {
    this.camera = camera;
    this.collision = collision;
    this.audio = audio;
    this.syncCamera(0);
  }

  public resetToEntrance(): void {
    this.isSeated = false;
    this.position.set(-11.2, 0, 25.5);
    this.yaw = 0.02;
    this.pitch = -0.02;
    this.currentEyeOffset = this.eyeHeight;
    this.syncCamera(0);
  }

  public sitAt(seatPos: THREE.Vector3, lookYaw: number): void {
    if (!this.isSeated) {
      this.standBackPos.copy(this.position);
    }
    this.isSeated = true;
    this.seatTargetPos.copy(seatPos);
    this.yaw = lookYaw;
    this.pitch = -0.05;
  }

  public standUp(): void {
    if (!this.isSeated) return;
    this.isSeated = false;
    this.position.copy(this.standBackPos);
    this.audio.playInspectItem(false);
  }

  public onKeyDown(code: string): void {
    this.keys.add(code);
  }

  public onKeyUp(code: string): void {
    this.keys.delete(code);
  }

  public clearKeys(): void {
    this.keys.clear();
  }

  public onMouseMove(dx: number, dy: number): void {
    this.yaw -= dx * this.sensitivity;
    this.pitch = THREE.MathUtils.clamp(
      this.pitch - dy * this.sensitivity,
      -Math.PI * 0.44,
      Math.PI * 0.44
    );
  }

  public update(dt: number, movementFrozen: boolean): void {
    const forwardInput =
      (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
    const rightInput =
      (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);

    // Pressing any movement key while seated smoothly stands up!
    if (this.isSeated && !movementFrozen && (forwardInput !== 0 || rightInput !== 0)) {
      this.standUp();
    }

    if (this.isSeated) {
      this.position.lerp(
        new THREE.Vector3(this.seatTargetPos.x, this.seatTargetPos.y - 0.52, this.seatTargetPos.z),
        Math.min(1, dt * 8)
      );
      this.currentEyeOffset = THREE.MathUtils.lerp(this.currentEyeOffset, 1.15, Math.min(1, dt * 8));
      this.syncCamera(0);
      return;
    }

    this.currentEyeOffset = THREE.MathUtils.lerp(
      this.currentEyeOffset,
      this.eyeHeight,
      Math.min(1, dt * 8)
    );

    let moving = false;
    if (!movementFrozen && (forwardInput !== 0 || rightInput !== 0)) {
      const sin = Math.sin(this.yaw);
      const cos = Math.cos(this.yaw);
      // Forward vector in XZ is (-sin(yaw), -cos(yaw))
      let vx = -sin * forwardInput + cos * rightInput;
      let vz = -cos * forwardInput - sin * rightInput;
      const len = Math.hypot(vx, vz);
      if (len > 0.001) {
        vx /= len;
        vz /= len;
        const stepDist = this.walkSpeed * dt;
        this.position.x += vx * stepDist;
        this.position.z += vz * stepDist;
        moving = true;

        // Horizontal OBB wall/furniture sliding resolution
        this.collision.resolveHorizontal(this.position, this.radius);

        // Footstep rhythm & subtle walking head-bob
        this.stepAccum += stepDist;
        this.bobPhase += dt * 7.8;
        if (this.stepAccum >= 1.15) {
          this.stepAccum = 0;
          this.audio.playFootstep(this.currentMaterial);
        }
      }
    }

    // Sample vertical elevation (ground, bridge arch curve, building floors & wooden stairs!)
    const floorSample = this.collision.sampleFloor(
      this.position.x,
      this.position.z,
      this.position.y
    );
    this.currentMaterial = floorSample.material;
    this.position.y = THREE.MathUtils.lerp(
      this.position.y,
      floorSample.y,
      Math.min(1, dt * 15)
    );

    const bob = moving ? Math.sin(this.bobPhase) * 0.028 : 0;
    this.syncCamera(bob);
  }

  private syncCamera(bobOffset: number): void {
    this.camera.position.set(
      this.position.x,
      this.position.y + this.currentEyeOffset + bobOffset,
      this.position.z
    );
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = 0;
  }
}
