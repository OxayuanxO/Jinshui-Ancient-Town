import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { LightingSystem } from './lighting';
import { InteractionSystem } from './interaction';
import {
  createCoupletTexture,
  createHorizontalBannerTexture,
  createPlaqueTexture,
  createBannerFlagTexture,
  createScrollPaintingTexture,
} from './textures';
import { DynamicLightNode, SwayItem } from './types';

export interface LanternOptions {
  scale?: number;
  withLight?: boolean;
  lightIntensity?: number;
  lightDistance?: number;
  lightPriority?: number;
  interactive?: boolean;
  label?: string;
}

/**
 * Multi-part traditional Chinese Round Red Lantern (with ribs, gold caps, knot & tassel).
 */
export function createRoundLantern(
  mats: MaterialLibrary,
  lighting: LightingSystem,
  interactions: InteractionSystem,
  swayList: SwayItem[],
  opts: LanternOptions = {}
): { group: THREE.Group; lightNode?: DynamicLightNode } {
  const s = opts.scale ?? 1;
  const root = new THREE.Group();

  // Hanging cord
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008 * s, 0.008 * s, 0.24 * s, 6),
    mats.gold
  );
  cord.position.y = -0.12 * s;
  root.add(cord);

  const swing = new THREE.Group();
  swing.position.y = -0.24 * s;
  root.add(swing);

  // Clone emissive silk material if interactive so toggling doesn't turn off every lantern
  const silkMat = opts.interactive ? mats.lanternSilkLit.clone() : mats.lanternSilkLit;

  // Oblate lantern body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24 * s, 16, 12), silkMat);
  body.scale.set(1.0, 0.86, 1.0);
  body.position.y = -0.22 * s;
  swing.add(body);

  // 8 dark bamboo/gold exterior ribs
  for (let i = 0; i < 8; i++) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(0.238 * s, 0.006 * s, 5, 16),
      mats.darkWood
    );
    rib.position.y = -0.22 * s;
    rib.rotation.y = (i * Math.PI) / 8;
    rib.scale.set(1, 0.86, 1);
    swing.add(rib);
  }

  // Top & bottom ornate gold collars
  const topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105 * s, 0.12 * s, 0.055 * s, 12),
    mats.gold
  );
  topCap.position.y = -0.02 * s;
  swing.add(topCap);

  const botCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115 * s, 0.095 * s, 0.055 * s, 12),
    mats.gold
  );
  botCap.position.y = -0.42 * s;
  swing.add(botCap);

  // Red bead & gold silk tassel
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028 * s, 8, 8), mats.redLacquer);
  bead.position.y = -0.47 * s;
  swing.add(bead);

  const tassel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014 * s, 0.032 * s, 0.24 * s, 8),
    mats.goldBrocade
  );
  tassel.position.y = -0.6 * s;
  swing.add(tassel);

  swayList.push({
    object: swing,
    baseRotX: 0,
    baseRotZ: 0,
    amp: 0.035,
    speed: 1.4 + Math.random() * 0.6,
    phase: Math.random() * Math.PI * 2,
    extraEnergy: 0,
  });

  let lightNode: DynamicLightNode | undefined;
  if (opts.withLight) {
    // Caller should update lightNode.position after placing root in world, or use attachLanternLight helper
    lightNode = lighting.addLightNode(
      new THREE.Vector3(),
      0xff5c26,
      opts.lightIntensity ?? 4.8,
      opts.lightDistance ?? 13,
      opts.lightPriority ?? 1,
      0.08,
      true
    );
    root.userData.lightNode = lightNode;
    root.userData.lightLocalOffset = new THREE.Vector3(0, -0.46 * s, 0);
  }

  if (opts.interactive) {
    const label = opts.label ?? '紅燈籠';
    interactions.register({
      kind: 'light',
      hitMeshes: [body, topCap, botCap],
      promptIdle: `點亮${label}`,
      promptActive: `熄滅${label}`,
      isActive: true,
      initialActive: true,
      maxDistance: 2.9,
      onUpdate: (t) => {
        silkMat.emissiveIntensity = 0.08 + t * 1.47;
        if (lightNode) {
          lightNode.enabled = t > 0.1;
          lightNode.baseIntensity = (opts.lightIntensity ?? 4.6) * t;
        }
      },
    });
  }

  return { group: root, lightNode };
}

