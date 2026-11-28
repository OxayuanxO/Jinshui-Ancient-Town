import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { CollisionSystem } from './collision';
import { InteractionSystem } from './interaction';
import { LightingSystem } from './lighting';
import { SwayItem } from './types';
import {
  BuildingContext,
  addSolidWall,
  addWallWithDoor,
  addWallWithWindow,
  addWoodenRailing,
  addWoodenStaircase,
  createChineseRoof,
  createSkirtEave,
  createTimberColumn,
} from './architecture';
import {
  createBuildingPlaque,
  createChineseKnot,
  createCoupletSet,
  createFishLantern,
  createKumquatPot,
  createLanternPost,
  createLanternString,
  createNewYearCakeTray,
  createPalaceLantern,
  createRedEnvelopes,
  createRedGiftBox,
  createRoundLantern,
  createShopFlag,
  createTanghuluStand,
  createTangerineBasket,
  createTeaSet,
  createWallScroll,
  createWindChime,
  createWineJar,
  syncLanternLights,
} from './festiveDecor';
import {
  createBaxianTable,
  createCanopyBed,
  createDeskWithDrawers,
  createDisplayShelf,
  createFoldingScreen,
  createIncenseBurner,
  createInteractiveCabinet,
  createInteractiveChest,
  createPlumVase,
  createRoundTeaTable,
  createTableLamp,
  createTaishiChair,
  createWoodenBench,
  createWoodenStool,
  syncSeats,
} from './furniture';

export interface WorldBuilderDeps {
  scene: THREE.Scene;
  mats: MaterialLibrary;
  collision: CollisionSystem;
  interactions: InteractionSystem;
  lighting: LightingSystem;
  swayList: SwayItem[];
  waterReflectionPoints: { pos: THREE.Vector3; color: THREE.Color }[];
}

function makeBuildingContext(
  deps: WorldBuilderDeps,
  x: number,
  y: number,
  z: number,
  rotY: number
): BuildingContext {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotY;
  deps.scene.add(group);
  return {
    group,
    origin: new THREE.Vector3(x, y, z),
    rotY,
    mats: deps.mats,
    collision: deps.collision,
    interactions: deps.interactions,
  };
}

/** Add timber ceiling beams inside a room for rich authentic overhead structure */
function addCeilingBeams(
  ctx: BuildingContext,
  width: number,
  depth: number,
  y: number,
  count = 4
): void {
  for (let i = 0; i < count; i++) {
    const x = -width * 0.42 + (i / Math.max(1, count - 1)) * width * 0.84;
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.22, depth - 0.2),
      ctx.mats.darkWood
    );
    beam.position.set(x, y, 0);
    ctx.group.add(beam);
  }
}

/** Helper to place a floor/ceiling slab with optional rectangular stairwell opening */
function addSlabWithStairHole(
  ctx: BuildingContext,
  y: number,
  width: number,
  depth: number,
  thickness: number,
  hole: { xMin: number; xMax: number; zMin: number; zMax: number },
  mat: THREE.Material,
  registerWalkable = true
): void {
  const x0 = -width * 0.5;
  const x1 = width * 0.5;
  const z0 = -depth * 0.5;
  const z1 = depth * 0.5;

  const rects: [number, number, number, number][] = [];
  // Left strip of hole
  if (hole.xMin - x0 > 0.1) rects.push([x0, hole.xMin, z0, z1]);
  // Right strip of hole
  if (x1 - hole.xMax > 0.1) rects.push([hole.xMax, x1, z0, z1]);
  // Back strip (z < hole.zMin) between hole.xMin and hole.xMax
  if (hole.zMin - z0 > 0.1) rects.push([hole.xMin, hole.xMax, z0, hole.zMin]);
  // Front strip (z > hole.zMax) between hole.xMin and hole.xMax
  if (z1 - hole.zMax > 0.1) rects.push([hole.xMin, hole.xMax, hole.zMax, z1]);

  for (const [rx0, rx1, rz0, rz1] of rects) {
    const rw = rx1 - rx0;
    const rd = rz1 - rz0;
    const cx = (rx0 + rx1) * 0.5;
    const cz = (rz0 + rz1) * 0.5;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(rw, thickness, rd), mat);
    mesh.position.set(cx, y - thickness * 0.5, cz);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    ctx.group.add(mesh);

    if (registerWalkable) {
      ctx.collision.addLocalSurface(
        ctx.origin,
        ctx.rotY,
        cx,
        cz,
        rw,
        rd,
        'flat',
        y,
        y,
        'wood',
        20
      );
    }
  }
}

/* ============================================================================
 * 1. 「醉月茶樓」 ZUIYUE TEAHOUSE — Two-Story Waterside Teahouse with Balcony
 * ==========================================================================*/
