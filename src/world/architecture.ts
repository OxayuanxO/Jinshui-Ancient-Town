import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { CollisionSystem } from './collision';
import { InteractionSystem } from './interaction';
import { createFuDiamond } from './festiveDecor';

export interface BuildingContext {
  group: THREE.Group;
  origin: THREE.Vector3;
  rotY: number;
  mats: MaterialLibrary;
  collision: CollisionSystem;
  interactions: InteractionSystem;
}

/**
 * Create a curved Ming-Qing Chinese roof slope mesh with overhanging eaves and upturned corner flying eaves (飛簷翹角).
 */
export function createChineseRoof(
  width: number,
  depth: number,
  ridgeHeight: number,
  mats: MaterialLibrary,
  overhang = 0.85,
  style: 'gable' | 'hipGable' | 'matou' = 'hipGable'
): THREE.Group {
  const g = new THREE.Group();
  const rw = width + overhang * 2;
  const rd = depth + overhang * 2;
  const segX = 16;
  const segZ = 10;

  // Build front (+Z) and back (-Z) curved tiled roof slopes
  for (const side of [-1, 1]) {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let iz = 0; iz <= segZ; iz++) {
      const tz = iz / segZ; // 0 = ridge, 1 = eave edge
      // Authentic concave Jiangnan roof sag curve (舉折)
      const baseY = ridgeHeight * Math.pow(1 - tz, 1.38);
      const z = side * tz * (rd * 0.5);

      for (let ix = 0; ix <= segX; ix++) {
        const tx = ix / segX; // 0..1 across width
        const nx = (tx - 0.5) * 2; // -1..1
        // Corner flare & upturned flying eave tip (飛簷翹角)
        const cornerFactor = Math.pow(Math.abs(nx), 2.4) * Math.pow(tz, 2.0);
        const cornerLift = cornerFactor * (style === 'hipGable' ? 0.52 : 0.32);
        const xSpread = 1 + cornerFactor * 0.08;
        const x = nx * (rw * 0.5) * xSpread;
        const y = baseY + cornerLift;

        positions.push(x, y, z);
        uvs.push(tx * (rw / 2.2), tz * (rd / 2.4));
      }
    }

    for (let iz = 0; iz < segZ; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iz * (segX + 1) + ix;
        const b = a + 1;
        const c = a + (segX + 1);
        const d = c + 1;
        if (side > 0) {
          indices.push(a, c, b);
          indices.push(b, c, d);
        } else {
          indices.push(a, b, c);
          indices.push(b, d, c);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const slope = new THREE.Mesh(geo, mats.roofTiles);
    slope.castShadow = true;
    slope.receiveShadow = true;
    g.add(slope);

    // Underside dark timber eave soffit so looking up from below shows real roof woodwork
    const underMat = mats.darkWood.clone();
    underMat.side = THREE.BackSide;
    const under = new THREE.Mesh(geo, underMat);
    under.position.y = -0.08;
    g.add(under);

    // Decorative eaves rafters (椽子) along underside of overhanging edge
    const rafterCount = Math.max(6, Math.floor(rw / 0.65));
    for (let r = 0; r <= rafterCount; r++) {
      const rx = -rw * 0.46 + (r / rafterCount) * rw * 0.92;
      const rafter = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.07, overhang + 0.35),
        mats.darkWood
      );
      rafter.position.set(rx, 0.06, side * (depth * 0.5 + overhang * 0.35));
      rafter.rotation.x = side * 0.24;
      g.add(rafter);
    }
  }

  // Main decorative roof ridge beam (正脊) + upturned ridge finials (吻獸)
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(rw + 0.16, 0.24, 0.22),
    mats.roofRidge
  );
  ridge.position.y = ridgeHeight + 0.08;
  ridge.castShadow = true;
  g.add(ridge);

  for (const sx of [-1, 1]) {
    const finial = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.48, 0.22),
      mats.roofRidge
    );
    finial.position.set(sx * (rw * 0.5 + 0.04), ridgeHeight + 0.26, 0);
    finial.rotation.z = -sx * 0.24;
    g.add(finial);
  }

  // Gable infill triangles on left & right ends
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-depth * 0.5, 0);
  gableShape.lineTo(depth * 0.5, 0);
  gableShape.lineTo(0, ridgeHeight);
  gableShape.closePath();
  const gableGeo = new THREE.ShapeGeometry(gableShape);
  gableGeo.rotateY(Math.PI / 2);

  for (const sx of [-1, 1]) {
    const gable = new THREE.Mesh(gableGeo, mats.whitePlaster);
    gable.position.set(sx * (width * 0.5 - 0.04), 0, 0);
    gable.material = mats.whitePlaster;
    // Double-sided so visible from interior attic too
    const gMat = mats.whitePlaster.clone();
    gMat.side = THREE.DoubleSide;
    gable.material = gMat;
    g.add(gable);
  }

  // Optional Jiangnan stepped Horse-Head Fire Walls (馬頭牆) on left & right gables
  if (style === 'matou') {
    for (const sx of [-1, 1]) {
      const steps = [
        { w: depth + 0.5, h: 0.95, y: 0.35 },
        { w: depth * 0.68, h: 1.55, y: 0.72 },
        { w: depth * 0.36, h: ridgeHeight + 0.55, y: ridgeHeight * 0.5 + 0.2 },
      ];
      for (const st of steps) {
        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, st.h, st.w),
          mats.whitePlaster
        );
        wall.position.set(sx * (width * 0.5 + 0.1), st.y, 0);
        wall.castShadow = true;
        g.add(wall);
        // Dark tile coping cap on each stepped tier
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.12, st.w + 0.16),
          mats.roofRidge
        );
        cap.position.set(sx * (width * 0.5 + 0.1), st.y + st.h * 0.5 + 0.05, 0);
        g.add(cap);
      }
    }
  }

  return g;
}