/**
 * Ornate Hexagonal Palace Lantern (宮燈) with carved timber ribs, miniature eaves & painted silk.
 */
export function createPalaceLantern(
  mats: MaterialLibrary,
  lighting: LightingSystem,
  interactions: InteractionSystem,
  swayList: SwayItem[],
  opts: LanternOptions = {}
): { group: THREE.Group; lightNode?: DynamicLightNode } {
  const s = opts.scale ?? 1;
  const root = new THREE.Group();

  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01 * s, 0.01 * s, 0.25 * s, 6),
    mats.gold
  );
  cord.position.y = -0.125 * s;
  root.add(cord);

  const swing = new THREE.Group();
  swing.position.y = -0.25 * s;
  root.add(swing);

  const silkMat = opts.interactive ? mats.palaceSilkLit.clone() : mats.palaceSilkLit;

  // Hexagonal upper mini-roof cap
  const topRoof = new THREE.Mesh(new THREE.ConeGeometry(0.28 * s, 0.15 * s, 6), mats.redWood);
  topRoof.position.y = -0.08 * s;
  swing.add(topRoof);

  // Translucent glowing hexagonal silk chamber
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21 * s, 0.17 * s, 0.42 * s, 6),
    silkMat
  );
  core.position.y = -0.35 * s;
  swing.add(core);

  // 6 carved red-wood corner posts with upturned mini-eave tips
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014 * s, 0.014 * s, 0.46 * s, 6),
      mats.redWood
    );
    pillar.position.set(Math.cos(a) * 0.205 * s, -0.35 * s, Math.sin(a) * 0.205 * s);
    swing.add(pillar);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.022 * s, 6, 6), mats.gold);
    tip.position.set(Math.cos(a) * 0.275 * s, -0.14 * s, Math.sin(a) * 0.275 * s);
    swing.add(tip);
  }

  // Bottom carved wooden lotus base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21 * s, 0.13 * s, 0.07 * s, 6),
    mats.redWood
  );
  base.position.y = -0.58 * s;
  swing.add(base);

  // Tassel
  const tassel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018 * s, 0.036 * s, 0.28 * s, 8),
    mats.redSilk
  );
  tassel.position.y = -0.75 * s;
  swing.add(tassel);

  swayList.push({
    object: swing,
    baseRotX: 0,
    baseRotZ: 0,
    amp: 0.028,
    speed: 1.2 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    extraEnergy: 0,
  });

  let lightNode: DynamicLightNode | undefined;
  if (opts.withLight) {
    lightNode = lighting.addLightNode(
      new THREE.Vector3(),
      0xff983c,
      opts.lightIntensity ?? 5.4,
      opts.lightDistance ?? 14,
      opts.lightPriority ?? 2,
      0.06,
      true
    );
    root.userData.lightNode = lightNode;
    root.userData.lightLocalOffset = new THREE.Vector3(0, -0.6 * s, 0);
  }

  if (opts.interactive) {
    const label = opts.label ?? '雕花宮燈';
    interactions.register({
      kind: 'light',
      hitMeshes: [core, topRoof, base],
      promptIdle: `點亮${label}`,
      promptActive: `熄滅${label}`,
      isActive: true,
      initialActive: true,
      maxDistance: 3.0,
      onUpdate: (t) => {
        silkMat.emissiveIntensity = 0.06 + t * 1.4;
        if (lightNode) {
          lightNode.enabled = t > 0.1;
          lightNode.baseIntensity = (opts.lightIntensity ?? 5.4) * t;
        }
      },
    });
  }

  return { group: root, lightNode };
}

/**
 * Traditional Festive Fish-Shaped Lantern (年年有餘 · 魚燈)
 */