export function buildZuiyueTeahouse(deps: WorldBuilderDeps): void {
  const ctx = makeBuildingContext(deps, -10.2, 0, 10.0, Math.PI / 2);
  const W = 9.2;
  const D = 7.2;
  const y1 = 0.24;
  const h1 = 3.35;
  const y2 = y1 + h1; // 3.59
  const h2 = 3.1;

  // Stone foundation plinth + front stone entrance step
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, y1, D + 0.5), deps.mats.stoneBrick);
  plinth.position.y = y1 * 0.5;
  plinth.receiveShadow = true;
  ctx.group.add(plinth);

  const floor1 = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.06, D - 0.1), deps.mats.woodFloor);
  floor1.position.y = y1 + 0.01;
  floor1.receiveShadow = true;
  ctx.group.add(floor1);

  ctx.collision.addLocalSurface(ctx.origin, ctx.rotY, 0, 0, W + 0.6, D + 0.8, 'flat', y1, y1, 'wood', 12);

  // Corner & facade structural vermilion columns (1st floor)
  for (const sx of [-W * 0.5 + 0.15, -1.6, 1.6, W * 0.5 - 0.15]) {
    for (const sz of [-D * 0.5 + 0.15, D * 0.5 - 0.15]) {
      const col = createTimberColumn(h1, 0.14, deps.mats, true);
      col.position.set(sx, y1, sz);
      ctx.group.add(col);
    }
  }

  // Ground floor walls (+Z faces the canal promenade!)
  addWallWithDoor(ctx, 0, y1, D * 0.5, W, h1, 0, {
    doorWidth: 2.0,
    doorHeight: 2.45,
    initiallyOpen: true,
    doorLabel: '茶樓大門',
    withFuDiamond: true,
    woodWall: true,
  });
  addWallWithWindow(ctx, 0, y1, -D * 0.5, W, h1, Math.PI, {
    winWidth: 1.8,
    withPapercut: true,
  });
  addWallWithWindow(ctx, -W * 0.5, y1, 0, D, h1, -Math.PI / 2, {
    winWidth: 1.7,
    withPapercut: true,
  });
  addWallWithWindow(ctx, W * 0.5, y1, 0, D, h1, Math.PI / 2, {
    winWidth: 1.7,
    withPapercut: false,
  });

  addCeilingBeams(ctx, W, D, y2 - 0.25, 5);

  // Front entrance plaque, Spring Festival couplets, hanging palace lanterns & shop pennant
  const plaque = createBuildingPlaque(
    '醉月茶樓',
    '錦水茗香',
    2.5,
    0.84,
    deps.mats,
    deps.interactions,
    '#1c120d',
    '百年臨水老茶樓，二樓設有觀景雕花露台，除夕夜品茗賞燈最佳去處。'
  );
  plaque.position.set(0, y1 + 3.05, D * 0.5 + 0.3);
  ctx.group.add(plaque);

  const couplets = createCoupletSet(
    '一壺香茗迎新歲',
    '半榻清風賞月明',
    '茗香迎春',
    2.1,
    2.4,
    deps.interactions
  );
  couplets.position.set(0, y1, D * 0.5 + 0.18);
  ctx.group.add(couplets);

  const flag = createShopFlag('茗茶雅座', deps.mats, deps.swayList, '#8f1b18');
  flag.position.set(W * 0.5 + 0.08, y1 + 2.75, D * 0.5 + 0.15);
  flag.rotation.y = -0.35;
  ctx.group.add(flag);

  // Lower skirt eave between 1st & 2nd floor
  ctx.group.add(createSkirtEave(W, D, y2 - 0.25, deps.mats, 0.72));

  // Staircase on Ground Floor back-left climbing to 2nd Floor!
  // Runs from z = +1.9 (bottom) up to z = -1.9 (top), leaving a spacious 1.5m landing at top!
  addWoodenStaircase(ctx, -3.25, 0.0, 1.35, 3.8, y1, y2, 'zNeg', ['right']);

  // Second Floor Slab with real stairwell cutout at x [-4.15, -2.4], z [-1.95, 1.9]
  addSlabWithStairHole(
    ctx,
    y2,
    W,
    D,
    0.2,
    { xMin: -4.15, xMax: -2.4, zMin: -1.95, zMax: 1.9 },
    deps.mats.woodFloor,
    true
  );

  // Protective wooden railing along open stairwell edge on 2nd floor
  addWoodenRailing(ctx, -2.36, y2, -0.02, 3.85, Math.PI / 2, 0.96);

  // 2nd-Floor Waterside Viewing Balcony jutting out +1.75m toward the canal (+Z)!
  const balDepth = 1.75;
  const balFloor = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.4, 0.18, balDepth),
    deps.mats.woodFloor
  );
  balFloor.position.set(0, y2 - 0.09, D * 0.5 + balDepth * 0.5);
  balFloor.castShadow = true;
  balFloor.receiveShadow = true;
  ctx.group.add(balFloor);

  // Supporting wooden balcony brackets underneath
  for (const bx of [-3.4, -1.2, 1.2, 3.4]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.9), deps.mats.darkWood);
    brace.position.set(bx, y2 - 0.42, D * 0.5 + 0.75);
    brace.rotation.x = -0.34;
    ctx.group.add(brace);
  }
  ctx.collision.addLocalSurface(
    ctx.origin,
    ctx.rotY,
    0,
    D * 0.5 + balDepth * 0.5,
    W - 0.4,
    balDepth + 0.3,
    'flat',
    y2,
    y2,
    'wood',
    22
  );

  // Balcony carved wooden balustrades on front & both ends
  addWoodenRailing(ctx, 0, y2, D * 0.5 + balDepth - 0.08, W - 0.4, 0, 1.0);
  addWoodenRailing(ctx, -(W * 0.5 - 0.25), y2, D * 0.5 + balDepth * 0.5, balDepth, Math.PI / 2, 1.0);
  addWoodenRailing(ctx, W * 0.5 - 0.25, y2, D * 0.5 + balDepth * 0.5, balDepth, Math.PI / 2, 1.0);

  // 2nd-floor walls (door leading onto balcony + operable canal-view lattice windows!)
  addWallWithDoor(ctx, 0, y2, D * 0.5, W, h2, 0, {
    doorWidth: 1.75,
    doorHeight: 2.3,
    doorOffset: 0.4,
    initiallyOpen: true,
    doorLabel: '露台雕花門',
    woodWall: true,
  });
  addWallWithWindow(ctx, 0, y2, -D * 0.5, W, h2, Math.PI, {
    winWidth: 2.0,
    winOffset: 1.0,
    withPapercut: true,
  });
  addWallWithWindow(ctx, -W * 0.5, y2, 0, D, h2, -Math.PI / 2, {
    winWidth: 1.8,
  });
  addWallWithWindow(ctx, W * 0.5, y2, 0, D, h2, Math.PI / 2, {
    winWidth: 1.9,
    initiallyOpen: true,
  });

  // Grand curved tiled Ming-Qing roof with upturned flying eaves covering main room & balcony!
  const roof = createChineseRoof(W + 0.4, D + balDepth * 1.4, 2.35, deps.mats, 0.9, 'hipGable');
  roof.position.set(0, y2 + h2 - 0.05, balDepth * 0.35);
  ctx.group.add(roof);

  // Hanging Palace Lanterns on 1st floor porch & 2nd floor balcony eaves
  for (const lx of [-2.8, 2.8]) {
    const { group: l1 } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
      scale: 0.95,
      withLight: true,
      lightIntensity: 5.5,
      lightDistance: 14,
      lightPriority: 3,
      interactive: true,
      label: '茶樓門前宮燈',
    });
    l1.position.set(lx, y1 + 3.1, D * 0.5 + 0.55);
    ctx.group.add(l1);

    const { group: l2 } = createRoundLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
      scale: 0.9,
      withLight: lx < 0,
      lightIntensity: 5.0,
      lightDistance: 13,
      lightPriority: 2,
      interactive: true,
      label: '二樓露台紅燈籠',
    });
    l2.position.set(lx, y2 + h2 - 0.1, D * 0.5 + balDepth - 0.25);
    ctx.group.add(l2);
  }

  // Interactive Bronze Wind Chime on 2nd-floor balcony corner!
  const chime = createWindChime(deps.mats, deps.interactions, deps.swayList);
  chime.position.set(3.6, y2 + h2 - 0.15, D * 0.5 + balDepth - 0.35);
  ctx.group.add(chime);

  /* --- GROUND FLOOR INTERIOR FURNISHINGS --- */
  // Tea counter on right side with interactive drawers, porcelain tea jars & red envelopes
  const counter = createDeskWithDrawers(deps.mats, deps.interactions, 2.6, 0.75, 0.92, 3, '茶櫃抽屜');
  counter.position.set(2.4, y1, -2.3);
  ctx.group.add(counter);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 2.4, y1, -2.3, 2.6, 0.95, 0.78);

  const envStack = createRedEnvelopes(deps.mats, deps.interactions);
  envStack.position.set(1.75, y1 + 0.92, -2.2);
  ctx.group.add(envStack);
  const cLamp = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'lantern', true, '茶櫃桌燈');
  cLamp.position.set(3.2, y1 + 0.92, -2.3);
  ctx.group.add(cLamp);
  const cakeTray = createNewYearCakeTray(deps.mats, deps.interactions);
  cakeTray.position.set(2.45, y1 + 0.92, -2.25);
  ctx.group.add(cakeTray);

  // Tall tea display cabinet behind counter
  const teaCab = createInteractiveCabinet(deps.mats, deps.interactions, 1.5, 2.0, 0.55, '名茶博古櫃');
  teaCab.position.set(3.8, y1, -0.3);
  teaCab.rotation.y = -Math.PI / 2;
  ctx.group.add(teaCab);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 3.8, y1, -0.3, 0.6, 2.0, 1.55);

  // Two cozy Ground-Floor tea seating groups with inspectable porcelain tea sets!
  const teaPositions: [number, number][] = [
    [0.15, 0.85],
    [2.35, 1.45],
  ];
  teaPositions.forEach(([tx, tz], idx) => {
    const tbl = createRoundTeaTable(deps.mats, 0.58, 0.78);
    tbl.position.set(tx, y1, tz);
    ctx.group.add(tbl);
    ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, tx, y1, tz, 1.1, 0.82, 1.1);

    const tea = createTeaSet(deps.mats, idx === 0 ? deps.interactions : undefined);
    tea.position.set(tx, y1 + 0.78, tz);
    ctx.group.add(tea);

    for (const [sx, sz, ry] of [
      [-0.86, 0, Math.PI / 2],
      [0.86, 0, -Math.PI / 2],
    ]) {
      const stool = createWoodenStool(deps.mats, deps.interactions, '茶樓圓凳');
      stool.position.set(tx + sx, y1, tz + sz);
      stool.rotation.y = ry;
      ctx.group.add(stool);
    }
  });

  // Folding screen & kumquat pot by entrance
  const screen = createFoldingScreen(deps.mats);
  screen.position.set(-0.5, y1, -2.6);
  ctx.group.add(screen);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, -0.5, y1, -2.6, 1.8, 1.85, 0.4);

  const kumq = createKumquatPot(deps.mats, 1.1);
  kumq.position.set(-3.5, y1, 2.65);
  ctx.group.add(kumq);

  // Warm central hanging palace lantern inside 1st floor
  const { group: inL1 } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
    scale: 0.9,
    withLight: true,
    lightIntensity: 6.2,
    lightDistance: 12,
    lightPriority: 4,
    interactive: true,
    label: '茶樓堂中宮燈',
  });
  inL1.position.set(0.6, y2 - 0.15, 0.1);
  ctx.group.add(inL1);

  /* --- SECOND FLOOR INTERIOR FURNISHINGS --- */
  // Two upstairs private tea tables overlooking the canal & window
  for (const [tx, tz] of [
    [1.8, 0.8],
    [1.8, -1.6],
  ]) {
    const tbl = createBaxianTable(deps.mats, 1.05, 0.8);
    tbl.position.set(tx, y2, tz);
    ctx.group.add(tbl);
    ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, tx, y2, tz, 1.05, 0.82, 1.05);

    const tea = createTeaSet(deps.mats);
    tea.position.set(tx - 0.12, y2 + 0.8, tz);
    ctx.group.add(tea);

    const lamp = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'candle', true, '二樓案頭紅燭');
    lamp.position.set(tx + 0.3, y2 + 0.8, tz - 0.2);
    ctx.group.add(lamp);

    const ch1 = createTaishiChair(deps.mats, deps.interactions, '二樓雅座太師椅');
    ch1.position.set(tx - 0.92, y2, tz);
    ch1.rotation.y = Math.PI / 2;
    ctx.group.add(ch1);

    const ch2 = createTaishiChair(deps.mats, deps.interactions, '二樓雅座太師椅');
    ch2.position.set(tx + 0.92, y2, tz);
    ch2.rotation.y = -Math.PI / 2;
    ctx.group.add(ch2);
  }

  // Balcony wooden bench so player can sit overlooking the lantern-lit river & bridge!
  const balBench = createWoodenBench(deps.mats, deps.interactions, 1.5, '臨水露台長凳');
  balBench.position.set(-2.2, y2, D * 0.5 + 0.72);
  ctx.group.add(balBench);

  // Hanging calligraphy scroll on 2nd-floor back wall
  const scroll = createWallScroll(
    'landscape',
    '錦水雪霽圖',
    deps.mats,
    deps.interactions,
    '水墨江南冬夜山水，遠山含黛，近水映燈，懸於醉月茶樓二樓雅室。'
  );
  scroll.position.set(1.6, y2 + 1.85, -D * 0.5 + 0.22);
  ctx.group.add(scroll);

  // Second floor hanging ceiling lantern
  const { group: inL2 } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
    scale: 0.85,
    withLight: true,
    lightIntensity: 5.8,
    lightDistance: 12,
    lightPriority: 4,
    interactive: true,
    label: '二樓雅座宮燈',
  });
  inL2.position.set(0.8, y2 + h2 - 0.15, -0.2);
  ctx.group.add(inL2);

  // Register zones for smooth HUD & acoustic indoor detection
  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '醉月茶樓 · 一樓大堂', '臨水品茗聽曲', 0, 0, W, D, y1, y2, true);
  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '醉月茶樓 · 二樓雅座', '推窗賞河燈', 0, 0, W, D, y2, y2 + h2, true);
  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '醉月茶樓 · 觀景露台', '憑欄遠眺迎春橋', 0, D * 0.5 + balDepth * 0.5, W, balDepth, y2, y2 + h2, false);

  syncLanternLights(ctx.group);
  syncSeats(ctx.group);

  // Add bright canal-side reflection points for the water shader!
  deps.waterReflectionPoints.push(
    { pos: new THREE.Vector3(-5.8, 3.2, 7.2), color: new THREE.Color(0xff7728) },
    { pos: new THREE.Vector3(-5.8, 6.4, 12.8), color: new THREE.Color(0xff4c1e) }
  );
}

/* ============================================================================
 * 2. 「福滿樓年貨舖」 FUMANLOU NEW YEAR GOODS SHOP — Matouqiang Shophouse
 * ==========================================================================*/
