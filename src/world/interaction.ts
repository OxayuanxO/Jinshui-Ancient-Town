import * as THREE from 'three';
import { InspectInfo, Interactable } from './types';
import { AudioSystem } from './audio';

export class InteractionSystem {
  public items: Interactable[] = [];
  private raycaster = new THREE.Raycaster();
  private meshToInteractable = new Map<THREE.Object3D, Interactable>();
  private allHitMeshes: THREE.Object3D[] = [];
  private nextId = 1;

  public hovered: Interactable | null = null;
  public activeInspect: Interactable | null = null;
  public activeReading: InspectInfo | null = null;
  private inspectYaw = 0;

  private audio: AudioSystem;
  private onSeatRequest: ((pos: THREE.Vector3, lookYaw: number) => void) | null = null;

  constructor(audio: AudioSystem) {
    this.audio = audio;
  }

  public setSeatHandler(fn: (pos: THREE.Vector3, lookYaw: number) => void): void {
    this.onSeatRequest = fn;
  }

  public register(
    config: Omit<Interactable, 'id' | 'progress' | 'targetProgress'> & {
      initialActive?: boolean;
    }
  ): Interactable {
    const initial = config.initialActive ?? config.isActive ?? false;
    const item: Interactable = {
      ...config,
      id: `int_${this.nextId++}`,
      isActive: initial,
      progress: initial ? 1 : 0,
      targetProgress: initial ? 1 : 0,
    };
    this.items.push(item);

    for (const obj of item.hitMeshes) {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          this.meshToInteractable.set(child, item);
          this.allHitMeshes.push(child);
        }
      });
    }

    // Apply initial visual state if needed
    if (item.onUpdate) {
      item.onUpdate(item.progress, 0);
    }

    return item;
  }

  /**
   * Perform center-screen raycast to find the closest interactable object in range.
   */
  public updateHover(camera: THREE.Camera): Interactable | null {
    if (this.activeInspect || this.activeReading) {
      this.hovered = null;
      return null;
    }

    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    this.raycaster.far = 3.2;

    const hits = this.raycaster.intersectObjects(this.allHitMeshes, false);
    for (let i = 0; i < hits.length; i++) {
      const hit = hits[i];
      const item = this.meshToInteractable.get(hit.object);
      if (item && hit.distance <= item.maxDistance) {
        this.hovered = item;
        return item;
      }
    }

    this.hovered = null;
    return null;
  }

  public getCurrentPrompt(): string | null {
    if (this.activeInspect) return null;
    if (this.activeReading) return null;
    if (!this.hovered) return null;
    if (this.hovered.isActive && this.hovered.promptActive) {
      return this.hovered.promptActive;
    }
    return this.hovered.promptIdle;
  }

  /**
   * Trigger interaction on the currently hovered object (or release inspect/reading).
   */
  public trigger(camera: THREE.Camera): boolean {
    if (this.activeReading) {
      this.activeReading = null;
      this.audio.playInspectItem(false);
      return true;
    }

    if (this.activeInspect) {
      this.endInspect();
      return true;
    }

    const item = this.hovered;
    if (!item) return false;

    if (item.kind === 'seat' && item.seatPos && this.onSeatRequest) {
      this.onSeatRequest(item.seatPos, item.seatLookYaw ?? 0);
      this.audio.playInspectItem(true);
      return true;
    }

    if (item.kind === 'read' && item.info) {
      this.activeReading = item.info;
      this.audio.playInspectItem(true);
      return true;
    }

    if (item.kind === 'inspect' && item.inspectRoot) {
      this.startInspect(item, camera);
      return true;
    }

    if (item.kind === 'chime') {
      this.audio.playWindChime(0.95);
      if (item.onTrigger) item.onTrigger();
      return true;
    }

    // Stateful toggleable objects: doors, windows, drawers, cabinets, chests, lights
    item.isActive = !item.isActive;
    item.targetProgress = item.isActive ? 1 : 0;

    if (item.kind === 'door' || item.kind === 'doubleDoor' || item.kind === 'cabinet' || item.kind === 'chest') {
      this.audio.playWoodDoor(item.isActive);
    } else if (item.kind === 'window' || item.kind === 'drawer') {
      this.audio.playWoodSlide();
    } else if (item.kind === 'light') {
      this.audio.playLightToggle(item.isActive);
    }

    if (item.onTrigger) {
      item.onTrigger();
    }

    return true;
  }

  private startInspect(item: Interactable, _camera: THREE.Camera): void {
    const root = item.inspectRoot!;
    item.inspectOriginalParent = root.parent ?? undefined;
    item.inspectOriginalPos = root.position.clone();
    item.inspectOriginalQuat = root.quaternion.clone();
    this.activeInspect = item;
    this.inspectYaw = 0;
    this.audio.playInspectItem(true);
  }

  public endInspect(): void {
    if (!this.activeInspect) return;
    const item = this.activeInspect;
    const root = item.inspectRoot!;
    if (item.inspectOriginalParent) {
      item.inspectOriginalParent.attach(root);
    }
    if (item.inspectOriginalPos) root.position.copy(item.inspectOriginalPos);
    if (item.inspectOriginalQuat) root.quaternion.copy(item.inspectOriginalQuat);
    this.activeInspect = null;
    this.audio.playInspectItem(false);
  }

  public cancelOverlays(): boolean {
    if (this.activeInspect) {
      this.endInspect();
      return true;
    }
    if (this.activeReading) {
      this.activeReading = null;
      return true;
    }
    return false;
  }

  /**
   * Animate all active transitions (doors swinging, drawers sliding, inspected item floating in front of camera).
   */
  public update(dt: number, camera: THREE.Camera): void {
    const speed = 3.8;
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (Math.abs(item.progress - item.targetProgress) > 0.0005) {
        const dir = item.targetProgress > item.progress ? 1 : -1;
        item.progress = THREE.MathUtils.clamp(
          item.progress + dir * speed * dt,
          0,
          1
        );
        // Ease-in-out cubic curve passed to visual updater
        const t =
          item.progress < 0.5
            ? 4 * item.progress * item.progress * item.progress
            : 1 - Math.pow(-2 * item.progress + 2, 3) / 2;
        if (item.onUpdate) {
          item.onUpdate(t, dt);
        }
      }
    }

    // Smoothly hold inspected object right in front of camera with gentle slow turntable spin
    if (this.activeInspect && this.activeInspect.inspectRoot) {
      const root = this.activeInspect.inspectRoot;
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      const down = new THREE.Vector3(0, -1, 0).applyQuaternion(camera.quaternion);
      const targetWorldPos = camera.position
        .clone()
        .addScaledVector(forward, 0.56)
        .addScaledVector(down, 0.06);

      // Convert target world pos to parent's local space cleanly
      if (root.parent) {
        const localPos = root.parent.worldToLocal(targetWorldPos.clone());
        root.position.lerp(localPos, Math.min(1, dt * 11));
      } else {
        root.position.lerp(targetWorldPos, Math.min(1, dt * 11));
      }

      this.inspectYaw += dt * 0.65;
      const camWorldQuat = camera.quaternion.clone();
      const spinQuat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(0.18, this.inspectYaw, 0)
      );
      const desiredWorldQuat = camWorldQuat.multiply(spinQuat);
      if (root.parent) {
        const parentWorldQuat = new THREE.Quaternion();
        root.parent.getWorldQuaternion(parentWorldQuat);
        const localQuat = parentWorldQuat.invert().multiply(desiredWorldQuat);
        root.quaternion.slerp(localQuat, Math.min(1, dt * 10));
      } else {
        root.quaternion.slerp(desiredWorldQuat, Math.min(1, dt * 10));
      }
    }
  }
}
