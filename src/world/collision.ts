import * as THREE from 'three';
import { BoxCollider, WalkableSurface, ZoneVolume } from './types';

export class CollisionSystem {
  public colliders: BoxCollider[] = [];
  public surfaces: WalkableSurface[] = [];
  public zones: ZoneVolume[] = [];

  private nextId = 1;

  /**
   * Add a collider defined in a parent's local frame (origin + rotY).
   */
  public addLocalCollider(
    parentOrigin: THREE.Vector3,
    parentRotY: number,
    lx: number,
    lyMin: number,
    lz: number,
    width: number,
    height: number,
    depth: number,
    localRotY = 0,
    enabled = true
  ): BoxCollider {
    const cos = Math.cos(parentRotY);
    const sin = Math.sin(parentRotY);
    const wx = parentOrigin.x + lx * cos + lz * sin;
    const wz = parentOrigin.z - lx * sin + lz * cos;
    const c: BoxCollider = {
      id: `col_${this.nextId++}`,
      cx: wx,
      cz: wz,
      hx: width * 0.5,
      hz: depth * 0.5,
      minY: parentOrigin.y + lyMin,
      maxY: parentOrigin.y + lyMin + height,
      rotY: parentRotY + localRotY,
      enabled,
    };
    this.colliders.push(c);
    return c;
  }

  public addWorldCollider(
    cx: number,
    cz: number,
    width: number,
    depth: number,
    minY: number,
    maxY: number,
    rotY = 0,
    enabled = true
  ): BoxCollider {
    const c: BoxCollider = {
      id: `col_${this.nextId++}`,
      cx,
      cz,
      hx: width * 0.5,
      hz: depth * 0.5,
      minY,
      maxY,
      rotY,
      enabled,
    };
    this.colliders.push(c);
    return c;
  }

  public addLocalSurface(
    parentOrigin: THREE.Vector3,
    parentRotY: number,
    lx: number,
    lz: number,
    width: number,
    depth: number,
    kind: WalkableSurface['kind'],
    y0: number,
    y1: number,
    surfaceMaterial: 'stone' | 'wood' = 'wood',
    priority = 10,
    archPeak = 0
  ): WalkableSurface {
    const cos = Math.cos(parentRotY);
    const sin = Math.sin(parentRotY);
    const wx = parentOrigin.x + lx * cos + lz * sin;
    const wz = parentOrigin.z - lx * sin + lz * cos;
    const s: WalkableSurface = {
      id: `surf_${this.nextId++}`,
      cx: wx,
      cz: wz,
      hx: width * 0.5,
      hz: depth * 0.5,
      rotY: parentRotY,
      kind,
      y0: parentOrigin.y + y0,
      y1: parentOrigin.y + y1,
      archPeak,
      surfaceMaterial,
      priority,
    };
    this.surfaces.push(s);
    return s;
  }

  public addLocalZone(
    parentOrigin: THREE.Vector3,
    parentRotY: number,
    name: string,
    subtitle: string,
    lx: number,
    lz: number,
    width: number,
    depth: number,
    minY: number,
    maxY: number,
    indoor = true
  ): ZoneVolume {
    const cos = Math.cos(parentRotY);
    const sin = Math.sin(parentRotY);
    const wx = parentOrigin.x + lx * cos + lz * sin;
    const wz = parentOrigin.z - lx * sin + lz * cos;
    const z: ZoneVolume = {
      id: `zone_${this.nextId++}`,
      name,
      subtitle,
      cx: wx,
      cz: wz,
      hx: width * 0.5,
      hz: depth * 0.5,
      minY: parentOrigin.y + minY,
      maxY: parentOrigin.y + maxY,
      rotY: parentRotY,
      indoor,
    };
    this.zones.push(z);
    return z;
  }