export function buildFumanlouShop(deps: WorldBuilderDeps): void {
  const ctx = makeBuildingContext(deps, -15.8, 0, -5.8, Math.PI / 2 + 0.06);
  const W = 9.8;
  const D = 7.0;
  const y1 = 0.22;
  const h1 = 3.85;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, y1, D + 0.5), deps.mats.stoneBrick);
  plinth.position.y = y1 * 0.5;
  ctx.group.add(plinth);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.06, D - 0.1), deps.mats.interiorBrick);
  floor.position.y = y1 + 0.01;
  floor.receiveShadow = true;
  ctx.group.add(floor);
  ctx.collision.addLocalSurface(ctx.origin, ctx.rotY, 0, 0, W + 0.6, D + 0.8, 'flat', y1, y1, 'stone', 12);

  // Main exterior walls
  addWallWithDoor(ctx, 0, y1, D * 0.5, W, h1, 0, {
    doorWidth: 2.3,
    doorHeight: 2.55,
    initiallyOpen: true,
    doorLabel: '年貨舖大門',
    withFuDiamond: true,
    woodWall: true,
  });
  addSolidWall(ctx, 0, y1, -D * 0.5, W, h1, Math.PI);
  addWallWithWindow(ctx, -W * 0.5, y1, 0, D, h1, -Math.PI / 2, {
    winWidth: 1.8,
    withPapercut: true,
  });
  addWallWithWindow(ctx, W * 0.5, y1, 0, D, h1, Math.PI / 2, {
    winWidth: 1.8,
    withPapercut: true,
  });

  // Interior partition wall creating a real back accounting/storage room on left side (x = -1.6)
  addWallWithDoor(ctx, -1.6, y1, 0, D - 0.3, h1, Math.PI / 2, {
    doorWidth: 1.45,
    doorHeight: 2.3,
    doorOffset: 1.1,
    initiallyOpen: false,
    doorLabel: '賬房內門',
    woodWall: true,
  });

  addCeilingBeams(ctx, W, D, y1 + h1 - 0.25, 5);

  // Authentic Jiangnan Stepped Horse-Head Wall Roof (馬頭牆硬山頂)
  const roof = createChineseRoof(W + 0.2, D + 0.3, 2.25, deps.mats, 0.85, 'matou');
  roof.position.y = y1 + h1 - 0.05;
  ctx.group.add(roof);

  // Festive Shopfront Plaque, Couplets, Hanging Red Lanterns & Silk Knots
  const plaque = createBuildingPlaque(
    '福滿樓',
    '歲朝年貨 · 蜜餞糕點',
    2.8,
    0.92,
    deps.mats,
    deps.interactions,
    '#661210',
    '古鎮最熱鬧的年貨商舖，陳列冰糖葫蘆、手工年糕、朱漆禮盒、金橘盆栽與各式歲朝賀禮。'
  );
  plaque.position.set(0, y1 + 3.22, D * 0.5 + 0.28);
  ctx.group.add(plaque);

  const couplets = createCoupletSet(
    '生意興隆通四海',
    '財源茂盛達三江',
    '萬事如意',
    2.4,
    2.45,
    deps.interactions
  );
  couplets.position.set(0, y1, D * 0.5 + 0.18);
  ctx.group.add(couplets);

  for (const lx of [-3.6, -1.8, 1.8, 3.6]) {
    const { group: l } = createRoundLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
      scale: 0.92,
      withLight: Math.abs(lx) < 2.2,
      lightIntensity: 5.2,
      lightDistance: 13,
      lightPriority: 3,
      interactive: Math.abs(lx) < 2.2,
      label: '年貨舖紅燈籠',
    });
    l.position.set(lx, y1 + h1 - 0.15, D * 0.5 + 0.65);
    ctx.group.add(l);
  }

  // Outdoor Kumquat bonsai & Tanghulu stand framing the shop entrance!
  const outStand = createTanghuluStand(deps.mats, deps.interactions);
  outStand.position.set(2.8, 0, D * 0.5 + 0.9);
  ctx.group.add(outStand);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 2.8, 0, D * 0.5 + 0.9, 0.65, 1.6, 0.65);

  const outKumq = createKumquatPot(deps.mats, 1.25);
  outKumq.position.set(-2.7, 0, D * 0.5 + 0.85);
  ctx.group.add(outKumq);

  /* --- MAIN SHOP HALL (x from -1.4 to +4.7) --- */
  // Long wooden merchant counter with interactive pull-out drawers!
  const counter = createDeskWithDrawers(deps.mats, deps.interactions, 3.2, 0.78, 0.92, 3, '年貨櫃檯抽屜');
  counter.position.set(1.8, y1, -0.4);
  ctx.group.add(counter);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 1.8, y1, -0.4, 3.2, 0.95, 0.8);

  // Rich New Year Goods arrayed across the counter (interactive close-up inspection!)
  const cake1 = createNewYearCakeTray(deps.mats, deps.interactions);
  cake1.position.set(0.85, y1 + 0.92, -0.35);
  ctx.group.add(cake1);

  const gift1 = createRedGiftBox(deps.mats, deps.interactions, 0.28);
  gift1.position.set(1.65, y1 + 0.92, -0.4);
  ctx.group.add(gift1);

  const basket1 = createTangerineBasket(deps.mats, deps.interactions);
  basket1.position.set(2.45, y1 + 0.92, -0.38);
  ctx.group.add(basket1);

  const env1 = createRedEnvelopes(deps.mats, deps.interactions);
  env1.position.set(3.05, y1 + 0.92, -0.25);
  ctx.group.add(env1);

  // Back & side multi-tier wooden display shelves brimming with New Year goods!
  const shelfBack = createDisplayShelf(deps.mats, 4.4, 2.2, 0.5);
  shelfBack.position.set(1.8, y1, -D * 0.5 + 0.55);
  ctx.group.add(shelfBack);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 1.8, y1, -D * 0.5 + 0.55, 4.4, 2.2, 0.55);

  // Populate shelf tiers with gift boxes, wine jars, cake trays, tangerine baskets
  for (let i = 0; i < 6; i++) {
    const sx = -0.1 + i * 0.74;
    const gBox = createRedGiftBox(deps.mats, undefined, 0.24);
    gBox.position.set(sx, y1 + 1.46, -D * 0.5 + 0.55);
    ctx.group.add(gBox);

    if (i % 2 === 0) {
      const jar = createWineJar(deps.mats, 0.72);
      jar.position.set(sx, y1 + 0.3, -D * 0.5 + 0.55);
      ctx.group.add(jar);
      const tray = createNewYearCakeTray(deps.mats);
      tray.position.set(sx, y1 + 0.88, -D * 0.5 + 0.55);
      ctx.group.add(tray);
    } else {
      const tang = createTangerineBasket(deps.mats);
      tang.position.set(sx, y1 + 0.88, -D * 0.5 + 0.55);
      ctx.group.add(tang);
      const box2 = createRedGiftBox(deps.mats, undefined, 0.28);
      box2.position.set(sx, y1 + 0.3, -D * 0.5 + 0.55);
      ctx.group.add(box2);
    }
  }

  // Right-side shop display table & kumquats
  const sideTable = createBaxianTable(deps.mats, 1.2, 0.78);
  sideTable.position.set(3.8, y1, 1.8);
  ctx.group.add(sideTable);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 3.8, y1, 1.8, 1.22, 0.8, 1.22);
  const gift2 = createRedGiftBox(deps.mats, undefined, 0.34);
  gift2.position.set(3.6, y1 + 0.78, 1.7);
  ctx.group.add(gift2);
  const lampShop = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'lantern', true, '商舖案燈');
  lampShop.position.set(4.1, y1 + 0.78, 2.0);
  ctx.group.add(lampShop);

  // Overhead shop hall lanterns
  const { group: shopL1 } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
    scale: 0.92,
    withLight: true,
    lightIntensity: 6.4,
    lightDistance: 13,
    lightPriority: 4,
    interactive: true,
    label: '店堂宮燈',
  });
  shopL1.position.set(1.6, y1 + h1 - 0.3, 0.8);
  ctx.group.add(shopL1);

  /* --- BACK ACCOUNTING & STORAGE ROOM (x from -4.7 to -1.7) --- */
  const accDesk = createDeskWithDrawers(deps.mats, deps.interactions, 1.6, 0.72, 0.82, 2, '賬房抽屜');
  accDesk.position.set(-3.3, y1, -2.2);
  ctx.group.add(accDesk);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, -3.3, y1, -2.2, 1.62, 0.84, 0.75);

  const accLamp = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'candle', true, '賬房紅燭');
  accLamp.position.set(-2.75, y1 + 0.82, -2.25);
  ctx.group.add(accLamp);

  const accChair = createTaishiChair(deps.mats, deps.interactions, '賬房太師椅');
  accChair.position.set(-3.3, y1, -1.25);
  accChair.rotation.y = Math.PI;
  ctx.group.add(accChair);

  const chest = createInteractiveChest(deps.mats, deps.interactions, '年貨珍品木箱');
  chest.position.set(-3.9, y1, 1.9);
  chest.rotation.y = Math.PI / 2;
  ctx.group.add(chest);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, -3.9, y1, 1.9, 0.56, 0.56, 0.92);

  // Decorative Chinese knots & wall calligraphy in back room
  const scroll = createWallScroll('calligraphy', '招財進寶', deps.mats, deps.interactions);
  scroll.position.set(-3.3, y1 + 2.0, -D * 0.5 + 0.22);
  ctx.group.add(scroll);

  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '福滿樓 · 歲朝年貨舖', '年糕糖葫蘆滿堂紅', 1.5, 0, 6.2, D, y1, y1 + h1, true);
  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '福滿樓 · 內室賬房', '清靜理賬存年禮', -3.2, 0, 3.2, D, y1, y1 + h1, true);

  syncLanternLights(ctx.group);
  syncSeats(ctx.group);
}

/* ============================================================================
 * 3. 「古鎮福德祠」 FUDE VILLAGE SHRINE / TEMPLE — Northern Plaza Focal Anchor
 * ==========================================================================*/
export function buildFudeTemple(deps: WorldBuilderDeps): void {
  const ctx = makeBuildingContext(deps, -11.5, 0, -21.5, 0);
  const W = 8.6;
  const D = 6.8;
  const y1 = 0.48;
  const h1 = 4.2;

  // Elevated 3-step carved bluestone temple terrace
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(W + 1.8, y1, D + 2.4), deps.mats.stoneBrick);
  terrace.position.set(0, y1 * 0.5, 0.6);
  terrace.receiveShadow = true;
  terrace.castShadow = true;
  ctx.group.add(terrace);

  // Front stone approach steps (z from D/2 + 1.8 to D/2 + 3.0)
  for (let s = 0; s < 3; s++) {
    const sh = (3 - s) * (y1 / 3);
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.4, sh, 0.42), deps.mats.carvedStone);
    step.position.set(0, sh * 0.5, D * 0.5 + 1.9 + s * 0.42);
    step.receiveShadow = true;
    ctx.group.add(step);
  }
  ctx.collision.addLocalSurface(ctx.origin, ctx.rotY, 0, 0.6, W + 1.8, D + 2.4, 'flat', y1, y1, 'stone', 14);
  ctx.collision.addLocalSurface(ctx.origin, ctx.rotY, 0, D * 0.5 + 2.35, 3.5, 1.35, 'rampZ', y1, 0, 'stone', 25);

  // Grand Vermilion Front Porch Columns
  for (const cx of [-W * 0.5 + 0.25, -1.6, 1.6, W * 0.5 - 0.25]) {
    const col = createTimberColumn(h1, 0.17, deps.mats, true);
    col.position.set(cx, y1, D * 0.5 + 1.2);
    ctx.group.add(col);
  }

  // Temple Walls (Red-painted timber front with wide double temple doors, white plaster sides/back)
  addWallWithDoor(ctx, 0, y1, D * 0.5, W, h1, 0, {
    doorWidth: 2.3,
    doorHeight: 2.75,
    initiallyOpen: true,
    doorLabel: '福德祠紅漆大門',
    withDoorGods: true,
    woodWall: true,
  });
  addSolidWall(ctx, 0, y1, -D * 0.5, W, h1, Math.PI);
  addWallWithWindow(ctx, -W * 0.5, y1, 0, D, h1, -Math.PI / 2, {
    winWidth: 1.5,
    withPapercut: true,
  });
  addWallWithWindow(ctx, W * 0.5, y1, 0, D, h1, Math.PI / 2, {
    winWidth: 1.5,
    withPapercut: true,
  });

  // Grand upturned hip-and-gable temple roof (歇山頂)
  const roof = createChineseRoof(W + 0.8, D + 2.4, 2.85, deps.mats, 1.05, 'hipGable');
  roof.position.set(0, y1 + h1 - 0.05, 0.6);
  ctx.group.add(roof);

  // Gilded Temple Plaque, Auspicious Couplets & Giant Pair of Palace Lanterns
  const plaque = createBuildingPlaque(
    '福德祠',
    '歲慶呈祥 · 庇佑古鎮',
    2.6,
    0.92,
    deps.mats,
    deps.interactions,
    '#4f0d0c',
    '錦水古鎮世代供奉福德正神之所，春節香火清雅，祈願來年風調雨順、合鎮平安。'
  );
  plaque.position.set(0, y1 + 3.55, D * 0.5 + 1.32);
  ctx.group.add(plaque);

  const couplets = createCoupletSet(
    '福降人間迎歲暖',
    '德庇古鎮慶年豐',
    '國泰民安',
    2.4,
    2.55,
    deps.interactions
  );
  couplets.position.set(0, y1, D * 0.5 + 0.18);
  ctx.group.add(couplets);

  for (const lx of [-2.6, 2.6]) {
    const { group: lan } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
      scale: 1.2,
      withLight: true,
      lightIntensity: 6.6,
      lightDistance: 16,
      lightPriority: 4,
      interactive: true,
      label: '祠堂大宮燈',
    });
    lan.position.set(lx, y1 + h1 - 0.25, D * 0.5 + 1.35);
    ctx.group.add(lan);
  }

  // Forecourt Bronze Incense Tripod (香爐)
  const foreBurner = createIncenseBurner(deps.mats, 1.35);
  foreBurner.position.set(0, 0, D * 0.5 + 4.4);
  ctx.group.add(foreBurner);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 0, 0, D * 0.5 + 4.4, 0.95, 1.1, 0.95);

  /* --- ENTERABLE TEMPLE SANCTUARY INTERIOR --- */
  addCeilingBeams(ctx, W, D, y1 + h1 - 0.3, 5);

  // Gilded Altar Table at North wall
  const altar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.05, 0.92), deps.mats.redWood);
  altar.position.set(0, y1 + 0.525, -D * 0.5 + 1.25);
  altar.castShadow = true;
  ctx.group.add(altar);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 0, y1, -D * 0.5 + 1.25, 3.65, 1.1, 0.96);

  // Red silk embroidered altar cloth front drape
  const altarCloth = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.95), deps.mats.redSilk);
  altarCloth.position.set(0, y1 + 0.52, -D * 0.5 + 1.72);
  ctx.group.add(altarCloth);

  // Ceremonial gilded shrine tablet behind altar
  const tablet = createBuildingPlaque('福德正神', '萬古長春', 1.4, 0.72, deps.mats);
  tablet.position.set(0, y1 + 2.35, -D * 0.5 + 0.35);
  ctx.group.add(tablet);

  // Altar incense burner, New Year offerings & pair of tall interactive Red Temple Candles!
  const inBurner = createIncenseBurner(deps.mats, 0.65);
  inBurner.position.set(0, y1 + 1.05, -D * 0.5 + 1.32);
  ctx.group.add(inBurner);

  for (const sx of [-1.2, 1.2]) {
    const candle = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'candle', true, '神案紅燭');
    candle.position.set(sx, y1 + 1.05, -D * 0.5 + 1.25);
    ctx.group.add(candle);
  }

  const offFruit = createTangerineBasket(deps.mats, deps.interactions);
  offFruit.position.set(-0.62, y1 + 1.05, -D * 0.5 + 1.25);
  ctx.group.add(offFruit);
  const offCake = createNewYearCakeTray(deps.mats, deps.interactions);
  offCake.position.set(0.62, y1 + 1.05, -D * 0.5 + 1.25);
  ctx.group.add(offCake);

  // Two red silk kneeling cushions (拜墊)
  for (const kx of [-0.75, 0.75]) {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.55), deps.mats.redSilk);
    cushion.position.set(kx, y1 + 0.06, 0.35);
    ctx.group.add(cushion);
  }

  // Hanging sanctuary lantern & wind chime
  const { group: sancL } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
    scale: 1.0,
    withLight: true,
    lightIntensity: 6.0,
    lightDistance: 13,
    lightPriority: 4,
    interactive: true,
    label: '正殿長明宮燈',
  });
  sancL.position.set(0, y1 + h1 - 0.3, -0.3);
  ctx.group.add(sancL);

  const tChime = createWindChime(deps.mats, deps.interactions, deps.swayList);
  tChime.position.set(-3.4, y1 + h1 - 0.2, D * 0.5 + 1.25);
  ctx.group.add(tChime);

  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '古鎮福德祠', '香煙嬝嬝祈歲安', 0, 0, W, D, y1, y1 + h1, true);
  syncLanternLights(ctx.group);
  syncSeats(ctx.group);
}

