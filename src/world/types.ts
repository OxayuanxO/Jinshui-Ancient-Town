import * as THREE from 'three';

export interface BoxCollider {
  id: string;
  /** World-space center X, Z */
  cx: number;
  cz: number;
  /** Half-extents along local X and Z */
  hx: number;
  hz: number;
  /** Y range [minY, maxY] so 1st floor walls don't block 2nd floor and vice versa */
  minY: number;
  maxY: number;
  /** Rotation around Y in radians */
  rotY: number;
  /** Whether collider currently blocks movement (can be toggled when doors open) */
  enabled: boolean;
}

export interface WalkableSurface {
  id: string;
  cx: number;
  cz: number;
  hx: number;
  hz: number;
  rotY: number;
  /** Surface type: flat floor, linear ramp/stair along local Z or X, or arch bridge */
  kind: 'flat' | 'rampZ' | 'rampX' | 'archX' | 'archZ';
  y0: number;
  y1: number;
  /** For arch bridges: peak rise above y0 */
  archPeak?: number;
  /** Material type for footstep audio */
  surfaceMaterial: 'stone' | 'wood';
  /** Priority for overlapping regions (e.g. stairs over ground floor) */
  priority: number;
}

export interface ZoneVolume {
  id: string;
  name: string;
  subtitle?: string;
  cx: number;
  cz: number;
  hx: number;
  hz: number;
  minY: number;
  maxY: number;
  rotY: number;
  indoor: boolean;
}

export type InteractionKind =
  | 'door'
  | 'doubleDoor'
  | 'window'
  | 'drawer'
  | 'cabinet'
  | 'chest'
  | 'light'
  | 'seat'
  | 'inspect'
  | 'chime'
  | 'read';

export interface InspectInfo {
  title: string;
  subtitle?: string;
  description: string;
}

export interface Interactable {
  id: string;
  kind: InteractionKind;
  /** Mesh or Group that can be raycast against */
  hitMeshes: THREE.Object3D[];
  /** Display label when closed/off/default */
  promptIdle: string;
  /** Display label when open/on/active */
  promptActive?: string;
  /** Current binary state (open/on) */
  isActive: boolean;
  /** Optional smooth animation progress [0..1] */
  progress: number;
  targetProgress: number;
  /** Max interaction distance in meters */
  maxDistance: number;
  /** Optional inspect or read metadata */
  info?: InspectInfo;
  /** Seat transform if kind === 'seat' */
  seatPos?: THREE.Vector3;
  seatLookYaw?: number;
  /** Inspect object root if kind === 'inspect' */
  inspectRoot?: THREE.Object3D;
  inspectOriginalPos?: THREE.Vector3;
  inspectOriginalQuat?: THREE.Quaternion;
  inspectOriginalParent?: THREE.Object3D;
  inspectScale?: number;
  /** Custom update callback when progress changes */
  onUpdate?: (progress: number, dt: number) => void;
  /** Custom trigger callback on E press */
  onTrigger?: () => void;
}

export interface DynamicLightNode {
  id: string;
  position: THREE.Vector3;
  color: THREE.Color;
  baseIntensity: number;
  distance: number;
  decay: number;
  flickerSpeed: number;
  flickerAmp: number;
  flickerPhase: number;
  enabled: boolean;
  priority: number; // higher = kept lit from farther away
  assignedLight?: THREE.PointLight | null;
}

export interface SwayItem {
  object: THREE.Object3D;
  baseRotX: number;
  baseRotZ: number;
  amp: number;
  speed: number;
  phase: number;
  extraEnergy: number; // boosted when user interacts with chime/lantern
}

export interface HudState {
  started: boolean;
  paused: boolean;
  promptText: string | null;
  promptKey: string;
  isSeated: boolean;
  inspecting: InspectInfo | null;
  reading: InspectInfo | null;
  locationName: string;
  locationSubtitle: string;
  locationKey: number;
  muted: boolean;
  volume: number;
  bloomEnabled: boolean;
  sensitivity: number;
}