/**
 * Create a lower skirt eave (腰簷) between 1st and 2nd floor of two-story Ming-Qing buildings.
 */
export function createSkirtEave(
  width: number,
  depth: number,
  y: number,
  mats: MaterialLibrary,
  overhang = 0.78
): THREE.Group {
  const g = new THREE.Group();
  g.position.y = y;

  // Front & back tilted tile skirts
  const slopeLen = overhang + 0.15;
  for (const side of [-1, 1]) {
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(width + overhang * 2, 0.09, slopeLen),
      mats.roofTiles
    );
    skirt.position.set(0, 0.14, side * (depth * 0.5 + overhang * 0.45));
    skirt.rotation.x = side * 0.32;
    skirt.castShadow = true;
    g.add(skirt);
  }
  // Left & right tilted tile skirts
  for (const side of [-1, 1]) {
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen, 0.09, depth + overhang * 2),
      mats.roofTiles
    );
    skirt.position.set(side * (width * 0.5 + overhang * 0.45), 0.14, 0);
    skirt.rotation.z = -side * 0.32;
    skirt.castShadow = true;
    g.add(skirt);
  }
  return g;
}

/**
 * Structural Timber Column on Carved Stone Plinth (木立柱 + 石柱礎)
 */
export function createTimberColumn(
  height: number,
  radius: number,
  mats: MaterialLibrary,
  redLacquer = true
): THREE.Group {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.45, radius * 1.7, 0.24, 8),
    mats.carvedStone
  );
  plinth.position.y = 0.12;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.06, height - 0.22, 12),
    redLacquer ? mats.redWood : mats.darkWood
  );
  shaft.position.y = 0.22 + (height - 0.22) * 0.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  return g;
}

/**
 * Solid Jiangnan Plaster Wall with stone dado base, timber trim & collision.
 */