/* ============================================================================
 * 4. 「迎春石橋」 YINGCHUN STONE ARCH BRIDGE — Iconic Jiangnan Canal Arch Bridge
 * ==========================================================================*/
export function buildStoneArchBridge(deps: WorldBuilderDeps): void {
  const ctx = makeBuildingContext(deps, 2.0, 0, 0.0, 0);
  const span = 12.2;
  const width = 4.2;
  const archPeak = 1.72;
  const segs = 24;

  // Build arched bluestone roadway deck & curved under-arch masonry ribs
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const tm = (t0 + t1) * 0.5;
    const x0 = (t0 - 0.5) * span;
    const x1 = (t1 - 0.5) * span;
    const y0 = Math.sin(t0 * Math.PI) * archPeak;
    const y1 = Math.sin(t1 * Math.PI) * archPeak;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    const stepSlab = new THREE.Mesh(
      new THREE.BoxGeometry(len + 0.06, 0.38, width),
      deps.mats.stoneBrick
    );
    stepSlab.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5 - 0.16, 0);
    stepSlab.rotation.z = angle;
    stepSlab.castShadow = true;
    stepSlab.receiveShadow = true;
    ctx.group.add(stepSlab);

    // Arched stone parapet railings on North (-Z) and South (+Z) edges
    for (const sz of [-width * 0.5 + 0.12, width * 0.5 - 0.12]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(len + 0.04, 0.88, 0.22),
        deps.mats.carvedStone
      );
      rail.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 0.44, sz);
      rail.rotation.z = angle;
      rail.castShadow = true;
      ctx.group.add(rail);

      // Decorative stone lotus balusters every 4 segments
      if (i % 4 === 0 || i === segs - 1) {
        const py = Math.sin(tm * Math.PI) * archPeak;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.12, 0.28), deps.mats.carvedStone);
        post.position.set((x0 + x1) * 0.5, py + 0.54, sz);
        ctx.group.add(post);
        const lotus = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), deps.mats.carvedStone);
        lotus.position.set((x0 + x1) * 0.5, py + 1.16, sz);
        ctx.group.add(lotus);
      }
    }
  }

  // Stone bridge abutments dipping deep into canal bed
  for (const sx of [-span * 0.46, span * 0.46]) {
    const abut = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, width + 0.4), deps.mats.stoneBrick);
    abut.position.set(sx, -1.0, 0);
    ctx.group.add(abut);
  }

  // 4 Festive Wooden Lantern Posts mounted along the bridge railings reflecting warmly in the water!
  for (const bx of [-3.2, 3.2]) {
    for (const bz of [-width * 0.5 + 0.12, width * 0.5 - 0.12]) {
      const t = (bx + span * 0.5) / span;
      const by = Math.sin(t * Math.PI) * archPeak + 0.86;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.1, 8), deps.mats.redWood);
      post.position.set(bx, by + 1.05, bz);
      ctx.group.add(post);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.52), deps.mats.redWood);
      arm.position.set(bx, by + 2.02, bz + (bz > 0 ? 0.22 : -0.22));
      ctx.group.add(arm);

      const { group: lan } = createRoundLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
        scale: 0.9,
        withLight: bz > 0,
        lightIntensity: 5.5,
        lightDistance: 14,
        lightPriority: 3,
      });
      lan.position.set(bx, by + 1.98, bz + (bz > 0 ? 0.44 : -0.44));
      ctx.group.add(lan);

      deps.waterReflectionPoints.push({
        pos: new THREE.Vector3(2.0 + bx, by + 1.5, bz),
        color: new THREE.Color(0xff5220),
      });
    }
  }

  // Register smooth curved walkable bridge arch surface + railing colliders!
  ctx.collision.addLocalSurface(
    ctx.origin,
    ctx.rotY,
    0,
    0,
    span + 0.8,
    width - 0.45,
    'archX',
    0,
    0,
    'stone',
    40,
    archPeak
  );
  // Parapet railing colliders
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 0, 0, -width * 0.5 + 0.12, span, 3.6, 0.34);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 0, 0, width * 0.5 - 0.12, span, 3.6, 0.34);

  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '迎春石橋', '一拱如月映錦水', 0, 0, span, width, 0, 4.5, false);
  syncLanternLights(ctx.group);
}

/* ============================================================================
 * 5. 「清寧居」 QINGNING RESIDENCE — Jiangnan Courtyard Home + 2nd-Floor Study
 * ==========================================================================*/