export function createFishLantern(
  mats: MaterialLibrary,
  swayList: SwayItem[],
  scale = 1
): THREE.Group {
  const root = new THREE.Group();
  const swing = new THREE.Group();
  root.add(swing);

  // Flowing fish body
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.24 * scale, 14, 12),
    mats.lanternSilkLit
  );
  body.scale.set(1.75, 0.92, 0.52);
  swing.add(body);

  // Tail fin
  const tailGeo = new THREE.ConeGeometry(0.22 * scale, 0.34 * scale, 4);
  tailGeo.rotateZ(Math.PI / 2);
  const tail = new THREE.Mesh(tailGeo, mats.palaceSilkLit);
  tail.scale.set(1, 1.15, 0.22);
  tail.position.x = -0.46 * scale;
  swing.add(tail);

  // Dorsal & ventral golden fins
  const fin = new THREE.Mesh(
    new THREE.ConeGeometry(0.11 * scale, 0.22 * scale, 4),
    mats.gold
  );
  fin.scale.set(1.6, 1, 0.25);
  fin.position.set(0.04 * scale, 0.24 * scale, 0);
  fin.rotation.z = -0.3;
  swing.add(fin);

  // Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x160d0a });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03 * scale, 8, 8), eyeMat);
    eye.position.set(0.3 * scale, 0.05 * scale, side * 0.1 * scale);
    swing.add(eye);
  }

  // Hanging cord
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008 * scale, 0.008 * scale, 0.36 * scale, 6),
    mats.gold
  );
  cord.position.y = 0.32 * scale;
  swing.add(cord);

  swayList.push({
    object: swing,
    baseRotX: 0,
    baseRotZ: 0,
    amp: 0.05,
    speed: 1.5,
    phase: Math.random() * Math.PI * 2,
    extraEnergy: 0,
  });

  return root;
}

/**
 * Sync all embedded lightNode world positions after parent groups have been positioned & rotated.
 */
export function syncLanternLights(root: THREE.Object3D): void {
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    if (obj.userData.lightNode) {
      const node = obj.userData.lightNode as DynamicLightNode;
      const offset = (obj.userData.lightLocalOffset as THREE.Vector3) ?? new THREE.Vector3();
      const wp = offset.clone().applyMatrix4(obj.matrixWorld);
      node.position.copy(wp);
    }
  });
}

/**
 * Wooden Street / Courtyard Lantern Post (木製街燈架) holding a palace lantern.
 */
export function createLanternPost(
  mats: MaterialLibrary,
  lighting: LightingSystem,
  interactions: InteractionSystem,
  swayList: SwayItem[],
  height = 3.55,
  withLight = true
): THREE.Group {
  const g = new THREE.Group();

  // Carved stone plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.46), mats.carvedStone);
  plinth.position.y = 0.21;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Dark lacquered timber post
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, height, 0.16), mats.darkWood);
  post.position.y = height * 0.5 + 0.3;
  post.castShadow = true;
  g.add(post);

  // Miniature tiled rain cap on top of post
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.24, 4), mats.roofTiles);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = height + 0.38;
  g.add(cap);

  // Cantilevered wooden bracket arm
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.92), mats.redWood);
  arm.position.set(0, height + 0.08, 0.42);
  g.add(arm);

  // Diagonal brace
  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.56), mats.redWood);
  brace.position.set(0, height - 0.14, 0.24);
  brace.rotation.x = -Math.PI / 4;
  g.add(brace);

  // Hanging Palace Lantern
  const { group: lantern } = createPalaceLantern(mats, lighting, interactions, swayList, {
    scale: 1.05,
    withLight,
    lightIntensity: 5.8,
    lightDistance: 15,
    lightPriority: 2,
    interactive: false,
  });
  lantern.position.set(0, height + 0.05, 0.78);
  g.add(lantern);

  return g;
}

/**
 * Festive Catenary String of Round Red Lanterns hung across streets or eaves.
 */