export function addSolidWall(
  ctx: BuildingContext,
  lx: number,
  lyBottom: number,
  lz: number,
  length: number,
  height: number,
  localRotY: number,
  thickness = 0.28,
  materialOverride?: THREE.Material
): THREE.Group {
  const wGroup = new THREE.Group();
  wGroup.position.set(lx, lyBottom, lz);
  wGroup.rotation.y = localRotY;

  // Stone base plinth along bottom 0.42m
  const baseH = Math.min(0.42, height * 0.2);
  const stoneBase = new THREE.Mesh(
    new THREE.BoxGeometry(length, baseH, thickness + 0.03),
    ctx.mats.stoneBrick
  );
  stoneBase.position.y = baseH * 0.5;
  stoneBase.castShadow = true;
  stoneBase.receiveShadow = true;
  wGroup.add(stoneBase);

  // Main plaster wall body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(length, height - baseH, thickness),
    materialOverride ?? ctx.mats.whitePlaster
  );
  body.position.y = baseH + (height - baseH) * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  wGroup.add(body);

  // Top dark timber wall-plate beam (額枋)
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.04, 0.18, thickness + 0.08),
    ctx.mats.darkWood
  );
  beam.position.y = height - 0.09;
  wGroup.add(beam);

  ctx.group.add(wGroup);

  // Register matching collider in world space
  ctx.collision.addLocalCollider(
    ctx.origin,
    ctx.rotY,
    lx,
    lyBottom,
    lz,
    length,
    height,
    thickness,
    localRotY,
    true
  );

  return wGroup;
}

/**
 * Wall with REAL doorway cutout and Interactive Hinged Wooden Double Doors (雙開木門)!
 * Door opens smoothly on E and dynamically disables its blocking collider so player walks right through.
 */
