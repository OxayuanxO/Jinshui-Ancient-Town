import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { InteractionSystem } from './interaction';
import { LightingSystem } from './lighting';
import { createScrollPaintingTexture } from './textures';

/** Helper to compute world position & yaw for a seat placed inside a parent building/group */
export function registerSeat(
  interactions: InteractionSystem,
  hitMeshes: THREE.Object3D[],
  seatObj: THREE.Object3D,
  label: string,
  seatHeightOffset = 0.48
): void {
  // Compute world position lazily on first trigger or via updateMatrixWorld after building is placed
  const item = interactions.register({
    kind: 'seat',
    hitMeshes,
    promptIdle: `坐下歇息 · ${label}`,
    isActive: false,
    maxDistance: 2.3,
    seatPos: new THREE.Vector3(),
    seatLookYaw: 0,
  });
  seatObj.userData.seatInteractable = item;
  seatObj.userData.seatHeightOffset = seatHeightOffset;
}

/** Sync all seat world coordinates & facing yaw after building transforms are finalized */
export function syncSeats(root: THREE.Object3D): void {
  root.updateMatrixWorld(true);
  const wp = new THREE.Vector3();
  const wq = new THREE.Quaternion();
  const forward = new THREE.Vector3();
  root.traverse((obj) => {
    if (obj.userData.seatInteractable) {
      const item = obj.userData.seatInteractable;
      obj.getWorldPosition(wp);
      obj.getWorldQuaternion(wq);
      forward.set(0, 0, 1).applyQuaternion(wq);
      const yaw = Math.atan2(-forward.x, -forward.z);
      item.seatPos.set(wp.x, wp.y + (obj.userData.seatHeightOffset ?? 0.48), wp.z);
      item.seatLookYaw = yaw;
    }
  });
}

/** Traditional Square Eight-Immortals Table (八仙桌) */
export function createBaxianTable(mats: MaterialLibrary, size = 1.15, height = 0.82): THREE.Group {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(size, 0.06, size), mats.darkWood);
  top.position.y = height - 0.03;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Carved apron skirt (束腰牙條)
  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(size - 0.14, 0.09, size - 0.14),
    mats.redWood
  );
  apron.position.y = height - 0.1;
  g.add(apron);

  const legOff = size * 0.5 - 0.09;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.075, height - 0.06, 0.075),
        mats.darkWood
      );
      leg.position.set(sx * legOff, (height - 0.06) * 0.5, sz * legOff);
      leg.castShadow = true;
      g.add(leg);
    }
  }
  return g;
}

/** Traditional Round Tea Table (雕花圓茶桌) */
export function createRoundTeaTable(mats: MaterialLibrary, radius = 0.62, height = 0.78): THREE.Group {
  const g = new THREE.Group();
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.96, 0.055, 18),
    mats.darkWood
  );
  top.position.y = height - 0.028;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.86, 0.025, 6, 18),
    mats.redWood
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height - 0.08;
  g.add(rim);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.03, height - 0.05, 8),
      mats.darkWood
    );
    leg.position.set(Math.cos(a) * (radius * 0.65), (height - 0.05) * 0.5, Math.sin(a) * (radius * 0.65));
    leg.castShadow = true;
    g.add(leg);
  }
  return g;
}