export function createLanternString(
  start: THREE.Vector3,
  end: THREE.Vector3,
  count: number,
  sag: number,
  mats: MaterialLibrary,
  lighting: LightingSystem,
  interactions: InteractionSystem,
  swayList: SwayItem[],
  lightMiddle = true
): THREE.Group {
  const group = new THREE.Group();
  const points: THREE.Vector3[] = [];
  const segs = 16;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    p.y -= Math.sin(t * Math.PI) * sag;
    points.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const rope = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 18, 0.015, 5, false),
    mats.redWood
  );
  group.add(rope);

  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    const p = curve.getPoint(t);
    const isMid = lightMiddle && i === Math.ceil(count / 2);
    const { group: lan } = createRoundLantern(mats, lighting, interactions, swayList, {
      scale: 0.78,
      withLight: isMid,
      lightIntensity: 4.5,
      lightDistance: 13,
      lightPriority: 1,
    });
    lan.position.copy(p);
    group.add(lan);
  }
  return group;
}

/**
 * Authentic Spring Festival Couplets + Horizontal Scroll (春聯 + 橫批) mounted around a doorway.
 */
export function createCoupletSet(
  rightLine: string,
  leftLine: string,
  topBanner: string,
  doorWidth: number,
  doorHeight: number,
  interactions?: InteractionSystem
): THREE.Group {
  const g = new THREE.Group();
  const stripW = 0.24;
  const stripH = Math.min(1.85, doorHeight - 0.35);

  const rightMat = new THREE.MeshStandardMaterial({
    map: createCoupletTexture(rightLine),
    roughness: 0.78,
  });
  const leftMat = new THREE.MeshStandardMaterial({
    map: createCoupletTexture(leftLine),
    roughness: 0.78,
  });
  const topMat = new THREE.MeshStandardMaterial({
    map: createHorizontalBannerTexture(topBanner),
    roughness: 0.78,
  });

  const rightMesh = new THREE.Mesh(new THREE.PlaneGeometry(stripW, stripH), rightMat);
  rightMesh.position.set(doorWidth * 0.5 + 0.22, doorHeight * 0.52, 0.02);
  g.add(rightMesh);

  const leftMesh = new THREE.Mesh(new THREE.PlaneGeometry(stripW, stripH), leftMat);
  leftMesh.position.set(-(doorWidth * 0.5 + 0.22), doorHeight * 0.52, 0.02);
  g.add(leftMesh);

  const topMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.26), topMat);
  topMesh.position.set(0, doorHeight + 0.24, 0.02);
  g.add(topMesh);

  if (interactions) {
    interactions.register({
      kind: 'read',
      hitMeshes: [rightMesh, leftMesh, topMesh],
      promptIdle: `賞讀春聯「${topBanner}」`,
      isActive: false,
      maxDistance: 3.1,
      info: {
        title: `春聯 · ${topBanner}`,
        subtitle: '傳統歲朝揮春',
        description: `上聯：${rightLine}\n下聯：${leftLine}\n橫批：${topBanner}`,
      },
    });
  }

  return g;
}

/**
 * Inverted 「福」 Diamond Poster (倒福)
 */
export function createFuDiamond(mats: MaterialLibrary, size = 0.42, inverted = true): THREE.Mesh {
  const mat = new THREE.MeshStandardMaterial({
    map: inverted ? mats.textures.fuDiamondInverted : mats.textures.fuDiamond,
    roughness: 0.76,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  m.rotation.z = Math.PI / 4;
  return m;
}

/**
 * Traditional Chinese Knot (中國結)
 */
export function createChineseKnot(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.16 * scale, 0.16 * scale, 0.03 * scale), mats.redSilk);
  core.rotation.z = Math.PI / 4;
  g.add(core);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11 * scale, 0.015 * scale, 6, 12), mats.redSilk);
  g.add(ring);

  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028 * scale, 8, 8), mats.gold);
  bead.position.y = -0.14 * scale;
  g.add(bead);

  const tassel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012 * scale, 0.028 * scale, 0.26 * scale, 8),
    mats.redSilk
  );
  tassel.position.y = -0.28 * scale;
  g.add(tassel);

  return g;
}

/**
 * Carved Wooden Plaque (匾額) with readable calligraphy
 */