export function addWallWithDoor(
  ctx: BuildingContext,
  lx: number,
  lyBottom: number,
  lz: number,
  totalLength: number,
  height: number,
  localRotY: number,
  opts: {
    doorWidth?: number;
    doorHeight?: number;
    doorOffset?: number;
    thickness?: number;
    initiallyOpen?: boolean;
    doorLabel?: string;
    withDoorGods?: boolean;
    withFuDiamond?: boolean;
    woodWall?: boolean;
  } = {}
): THREE.Group {
  const doorW = opts.doorWidth ?? 1.72;
  const doorH = opts.doorHeight ?? 2.38;
  const offset = opts.doorOffset ?? 0;
  const thick = opts.thickness ?? 0.28;
  const wallMat = opts.woodWall ? ctx.mats.warmWood : ctx.mats.whitePlaster;

  const wGroup = new THREE.Group();
  wGroup.position.set(lx, lyBottom, lz);
  wGroup.rotation.y = localRotY;

  const leftEdge = -totalLength * 0.5;
  const rightEdge = totalLength * 0.5;
  const doorLeft = offset - doorW * 0.5;
  const doorRight = offset + doorW * 0.5;

  const cosL = Math.cos(localRotY);
  const sinL = Math.sin(localRotY);

  const addPier = (xStart: number, xEnd: number) => {
    const pw = xEnd - xStart;
    if (pw < 0.08) return;
    const px = (xStart + xEnd) * 0.5;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(pw, height, thick), wallMat);
    pier.position.set(px, height * 0.5, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    wGroup.add(pier);

    if (!opts.woodWall) {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(pw, 0.38, thick + 0.03),
        ctx.mats.stoneBrick
      );
      base.position.set(px, 0.19, 0);
      wGroup.add(base);
    }

    // Transform pier center into building-local coords for collider
    const bx = lx + px * cosL;
    const bz = lz - px * sinL;
    ctx.collision.addLocalCollider(
      ctx.origin,
      ctx.rotY,
      bx,
      lyBottom,
      bz,
      pw,
      height,
      thick,
      localRotY,
      true
    );
  };

  addPier(leftEdge, doorLeft);
  addPier(doorRight, rightEdge);

  // Wall lintel above doorway
  const lintelH = Math.max(0.2, height - doorH);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, lintelH, thick), wallMat);
  lintel.position.set(offset, doorH + lintelH * 0.5, 0);
  lintel.castShadow = true;
  wGroup.add(lintel);

  // Carved timber doorway jambs, header beam & low wooden threshold (門檻)
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.12, doorH, thick + 0.06), ctx.mats.darkWood);
  jambL.position.set(doorLeft + 0.06, doorH * 0.5, 0);
  wGroup.add(jambL);
  const jambR = jambL.clone();
  jambR.position.x = doorRight - 0.06;
  wGroup.add(jambR);
  const headFrame = new THREE.Mesh(
    new THREE.BoxGeometry(doorW + 0.24, 0.14, thick + 0.08),
    ctx.mats.darkWood
  );
  headFrame.position.set(offset, doorH + 0.04, 0);
  wGroup.add(headFrame);
  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, 0.06, thick + 0.04),
    ctx.mats.darkWood
  );
  threshold.position.set(offset, 0.03, 0);
  wGroup.add(threshold);

  // Top continuous wall beam
  const topBeam = new THREE.Mesh(
    new THREE.BoxGeometry(totalLength + 0.04, 0.18, thick + 0.08),
    ctx.mats.darkWood
  );
  topBeam.position.y = height - 0.09;
  wGroup.add(topBeam);

  // REAL Interactive Hinged Double Wooden Doors
  const leafW = (doorW - 0.18) * 0.5;
  const leafH = doorH - 0.08;

  const leftPivot = new THREE.Group();
  leftPivot.position.set(doorLeft + 0.09, 0.06, 0);
  wGroup.add(leftPivot);

  const rightPivot = new THREE.Group();
  rightPivot.position.set(doorRight - 0.09, 0.06, 0);
  wGroup.add(rightPivot);

  const buildDoorLeaf = (side: 'left' | 'right'): THREE.Group => {
    const leaf = new THREE.Group();
    const dir = side === 'left' ? 1 : -1;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.015, leafH, 0.065), ctx.mats.redWood);
    panel.position.set(dir * (leafW * 0.5), leafH * 0.5, 0);
    panel.castShadow = true;
    panel.receiveShadow = true;
    leaf.add(panel);

    // Upper carved lattice window panel inset in door leaf!
    const upperInset = new THREE.Mesh(
      new THREE.BoxGeometry(leafW * 0.72, leafH * 0.36, 0.075),
      ctx.mats.latticeWindowLit
    );
    upperInset.position.set(dir * (leafW * 0.5), leafH * 0.72, 0);
    leaf.add(upperInset);

    // Brass door knocker ring (鋪首銜環) on both sides
    for (const faceZ of [-0.042, 0.042]) {
      const knocker = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.01, 6, 12), ctx.mats.brass);
      knocker.position.set(dir * (leafW - 0.16), leafH * 0.45, faceZ);
      leaf.add(knocker);
    }

    // Optional traditional Door Gods (門神) or Inverted Fu (倒福) on outer (+Z) face
    if (opts.withDoorGods) {
      const dgMat = new THREE.MeshStandardMaterial({
        map: side === 'left' ? ctx.mats.textures.doorGodLeft : ctx.mats.textures.doorGodRight,
        roughness: 0.74,
      });
      const dg = new THREE.Mesh(new THREE.PlaneGeometry(leafW * 0.7, 0.92), dgMat);
      dg.position.set(dir * (leafW * 0.5), leafH * 0.44, 0.042);
      leaf.add(dg);
    } else if (opts.withFuDiamond) {
      const fu = createFuDiamond(ctx.mats, 0.34, true);
      fu.position.set(dir * (leafW * 0.5), leafH * 0.46, 0.042);
      leaf.add(fu);
    }

    return leaf;
  };

  const leftLeaf = buildDoorLeaf('left');
  leftPivot.add(leftLeaf);
  const rightLeaf = buildDoorLeaf('right');
  rightPivot.add(rightLeaf);

  // Door blocking collider — dynamically toggles when door swings open/closed!
  const doorWorldX = lx + offset * cosL;
  const doorWorldZ = lz - offset * sinL;
  const doorCollider = ctx.collision.addLocalCollider(
    ctx.origin,
    ctx.rotY,
    doorWorldX,
    lyBottom,
    doorWorldZ,
    doorW - 0.1,
    doorH,
    0.16,
    localRotY,
    !(opts.initiallyOpen ?? false)
  );

  const label = opts.doorLabel ?? '木門';
  ctx.interactions.register({
    kind: 'doubleDoor',
    hitMeshes: [leftLeaf, rightLeaf],
    promptIdle: `開啟${label}`,
    promptActive: `關閉${label}`,
    isActive: opts.initiallyOpen ?? false,
    initialActive: opts.initiallyOpen ?? false,
    maxDistance: 2.9,
    onUpdate: (t) => {
      // Swing gracefully inward (-Z)
      leftPivot.rotation.y = t * (Math.PI * 0.54);
      rightPivot.rotation.y = -t * (Math.PI * 0.54);
      doorCollider.enabled = t < 0.45;
    },
  });

  ctx.group.add(wGroup);
  return wGroup;
}