/** Traditional Ming-Qing Taishi Armchair (太師椅 — Sittable!) */
export function createTaishiChair(
  mats: MaterialLibrary,
  interactions: InteractionSystem,
  label = '太師椅'
): THREE.Group {
  const g = new THREE.Group();
  // Seat cushion board
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.52), mats.darkWood);
  seat.position.y = 0.48;
  seat.castShadow = true;
  g.add(seat);

  // Red brocade seat pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.42), mats.redSilk);
  pad.position.y = 0.515;
  g.add(pad);

  // Legs
  for (const sx of [-0.23, 0.23]) {
    for (const sz of [-0.21, 0.21]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.05), mats.darkWood);
      leg.position.set(sx, 0.24, sz);
      g.add(leg);
    }
  }

  // Tall carved backrest (faces +Z)
  const backPostL = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.62, 0.048), mats.darkWood);
  backPostL.position.set(-0.23, 0.79, -0.22);
  g.add(backPostL);
  const backPostR = backPostL.clone();
  backPostR.position.x = 0.23;
  g.add(backPostR);

  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.075, 0.06), mats.darkWood);
  crest.position.set(0, 1.09, -0.22);
  g.add(crest);

  const splat = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.028), mats.redWood);
  splat.position.set(0, 0.78, -0.22);
  g.add(splat);

  // Armrests
  for (const sx of [-0.24, 0.24]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.04, 0.46), mats.darkWood);
    arm.position.set(sx, 0.73, 0);
    g.add(arm);
    const armFront = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.25, 0.042), mats.darkWood);
    armFront.position.set(sx, 0.6, 0.2);
    g.add(armFront);
  }

  registerSeat(interactions, [seat, pad, splat], g, label, 0.52);
  return g;
}

/** Wooden Tea Stool (方凳 — Sittable!) */
export function createWoodenStool(
  mats: MaterialLibrary,
  interactions: InteractionSystem,
  label = '木凳'
): THREE.Group {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.045, 0.4), mats.warmWood);
  top.position.y = 0.46;
  top.castShadow = true;
  g.add(top);

  for (const sx of [-0.15, 0.15]) {
    for (const sz of [-0.15, 0.15]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.45, 0.042), mats.darkWood);
      leg.position.set(sx, 0.225, sz);
      g.add(leg);
    }
  }
  registerSeat(interactions, [top], g, label, 0.48);
  return g;
}

/** Traditional Wooden Long Bench (長條木凳 — Sittable!) */
export function createWoodenBench(
  mats: MaterialLibrary,
  interactions: InteractionSystem,
  length = 1.45,
  label = '長條木凳'
): THREE.Group {
  const g = new THREE.Group();
  const plank = new THREE.Mesh(new THREE.BoxGeometry(length, 0.055, 0.36), mats.warmWood);
  plank.position.y = 0.46;
  plank.castShadow = true;
  plank.receiveShadow = true;
  g.add(plank);

  for (const sx of [-length * 0.38, length * 0.38]) {
    const legA = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.45, 0.3), mats.darkWood);
    legA.position.set(sx, 0.225, 0);
    g.add(legA);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(length * 0.78, 0.04, 0.04), mats.darkWood);
  rail.position.y = 0.16;
  g.add(rail);

  registerSeat(interactions, [plank], g, label, 0.48);
  return g;
}

/**
 * Traditional Desk or Shop Counter with REAL Interactive Pull-Out Drawers (帶抽屜書案/櫃檯)
 */