export function createBuildingPlaque(
  title: string,
  subtitle: string | undefined,
  width: number,
  height: number,
  mats: MaterialLibrary,
  interactions?: InteractionSystem,
  bgColor = '#1c120d',
  description?: string
): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, height + 0.12, 0.1), mats.darkWood);
  frame.castShadow = true;
  g.add(frame);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({
      map: createPlaqueTexture(title, bgColor, '#f0c457', subtitle),
      roughness: 0.42,
      metalness: 0.18,
    })
  );
  face.position.z = 0.055;
  g.add(face);

  if (interactions) {
    interactions.register({
      kind: 'read',
      hitMeshes: [frame, face],
      promptIdle: `觀覽匾額「${title}」`,
      isActive: false,
      maxDistance: 4.0,
      info: {
        title: `匾額 · ${title}`,
        subtitle: subtitle ?? '古鎮堂號',
        description: description ?? `黑漆描金木匾，題字「${title}」，筆勢端莊渾厚，懸於飛簷門楣之上。`,
      },
    });
  }

  return g;
}

/**
 * Hanging Cloth Shop Flag / Wine Pennant (酒旗 / 商鋪布幡)
 */
export function createShopFlag(
  text: string,
  mats: MaterialLibrary,
  swayList: SwayItem[],
  bg = '#a51c1a'
): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 6), mats.darkWood);
  pole.rotation.z = Math.PI / 2;
  pole.position.x = 0.45;
  g.add(pole);

  const clothPivot = new THREE.Group();
  clothPivot.position.set(0.55, 0, 0);
  g.add(clothPivot);

  const flagMat = new THREE.MeshStandardMaterial({
    map: createBannerFlagTexture(text, bg),
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.12), flagMat);
  flag.position.y = -0.58;
  clothPivot.add(flag);

  swayList.push({
    object: clothPivot,
    baseRotX: 0,
    baseRotZ: 0,
    amp: 0.055,
    speed: 1.8 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    extraEnergy: 0,
  });

  return g;
}

/**
 * Indoor Traditional Hanging Scroll Painting (掛軸)
 */
export function createWallScroll(
  kind: 'plum' | 'landscape' | 'calligraphy',
  caption: string,
  mats: MaterialLibrary,
  interactions?: InteractionSystem,
  desc?: string
): THREE.Group {
  const g = new THREE.Group();
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 1.32),
    new THREE.MeshStandardMaterial({
      map: createScrollPaintingTexture(kind, caption),
      roughness: 0.84,
    })
  );
  g.add(paper);

  // Wooden scroll rollers top & bottom
  const topRod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.76, 8), mats.darkWood);
  topRod.rotation.z = Math.PI / 2;
  topRod.position.y = 0.67;
  g.add(topRod);

  const botRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.78, 8), mats.darkWood);
  botRod.rotation.z = Math.PI / 2;
  botRod.position.y = -0.67;
  g.add(botRod);

  if (interactions) {
    interactions.register({
      kind: 'read',
      hitMeshes: [paper],
      promptIdle: `賞畫「${caption}」`,
      isActive: false,
      maxDistance: 3.0,
      info: {
        title: caption,
        subtitle: kind === 'plum' ? '歲寒紅梅水墨軸' : kind === 'landscape' ? '江南雪霽山水軸' : '新春書法中堂',
        description: desc ?? `宣紙裝裱掛軸，墨韻雅致，為冬夜古室平添書香年味。`,
      },
    });
  }

  return g;
}

/**
 * Interactive Hanging Bronze Wind Chime (簷下銅鈴風鈴)
 */
export function createWindChime(
  mats: MaterialLibrary,
  interactions: InteractionSystem,
  swayList: SwayItem[]
): THREE.Group {
  const root = new THREE.Group();
  const swing = new THREE.Group();
  root.add(swing);

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.25, 6), mats.redSilk);
  cord.position.y = -0.125;
  swing.add(cord);

  const dome = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.14, 10), mats.brass);
  dome.position.y = -0.28;
  swing.add(dome);

  // 4 bronze chime tubes around center
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.22 + (i % 2) * 0.05, 6),
      mats.brass
    );
    tube.position.set(Math.cos(a) * 0.05, -0.44, Math.sin(a) * 0.05);
    swing.add(tube);
  }

  // Red paper wind-catcher strip
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.24), mats.paperRed);
  tag.position.y = -0.68;
  swing.add(tag);

  const sway: SwayItem = {
    object: swing,
    baseRotX: 0,
    baseRotZ: 0,
    amp: 0.04,
    speed: 2.3,
    phase: Math.random() * Math.PI * 2,
    extraEnergy: 0,
  };
  swayList.push(sway);

  interactions.register({
    kind: 'chime',
    hitMeshes: [dome, tag],
    promptIdle: '撥動簷下風鈴',
    isActive: false,
    maxDistance: 2.8,
    onTrigger: () => {
      sway.extraEnergy = 0.28;
    },
  });

  return root;
}