export function buildQingningResidence(deps: WorldBuilderDeps): void {
  // Main house center at (24.8, 0, -0.5), facing West (-X) so rotY = -Math.PI / 2!
  // In local coords: +Z faces West (toward the courtyard, gatehouse & canal bridge).
  const ctx = makeBuildingContext(deps, 24.8, 0, -0.5, -Math.PI / 2);
  const W = 9.2;
  const D = 7.0;
  const y1 = 0.24;
  const h1 = 3.25;
  const y2 = y1 + h1;
  const h2 = 2.9;

  /* --- PRIVATE ENCLOSED COURTYARD (local Z from D/2=3.5 out to +10.0) --- */
  const courtZStart = D * 0.5;
  const courtDepth = 6.6;
  const courtZEnd = courtZStart + courtDepth; // 10.1 (world X = 14.7)

  // Stone courtyard floor
  const courtFloor = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.6, 0.08, courtDepth + 0.6),
    deps.mats.stoneFlag
  );
  courtFloor.position.set(0, 0.04, courtZStart + courtDepth * 0.5);
  courtFloor.receiveShadow = true;
  ctx.group.add(courtFloor);

  // Enclosed whitewashed courtyard side walls with dark tile coping (粉牆黛瓦)
  for (const sx of [-W * 0.5, W * 0.5]) {
    addSolidWall(ctx, sx, 0, courtZStart + courtDepth * 0.5, courtDepth, 2.75, Math.PI / 2, 0.26);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, courtDepth + 0.2), deps.mats.roofRidge);
    coping.position.set(sx, 2.82, courtZStart + courtDepth * 0.5);
    ctx.group.add(coping);
  }

  // Ornate Traditional Gatehouse Wall (門樓) at courtyard entrance (local z = courtZEnd)
  addWallWithDoor(ctx, 0, 0, courtZEnd, W + 0.28, 2.95, 0, {
    doorWidth: 1.95,
    doorHeight: 2.45,
    initiallyOpen: false,
    doorLabel: '清寧居朱漆宅門',
    withDoorGods: true,
  });

  // Gatehouse curved miniature tiled roof cap (門樓屋簷)
  const gateRoof = createChineseRoof(3.6, 1.4, 1.05, deps.mats, 0.45, 'gable');
  gateRoof.position.set(0, 2.95, courtZEnd);
  ctx.group.add(gateRoof);

  // Gatehouse stone drum piers (抱鼓石)
  for (const sx of [-1.25, 1.25]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 12), deps.mats.carvedStone);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(sx, 0.34, courtZEnd + 0.38);
    ctx.group.add(drum);
  }

  const gatePlaque = createBuildingPlaque(
    '清寧居',
    '詩書傳家',
    1.85,
    0.66,
    deps.mats,
    deps.interactions,
    '#1c120d',
    '江南傳統書香庭院民居，推開門神朱門即是紅梅庭院、正堂臥房與二樓閣樓書房。'
  );
  gatePlaque.position.set(0, 2.78, courtZEnd + 0.24);
  ctx.group.add(gatePlaque);

  const gateCouplets = createCoupletSet(
    '和順一門有百福',
    '平安二字值千金',
    '吉慶有餘',
    2.0,
    2.25,
    deps.interactions
  );
  gateCouplets.position.set(0, 0.06, courtZEnd + 0.18);
  ctx.group.add(gateCouplets);

  // Pair of quiet warm welcoming red lanterns outside Gatehouse
  for (const lx of [-1.55, 1.55]) {
    const { group: gl } = createRoundLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
      scale: 0.9,
      withLight: lx > 0,
      lightIntensity: 4.8,
      lightDistance: 13,
      lightPriority: 2,
      interactive: true,
      label: '宅門紅燈籠',
    });
    gl.position.set(lx, 2.9, courtZEnd + 0.55);
    ctx.group.add(gl);
  }

  // Courtyard Winter Red Plum Blossom Tree (院中紅梅) + Stone Garden Table & Stools!
  const plumTree = createWinterPlumTree(deps.mats, 1.05);
  plumTree.position.set(-2.5, 0.05, courtZStart + 3.2);
  ctx.group.add(plumTree);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, -2.5, 0, courtZStart + 3.2, 0.7, 2.5, 0.7);

  const stoneTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.74, 12), deps.mats.carvedStone);
  stoneTbl.position.set(2.1, 0.37, courtZStart + 3.1);
  stoneTbl.castShadow = true;
  ctx.group.add(stoneTbl);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 2.1, 0, courtZStart + 3.1, 1.1, 0.8, 1.1);

  const cTang = createTangerineBasket(deps.mats, deps.interactions);
  cTang.position.set(2.1, 0.74, courtZStart + 3.1);
  ctx.group.add(cTang);

  for (const [sx, sz, ry] of [
    [1.3, courtZStart + 3.1, Math.PI / 2],
    [2.9, courtZStart + 3.1, -Math.PI / 2],
  ]) {
    const ss = createWoodenStool(deps.mats, deps.interactions, '庭院石凳');
    ss.position.set(sx, 0.06, sz);
    ss.rotation.y = ry;
    ctx.group.add(ss);
  }

  // Festive lantern string crossing courtyard from house eave to gatehouse!
  const courtString = createLanternString(
    new THREE.Vector3(-2.6, 3.1, courtZStart + 0.5),
    new THREE.Vector3(2.6, 2.9, courtZEnd - 0.5),
    4,
    0.45,
    deps.mats,
    deps.lighting,
    deps.interactions,
    deps.swayList,
    true
  );
  ctx.group.add(courtString);

  /* --- MAIN TWO-STORY RESIDENCE HOUSE --- */
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, y1, D + 0.4), deps.mats.stoneBrick);
  plinth.position.y = y1 * 0.5;
  ctx.group.add(plinth);
  const f1 = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.06, D - 0.1), deps.mats.woodFloor);
  f1.position.y = y1 + 0.01;
  f1.receiveShadow = true;
  ctx.group.add(f1);
  ctx.collision.addLocalSurface(ctx.origin, ctx.rotY, 0, 0, W + 0.4, D + 0.8, 'flat', y1, y1, 'wood', 12);

  // Ground floor exterior walls
  addWallWithDoor(ctx, 0, y1, D * 0.5, W, h1, 0, {
    doorWidth: 1.85,
    doorHeight: 2.38,
    initiallyOpen: true,
    doorLabel: '正堂雕花木門',
    withFuDiamond: true,
  });
  addSolidWall(ctx, 0, y1, -D * 0.5, W, h1, Math.PI);
  addWallWithWindow(ctx, -W * 0.5, y1, 0, D, h1, -Math.PI / 2, {
    winWidth: 1.5,
    withPapercut: true,
  });
  addWallWithWindow(ctx, W * 0.5, y1, 0, D, h1, Math.PI / 2, {
    winWidth: 1.5,
    withPapercut: true,
  });

  // Interior partition creating cozy private Bedroom on right side (x > 1.3)
  addWallWithDoor(ctx, 1.3, y1, 0, D - 0.3, h1, Math.PI / 2, {
    doorWidth: 1.4,
    doorHeight: 2.25,
    doorOffset: -1.1,
    initiallyOpen: false,
    doorLabel: '臥房木門',
    woodWall: true,
  });

  // Wooden staircase on left side climbing to 2nd-floor Attic Study with spacious 1.55m top landing!
  addWoodenStaircase(ctx, -3.55, 0.1, 1.25, 3.7, y1, y2, 'zNeg', ['right']);

  // Second floor slab with stairwell opening
  addSlabWithStairHole(
    ctx,
    y2,
    W,
    D,
    0.2,
    { xMin: -4.25, xMax: -2.75, zMin: -1.8, zMax: 1.95 },
    deps.mats.woodFloor,
    true
  );
  addWoodenRailing(ctx, -2.7, y2, 0.08, 3.75, Math.PI / 2, 0.94);

  // Second floor walls (with operable window overlooking the courtyard plum tree!)
  addWallWithWindow(ctx, 0, y2, D * 0.5, W, h2, 0, {
    winWidth: 2.1,
    winOffset: 0.6,
    withPapercut: false,
    initiallyOpen: true,
  });
  addSolidWall(ctx, 0, y2, -D * 0.5, W, h2, Math.PI);
  addWallWithWindow(ctx, -W * 0.5, y2, 0, D, h2, -Math.PI / 2, { winWidth: 1.4 });
  addWallWithWindow(ctx, W * 0.5, y2, 0, D, h2, Math.PI / 2, { winWidth: 1.4 });

  // Skirt eave + Jiangnan Matouqiang Roof
  ctx.group.add(createSkirtEave(W, D, y2 - 0.2, deps.mats, 0.68));
  const roof = createChineseRoof(W + 0.3, D + 0.3, 2.15, deps.mats, 0.85, 'matou');
  roof.position.y = y2 + h2 - 0.05;
  ctx.group.add(roof);

  /* --- GROUND FLOOR LIVING HALL (中堂) & BEDROOM (臥室) --- */
  // Family Reunion Eight-Immortals Table & Taishi Chairs in Central Hall
  const hallTbl = createBaxianTable(deps.mats, 1.22, 0.82);
  hallTbl.position.set(-0.7, y1, -0.5);
  ctx.group.add(hallTbl);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, -0.7, y1, -0.5, 1.25, 0.84, 1.25);

  const fCake = createNewYearCakeTray(deps.mats, deps.interactions);
  fCake.position.set(-0.92, y1 + 0.82, -0.4);
  ctx.group.add(fCake);
  const fTea = createTeaSet(deps.mats, deps.interactions);
  fTea.position.set(-0.4, y1 + 0.82, -0.65);
  ctx.group.add(fTea);
  const fLamp = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'lantern', true, '中堂桌燈');
  fLamp.position.set(-0.7, y1 + 0.82, -0.88);
  ctx.group.add(fLamp);

  for (const [cx, cz, ry] of [
    [-1.65, -0.5, Math.PI / 2],
    [0.25, -0.5, -Math.PI / 2],
  ]) {
    const ch = createTaishiChair(deps.mats, deps.interactions, '中堂太師椅');
    ch.position.set(cx, y1, cz);
    ch.rotation.y = ry;
    ctx.group.add(ch);
  }

  // Family hall scroll「福壽康寧」on back wall
  const hallScroll = createWallScroll('calligraphy', '福壽康寧', deps.mats, deps.interactions);
  hallScroll.position.set(-0.7, y1 + 1.95, -D * 0.5 + 0.22);
  ctx.group.add(hallScroll);

  // Bedroom (x from +1.5 to +4.4): Traditional Canopy Bed, Interactive Wardrobe, Dressing Desk!
  const bed = createCanopyBed(deps.mats);
  bed.position.set(3.25, y1, -2.0);
  ctx.group.add(bed);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 3.25, y1, -2.0, 2.1, 2.2, 1.7);

  const wardrobe = createInteractiveCabinet(deps.mats, deps.interactions, 1.35, 2.0, 0.56, '臥房紅漆衣櫃');
  wardrobe.position.set(4.15, y1, 1.3);
  wardrobe.rotation.y = -Math.PI / 2;
  ctx.group.add(wardrobe);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 4.15, y1, 1.3, 0.6, 2.0, 1.38);

  const dresser = createDeskWithDrawers(deps.mats, deps.interactions, 1.25, 0.58, 0.78, 2, '梳妝案抽屜');
  dresser.position.set(2.6, y1, 2.75);
  dresser.rotation.y = Math.PI;
  ctx.group.add(dresser);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 2.6, y1, 2.75, 1.28, 0.8, 0.62);

  const bedCandle = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'candle', true, '臥房燭台');
  bedCandle.position.set(2.9, y1 + 0.78, 2.75);
  ctx.group.add(bedCandle);

  const { group: hallL } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
    scale: 0.86,
    withLight: true,
    lightIntensity: 5.5,
    lightDistance: 11,
    lightPriority: 4,
    interactive: true,
    label: '正堂宮燈',
  });
  hallL.position.set(-0.5, y2 - 0.15, 0.5);
  ctx.group.add(hallL);

  /* --- SECOND FLOOR ATTIC STUDY (閣樓書房) --- */
  const studyDesk = createDeskWithDrawers(deps.mats, deps.interactions, 1.85, 0.78, 0.82, 3, '書案抽屜');
  studyDesk.position.set(1.2, y2, 1.85);
  studyDesk.rotation.y = Math.PI;
  ctx.group.add(studyDesk);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 1.2, y2, 1.85, 1.88, 0.84, 0.8);

  // Fresh red Xuan paper couplet being written on scholar's desk + table lamp + plum vase!
  const deskPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.34), deps.mats.paperRed);
  deskPaper.rotation.x = -Math.PI / 2;
  deskPaper.position.set(1.15, y2 + 0.83, 1.82);
  ctx.group.add(deskPaper);

  const studyLamp = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'lantern', true, '書房宮燈');
  studyLamp.position.set(1.85, y2 + 0.82, 1.75);
  ctx.group.add(studyLamp);

  const vase = createPlumVase(deps.mats, 0.85);
  vase.position.set(0.48, y2 + 0.82, 1.75);
  ctx.group.add(vase);

  const studyChair = createTaishiChair(deps.mats, deps.interactions, '書房太師椅');
  studyChair.position.set(1.2, y2, 0.85);
  ctx.group.add(studyChair);

  const studyChest = createInteractiveChest(deps.mats, deps.interactions, '藏書樟木箱');
  studyChest.position.set(3.4, y2, -1.8);
  ctx.group.add(studyChest);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 3.4, y2, -1.8, 0.92, 0.55, 0.56);

  const studyScroll = createWallScroll('plum', '臘梅報春', deps.mats, deps.interactions);
  studyScroll.position.set(1.2, y2 + 1.65, -D * 0.5 + 0.22);
  ctx.group.add(studyScroll);

  const { group: studyL } = createRoundLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
    scale: 0.78,
    withLight: true,
    lightIntensity: 4.8,
    lightDistance: 10,
    lightPriority: 3,
    interactive: true,
    label: '閣樓書房燈籠',
  });
  studyL.position.set(1.2, y2 + h2 - 0.2, -0.2);
  ctx.group.add(studyL);

  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '清寧居 · 紅梅庭院', '庭院深深臘梅香', 0, courtZStart + courtDepth * 0.5, W, courtDepth, 0, 4.5, false);
  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '清寧居 · 正堂與臥室', '溫馨守歲居家室', 0, 0, W, D, y1, y2, true);
  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '清寧居 · 二樓閣樓書房', '憑窗對梅寫春聯', 0, 0, W, D, y2, y2 + h2, true);

  syncLanternLights(ctx.group);
  syncSeats(ctx.group);
}