export function createDeskWithDrawers(
  mats: MaterialLibrary,
  interactions: InteractionSystem,
  width = 1.65,
  depth = 0.74,
  height = 0.84,
  drawerCount = 2,
  label = '木抽屜'
): THREE.Group {
  const g = new THREE.Group();

  // Desktop slab
  const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.065, depth), mats.darkWood);
  top.position.y = height - 0.032;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Side & back panels
  const bodyH = height - 0.12;
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.07, bodyH, depth - 0.06), mats.darkWood);
  sideL.position.set(-width * 0.5 + 0.06, bodyH * 0.5 + 0.04, 0);
  g.add(sideL);

  const sideR = sideL.clone();
  sideR.position.x = width * 0.5 - 0.06;
  g.add(sideR);

  const back = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, bodyH, 0.05), mats.darkWood);
  back.position.set(0, bodyH * 0.5 + 0.04, -depth * 0.5 + 0.05);
  g.add(back);

  // Lower apron front panel below drawers
  const lowerFront = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.14, bodyH - 0.24, 0.05),
    mats.redWood
  );
  lowerFront.position.set(0, (bodyH - 0.24) * 0.5 + 0.04, depth * 0.5 - 0.06);
  g.add(lowerFront);

  // Interactive sliding drawers along top row
  const usableW = width - 0.2;
  const dw = usableW / drawerCount - 0.04;
  for (let i = 0; i < drawerCount; i++) {
    const dx = -usableW * 0.5 + (i + 0.5) * (usableW / drawerCount);
    const drawerGroup = new THREE.Group();
    drawerGroup.position.set(dx, height - 0.17, depth * 0.5 - 0.06);
    g.add(drawerGroup);

    // Drawer face
    const face = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.17, 0.035), mats.warmWood);
    drawerGroup.add(face);
    // Brass ring pull
    const pull = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 6, 12), mats.brass);
    pull.position.set(0, 0, 0.025);
    drawerGroup.add(pull);
    // Drawer interior tray extending backwards
    const tray = new THREE.Mesh(new THREE.BoxGeometry(dw - 0.03, 0.12, 0.42), mats.darkWood);
    tray.position.set(0, -0.02, -0.22);
    drawerGroup.add(tray);

    // Surprise items inside drawer (red envelopes & parchment scroll!)
    const env = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.18), mats.paperRed);
    env.position.set(-0.08, 0.045, -0.18);
    drawerGroup.add(env);
    const scroll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8),
      mats.paperWhite
    );
    scroll.rotation.z = Math.PI / 2;
    scroll.position.set(0.08, 0.055, -0.22);
    drawerGroup.add(scroll);

    const baseZ = drawerGroup.position.z;
    interactions.register({
      kind: 'drawer',
      hitMeshes: [face, pull, tray],
      promptIdle: `拉開${label}`,
      promptActive: `推回${label}`,
      isActive: false,
      maxDistance: 2.4,
      onUpdate: (t) => {
        drawerGroup.position.z = baseZ + t * 0.34;
      },
    });
  }

  return g;
}

/**
 * Interactive Traditional Wooden Wardrobe / Cabinet (雙開雕花木櫃)
 */
export function createInteractiveCabinet(
  mats: MaterialLibrary,
  interactions: InteractionSystem,
  width = 1.28,
  height = 1.92,
  depth = 0.56,
  label = '雕花木櫃'
): THREE.Group {
  const g = new THREE.Group();

  // Cabinet shell (back, left, right, top, bottom, internal shelves)
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.05), mats.darkWood);
  back.position.set(0, height * 0.5, -depth * 0.5 + 0.025);
  back.castShadow = true;
  g.add(back);

  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.055, height, depth), mats.darkWood);
  sideL.position.set(-width * 0.5 + 0.028, height * 0.5, 0);
  g.add(sideL);
  const sideR = sideL.clone();
  sideR.position.x = width * 0.5 - 0.028;
  g.add(sideR);

  const top = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.07, depth + 0.06), mats.darkWood);
  top.position.set(0, height + 0.02, 0);
  g.add(top);

  const bottom = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, depth), mats.darkWood);
  bottom.position.set(0, 0.08, 0);
  g.add(bottom);

  // Interior shelves with visible folded red silk & porcelain jars
  for (let s = 1; s <= 2; s++) {
    const sy = (height / 3) * s;
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.12, 0.035, depth - 0.08),
      mats.warmWood
    );
    shelf.position.set(0, sy, -0.02);
    g.add(shelf);

    // Folded festive brocade cloth & porcelain tea caddy inside
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.26), mats.redSilk);
    cloth.position.set(-0.22, sy + 0.065, -0.02);
    g.add(cloth);
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 0.18, 10),
      mats.porcelainBlue
    );
    jar.position.set(0.24, sy + 0.11, -0.02);
    g.add(jar);
  }

  // Two hinged doors
  const doorW = (width - 0.12) * 0.5;
  const doorH = height - 0.14;

  const leftPivot = new THREE.Group();
  leftPivot.position.set(-width * 0.5 + 0.06, 0.12, depth * 0.5 - 0.02);
  g.add(leftPivot);
  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.01, doorH, 0.038), mats.redWood);
  leftDoor.position.set(doorW * 0.5, doorH * 0.5, 0);
  leftPivot.add(leftDoor);
  const brassL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10), mats.brass);
  brassL.rotation.x = Math.PI / 2;
  brassL.position.set(doorW - 0.06, doorH * 0.5, 0.025);
  leftPivot.add(brassL);

  const rightPivot = new THREE.Group();
  rightPivot.position.set(width * 0.5 - 0.06, 0.12, depth * 0.5 - 0.02);
  g.add(rightPivot);
  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.01, doorH, 0.038), mats.redWood);
  rightDoor.position.set(-doorW * 0.5, doorH * 0.5, 0);
  rightPivot.add(rightDoor);
  const brassR = brassL.clone();
  brassR.position.set(-(doorW - 0.06), doorH * 0.5, 0.025);
  rightPivot.add(brassR);

  interactions.register({
    kind: 'cabinet',
    hitMeshes: [leftDoor, rightDoor, brassL, brassR],
    promptIdle: `打開${label}`,
    promptActive: `關上${label}`,
    isActive: false,
    maxDistance: 2.6,
    onUpdate: (t) => {
      leftPivot.rotation.y = -t * Math.PI * 0.62;
      rightPivot.rotation.y = t * Math.PI * 0.62;
    },
  });

  return g;
}