/**
 * Wall with REAL Window Cutout and Interactive Hinged Carved Lattice Window (可開關雕花窗格)!
 * Opening the window reveals the live outdoor winter lantern night view!
 */
export function addWallWithWindow(
  ctx: BuildingContext,
  lx: number,
  lyBottom: number,
  lz: number,
  totalLength: number,
  height: number,
  localRotY: number,
  opts: {
    winWidth?: number;
    winHeight?: number;
    sillHeight?: number;
    winOffset?: number;
    thickness?: number;
    withPapercut?: boolean;
    initiallyOpen?: boolean;
    woodWall?: boolean;
  } = {}
): THREE.Group {
  const winW = opts.winWidth ?? 1.65;
  const winH = opts.winHeight ?? 1.32;
  const sillH = opts.sillHeight ?? 0.96;
  const offset = opts.winOffset ?? 0;
  const thick = opts.thickness ?? 0.28;
  const wallMat = opts.woodWall ? ctx.mats.warmWood : ctx.mats.whitePlaster;

  const wGroup = new THREE.Group();
  wGroup.position.set(lx, lyBottom, lz);
  wGroup.rotation.y = localRotY;

  const leftEdge = -totalLength * 0.5;
  const rightEdge = totalLength * 0.5;
  const wLeft = offset - winW * 0.5;
  const wRight = offset + winW * 0.5;

  // Left & right full-height piers
  if (wLeft - leftEdge > 0.08) {
    const pw = wLeft - leftEdge;
    const m = new THREE.Mesh(new THREE.BoxGeometry(pw, height, thick), wallMat);
    m.position.set((leftEdge + wLeft) * 0.5, height * 0.5, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    wGroup.add(m);
  }
  if (rightEdge - wRight > 0.08) {
    const pw = rightEdge - wRight;
    const m = new THREE.Mesh(new THREE.BoxGeometry(pw, height, thick), wallMat);
    m.position.set((wRight + rightEdge) * 0.5, height * 0.5, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    wGroup.add(m);
  }

  // Lower sill wall & upper lintel wall
  const sill = new THREE.Mesh(new THREE.BoxGeometry(winW, sillH, thick), wallMat);
  sill.position.set(offset, sillH * 0.5, 0);
  sill.castShadow = true;
  sill.receiveShadow = true;
  wGroup.add(sill);

  const topH = Math.max(0.2, height - (sillH + winH));
  const topWall = new THREE.Mesh(new THREE.BoxGeometry(winW, topH, thick), wallMat);
  topWall.position.set(offset, sillH + winH + topH * 0.5, 0);
  wGroup.add(topWall);

  // Carved wooden window surround
  const sillBoard = new THREE.Mesh(
    new THREE.BoxGeometry(winW + 0.16, 0.08, thick + 0.12),
    ctx.mats.darkWood
  );
  sillBoard.position.set(offset, sillH, 0);
  wGroup.add(sillBoard);

  const headBoard = sillBoard.clone();
  headBoard.position.y = sillH + winH;
  wGroup.add(headBoard);

  for (const sx of [wLeft + 0.04, wRight - 0.04]) {
    const sideFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, winH, thick + 0.06),
      ctx.mats.darkWood
    );
    sideFrame.position.set(sx, sillH + winH * 0.5, 0);
    wGroup.add(sideFrame);
  }

  // Two Hinged Interactive Carved Lattice Window Leaves (swing outward to view night scenery!)
  const sashW = (winW - 0.14) * 0.5;
  const sashH = winH - 0.08;
  const sashMat = opts.withPapercut
    ? ctx.mats.latticeWindowPapercutLit
    : ctx.mats.latticeWindowLit;

  const leftPivot = new THREE.Group();
  leftPivot.position.set(wLeft + 0.07, sillH + 0.04, 0.06);
  wGroup.add(leftPivot);
  const leftSash = new THREE.Mesh(new THREE.BoxGeometry(sashW - 0.01, sashH, 0.045), sashMat);
  leftSash.position.set(sashW * 0.5, sashH * 0.5, 0);
  leftPivot.add(leftSash);

  const rightPivot = new THREE.Group();
  rightPivot.position.set(wRight - 0.07, sillH + 0.04, 0.06);
  wGroup.add(rightPivot);
  const rightSash = new THREE.Mesh(new THREE.BoxGeometry(sashW - 0.01, sashH, 0.045), sashMat);
  rightSash.position.set(-sashW * 0.5, sashH * 0.5, 0);
  rightPivot.add(rightSash);

  ctx.interactions.register({
    kind: 'window',
    hitMeshes: [leftSash, rightSash],
    promptIdle: '推開雕花木窗',
    promptActive: '合上雕花木窗',
    isActive: opts.initiallyOpen ?? false,
    initialActive: opts.initiallyOpen ?? false,
    maxDistance: 2.8,
    onUpdate: (t) => {
      leftPivot.rotation.y = -t * (Math.PI * 0.56);
      rightPivot.rotation.y = t * (Math.PI * 0.56);
    },
  });

  // Full wall collider (windows aren't walked through)
  ctx.collision.addLocalCollider(
    ctx.origin,
    ctx.rotY,
    lx,
    lyBottom,
    lz,
    totalLength,
    height,
    thick,
    localRotY,
    true
  );

  ctx.group.add(wGroup);
  return wGroup;
}

