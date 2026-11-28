import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { CollisionSystem } from './collision';
import { CANAL_HALF_WIDTH, WATER_LEVEL, getCanalCenterX } from './water';

export function buildTownTerrain(
  scene: THREE.Scene,
  mats: MaterialLibrary,
  collision: CollisionSystem
): void {
  // Split West Bank & East Bank flagstone ground geometry cleanly around the curving Jinshui Canal!
  const zMin = -42;
  const zMax = 42;
  const zSegs = 60;

  const buildBankGround = (side: 'west' | 'east', outerX: number) => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let iz = 0; iz <= zSegs; iz++) {
      const tz = iz / zSegs;
      const z = THREE.MathUtils.lerp(zMin, zMax, tz);
      const bankX =
        getCanalCenterX(z) + (side === 'west' ? -CANAL_HALF_WIDTH : CANAL_HALF_WIDTH);

      const x0 = side === 'west' ? outerX : bankX;
      const x1 = side === 'west' ? bankX : outerX;

      positions.push(x0, 0, z, x1, 0, z);
      uvs.push(x0 * 0.14, z * 0.14, x1 * 0.14, z * 0.14);
    }

    for (let iz = 0; iz < zSegs; iz++) {
      const a = iz * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, mats.stoneFlag);
    mesh.receiveShadow = true;
    scene.add(mesh);
  };

  buildBankGround('west', -42);
  buildBankGround('east', 44);

  // Dark distant outer winter ground skirt beyond town walls
  const outerGround = new THREE.Mesh(
    new THREE.RingGeometry(48, 170, 40),
    new THREE.MeshStandardMaterial({ color: 0x101620, roughness: 0.96 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.35;
  scene.add(outerGround);

  // Carved Bluestone Canal Embankment Retaining Walls, Stone Coping & Low Guard Bollards
  const segCount = 36;
  const zStart = -34;
  const zEnd = 34;
  const dz = (zEnd - zStart) / segCount;

  for (let i = 0; i < segCount; i++) {
    const za = zStart + i * dz;
    const zb = za + dz;
    const zm = (za + zb) * 0.5;

    for (const side of [-1, 1]) {
      const xa = getCanalCenterX(za) + side * CANAL_HALF_WIDTH;
      const xb = getCanalCenterX(zb) + side * CANAL_HALF_WIDTH;
      const xm = (xa + xb) * 0.5;
      const dx = xb - xa;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);

      // Vertical masonry canal retaining wall dipping into water
      const wallH = Math.abs(WATER_LEVEL) + 0.85;
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, wallH, len + 0.08),
        mats.stoneBrick
      );
      wall.position.set(xm + side * 0.16, -wallH * 0.5 + 0.05, zm);
      wall.rotation.y = angle;
      wall.receiveShadow = true;
      scene.add(wall);

      // Stone coping curb along canal edge
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.16, len + 0.08),
        mats.carvedStone
      );
      curb.position.set(xm + side * 0.18, 0.08, zm);
      curb.rotation.y = angle;
      curb.receiveShadow = true;
      curb.castShadow = true;
      scene.add(curb);

      // Skip collision right at the Stone Arch Bridge opening (z in [-2.05, +2.05])
      const inBridgeOpening = Math.abs(zm) < 2.15;
      if (!inBridgeOpening) {
        // Low stone balustrade post every 3 segments for authentic Jiangnan riverside safety
        if (i % 3 === 0) {
          const bollard = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.72, 0.24),
            mats.carvedStone
          );
          bollard.position.set(xm + side * 0.22, 0.36, zm);
          bollard.castShadow = true;
          scene.add(bollard);
        }

        // Invisible riverbank water edge collider (height 1.2m so you can look freely over water!)
        collision.addWorldCollider(
          xm - side * 0.18,
          zm,
          0.42,
          len + 0.12,
          -1.0,
          1.35,
          angle,
          true
        );
      }
    }
  }

  // Authentic Jiangnan Whitewashed Perimeter Town Walls (粉牆黛瓦園牆) bounding playable town naturally
  const addPerimeterWall = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    height = 3.1
  ) => {
    const cx = (x1 + x2) * 0.5;
    const cz = (z1 + z2) * 0.5;
    const len = Math.hypot(x2 - x1, z2 - z1);
    const angle = Math.atan2(x2 - x1, z2 - z1);

    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    g.rotation.y = angle;

    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.38, height, len), mats.whitePlaster);
    wall.position.y = height * 0.5;
    wall.receiveShadow = true;
    wall.castShadow = true;
    g.add(wall);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, len), mats.stoneBrick);
    base.position.y = 0.26;
    g.add(base);

    // Traditional dark tiled coping roof ridge along top of garden wall
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, len + 0.2), mats.roofRidge);
    cap.position.y = height + 0.08;
    g.add(cap);

    scene.add(g);
    collision.addWorldCollider(cx, cz, 0.55, len + 0.2, 0, height + 1.0, angle, true);
  };

  // West boundary wall behind Fumanlou & Zuiyue Teahouse
  addPerimeterWall(-22.5, -27.5, -22.5, 29.5);
  // South boundary walls flanking approach behind Paifang
  addPerimeterWall(-22.5, 29.5, -0.5, 29.5);
  addPerimeterWall(10.0, 24.5, 29.5, 24.5);
  // North boundary walls behind Fude Temple & Hanmo Studio
  addPerimeterWall(-22.5, -27.5, -4.5, -27.5);
  addPerimeterWall(5.5, -22.5, 29.5, -22.5);
  // East boundary wall behind Qingning Residence & Yingfu Tavern
  addPerimeterWall(29.5, -22.5, 29.5, 24.5);

  // Register outer town zones for gentle HUD display when strolling outside
  collision.zones.unshift(
    {
      id: 'zone_west_street',
      name: '錦水老街 · 歲朝廣場',
      subtitle: '青石古道燈火明',
      cx: -11,
      cz: 2,
      hx: 14,
      hz: 29,
      minY: -1,
      maxY: 12,
      rotY: 0,
      indoor: false,
    },
    {
      id: 'zone_east_lane',
      name: '清寧巷 · 河東岸',
      subtitle: '粉牆黛瓦迎春夜',
      cx: 18,
      cz: 0,
      hx: 13,
      hz: 26,
      minY: -1,
      maxY: 12,
      rotY: 0,
      indoor: false,
    }
  );
}