/* ============================================================================
 * 6. 「翰墨齋」 HANMO STUDIO — Calligraphy, Paper-Cut & Lantern Workshop
 * ==========================================================================*/
export function buildHanmoStudio(deps: WorldBuilderDeps): void {
  const ctx = makeBuildingContext(deps, 14.2, 0, -11.5, -Math.PI / 2 - 0.05);
  const W = 8.4;
  const D = 6.6;
  const y1 = 0.22;
  const h1 = 3.55;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, y1, D + 0.4), deps.mats.stoneBrick);
  plinth.position.y = y1 * 0.5;
  ctx.group.add(plinth);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.06, D - 0.1), deps.mats.woodFloor);
  floor.position.y = y1 + 0.01;
  floor.receiveShadow = true;
  ctx.group.add(floor);
  ctx.collision.addLocalSurface(ctx.origin, ctx.rotY, 0, 0, W + 0.5, D + 0.8, 'flat', y1, y1, 'wood', 12);

  // Exterior walls with front door & side/back operable paper-cut lattice windows
  addWallWithDoor(ctx, 0, y1, D * 0.5, W, h1, 0, {
    doorWidth: 1.9,
    doorHeight: 2.4,
    initiallyOpen: true,
    doorLabel: '翰墨齋木門',
    withFuDiamond: true,
  });
  addWallWithWindow(ctx, 0, y1, -D * 0.5, W, h1, Math.PI, {
    winWidth: 2.0,
    withPapercut: true,
  });
  addWallWithWindow(ctx, -W * 0.5, y1, 0, D, h1, -Math.PI / 2, {
    winWidth: 1.7,
    withPapercut: true,
  });
  addWallWithWindow(ctx, W * 0.5, y1, 0, D, h1, Math.PI / 2, {
    winWidth: 1.7,
    withPapercut: true,
  });

  addCeilingBeams(ctx, W, D, y1 + h1 - 0.25, 4);
  const roof = createChineseRoof(W + 0.3, D + 0.3, 2.05, deps.mats, 0.85, 'hipGable');
  roof.position.y = y1 + h1 - 0.05;
  ctx.group.add(roof);

  // Plaque, Couplets, Festive Fish Lanterns (魚燈) hanging under front eaves!
  const plaque = createBuildingPlaque(
    '翰墨齋',
    '歲朝揮春 · 花燈工坊',
    2.3,
    0.78,
    deps.mats,
    deps.interactions,
    '#1b1a18',
    '古鎮文房花燈工坊，手繪宮燈、紮製錦鯉魚燈與書寫灑金春聯之雅室。'
  );
  plaque.position.set(0, y1 + 3.05, D * 0.5 + 0.25);
  ctx.group.add(plaque);

  const couplets = createCoupletSet(
    '墨韻書香迎瑞氣',
    '花燈剪紙賀新年',
    '文運昌隆',
    2.0,
    2.3,
    deps.interactions
  );
  couplets.position.set(0, y1, D * 0.5 + 0.18);
  ctx.group.add(couplets);

  for (const fx of [-2.4, 2.4]) {
    const fish = createFishLantern(deps.mats, deps.swayList, 1.05);
    fish.position.set(fx, y1 + 2.85, D * 0.5 + 0.65);
    ctx.group.add(fish);
  }
  const { group: extLan } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
    scale: 0.9,
    withLight: true,
    lightIntensity: 5.2,
    lightDistance: 13,
    lightPriority: 3,
  });
  extLan.position.set(0, y1 + 3.25, D * 0.5 + 0.8);
  ctx.group.add(extLan);

  /* --- ARTISAN STUDIO INTERIOR --- */
  // Long calligraphy & lantern-crafting workbench in center
  const bench = createDeskWithDrawers(deps.mats, deps.interactions, 2.8, 0.9, 0.84, 3, '文房抽屜');
  bench.position.set(0, y1, 0.2);
  ctx.group.add(bench);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 0, y1, 0.2, 2.84, 0.86, 0.92);

  // Red paper sheets, inkstone, lantern lamp & red envelopes on workbench
  const redSheet = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.42), deps.mats.paperRed);
  redSheet.rotation.x = -Math.PI / 2;
  redSheet.position.set(-0.35, y1 + 0.85, 0.22);
  ctx.group.add(redSheet);

  const wLamp = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'lantern', true, '工坊繪燈盞');
  wLamp.position.set(0.95, y1 + 0.84, 0.18);
  ctx.group.add(wLamp);

  const wEnv = createRedEnvelopes(deps.mats, deps.interactions);
  wEnv.position.set(0.45, y1 + 0.84, 0.32);
  ctx.group.add(wEnv);

  const vase = createPlumVase(deps.mats, 0.9);
  vase.position.set(-1.15, y1 + 0.84, 0.1);
  ctx.group.add(vase);

  // Interactive hanging lanterns array inside the workshop ceiling!
  for (const [lx, lz] of [
    [-2.0, -0.5],
    [2.0, -0.5],
    [0, -1.6],
  ]) {
    const { group: il } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
      scale: 0.82,
      withLight: lx === 0,
      lightIntensity: 5.5,
      lightDistance: 11,
      lightPriority: 4,
      interactive: true,
      label: '工坊懸掛花燈',
    });
    il.position.set(lx, y1 + h1 - 0.3, lz);
    ctx.group.add(il);
  }

  // Hanging fish lantern inside too
  const inFish = createFishLantern(deps.mats, deps.swayList, 0.9);
  inFish.position.set(-1.8, y1 + 2.55, 1.4);
  ctx.group.add(inFish);

  // Cabinets, stools & painting scrolls
  const cab = createInteractiveCabinet(deps.mats, deps.interactions, 1.4, 2.0, 0.55, '宣紙筆墨櫃');
  cab.position.set(-3.1, y1, -2.5);
  ctx.group.add(cab);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, -3.1, y1, -2.5, 1.44, 2.0, 0.58);

  const chest = createInteractiveChest(deps.mats, deps.interactions, '燈彩錦綢箱');
  chest.position.set(2.9, y1, -2.3);
  ctx.group.add(chest);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 2.9, y1, -2.3, 0.92, 0.55, 0.56);

  const seatBench = createWoodenBench(deps.mats, deps.interactions, 1.5, '工坊木凳');
  seatBench.position.set(0, y1, -1.05);
  ctx.group.add(seatBench);

  const scr1 = createWallScroll('plum', '疏影橫斜', deps.mats, deps.interactions);
  scr1.position.set(2.6, y1 + 1.85, -D * 0.5 + 0.22);
  ctx.group.add(scr1);

  const knot = createChineseKnot(deps.mats, 1.35);
  knot.position.set(-1.5, y1 + 2.1, -D * 0.5 + 0.24);
  ctx.group.add(knot);

  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '翰墨齋 · 花燈工坊', '墨香盈室彩燈明', 0, 0, W, D, y1, y1 + h1, true);
  syncLanternLights(ctx.group);
  syncSeats(ctx.group);

  deps.waterReflectionPoints.push({
    pos: new THREE.Vector3(10.0, 3.0, -11.5),
    color: new THREE.Color(0xff8432),
  });
}

/* ============================================================================
 * 7. 「迎福酒肆」 YINGFU TAVERN — Two-Story Corner Wine House with Upper Gallery
 * ==========================================================================*/