/* ============================================================================
 * AUTHENTIC NEW YEAR GOODS (傳統年貨 & 節慶擺設)
 * ==========================================================================*/

/** Single candied hawthorn skewer (冰糖葫蘆) */
export function createTanghuluStick(
  mats: MaterialLibrary,
  interactions?: InteractionSystem
): THREE.Group {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.44, 6), mats.warmWood);
  stick.position.y = 0.22;
  g.add(stick);

  for (let i = 0; i < 5; i++) {
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), mats.hawthornGlaze);
    berry.position.y = 0.18 + i * 0.054;
    g.add(berry);
  }

  if (interactions) {
    interactions.register({
      kind: 'inspect',
      hitMeshes: [g],
      promptIdle: '近觀 · 冰糖葫蘆',
      isActive: false,
      maxDistance: 2.5,
      inspectRoot: g,
      info: {
        title: '冰糖葫蘆',
        subtitle: '歲朝街頭甜果',
        description: '紅潤山楂串於竹籤，外裹晶瑩冰糖脆殼，酸甜清冽，是冬日春節街市不可或缺的年味。',
      },
    });
  }
  return g;
}

/** Straw-wrapped Tanghulu Display Stand (糖葫蘆草靶) */
export function createTanghuluStand(
  mats: MaterialLibrary,
  interactions: InteractionSystem
): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.35, 8), mats.darkWood);
  pole.position.y = 0.675;
  pole.castShadow = true;
  g.add(pole);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.1, 10), mats.darkWood);
  base.position.y = 0.05;
  g.add(base);

  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.56, 12),
    new THREE.MeshStandardMaterial({ color: 0xb99658, roughness: 0.92 })
  );
  straw.position.y = 1.18;
  g.add(straw);

  // Ring of Tanghulu sticks radiating out (first one is inspectable!)
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    const stick = createTanghuluStick(mats, i === 0 ? interactions : undefined);
    stick.position.set(Math.cos(a) * 0.14, 1.24 + (i % 2) * 0.12, Math.sin(a) * 0.14);
    stick.rotation.z = -Math.cos(a) * 0.45;
    stick.rotation.x = Math.sin(a) * 0.45;
    g.add(stick);
  }
  return g;
}

/** Kumquat Bonsai Tree in Blue-and-White Porcelain Pot (大吉大利 · 金桔盆栽) */
export function createKumquatPot(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  // Porcelain pot
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.15 * scale, 0.28 * scale, 12),
    mats.porcelainBlue
  );
  pot.position.y = 0.14 * scale;
  pot.castShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.22 * scale, 0.02 * scale, 6, 14),
    mats.porcelainWhite
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.28 * scale;
  g.add(rim);

  // Trunk & foliage crown
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026 * scale, 0.04 * scale, 0.42 * scale, 7),
    mats.bark
  );
  trunk.position.y = 0.44 * scale;
  g.add(trunk);

  const leavesPos = [
    [0, 0.72, 0, 0.26],
    [-0.14, 0.64, 0.1, 0.18],
    [0.15, 0.66, -0.08, 0.19],
    [0.06, 0.84, 0.05, 0.17],
  ];
  for (const [lx, ly, lz, r] of leavesPos) {
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), mats.foliageDark);
    foliage.position.set(lx * scale, ly * scale, lz * scale);
    g.add(foliage);
  }

  // Bright golden kumquats dotting the foliage + tiny red blessing ribbons
  for (let i = 0; i < 11; i++) {
    const a = i * 1.9;
    const rr = (0.17 + (i % 3) * 0.05) * scale;
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.032 * scale, 8, 8), mats.tangerine);
    fruit.position.set(
      Math.cos(a) * rr,
      (0.58 + (i % 4) * 0.085) * scale,
      Math.sin(a) * rr
    );
    g.add(fruit);
  }

  // Tiny lucky red envelope hanging on a branch
  const env = new THREE.Mesh(new THREE.BoxGeometry(0.05 * scale, 0.08 * scale, 0.01 * scale), mats.paperRed);
  env.position.set(0.2 * scale, 0.6 * scale, 0.12 * scale);
  g.add(env);

  return g;
}