/**
 * Carved Traditional Chinese Wooden Balustrade / Railing (雕花木欄杆) with collision.
 */
export function addWoodenRailing(
  ctx: BuildingContext,
  lx: number,
  lyBottom: number,
  lz: number,
  length: number,
  localRotY: number,
  height = 0.98
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(lx, lyBottom, lz);
  g.rotation.y = localRotY;

  // Top handrail & bottom curb
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.075, 0.1), ctx.mats.redWood);
  topRail.position.y = height;
  topRail.castShadow = true;
  g.add(topRail);

  const midRail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.05, 0.06), ctx.mats.darkWood);
  midRail.position.y = height * 0.58;
  g.add(midRail);

  const botRail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.07, 0.08), ctx.mats.darkWood);
  botRail.position.y = 0.14;
  g.add(botRail);

  // Vertical carved balusters
  const count = Math.max(2, Math.round(length / 0.42));
  for (let i = 0; i <= count; i++) {
    const px = -length * 0.5 + (i / count) * length;
    const isEnd = i === 0 || i === count;
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(isEnd ? 0.1 : 0.045, isEnd ? height + 0.14 : height, isEnd ? 0.1 : 0.045),
      isEnd ? ctx.mats.redWood : ctx.mats.darkWood
    );
    post.position.set(px, (isEnd ? height + 0.14 : height) * 0.5, 0);
    g.add(post);

    if (isEnd) {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), ctx.mats.gold);
      finial.position.set(px, height + 0.18, 0);
      g.add(finial);
    }
  }

  ctx.group.add(g);
  ctx.collision.addLocalCollider(
    ctx.origin,
    ctx.rotY,
    lx,
    lyBottom,
    lz,
    length,
    height + 0.35,
    0.16,
    localRotY,
    true
  );
  return g;
}