export function buildYingfuTavern(deps: WorldBuilderDeps): void {
  const ctx = makeBuildingContext(deps, 16.8, 0, 11.8, -Math.PI / 2 + 0.08);
  const W = 9.4;
  const D = 7.4;
  const y1 = 0.24;
  const h1 = 3.35;
  const y2 = y1 + h1;
  const h2 = 3.0;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, y1, D + 0.5), deps.mats.stoneBrick);
  plinth.position.y = y1 * 0.5;
  ctx.group.add(plinth);
  const f1 = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.06, D - 0.1), deps.mats.interiorBrick);
  f1.position.y = y1 + 0.01;
  f1.receiveShadow = true;
  ctx.group.add(f1);
  ctx.collision.addLocalSurface(ctx.origin, ctx.rotY, 0, 0, W + 0.5, D + 0.8, 'flat', y1, y1, 'stone', 12);

  // Ground floor walls
  addWallWithDoor(ctx, 0, y1, D * 0.5, W, h1, 0, {
    doorWidth: 2.15,
    doorHeight: 2.5,
    initiallyOpen: true,
    doorLabel: '酒肆木門',
    withFuDiamond: true,
    woodWall: true,
  });
  addSolidWall(ctx, 0, y1, -D * 0.5, W, h1, Math.PI);
  addWallWithWindow(ctx, -W * 0.5, y1, 0, D, h1, -Math.PI / 2, {
    winWidth: 1.8,
    withPapercut: true,
  });
  addWallWithWindow(ctx, W * 0.5, y1, 0, D, h1, Math.PI / 2, {
    winWidth: 1.8,
    withPapercut: true,
  });

  // Real wooden staircase along right wall climbing to 2nd-floor dining gallery with spacious 1.6m top landing!
  addWoodenStaircase(ctx, 3.6, 0.0, 1.35, 3.8, y1, y2, 'zNeg', ['left']);

  // Second floor slab with stairwell opening
  addSlabWithStairHole(
    ctx,
    y2,
    W,
    D,
    0.2,
    { xMin: 2.8, xMax: 4.4, zMin: -1.95, zMax: 1.9 },
    deps.mats.woodFloor,
    true
  );
  addWoodenRailing(ctx, 2.75, y2, -0.02, 3.85, Math.PI / 2, 0.96);

  // Second floor walls with operable night-view windows overlooking the river & square
  addWallWithWindow(ctx, 0, y2, D * 0.5, W, h2, 0, {
    winWidth: 2.3,
    winOffset: -0.6,
    initiallyOpen: true,
  });
  addWallWithWindow(ctx, 0, y2, -D * 0.5, W, h2, Math.PI, { winWidth: 1.9 });
  addWallWithWindow(ctx, -W * 0.5, y2, 0, D, h2, -Math.PI / 2, { winWidth: 1.8, withPapercut: true });
  addSolidWall(ctx, W * 0.5, y2, 0, D, h2, Math.PI / 2);

  ctx.group.add(createSkirtEave(W, D, y2 - 0.25, deps.mats, 0.72));
  const roof = createChineseRoof(W + 0.4, D + 0.4, 2.25, deps.mats, 0.9, 'hipGable');
  roof.position.y = y2 + h2 - 0.05;
  ctx.group.add(roof);

  // Tavern Plaque, Couplets, Red Wine Pennant Flag (酒旗「迎福春」) & Festive Lantern Cluster
  const plaque = createBuildingPlaque(
    '迎福酒肆',
    '屠蘇春酒 · 歲宴小酌',
    2.6,
    0.88,
    deps.mats,
    deps.interactions,
    '#5e110e',
    '古鎮臨河酒肆，陳釀屠蘇春酒與花雕，紅燈高懸，酒旗迎冬夜微風輕揚。'
  );
  plaque.position.set(0, y1 + 3.05, D * 0.5 + 0.28);
  ctx.group.add(plaque);

  const couplets = createCoupletSet(
    '春風送暖入屠蘇',
    '爆竹聲中一歲除',
    '迎春納福',
    2.25,
    2.45,
    deps.interactions
  );
  couplets.position.set(0, y1, D * 0.5 + 0.18);
  ctx.group.add(couplets);

  const wineFlag = createShopFlag('屠蘇美酒', deps.mats, deps.swayList, '#9e1918');
  wineFlag.position.set(-W * 0.5 - 0.1, y1 + 2.9, D * 0.5 + 0.2);
  wineFlag.rotation.y = Math.PI + 0.35;
  ctx.group.add(wineFlag);

  for (const lx of [-3.4, -1.6, 1.6, 3.4]) {
    const { group: l } = createRoundLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
      scale: 0.96,
      withLight: Math.abs(lx) < 2.0,
      lightIntensity: 5.8,
      lightDistance: 15,
      lightPriority: 3,
      interactive: Math.abs(lx) < 2.0,
      label: '酒肆門燈',
    });
    l.position.set(lx, y1 + h1 - 0.2, D * 0.5 + 0.65);
    ctx.group.add(l);
  }

  /* --- GROUND FLOOR TAVERN INTERIOR --- */
  // Wine Bar Counter along North-Left wall with stacked terracotta wine jars (酒罈)!
  const bar = createDeskWithDrawers(deps.mats, deps.interactions, 3.0, 0.8, 0.94, 3, '酒櫃抽屜');
  bar.position.set(-2.2, y1, -2.35);
  ctx.group.add(bar);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, -2.2, y1, -2.35, 3.05, 0.96, 0.84);

  const barLamp = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'lantern', true, '酒肆櫃檯燈');
  barLamp.position.set(-3.2, y1 + 0.94, -2.35);
  ctx.group.add(barLamp);
  const barCake = createNewYearCakeTray(deps.mats, deps.interactions);
  barCake.position.set(-1.5, y1 + 0.94, -2.3);
  ctx.group.add(barCake);

  // Terracotta Wine Jars lined neatly beside counter & corner!
  for (let i = 0; i < 4; i++) {
    const jar = createWineJar(deps.mats, 1.05);
    jar.position.set(-4.0 + i * 0.62, y1, -3.15);
    ctx.group.add(jar);
  }
  const bigJar1 = createWineJar(deps.mats, 1.25);
  bigJar1.position.set(-4.0, y1, 2.4);
  ctx.group.add(bigJar1);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, -4.0, y1, 2.4, 0.65, 0.9, 0.65);

  // Tavern wooden dining tables & long benches (all sittable!)
  for (const [tx, tz] of [
    [-2.1, 1.2],
    [0.9, 0.8],
  ]) {
    const tbl = createBaxianTable(deps.mats, 1.2, 0.8);
    tbl.position.set(tx, y1, tz);
    ctx.group.add(tbl);
    ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, tx, y1, tz, 1.22, 0.82, 1.22);

    const b1 = createWoodenBench(deps.mats, deps.interactions, 1.2, '酒肆長凳');
    b1.position.set(tx, y1, tz + 0.92);
    b1.rotation.y = Math.PI;
    ctx.group.add(b1);

    const b2 = createWoodenBench(deps.mats, deps.interactions, 1.2, '酒肆長凳');
    b2.position.set(tx, y1, tz - 0.92);
    ctx.group.add(b2);

    const tray = createTangerineBasket(deps.mats);
    tray.position.set(tx, y1 + 0.8, tz);
    ctx.group.add(tray);
  }

  const { group: tavL1 } = createRoundLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
    scale: 1.05,
    withLight: true,
    lightIntensity: 6.4,
    lightDistance: 13,
    lightPriority: 4,
    interactive: true,
    label: '酒肆一樓大紅燈籠',
  });
  tavL1.position.set(-0.6, y2 - 0.15, 0.2);
  ctx.group.add(tavL1);

  /* --- SECOND FLOOR UPPER DINING GALLERY --- */
  const upTbl = createRoundTeaTable(deps.mats, 0.72, 0.8);
  upTbl.position.set(-1.3, y2, 0.6);
  ctx.group.add(upTbl);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, -1.3, y2, 0.6, 1.45, 0.82, 1.45);

  const upCake = createNewYearCakeTray(deps.mats, deps.interactions);
  upCake.position.set(-1.1, y2 + 0.8, 0.55);
  ctx.group.add(upCake);
  const upLamp = createTableLamp(deps.mats, deps.lighting, deps.interactions, 'candle', true, '二樓雅間紅燭');
  upLamp.position.set(-1.55, y2 + 0.8, 0.65);
  ctx.group.add(upLamp);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const ch = createWoodenStool(deps.mats, deps.interactions, '二樓酒樓方凳');
    ch.position.set(-1.3 + Math.cos(a) * 1.02, y2, 0.6 + Math.sin(a) * 1.02);
    ch.rotation.y = -a + Math.PI / 2;
    ctx.group.add(ch);
  }

  const upScreen = createFoldingScreen(deps.mats);
  upScreen.position.set(-2.2, y2, -2.1);
  ctx.group.add(upScreen);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, -2.2, y2, -2.1, 1.8, 1.85, 0.45);

  const upCab = createInteractiveCabinet(deps.mats, deps.interactions, 1.35, 1.9, 0.54, '二樓藏酒櫃');
  upCab.position.set(0.4, y2, -D * 0.5 + 0.55);
  ctx.group.add(upCab);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 0.4, y2, -D * 0.5 + 0.55, 1.38, 1.9, 0.58);

  const { group: tavL2 } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
    scale: 0.9,
    withLight: true,
    lightIntensity: 5.8,
    lightDistance: 12,
    lightPriority: 4,
    interactive: true,
    label: '酒肆二樓宮燈',
  });
  tavL2.position.set(-1.2, y2 + h2 - 0.18, 0.4);
  ctx.group.add(tavL2);

  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '迎福酒肆 · 一樓大堂', '酒香燈暖迎新春', 0, 0, W, D, y1, y2, true);
  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '迎福酒肆 · 二樓雅座', '憑窗覽盡古鎮夜景', 0, 0, W, D, y2, y2 + h2, true);

  syncLanternLights(ctx.group);
  syncSeats(ctx.group);

  deps.waterReflectionPoints.push({
    pos: new THREE.Vector3(12.2, 3.2, 11.8),
    color: new THREE.Color(0xff4e1d),
  });
}

/* ============================================================================
 * 8. ICONIC LANDMARKS: PAIFANG ARCHWAY, WATERSIDE PAVILION, PLAZA STALLS & TREES
 * ==========================================================================*/

/** Town Entrance Memorial Archway (錦水迎春牌坊) */
export function buildPaifangArchway(deps: WorldBuilderDeps): void {
  const ctx = makeBuildingContext(deps, -11.2, 0, 20.8, 0);
  const span = 6.6;

  // 4 tall vermilion timber pillars on carved stone drum plinths
  const xs = [-span * 0.5, -1.85, 1.85, span * 0.5];
  xs.forEach((px, idx) => {
    const h = idx === 1 || idx === 2 ? 5.2 : 4.2;
    const col = createTimberColumn(h, 0.18, deps.mats, true);
    col.position.set(px, 0, 0);
    ctx.group.add(col);
    ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, px, 0, 0, 0.56, h, 0.56);
  });

  // Ornate crossbeams (額枋)
  const beamMain = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.32, 0.28), deps.mats.redWood);
  beamMain.position.set(0, 4.15, 0);
  ctx.group.add(beamMain);
  const beamTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 0.24), deps.mats.darkWood);
  beamTop.position.set(0, 4.95, 0);
  ctx.group.add(beamTop);

  for (const sx of [-1, 1]) {
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.26, 0.24), deps.mats.redWood);
    sideBeam.position.set(sx * 2.6, 3.65, 0);
    ctx.group.add(sideBeam);

    const sideRoof = createChineseRoof(2.0, 1.05, 0.72, deps.mats, 0.35, 'gable');
    sideRoof.position.set(sx * 2.6, 4.12, 0);
    ctx.group.add(sideRoof);
  }

  // Central grand upturned archway roof
  const mainRoof = createChineseRoof(4.3, 1.35, 1.15, deps.mats, 0.48, 'hipGable');
  mainRoof.position.set(0, 5.1, 0);
  ctx.group.add(mainRoof);

  // Ceremonial Plaque「錦水迎春」on both sides!
  const plaqueF = createBuildingPlaque(
    '錦水迎春',
    '江南古鎮',
    2.45,
    0.8,
    deps.mats,
    deps.interactions,
    '#4f0e0d',
    '古鎮迎春牌坊，穿坊而入便是燈火璀璨的錦水老街與石橋河岸。'
  );
  plaqueF.position.set(0, 4.55, 0.16);
  ctx.group.add(plaqueF);

  const plaqueB = createBuildingPlaque('錦水迎春', '江南古鎮', 2.45, 0.8, deps.mats, undefined, '#4f0e0d');
  plaqueB.position.set(0, 4.55, -0.16);
  plaqueB.rotation.y = Math.PI;
  ctx.group.add(plaqueB);

  // Hanging red lanterns & giant Chinese knots under archway
  for (const lx of [-2.6, -1.1, 1.1, 2.6]) {
    const { group: lan } = createRoundLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
      scale: 0.96,
      withLight: Math.abs(lx) < 1.5,
      lightIntensity: 5.8,
      lightDistance: 15,
      lightPriority: 3,
    });
    lan.position.set(lx, Math.abs(lx) < 1.5 ? 4.0 : 3.55, 0);
    ctx.group.add(lan);
  }

  syncLanternLights(ctx.group);
}

/** Waterside Hexagonal Viewing Pavilion (臨水賞月亭) */
export function buildWatersidePavilion(deps: WorldBuilderDeps): void {
  const ctx = makeBuildingContext(deps, -5.8, 0, -13.0, 0);
  const R = 2.45;
  const y1 = 0.28;
  const h = 3.25;

  // Hexagonal stone pier platform
  const base = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.35, R + 0.5, y1 + 1.2, 6), deps.mats.stoneBrick);
  base.position.y = y1 - 0.6;
  base.receiveShadow = true;
  ctx.group.add(base);
  ctx.collision.addLocalSurface(ctx.origin, ctx.rotY, 0, 0, R * 2.1, R * 2.1, 'flat', y1, y1, 'stone', 16);

  // 6 Vermilion columns + carved wooden perimeter benches on 4 sides (2 sides open to enter!)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    const cx = Math.cos(a) * (R - 0.15);
    const cz = Math.sin(a) * (R - 0.15);
    const col = createTimberColumn(h, 0.12, deps.mats, true);
    col.position.set(cx, y1, cz);
    ctx.group.add(col);
    ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, cx, y1, cz, 0.34, h, 0.34);

    // Add carved wooden bench + balustrade along waterside edges (skip West entry sides i=2,3)
    if (i !== 2 && i !== 3) {
      const aNext = ((i + 1) * Math.PI * 2) / 6;
      const mx = (Math.cos(a) + Math.cos(aNext)) * 0.5 * (R - 0.25);
      const mz = (Math.sin(a) + Math.sin(aNext)) * 0.5 * (R - 0.25);
      const edgeAngle = Math.atan2(mz, mx);

      const bench = createWoodenBench(deps.mats, deps.interactions, 1.7, '賞月亭美人靠');
      bench.position.set(mx * 0.88, y1, mz * 0.88);
      bench.rotation.y = -edgeAngle - Math.PI / 2;
      ctx.group.add(bench);
    }
  }

  // Sweeping Hexagonal Pointed Tiled Roof (六角攢尖頂) with gilded roof finial (寶頂)
  const roofLower = new THREE.Mesh(new THREE.ConeGeometry(R + 1.15, 1.35, 6), deps.mats.roofTiles);
  roofLower.position.y = y1 + h + 0.55;
  roofLower.castShadow = true;
  ctx.group.add(roofLower);

  const roofUpper = new THREE.Mesh(new THREE.ConeGeometry(R * 0.65, 1.3, 6), deps.mats.roofTiles);
  roofUpper.position.y = y1 + h + 1.45;
  ctx.group.add(roofUpper);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), deps.mats.gold);
  finial.position.y = y1 + h + 2.15;
  ctx.group.add(finial);

  // Central hanging Palace Lantern & Interactive Wind Chime!
  const { group: pavL } = createPalaceLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
    scale: 1.05,
    withLight: true,
    lightIntensity: 6.2,
    lightDistance: 15,
    lightPriority: 3,
    interactive: true,
    label: '賞月亭宮燈',
  });
  pavL.position.set(0, y1 + h + 0.1, 0);
  ctx.group.add(pavL);

  const chime = createWindChime(deps.mats, deps.interactions, deps.swayList);
  chime.position.set(1.5, y1 + h - 0.15, 0.9);
  ctx.group.add(chime);

  ctx.collision.addLocalZone(ctx.origin, ctx.rotY, '臨水賞月亭', '清風拂鈴映河燈', 0, 0, R * 2.2, R * 2.2, y1, y1 + h, false);
  syncLanternLights(ctx.group);
  syncSeats(ctx.group);

  deps.waterReflectionPoints.push({
    pos: new THREE.Vector3(-5.8, 3.0, -13.0),
    color: new THREE.Color(0xff9238),
  });
}