/**
 * Interactive Traditional Lacquered Wooden Treasure / Linen Chest (朱漆木箱)
 */
export function createInteractiveChest(
  mats: MaterialLibrary,
  interactions: InteractionSystem,
  label = '朱漆樟木箱'
): THREE.Group {
  const g = new THREE.Group();
  const w = 0.88;
  const h = 0.48;
  const d = 0.52;

  // Hollow chest walls
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), mats.redWood);
  bot.position.y = 0.04;
  g.add(bot);
  const front = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), mats.redWood);
  front.position.set(0, h * 0.5 + 0.04, d * 0.5 - 0.02);
  g.add(front);
  const back = front.clone();
  back.position.z = -d * 0.5 + 0.02;
  g.add(back);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, d), mats.redWood);
  sideL.position.set(-w * 0.5 + 0.02, h * 0.5 + 0.04, 0);
  g.add(sideL);
  const sideR = sideL.clone();
  sideR.position.x = w * 0.5 - 0.02;
  g.add(sideR);

  // Brass lock plate on front
  const lockPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.015, 14), mats.brass);
  lockPlate.rotation.x = Math.PI / 2;
  lockPlate.position.set(0, h * 0.72, d * 0.5 + 0.008);
  g.add(lockPlate);

  // Inside contents: rolled silk bolts, gold box & red packets
  const silkRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 10), mats.goldBrocade);
  silkRoll.rotation.z = Math.PI / 2;
  silkRoll.position.set(-0.12, 0.22, 0);
  g.add(silkRoll);
  const redGift = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), mats.redLacquer);
  redGift.position.set(0.22, 0.16, 0.02);
  g.add(redGift);

  // Hinged lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, h + 0.04, -d * 0.5 + 0.02);
  g.add(lidPivot);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.07, d + 0.02), mats.darkWood);
  lid.position.set(0, 0.035, d * 0.5 - 0.02);
  lid.castShadow = true;
  lidPivot.add(lid);

  interactions.register({
    kind: 'chest',
    hitMeshes: [lid, front, lockPlate],
    promptIdle: `打開${label}`,
    promptActive: `合上${label}`,
    isActive: false,
    maxDistance: 2.5,
    onUpdate: (t) => {
      lidPivot.rotation.x = -t * Math.PI * 0.56;
    },
  });

  return g;
}

/**
 * Interactive Indoor Table Lamp / Red Candle Lantern (案頭宮燈 / 紅燭台)
 */