  /**
   * Resolve horizontal circle (player) against all enabled OBB colliders intersecting player vertical span.
   */
  public resolveHorizontal(
    pos: THREE.Vector3,
    radius: number,
    playerHeight = 1.72
  ): void {
    const footY = pos.y + 0.16; // allow small step-ups smoothly
    const headY = pos.y + playerHeight;

    // Two iterations for clean corner sliding
    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < this.colliders.length; i++) {
        const c = this.colliders[i];
        if (!c.enabled) continue;
        if (headY <= c.minY || footY >= c.maxY) continue;

        const dx = pos.x - c.cx;
        const dz = pos.z - c.cz;

        // Transform delta into collider local coordinates (inverse rotY)
        const cos = Math.cos(-c.rotY);
        const sin = Math.sin(-c.rotY);
        const lx = dx * cos + dz * sin;
        const lz = -dx * sin + dz * cos;

        // Closest point on OBB in local space
        const clx = Math.max(-c.hx, Math.min(c.hx, lx));
        const clz = Math.max(-c.hz, Math.min(c.hz, lz));

        const diffX = lx - clx;
        const diffZ = lz - clz;
        const distSq = diffX * diffX + diffZ * diffZ;

        if (distSq < radius * radius) {
          let pushLx = 0;
          let pushLz = 0;

          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const overlap = radius - dist;
            pushLx = (diffX / dist) * overlap;
            pushLz = (diffZ / dist) * overlap;
          } else {
            // Center is inside box: push out along nearest edge
            const penX = c.hx - Math.abs(lx) + radius;
            const penZ = c.hz - Math.abs(lz) + radius;
            if (penX < penZ) {
              pushLx = lx >= 0 ? penX : -penX;
            } else {
              pushLz = lz >= 0 ? penZ : -penZ;
            }
          }

          // Transform push back to world space (+rotY)
          const wCos = Math.cos(c.rotY);
          const wSin = Math.sin(c.rotY);
          pos.x += pushLx * wCos + pushLz * wSin;
          pos.z += -pushLx * wSin + pushLz * wCos;
        }
      }
    }
  }

  /**
   * Sample ground / floor / stair / bridge elevation for player at (x, currentY, z).
   * Picks the highest valid walkable surface within step-up threshold (0.68m above currentY),
   * naturally handling 2-story buildings so Floor 1 never snaps to Floor 2 unless climbing stairs.
   */
  public sampleFloor(
    x: number,
    z: number,
    currentY: number
  ): { y: number; material: 'stone' | 'wood' } {
    let bestY = 0;
    let bestMat: 'stone' | 'wood' = 'stone';
    let bestScore = -1e9;
    const maxStepUp = 0.72;

    for (let i = 0; i < this.surfaces.length; i++) {
      const s = this.surfaces[i];
      const dx = x - s.cx;
      const dz = z - s.cz;
      const cos = Math.cos(-s.rotY);
      const sin = Math.sin(-s.rotY);
      const lx = dx * cos + dz * sin;
      const lz = -dx * sin + dz * cos;

      if (Math.abs(lx) > s.hx + 0.14 || Math.abs(lz) > s.hz + 0.14) continue;

      let sy = s.y0;
      if (s.kind === 'rampZ') {
        const t = THREE.MathUtils.clamp((lz + s.hz) / (2 * s.hz), 0, 1);
        sy = THREE.MathUtils.lerp(s.y0, s.y1, t);
      } else if (s.kind === 'rampX') {
        const t = THREE.MathUtils.clamp((lx + s.hx) / (2 * s.hx), 0, 1);
        sy = THREE.MathUtils.lerp(s.y0, s.y1, t);
      } else if (s.kind === 'archX') {
        const t = THREE.MathUtils.clamp((lx + s.hx) / (2 * s.hx), 0, 1);
        sy = s.y0 + Math.sin(t * Math.PI) * (s.archPeak ?? 1.6);
      } else if (s.kind === 'archZ') {
        const t = THREE.MathUtils.clamp((lz + s.hz) / (2 * s.hz), 0, 1);
        sy = s.y0 + Math.sin(t * Math.PI) * (s.archPeak ?? 1.6);
      }

      // Only consider surfaces reachable from current elevation (avoid jumping through ceilings!)
      if (sy <= currentY + maxStepUp) {
        // Prefer surfaces closest below or slightly above currentY, with priority tie-breaker
        const score = sy * 10 + s.priority * 0.1;
        if (score > bestScore) {
          bestScore = score;
          bestY = sy;
          bestMat = s.surfaceMaterial;
        }
      }
    }

    return { y: bestY, material: bestMat };
  }

  /**
   * Detect which named area / building room the player is currently inside.
   */
  public findZone(pos: THREE.Vector3): ZoneVolume | null {
    const checkY = pos.y + 0.8;
    // Check in reverse order so more specific rooms override general zones
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      if (checkY < z.minY || checkY > z.maxY) continue;
      const dx = pos.x - z.cx;
      const dz = pos.z - z.cz;
      const cos = Math.cos(-z.rotY);
      const sin = Math.sin(-z.rotY);
      const lx = dx * cos + dz * sin;
      const lz = -dx * sin + dz * cos;
      if (Math.abs(lx) <= z.hx && Math.abs(lz) <= z.hz) {
        return z;
      }
    }
    return null;
  }
}