/**
 * Real Walkable Traditional Wooden Staircase (實木樓梯) connecting Floor 1 to Floor 2!
 * Climbs along local -Z (from lz + run/2 at yBottom up to lz - run/2 at yTop) or +Z depending on climbDir.
 */
export function addWoodenStaircase(
  ctx: BuildingContext,
  lx: number,
  lz: number,
  width: number,
  runLength: number,
  yBottom: number,
  yTop: number,
  axis: 'zPos' | 'zNeg' | 'xPos' | 'xNeg' = 'zNeg',
  railingSides: ('left' | 'right')[] = ['left']
): THREE.Group {
  const g = new THREE.Group();
  const steps = 14;
  const totalRise = yTop - yBottom;
  const stepH = totalRise / steps;
  const stepD = runLength / steps;

  let rotY = 0;
  if (axis === 'zPos') rotY = Math.PI;
  else if (axis === 'xPos') rotY = -Math.PI / 2;
  else if (axis === 'xNeg') rotY = Math.PI / 2;

  g.position.set(lx, yBottom, lz);
  g.rotation.y = rotY;

  // Individual wooden stair treads & risers (climbing from +runLength/2 toward -runLength/2)
  for (let i = 0; i < steps; i++) {
    const ty = (i + 1) * stepH;
    const tz = runLength * 0.5 - (i + 0.5) * stepD;
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.055, stepD + 0.04),
      ctx.mats.warmWood
    );
    tread.position.set(0, ty - 0.028, tz);
    tread.castShadow = true;
    tread.receiveShadow = true;
    g.add(tread);

    const riser = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.04, stepH, 0.03),
      ctx.mats.darkWood
    );
    riser.position.set(0, ty - stepH * 0.5, tz + stepD * 0.48);
    g.add(riser);
  }

  // Side wooden stringers
  const diagLen = Math.hypot(runLength, totalRise);
  const slopeAngle = Math.atan2(totalRise, runLength);
  for (const sx of [-width * 0.5 + 0.04, width * 0.5 - 0.04]) {
    const stringer = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.22, diagLen),
      ctx.mats.darkWood
    );
    stringer.position.set(sx, totalRise * 0.5 - 0.06, 0);
    stringer.rotation.x = slopeAngle;
    g.add(stringer);
  }

  // Sloped wooden handrails on requested open sides
  for (const side of railingSides) {
    const sx = side === 'left' ? -width * 0.5 + 0.04 : width * 0.5 - 0.04;
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.065, diagLen),
      ctx.mats.redWood
    );
    rail.position.set(sx, totalRise * 0.5 + 0.88, 0);
    rail.rotation.x = slopeAngle;
    g.add(rail);

    for (let p = 0; p <= 4; p++) {
      const t = p / 4;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.92, 0.05), ctx.mats.darkWood);
      post.position.set(sx, t * totalRise + 0.45, runLength * 0.5 - t * runLength);
      g.add(post);
    }
  }

  ctx.group.add(g);

  // Register smooth walkable ramp surface in CollisionSystem!
  if (axis === 'zNeg') {
    ctx.collision.addLocalSurface(
      ctx.origin,
      ctx.rotY,
      lx,
      lz,
      width,
      runLength + 0.4,
      'rampZ',
      yTop,
      yBottom,
      'wood',
      30
    );
  } else if (axis === 'zPos') {
    ctx.collision.addLocalSurface(
      ctx.origin,
      ctx.rotY,
      lx,
      lz,
      width,
      runLength + 0.4,
      'rampZ',
      yBottom,
      yTop,
      'wood',
      30
    );
  } else if (axis === 'xPos') {
    ctx.collision.addLocalSurface(
      ctx.origin,
      ctx.rotY,
      lx,
      lz,
      runLength + 0.4,
      width,
      'rampX',
      yBottom,
      yTop,
      'wood',
      30
    );
  } else {
    ctx.collision.addLocalSurface(
      ctx.origin,
      ctx.rotY,
      lx,
      lz,
      runLength + 0.4,
      width,
      'rampX',
      yTop,
      yBottom,
      'wood',
      30
    );
  }

  return g;
}