export function createTableLamp(
  mats: MaterialLibrary,
  lighting: LightingSystem,
  interactions: InteractionSystem,
  style: 'lantern' | 'candle' = 'lantern',
  initiallyOn = true,
  label = '案頭燈盞'
): THREE.Group {
  const g = new THREE.Group();
  const lightNode = lighting.addLightNode(
    new THREE.Vector3(),
    style === 'lantern' ? 0xff9a44 : 0xffaa48,
    initiallyOn ? 4.2 : 0,
    9.5,
    3,
    0.07,
    initiallyOn
  );
  g.userData.lightNode = lightNode;
  g.userData.lightLocalOffset = new THREE.Vector3(0, 0.36, 0);

  const hitTargets: THREE.Object3D[] = [];
  let emissiveMat: THREE.MeshStandardMaterial | null = null;
  let flameMesh: THREE.Mesh | null = null;

  if (style === 'lantern') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.05, 8), mats.darkWood);
    base.position.y = 0.025;
    g.add(base);

    emissiveMat = mats.palaceSilkLit.clone();
    emissiveMat.emissiveIntensity = initiallyOn ? 1.45 : 0.05;
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.28, 6), emissiveMat);
    shade.position.y = 0.2;
    g.add(shade);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.08, 6), mats.redWood);
    cap.position.y = 0.38;
    g.add(cap);
    hitTargets.push(base, shade, cap);
  } else {
    // Brass candlestick with tall festive red New Year wax candle
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.04, 12), mats.brass);
    base.position.y = 0.02;
    g.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.16, 8), mats.brass);
    stem.position.y = 0.1;
    g.add(stem);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.22, 10), mats.waxCandle);
    candle.position.y = 0.28;
    g.add(candle);
    flameMesh = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 8), mats.flameGlow);
    flameMesh.position.y = 0.42;
    flameMesh.visible = initiallyOn;
    g.add(flameMesh);
    hitTargets.push(base, candle);
  }

  interactions.register({
    kind: 'light',
    hitMeshes: hitTargets,
    promptIdle: `點亮${label}`,
    promptActive: `熄滅${label}`,
    isActive: initiallyOn,
    initialActive: initiallyOn,
    maxDistance: 2.5,
    onUpdate: (t) => {
      if (emissiveMat) emissiveMat.emissiveIntensity = 0.05 + t * 1.45;
      if (flameMesh) flameMesh.visible = t > 0.2;
      lightNode.enabled = t > 0.1;
      lightNode.baseIntensity = 4.2 * t;
    },
  });

  return g;
}

/** Traditional Ming-Qing Four-Poster Canopy Bed (架子床) */
export function createCanopyBed(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const w = 2.05;
  const d = 1.65;

  // Bed base & red silk quilt
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.48, d), mats.darkWood);
  base.position.y = 0.24;
  base.castShadow = true;
  g.add(base);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.14, d - 0.1), mats.paperWhite);
  mattress.position.y = 0.54;
  g.add(mattress);

  const quilt = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.12, d - 0.32), mats.redSilk);
  quilt.position.set(0.08, 0.63, 0.05);
  g.add(quilt);

  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.65), mats.goldBrocade);
  pillow.position.set(-w * 0.34, 0.64, 0);
  g.add(pillow);

  // 4 tall corner posts & carved wooden canopy frame
  for (const sx of [-w * 0.47, w * 0.47]) {
    for (const sz of [-d * 0.47, d * 0.47]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.25, 0.075), mats.darkWood);
      post.position.set(sx, 1.125, sz);
      g.add(post);
    }
  }
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.12, d + 0.08), mats.redWood);
  canopy.position.y = 2.24;
  g.add(canopy);

  // Back & side silk curtains
  const backCurtain = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, 1.65), mats.redSilk);
  backCurtain.position.set(0, 1.38, -d * 0.46);
  g.add(backCurtain);

  return g;
}

/** Three-Panel Painted Lacquer Folding Screen (三折山水屏風) */
export function createFoldingScreen(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const panelTex = createScrollPaintingTexture('plum', '歲寒清友');
  const panelMat = new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.72 });

  const angles = [-0.36, 0, 0.36];
  const xs = [-0.62, 0, 0.62];
  const zs = [0.12, 0, 0.12];

  for (let i = 0; i < 3; i++) {
    const p = new THREE.Group();
    p.position.set(xs[i], 0, zs[i]);
    p.rotation.y = angles[i];
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.85, 0.045), mats.darkWood);
    frame.position.y = 0.96;
    frame.castShadow = true;
    p.add(frame);

    const art = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.56), panelMat);
    art.position.set(0, 0.98, 0.026);
    p.add(art);
    const artBack = art.clone();
    artBack.position.z = -0.026;
    artBack.rotation.y = Math.PI;
    p.add(artBack);
    g.add(p);
  }
  return g;
}