/** Stacked New Year Rice Cakes & Pastries on Lacquer Tray (年糕糕點盤) */
export function createNewYearCakeTray(
  mats: MaterialLibrary,
  interactions?: InteractionSystem
): THREE.Group {
  const g = new THREE.Group();
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.035, 16), mats.redLacquer);
  tray.position.y = 0.018;
  g.add(tray);

  // Stacked glutinous rice cakes (年糕)
  for (let i = 0; i < 3; i++) {
    const cake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11 - i * 0.012, 0.115 - i * 0.012, 0.038, 14),
      mats.riceCake
    );
    cake.position.set(-0.04, 0.055 + i * 0.04, 0);
    g.add(cake);
  }
  // Red jujube date on top
  const date = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), mats.hawthornGlaze);
  date.position.set(-0.04, 0.17, 0);
  g.add(date);

  // Golden moon-shaped pastries beside it
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.042, 0.032, 10), mats.pastry);
    p.position.set(0.09, 0.05, -0.06 + i * 0.065);
    g.add(p);
  }

  if (interactions) {
    interactions.register({
      kind: 'inspect',
      hitMeshes: [g],
      promptIdle: '近觀 · 桂花年糕與歲朝茶點',
      isActive: false,
      maxDistance: 2.4,
      inspectRoot: g,
      info: {
        title: '桂花年糕與傳統糕點',
        subtitle: '年年高升',
        description: '朱漆圓盤盛放手工蒸製黃白年糕，點綴紅棗，寓意「年年高升、歲歲甘甜」。',
      },
    });
  }
  return g;
}

/** Red Silk New Year Gift Box (朱紅年節禮盒) */
export function createRedGiftBox(
  mats: MaterialLibrary,
  interactions?: InteractionSystem,
  size = 0.26
): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.62, size), mats.redLacquer);
  box.position.y = size * 0.31;
  box.castShadow = true;
  g.add(box);

  // Gold ribbon cross bands
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(size + 0.01, size * 0.64, size * 0.14), mats.gold);
  r1.position.y = size * 0.31;
  g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.14, size * 0.64, size + 0.01), mats.gold);
  r2.position.y = size * 0.31;
  g.add(r2);

  if (interactions) {
    interactions.register({
      kind: 'inspect',
      hitMeshes: [g],
      promptIdle: '近觀 · 錦緞年節禮盒',
      isActive: false,
      maxDistance: 2.4,
      inspectRoot: g,
      info: {
        title: '朱漆錦緞年禮盒',
        subtitle: '賀歲伴手佳禮',
        description: '外覆描金雲紋朱漆，束以金絲綬帶，內盛蜜餞茶葉與細點，乃春節拜年賀歲之禮。',
      },
    });
  }
  return g;
}

/** Woven Basket filled with Tangerines (滿籃大桔) */
export function createTangerineBasket(
  mats: MaterialLibrary,
  interactions?: InteractionSystem
): THREE.Group {
  const g = new THREE.Group();
  const basket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.16, 0.16, 12),
    mats.warmWood
  );
  basket.position.y = 0.08;
  g.add(basket);

  const offsets = [
    [0, 0.16, 0],
    [0.08, 0.15, 0.05],
    [-0.08, 0.15, 0.06],
    [0.05, 0.15, -0.08],
    [-0.07, 0.15, -0.06],
    [0.01, 0.22, 0.01],
  ];
  for (const [ox, oy, oz] of offsets) {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), mats.tangerine);
    o.scale.set(1.05, 0.85, 1.05);
    o.position.set(ox, oy, oz);
    g.add(o);
  }

  if (interactions) {
    interactions.register({
      kind: 'inspect',
      hitMeshes: [g],
      promptIdle: '近觀 · 歲朝金橘籃',
      isActive: false,
      maxDistance: 2.4,
      inspectRoot: g,
      info: {
        title: '竹籃金橘',
        subtitle: '大吉大利',
        description: '「橘」與「吉」諧音，江南人家每逢除夕必於廳堂案頭擺放滿籃鮮橘，祈願新春吉祥。',
      },
    });
  }
  return g;
}