/** Open-Air Festival Square New Year Stall (歲朝年節花燈攤) */
export function buildFestivalPlazaStall(deps: WorldBuilderDeps): void {
  const ctx = makeBuildingContext(deps, -7.8, 0, -3.5, Math.PI / 2 - 0.12);

  // Wooden stall canopy frame
  for (const sx of [-1.45, 1.45]) {
    for (const sz of [-0.65, 0.65]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 0.1), deps.mats.redWood);
      post.position.set(sx, 1.25, sz);
      post.castShadow = true;
      ctx.group.add(post);
    }
  }
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 1.9), deps.mats.redSilk);
  canopy.position.set(0, 2.52, 0);
  canopy.rotation.x = 0.12;
  ctx.group.add(canopy);

  // Stall display counter
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.84, 0.95), deps.mats.warmWood);
  table.position.set(0, 0.42, 0);
  table.castShadow = true;
  table.receiveShadow = true;
  ctx.group.add(table);
  ctx.collision.addLocalCollider(ctx.origin, ctx.rotY, 0, 0, 0, 3.0, 1.2, 1.1);

  // Festive goods on outdoor stall (inspectable!)
  const stand = createTanghuluStand(deps.mats, deps.interactions);
  stand.position.set(-1.85, 0, 0.2);
  ctx.group.add(stand);

  const cake = createNewYearCakeTray(deps.mats, deps.interactions);
  cake.position.set(-0.75, 0.84, 0.05);
  ctx.group.add(cake);
  const gift = createRedGiftBox(deps.mats, deps.interactions, 0.28);
  gift.position.set(0.05, 0.84, 0);
  ctx.group.add(gift);
  const basket = createTangerineBasket(deps.mats, deps.interactions);
  basket.position.set(0.85, 0.84, 0.05);
  ctx.group.add(basket);

  // Hanging lanterns under stall canopy
  for (const lx of [-1.1, 1.1]) {
    const { group: l } = createRoundLantern(deps.mats, deps.lighting, deps.interactions, deps.swayList, {
      scale: 0.72,
      withLight: lx < 0,
      lightIntensity: 4.5,
      lightDistance: 11,
      lightPriority: 2,
    });
    l.position.set(lx, 2.45, 0.72);
    ctx.group.add(l);
  }

  syncLanternLights(ctx.group);
}

/** Gnarled Winter Red Plum Blossom Tree (歲寒紅梅樹) */
export function createWinterPlumTree(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11 * scale, 0.2 * scale, 2.1 * scale, 8),
    mats.bark
  );
  trunk.position.y = 1.0 * scale;
  trunk.rotation.z = 0.14;
  trunk.castShadow = true;
  g.add(trunk);

  const branches: [number, number, number, number, number, number][] = [
    [-0.55, 2.15, 0.25, 0.65, 0.1, 1.45],
    [0.62, 2.25, -0.2, -0.7, -0.15, 1.5],
    [0.1, 2.5, 0.52, -0.15, 0.55, 1.3],
    [-0.25, 2.45, -0.45, 0.25, -0.5, 1.25],
  ];

  for (const [bx, by, bz, rz, rx, len] of branches) {
    const br = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035 * scale, 0.075 * scale, len * scale, 6),
      mats.bark
    );
    br.position.set(bx * scale, by * scale, bz * scale);
    br.rotation.set(rx, 0, rz);
    br.castShadow = true;
    g.add(br);

    // Clusters of winter red plum blossoms along branch tips
    for (let k = 0; k < 4; k++) {
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry((0.28 + (k % 2) * 0.12) * scale, 1),
        mats.plumBlossom
      );
      puff.position.set(
        (bx * 1.45 + (k - 1.5) * 0.28) * scale,
        (by + 0.45 + (k % 2) * 0.22) * scale,
        (bz * 1.4 + ((k + 1) % 3 - 1) * 0.25) * scale
      );
      g.add(puff);
    }
  }
  return g;
}

/** Graceful Winter Waterside Willow Tree (河岸垂柳) */
export function createWillowTree(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * scale, 0.28 * scale, 3.2 * scale, 8),
    mats.bark
  );
  trunk.position.y = 1.6 * scale;
  trunk.rotation.z = 0.12;
  trunk.castShadow = true;
  g.add(trunk);

  // Dark nocturnal foliage crown + hanging winter willow strands
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.95 * scale, 1),
      mats.foliageDark
    );
    crown.position.set(
      Math.cos(a) * 0.9 * scale,
      (3.3 + (i % 2) * 0.45) * scale,
      Math.sin(a) * 0.9 * scale
    );
    g.add(crown);

    // Drooping willow curtain strand
    const strand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06 * scale, 0.02 * scale, 2.1 * scale, 5),
      mats.foliageDark
    );
    strand.position.set(
      Math.cos(a) * 1.45 * scale,
      2.2 * scale,
      Math.sin(a) * 1.45 * scale
    );
    g.add(strand);
  }
  return g;
}

/**
 * Street Lantern Posts, Overhead Street Lantern Strings, Riverbank Benches & Festive Street Details
 */
export function buildStreetscapeDecor(deps: WorldBuilderDeps): void {
  // Street wooden lantern posts placed organically along promenades, square & lanes
  const postConfigs: [number, number, number, boolean][] = [
    [-7.8, 17.8, Math.PI * 0.5, true],
    [-14.6, 17.8, -Math.PI * 0.5, false],
    [-4.8, 4.4, Math.PI * 0.5, true],
    [-10.2, -13.8, 0, true],
    [10.2, 4.2, -Math.PI * 0.5, true],
    [10.2, -4.5, -Math.PI * 0.5, false],
    [11.8, 17.2, -Math.PI * 0.5, true],
  ];

  for (const [px, pz, ry, withLight] of postConfigs) {
    const post = createLanternPost(
      deps.mats,
      deps.lighting,
      deps.interactions,
      deps.swayList,
      3.55,
      withLight
    );
    post.position.set(px, 0, pz);
    post.rotation.y = ry;
    deps.scene.add(post);
    syncLanternLights(post);
    deps.collision.addWorldCollider(px, pz, 0.52, 0.52, 0, 3.8);

    // If close to canal, register water reflection point
    if (Math.abs(px - 2.0) < 9.5) {
      deps.waterReflectionPoints.push({
        pos: new THREE.Vector3(px, 3.2, pz),
        color: new THREE.Color(0xff8e34),
      });
    }
  }

  // Festive overhead red lantern strings spanning gracefully across the Festival Street & Plaza!
  const strings: [THREE.Vector3, THREE.Vector3, number][] = [
    [new THREE.Vector3(-14.2, 4.4, 14.2), new THREE.Vector3(-6.8, 4.5, 13.5), 5],
    [new THREE.Vector3(-12.5, 4.5, 2.5), new THREE.Vector3(-6.2, 4.4, 5.2), 5],
    [new THREE.Vector3(-12.2, 4.4, -8.5), new THREE.Vector3(-7.4, 4.3, -11.5), 4],
    [new THREE.Vector3(10.8, 4.3, -6.5), new THREE.Vector3(14.8, 3.8, -4.5), 4],
    [new THREE.Vector3(11.4, 4.3, 6.2), new THREE.Vector3(14.8, 3.8, 3.6), 4],
  ];
  for (const [a, b, cnt] of strings) {
    const str = createLanternString(
      a,
      b,
      cnt,
      0.55,
      deps.mats,
      deps.lighting,
      deps.interactions,
      deps.swayList,
      true
    );
    deps.scene.add(str);
    syncLanternLights(str);
  }

  // Waterside Wooden Resting Benches (sittable!) & Kumquat Pots along canal promenade
  const benches: [number, number, number][] = [
    [-3.6, 13.5, Math.PI / 2],
    [-4.8, -6.5, Math.PI / 2],
    [9.6, 7.2, -Math.PI / 2],
  ];
  for (const [bx, bz, ry] of benches) {
    const b = createWoodenBench(deps.mats, deps.interactions, 1.65, '河畔木凳');
    b.position.set(bx, 0, bz);
    b.rotation.y = ry;
    deps.scene.add(b);
    syncSeats(b);
    deps.collision.addWorldCollider(bx, bz, 0.5, 1.7, 0, 0.6, ry);
  }

  // Winter Plum Trees & Waterside Weeping Willows framing the Jiangnan water town organically
  const plumSpots: [number, number, number][] = [
    [-16.2, 16.5, 1.2],
    [-6.6, -20.5, 1.15],
    [-17.2, -16.5, 1.25],
    [13.4, -2.8, 0.95],
    [12.8, 2.4, 1.0],
    [22.0, 16.5, 1.2],
  ];
  for (const [tx, tz, sc] of plumSpots) {
    const t = createWinterPlumTree(deps.mats, sc);
    t.position.set(tx, 0, tz);
    t.rotation.y = tx * 0.7;
    deps.scene.add(t);
    deps.collision.addWorldCollider(tx, tz, 0.7, 0.7, 0, 3.0);
  }

  const willowSpots: [number, number, number][] = [
    [-1.4, 19.5, 1.15],
    [-3.5, -22.5, 1.2],
    [10.2, 19.0, 1.15],
    [8.2, -18.5, 1.25],
  ];
  for (const [wx, wz, sc] of willowSpots) {
    const w = createWillowTree(deps.mats, sc);
    w.position.set(wx, 0, wz);
    w.rotation.y = wz * 0.4;
    deps.scene.add(w);
    deps.collision.addWorldCollider(wx, wz, 0.85, 0.85, 0, 3.5);
  }
}