/** Multi-tier Wooden Shop Display Shelf (多層實木貨架) */
export function createDisplayShelf(
  mats: MaterialLibrary,
  width = 2.2,
  height = 2.15,
  depth = 0.48
): THREE.Group {
  const g = new THREE.Group();
  for (const sx of [-width * 0.5 + 0.04, width * 0.5 - 0.04]) {
    for (const sz of [-depth * 0.5 + 0.04, depth * 0.5 - 0.04]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, height, 0.06), mats.darkWood);
      post.position.set(sx, height * 0.5, sz);
      post.castShadow = true;
      g.add(post);
    }
  }
  // 4 shelf tiers at y = 0.28, 0.86, 1.44, 2.02
  for (const sy of [0.28, 0.86, 1.44, 2.02]) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, depth), mats.warmWood);
    board.position.y = sy;
    board.receiveShadow = true;
    g.add(board);
  }
  return g;
}

/** Brass / Carved Stone Incense Burner Tripod (祭祀香爐) */
export function createIncenseBurner(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28 * scale, 0.22 * scale, 0.3 * scale, 14),
    mats.brass
  );
  bowl.position.y = 0.42 * scale;
  bowl.castShadow = true;
  g.add(bowl);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.28 * scale, 0.03 * scale, 8, 16),
    mats.brass
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.57 * scale;
  g.add(rim);

  // 3 tripod legs
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035 * scale, 0.025 * scale, 0.34 * scale, 8),
      mats.brass
    );
    leg.position.set(Math.cos(a) * 0.16 * scale, 0.17 * scale, Math.sin(a) * 0.16 * scale);
    g.add(leg);
  }

  // Incense ash bed & glowing red incense tips
  const ash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24 * scale, 0.24 * scale, 0.04 * scale, 12),
    new THREE.MeshStandardMaterial({ color: 0x6b6760, roughness: 0.96 })
  );
  ash.position.y = 0.55 * scale;
  g.add(ash);

  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff5a22 });
  for (let i = -1; i <= 1; i++) {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006 * scale, 0.006 * scale, 0.24 * scale, 6),
      mats.redWood
    );
    stick.position.set(i * 0.05 * scale, 0.66 * scale, 0);
    g.add(stick);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.012 * scale, 6, 6), emberMat);
    tip.position.set(i * 0.05 * scale, 0.78 * scale, 0);
    g.add(tip);
  }

  return g;
}

/** Porcelain Vase with Winter Red Plum Branch (青花瓶插臘梅) */
export function createPlumVase(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.12 * scale, 12, 10), mats.porcelainWhite);
  body.scale.set(1, 1.5, 1);
  body.position.y = 0.18 * scale;
  g.add(body);
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055 * scale, 0.075 * scale, 0.14 * scale, 10),
    mats.porcelainBlue
  );
  neck.position.y = 0.36 * scale;
  g.add(neck);

  // Gnarled winter branches with blossoms
  const br1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * scale, 0.014 * scale, 0.5 * scale, 6), mats.bark);
  br1.position.set(0.05 * scale, 0.62 * scale, 0);
  br1.rotation.z = -0.25;
  g.add(br1);
  const br2 = new THREE.Mesh(new THREE.CylinderGeometry(0.007 * scale, 0.012 * scale, 0.42 * scale, 6), mats.bark);
  br2.position.set(-0.07 * scale, 0.58 * scale, 0.04 * scale);
  br2.rotation.z = 0.38;
  g.add(br2);

  for (const [bx, by, bz] of [
    [0.11, 0.84, 0.01],
    [0.08, 0.72, -0.02],
    [-0.14, 0.76, 0.05],
    [-0.08, 0.64, 0.03],
    [0.02, 0.79, 0.04],
  ]) {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.032 * scale, 7, 7), mats.plumBlossom);
    fl.position.set(bx * scale, by * scale, bz * scale);
    g.add(fl);
  }
  return g;
}