/** Stack of Red Envelopes (壓歲紅包) */
export function createRedEnvelopes(
  mats: MaterialLibrary,
  interactions?: InteractionSystem
): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const env = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.01, 0.18), mats.paperRed);
    env.position.y = 0.005 + i * 0.011;
    env.rotation.y = (i - 1.5) * 0.14;
    g.add(env);

    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 8), mats.gold);
    seal.position.set(0, 0.007 + i * 0.011, 0);
    g.add(seal);
  }

  if (interactions) {
    interactions.register({
      kind: 'inspect',
      hitMeshes: [g],
      promptIdle: '近觀 · 燙金壓歲紅包',
      isActive: false,
      maxDistance: 2.3,
      inspectRoot: g,
      info: {
        title: '燙金紅包 · 壓歲錢封',
        subtitle: '歲歲平安',
        description: '大紅灑金箋紙摺製，正中燙金紋飾，用以盛放壓歲銅錢，寄託長輩平安吉祥之祝願。',
      },
    });
  }
  return g;
}

/** Blue-and-White Porcelain Teapot & Cups (青花茶具) */
export function createTeaSet(
  mats: MaterialLibrary,
  interactions?: InteractionSystem
): THREE.Group {
  const g = new THREE.Group();
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.024, 0.28), mats.darkWood);
  tray.position.y = 0.012;
  g.add(tray);

  const pot = new THREE.Group();
  pot.position.set(-0.07, 0.025, 0);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mats.porcelainWhite);
  body.position.y = 0.07;
  pot.add(body);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 6, 14), mats.porcelainBlue);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.075;
  pot.add(band);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), mats.porcelainBlue);
  lid.position.y = 0.145;
  pot.add(lid);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.018, 0.08, 8), mats.porcelainWhite);
  spout.position.set(0.075, 0.085, 0);
  spout.rotation.z = -0.8;
  pot.add(spout);
  g.add(pot);

  // Two porcelain teacups
  for (const cz of [-0.06, 0.06]) {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.022, 0.048, 10),
      mats.porcelainWhite
    );
    cup.position.set(0.1, 0.048, cz);
    g.add(cup);
  }

  if (interactions) {
    interactions.register({
      kind: 'inspect',
      hitMeshes: [pot],
      promptIdle: '近觀 · 青花瓷茶壺',
      isActive: false,
      maxDistance: 2.4,
      inspectRoot: pot,
      info: {
        title: '景德鎮青花瓷茶壺',
        subtitle: '圍爐品茗',
        description: '白釉泛青，纏枝花紋雅致。冬夜古鎮茶樓溫壺沏茶，滿室清香暖意融融。',
      },
    });
  }
  return g;
}

/** Terracotta New Year Wine Jar (屠蘇酒罈) */
export function createWineJar(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22 * scale, 12, 10), mats.terracotta);
  body.scale.set(1, 1.25, 1);
  body.position.y = 0.26 * scale;
  body.castShadow = true;
  g.add(body);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095 * scale, 0.11 * scale, 0.1 * scale, 10),
    mats.terracotta
  );
  neck.position.y = 0.53 * scale;
  g.add(neck);

  // Red cloth cover tied over mouth
  const cover = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105 * scale, 0.125 * scale, 0.09 * scale, 10),
    mats.redSilk
  );
  cover.position.y = 0.56 * scale;
  g.add(cover);

  // Red diamond label on jar front
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.14 * scale, 0.14 * scale), mats.paperRed);
  label.position.set(0, 0.28 * scale, 0.218 * scale);
  label.rotation.z = Math.PI / 4;
  g.add(label);

  return g;
}
