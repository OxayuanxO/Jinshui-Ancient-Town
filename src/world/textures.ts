import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/** Seeded pseudo-random for deterministic rich textures */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface TextureBundle {
  darkWood: THREE.CanvasTexture;
  darkWoodBump: THREE.CanvasTexture;
  warmWood: THREE.CanvasTexture;
  redWood: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  woodFloorBump: THREE.CanvasTexture;
  whitePlaster: THREE.CanvasTexture;
  whitePlasterBump: THREE.CanvasTexture;
  roofTiles: THREE.CanvasTexture;
  roofTilesBump: THREE.CanvasTexture;
  stoneFlag: THREE.CanvasTexture;
  stoneFlagBump: THREE.CanvasTexture;
  stoneFlagRough: THREE.CanvasTexture;
  stoneBrick: THREE.CanvasTexture;
  stoneBrickBump: THREE.CanvasTexture;
  interiorBrick: THREE.CanvasTexture;
  lanternSilk: THREE.CanvasTexture;
  palaceSilk: THREE.CanvasTexture;
  redSilk: THREE.CanvasTexture;
  goldBrocade: THREE.CanvasTexture;
  latticeWindow: THREE.CanvasTexture;
  latticeWindowPapercut: THREE.CanvasTexture;
  doorGodLeft: THREE.CanvasTexture;
  doorGodRight: THREE.CanvasTexture;
  fuDiamond: THREE.CanvasTexture;
  fuDiamondInverted: THREE.CanvasTexture;
}

function createWoodTexture(
  baseHex: string,
  grainHex: string,
  highlightHex: string,
  seed: number,
  planks = 0
): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  const rand = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Organic wood fibers
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512;
    const w = 1 + rand() * 3.5;
    const alpha = 0.08 + rand() * 0.22;
    ctx.strokeStyle = rand() > 0.35 ? grainHex : highlightHex;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    const wave = (rand() - 0.5) * 14;
    ctx.bezierCurveTo(x + wave, 170, x - wave, 340, x + (rand() - 0.5) * 8, 512);
    ctx.stroke();

    bctx.strokeStyle = rand() > 0.5 ? '#9c9c9c' : '#5e5e5e';
    bctx.globalAlpha = alpha * 0.9;
    bctx.lineWidth = w;
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.bezierCurveTo(x + wave, 170, x - wave, 340, x, 512);
    bctx.stroke();
  }
  ctx.globalAlpha = 1;
  bctx.globalAlpha = 1;

  // Subtle knots
  for (let k = 0; k < 4; k++) {
    const kx = 40 + rand() * 432;
    const ky = 40 + rand() * 432;
    const kr = 8 + rand() * 14;
    const grad = ctx.createRadialGradient(kx, ky, 1, kx, ky, kr);
    grad.addColorStop(0, grainHex);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(kx, ky, kr * 0.6, kr * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Optional floorboards / plank seams
  if (planks > 0) {
    const pw = 512 / planks;
    for (let p = 0; p < planks; p++) {
      const px = p * pw;
      // Slight per-plank tonal variation
      ctx.fillStyle = rand() > 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,235,200,0.05)';
      ctx.fillRect(px, 0, pw, 512);

      // Dark seam
      ctx.fillStyle = 'rgba(12,6,3,0.72)';
      ctx.fillRect(px, 0, 2.5, 512);
      bctx.fillStyle = '#202020';
      bctx.fillRect(px, 0, 3, 512);

      // Horizontal end joint
      const jy = Math.floor((rand() * 0.7 + 0.15) * 512);
      ctx.fillRect(px, jy, pw, 2);
      bctx.fillRect(px, jy, pw, 2.5);
    }
  }

  return {
    map: finalizeTexture(c, 1, 1, true),
    bump: finalizeTexture(bc, 1, 1, false),
  };
}

function createWhitePlasterTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  const rand = mulberry32(101);

  // Warm Jiangnan aged lime plaster
  ctx.fillStyle = '#e4dfd3';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Subtle mottled weathering patches (water stains & aged lime)
  for (let i = 0; i < 160; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 18 + rand() * 68;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    const dark = rand() > 0.4;
    grad.addColorStop(0, dark ? 'rgba(135,126,112,0.12)' : 'rgba(252,248,238,0.12)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = dark ? 'rgba(95,95,95,0.14)' : 'rgba(165,165,165,0.14)';
    bctx.beginPath();
    bctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    bctx.fill();
  }

  // Fine plaster grit
  for (let i = 0; i < 3200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const s = 1 + rand() * 2;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(100,92,82,0.09)' : 'rgba(255,255,255,0.09)';
    ctx.fillRect(x, y, s, s);
    bctx.fillStyle = rand() > 0.5 ? 'rgba(70,70,70,0.2)' : 'rgba(185,185,185,0.2)';
    bctx.fillRect(x, y, s, s);
  }

  // Subtle damp aging near bottom edge
  const dampGrad = ctx.createLinearGradient(0, 390, 0, 512);
  dampGrad.addColorStop(0, 'rgba(75,72,66,0)');
  dampGrad.addColorStop(1, 'rgba(75,72,66,0.22)');
  ctx.fillStyle = dampGrad;
  ctx.fillRect(0, 390, 512, 122);

  return {
    map: finalizeTexture(c, 1, 1, true),
    bump: finalizeTexture(bc, 1, 1, false),
  };
}

function createRoofTilesTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  const rand = mulberry32(202);

  ctx.fillStyle = '#252b33';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#303030';
  bctx.fillRect(0, 0, 512, 512);

  const cols = 10;
  const rows = 12;
  const cw = 512 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cw;
      const y = r * rh;

      // Cylindrical Qingwa barrel tile shading
      const shade = 38 + Math.floor(rand() * 20);
      const grad = ctx.createLinearGradient(x, y, x + cw, y);
      grad.addColorStop(0, `rgb(${shade - 14},${shade - 10},${shade - 4})`);
      grad.addColorStop(0.28, `rgb(${shade + 12},${shade + 18},${shade + 26})`);
      grad.addColorStop(0.55, `rgb(${shade + 24},${shade + 30},${shade + 38})`);
      grad.addColorStop(0.85, `rgb(${shade},${shade + 4},${shade + 10})`);
      grad.addColorStop(1, `rgb(${shade - 18},${shade - 15},${shade - 10})`);

      ctx.fillStyle = grad;
      ctx.fillRect(x + 1, y + 1, cw - 2, rh - 1);

      // Horizontal overlap shadow at bottom of each tile
      ctx.fillStyle = 'rgba(8,10,14,0.72)';
      ctx.fillRect(x, y + rh - 5, cw, 5);
      // Slight pale frost/highlight on tile lip
      ctx.fillStyle = 'rgba(180,195,212,0.16)';
      ctx.fillRect(x + 4, y + 2, cw - 8, 2);

      // Bump map for barrel curvature
      const bgrad = bctx.createLinearGradient(x, y, x + cw, y);
      bgrad.addColorStop(0, '#222222');
      bgrad.addColorStop(0.5, '#e8e8e8');
      bgrad.addColorStop(1, '#222222');
      bctx.fillStyle = bgrad;
      bctx.fillRect(x, y, cw, rh - 4);
      bctx.fillStyle = '#181818';
      bctx.fillRect(x, y + rh - 4, cw, 4);
    }
  }

  return {
    map: finalizeTexture(c, 3, 2, true),
    bump: finalizeTexture(bc, 3, 2, false),
  };
}

function createBluestonePavingTexture(): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  rough: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  const [rc, rctx] = makeCanvas(512, 512);
  const rand = mulberry32(303);

  // Dark wet mortar joints
  ctx.fillStyle = '#1e2126';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#181818';
  bctx.fillRect(0, 0, 512, 512);
  rctx.fillStyle = '#dcdcdc';
  rctx.fillRect(0, 0, 512, 512);

  const rows = 6;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = r % 2 === 0 ? 4 : 3;
    const cw = 512 / cols;
    const offset = (r % 2) * 32;
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      const y = r * rh;
      const tone = 68 + Math.floor(rand() * 28);
      const blueTint = 6 + Math.floor(rand() * 10);

      ctx.fillStyle = `rgb(${tone},${tone + 3},${tone + blueTint})`;
      ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);

      // Subtle bevel & stone grain
      for (let g = 0; g < 35; g++) {
        const gx = x + 4 + rand() * (cw - 8);
        const gy = y + 4 + rand() * (rh - 8);
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(15,18,24,0.08)';
        ctx.fillRect(gx, gy, 3 + rand() * 8, 2 + rand() * 6);
      }

      // Bump height
      const bVal = 175 + Math.floor(rand() * 35);
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.fillRect(x + 4, y + 4, cw - 8, rh - 8);

      // Roughness: worn smooth center of flagstones catches warm lantern reflections!
      const rVal = 95 + Math.floor(rand() * 55);
      rctx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rctx.fillRect(x + 4, y + 4, cw - 8, rh - 8);
    }
  }

  return {
    map: finalizeTexture(c, 16, 16, true),
    bump: finalizeTexture(bc, 16, 16, false),
    rough: finalizeTexture(rc, 16, 16, false),
  };
}

function createStoneBrickTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  const rand = mulberry32(404);

  ctx.fillStyle = '#2b2e33';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 4;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = r * rh;
      const v = 86 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);

      // Subtle moss / moisture streaks
      if (rand() > 0.7) {
        ctx.fillStyle = 'rgba(42,58,44,0.18)';
        ctx.fillRect(x + 4, y + rh - 18, cw - 8, 14);
      }

      const bv = 175 + Math.floor(rand() * 45);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
    }
  }

  return {
    map: finalizeTexture(c, 2, 1, true),
    bump: finalizeTexture(bc, 2, 1, false),
  };
}

function createInteriorBrickTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(414);

  ctx.fillStyle = '#332f2b';
  ctx.fillRect(0, 0, 512, 512);
  const n = 4;
  const s = 512 / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      const v = 72 + Math.floor(rand() * 20);
      ctx.fillStyle = `rgb(${v + 4},${v + 1},${v - 2})`;
      ctx.fillRect(col * s + 3, r * s + 3, s - 6, s - 6);
      ctx.strokeStyle = 'rgba(255,245,230,0.06)';
      ctx.strokeRect(col * s + 5, r * s + 5, s - 10, s - 10);
    }
  }
  return finalizeTexture(c, 3, 3, true);
}

function createLanternSilkTexture(palace = false): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  // Warm translucent silk gradient (brightest near candle center)
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (palace) {
    grad.addColorStop(0, '#c84b18');
    grad.addColorStop(0.2, '#f29e38');
    grad.addColorStop(0.5, '#ffdf88');
    grad.addColorStop(0.8, '#f08b2c');
    grad.addColorStop(1, '#b83c14');
  } else {
    grad.addColorStop(0, '#8f1111');
    grad.addColorStop(0.22, '#cf2018');
    grad.addColorStop(0.5, '#ff632e');
    grad.addColorStop(0.78, '#d42218');
    grad.addColorStop(1, '#851010');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle woven silk horizontal threads & vertical ribs
  for (let x = 0; x < 512; x += 32) {
    ctx.fillStyle = 'rgba(65,12,8,0.28)';
    ctx.fillRect(x, 0, 2, 256);
  }
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = 'rgba(255,220,160,0.05)';
    ctx.fillRect(0, y, 512, 1);
  }

  // Gold cloud & auspicious border bands
  ctx.strokeStyle = '#f2c15a';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 14, 512, 228);

  if (palace) {
    // Delicate plum blossom silhouette on palace lantern panels
    ctx.strokeStyle = '#6c1f10';
    ctx.lineWidth = 3;
    for (let p = 0; p < 4; p++) {
      const ox = p * 128 + 20;
      ctx.beginPath();
      ctx.moveTo(ox, 200);
      ctx.quadraticCurveTo(ox + 35, 130, ox + 85, 70);
      ctx.stroke();
      ctx.fillStyle = '#d42d26';
      for (const [bx, by] of [
        [34, 145],
        [52, 115],
        [72, 92],
        [84, 72],
        [45, 95],
      ]) {
        ctx.beginPath();
        ctx.arc(ox + bx, by, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // Subtle gold 「福」 & 「春」 motifs around round lantern
    ctx.fillStyle = 'rgba(250,210,108,0.85)';
    ctx.font = 'bold 72px "Ma Shan Zheng", "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = ['福', '春', '吉', '慶'];
    chars.forEach((ch, idx) => {
      const cx = idx * 128 + 64;
      ctx.save();
      ctx.strokeStyle = 'rgba(245,198,85,0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, 128, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillText(ch, cx, 132);
      ctx.restore();
    });
  }

  return finalizeTexture(c, 1, 1, true);
}

function createRedSilkTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#9e1918';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle damask cloud pattern
  ctx.strokeStyle = 'rgba(225,175,78,0.16)';
  ctx.lineWidth = 2;
  for (let y = 16; y < 256; y += 48) {
    for (let x = 16; x < 256; x += 48) {
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 12, y + 6, 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  return finalizeTexture(c, 2, 2, true);
}

function createGoldBrocadeTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#c49334';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(255,235,165,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 256; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 256);
    ctx.lineTo(i + 256, 0);
    ctx.stroke();
  }
  return finalizeTexture(c, 1, 1, true);
}

/** Authentic traditional Chinese carved lattice window + optional red paper-cut window flower (窗花) */
function createLatticeWindowTexture(withPapercut: boolean): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);

  // Warm translucent rice paper backing (宣紙窗紙) glowing softly
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 340);
  grad.addColorStop(0, '#ffdfa0');
  grad.addColorStop(0.65, '#f0be73');
  grad.addColorStop(1, '#c98a42');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Optional intricate red paper-cut (窗花) behind/on window paper
  if (withPapercut) {
    ctx.save();
    ctx.translate(256, 256);
    ctx.fillStyle = '#c41919';
    ctx.strokeStyle = '#c41919';
    // Outer scalloped rosette
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 12);
      ctx.beginPath();
      ctx.ellipse(0, -82, 22, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8d288';
      ctx.beginPath();
      ctx.ellipse(0, -82, 9, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c41919';
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffdfa0';
    ctx.font = 'bold 58px "Ma Shan Zheng", "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('春', 0, 4);
    ctx.restore();
  }

  // Carved dark wood outer frame & traditional ice-ray / grid fretwork (步步錦窗格)
  const wood = '#381e12';
  ctx.strokeStyle = wood;
  ctx.fillStyle = wood;

  // Outer thick frame
  ctx.lineWidth = 28;
  ctx.strokeRect(14, 14, 484, 484);

  // Inner geometric mullions
  ctx.lineWidth = 10;
  ctx.strokeRect(56, 56, 400, 400);

  // Cross bars
  ctx.beginPath();
  ctx.moveTo(256, 24);
  ctx.lineTo(256, 488);
  ctx.moveTo(24, 256);
  ctx.lineTo(488, 256);
  ctx.stroke();

  // Traditional corner fretwork motifs (回紋 / 冰裂紋)
  ctx.lineWidth = 8;
  const corners = [
    [56, 56],
    [356, 56],
    [56, 356],
    [356, 356],
  ];
  for (const [cx, cy] of corners) {
    ctx.strokeRect(cx, cy, 100, 100);
    ctx.strokeRect(cx + 22, cy + 22, 56, 56);
  }

  // Central octagonal frame
  ctx.lineWidth = 9;
  ctx.beginPath();
  const r = 128;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const px = 256 + Math.cos(a) * r;
    const py = 256 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  return finalizeTexture(c, 1, 1, true);
}

/** Authentic traditional inverted or upright 「福」 diamond poster */
function createFuDiamondTexture(inverted: boolean): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#b91616';
  ctx.fillRect(0, 0, 256, 256);

  // Decorative gold border & corner bats/clouds
  ctx.strokeStyle = '#e8ba50';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 228, 228);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(26, 26, 204, 204);

  // Gold flecks on red Xuan paper (灑金紅紙)
  const rand = mulberry32(inverted ? 777 : 778);
  ctx.fillStyle = 'rgba(245,204,98,0.42)';
  for (let i = 0; i < 48; i++) {
    ctx.fillRect(28 + rand() * 200, 28 + rand() * 200, 3 + rand() * 5, 3 + rand() * 5);
  }

  ctx.save();
  ctx.translate(128, 128);
  if (inverted) ctx.rotate(Math.PI);
  ctx.fillStyle = '#18100c';
  ctx.font = 'bold 148px "Ma Shan Zheng", "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('福', 0, 8);
  ctx.restore();

  return finalizeTexture(c, 1, 1, true);
}

/** Traditional woodblock-print style Door Gods (門神 · 秦叔寶 / 尉遲恭) */
function createDoorGodTexture(side: 'left' | 'right'): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 384);
  // Vermilion paper ground
  ctx.fillStyle = '#a81816';
  ctx.fillRect(0, 0, 256, 384);

  // Gold border
  ctx.strokeStyle = '#e8ba4d';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 236, 364);
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 216, 344);

  // Stylized Tang-dynasty guardian figure in traditional New Year woodblock palette (gold, jade, vermilion, ink)
  const flip = side === 'right' ? -1 : 1;
  ctx.save();
  ctx.translate(128, 192);
  ctx.scale(flip, 1);

  // Flowing silk halo / ribbons
  ctx.strokeStyle = '#f2c75c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, -56, 68, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();

  // Armored robes (jade green & gold brocade)
  ctx.fillStyle = side === 'left' ? '#1f6e54' : '#234c78';
  ctx.beginPath();
  ctx.moveTo(-64, 150);
  ctx.lineTo(-48, -10);
  ctx.lineTo(48, -10);
  ctx.lineTo(68, 150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8ba4d';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Golden armor breastplate
  ctx.fillStyle = '#d99e32';
  ctx.fillRect(-38, -6, 76, 74);
  ctx.strokeStyle = '#63140e';
  ctx.lineWidth = 3;
  ctx.strokeRect(-38, -6, 76, 74);
  // Belt sash
  ctx.fillStyle = '#c41d1a';
  ctx.fillRect(-46, 56, 92, 18);

  // Head & Ming/Tang general helmet
  ctx.fillStyle = '#f0cba8';
  ctx.beginPath();
  ctx.ellipse(0, -54, 28, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Helmet crown
  ctx.fillStyle = '#e6b23e';
  ctx.beginPath();
  ctx.moveTo(-34, -74);
  ctx.lineTo(0, -124);
  ctx.lineTo(34, -74);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c91b18';
  ctx.beginPath();
  ctx.arc(0, -126, 10, 0, Math.PI * 2);
  ctx.fill();

  // Bold woodblock eyebrows, eyes & beard
  ctx.fillStyle = '#18100c';
  ctx.fillRect(-16, -64, 12, 4);
  ctx.fillRect(4, -64, 12, 4);
  ctx.beginPath();
  ctx.arc(-10, -54, 3.5, 0, Math.PI * 2);
  ctx.arc(10, -54, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Beard
  ctx.beginPath();
  ctx.moveTo(-18, -32);
  ctx.quadraticCurveTo(0, 12, 18, -32);
  ctx.fill();

  // Ceremonial mace/halberd
  ctx.strokeStyle = '#f0c451';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(46, 140);
  ctx.lineTo(54, -108);
  ctx.stroke();

  ctx.restore();

  // Small auspicious title seal at top corner
  ctx.fillStyle = '#f3cc68';
  ctx.font = 'bold 22px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText(side === 'left' ? '鎮宅' : '迎祥', 128, 46);

  return finalizeTexture(c, 1, 1, true);
}

/** Generate a crisp vertical Spring Festival Couplet (春聯) with authentic Traditional Chinese text */
export function createCoupletTexture(text: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 640);
  ctx.fillStyle = '#b41615';
  ctx.fillRect(0, 0, 128, 640);

  // Gold flecks & double border
  ctx.strokeStyle = '#e4b34a';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 112, 624);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(15, 15, 98, 610);

  const rand = mulberry32(text.charCodeAt(0) * 97 + text.length);
  ctx.fillStyle = 'rgba(244,204,95,0.42)';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect(18 + rand() * 92, 18 + rand() * 604, 3 + rand() * 5, 3 + rand() * 5);
  }

  const chars = Array.from(text);
  const topPad = 42;
  const usableH = 640 - topPad * 2;
  const step = usableH / chars.length;
  const fontSize = Math.min(68, Math.floor(step * 0.78));

  ctx.fillStyle = '#140c08';
  ctx.font = `bold ${fontSize}px "Ma Shan Zheng", "Noto Serif TC", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  chars.forEach((ch, idx) => {
    const y = topPad + step * (idx + 0.5);
    // Subtle gold shadow for ink readability at night
    ctx.fillStyle = 'rgba(255,212,112,0.22)';
    ctx.fillText(ch, 65, y + 1);
    ctx.fillStyle = '#120b07';
    ctx.fillText(ch, 64, y);
  });

  return finalizeTexture(c, 1, 1, true);
}

/** Generate horizontal Spring Festival Banner (橫批) */
export function createHorizontalBannerTexture(text: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(448, 128);
  ctx.fillStyle = '#b41615';
  ctx.fillRect(0, 0, 448, 128);

  ctx.strokeStyle = '#e4b34a';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 432, 112);

  const chars = Array.from(text);
  ctx.fillStyle = '#140c08';
  ctx.font = 'bold 64px "Ma Shan Zheng", "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const pad = 44;
  const step = (448 - pad * 2) / chars.length;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, pad + step * (idx + 0.5), 66);
  });

  return finalizeTexture(c, 1, 1, true);
}

/** Generate carved wooden building plaque (匾額) with gilded Chinese calligraphy */
export function createPlaqueTexture(
  title: string,
  bgColor = '#1c120d',
  goldColor = '#f0c457',
  subtitle?: string
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(640, 224);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 640, 224);

  // Carved inner & outer gold molding
  ctx.strokeStyle = goldColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 616, 200);
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 588, 172);

  // Corner clouds
  for (const [cx, cy] of [
    [36, 36],
    [604, 36],
    [36, 188],
    [604, 188],
  ]) {
    ctx.fillStyle = goldColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = goldColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = title.length <= 3 ? 104 : title.length === 4 ? 92 : 76;
  ctx.font = `bold ${fontSize}px "Ma Shan Zheng", "Noto Serif TC", serif`;
  ctx.fillText(title, 320, subtitle ? 98 : 114);

  if (subtitle) {
    ctx.font = '600 28px "Noto Serif TC", serif';
    ctx.fillStyle = '#e8cf8e';
    ctx.fillText(subtitle, 320, 168);
  }

  // Red artist seal stamp on left
  ctx.fillStyle = '#b81d18';
  ctx.fillRect(54, 118, 28, 52);
  ctx.fillStyle = '#f2d9b1';
  ctx.font = 'bold 16px "Noto Serif TC", serif';
  ctx.fillText('歲', 68, 134);
  ctx.fillText('安', 68, 156);

  return finalizeTexture(c, 1, 1, true);
}

/** Generate a traditional vertical cloth shop pennant / tavern flag (酒旗 / 招牌幡) */
export function createBannerFlagTexture(
  text: string,
  bg = '#a51c1a',
  ink = '#f6d170'
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(160, 448);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 160, 448);

  ctx.strokeStyle = ink;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 140, 428);

  const chars = Array.from(text);
  const step = 360 / chars.length;
  ctx.fillStyle = ink;
  ctx.font = `bold ${Math.min(76, Math.floor(step * 0.72))}px "Ma Shan Zheng", "Noto Serif TC", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, 80, 44 + step * (idx + 0.5));
  });

  return finalizeTexture(c, 1, 1, true);
}

/** Generate an indoor traditional Chinese hanging scroll painting (水墨梅花 / 山水軸) */
export function createScrollPaintingTexture(
  kind: 'plum' | 'landscape' | 'calligraphy',
  caption: string
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(320, 640);
  // Silk brocade border
  ctx.fillStyle = '#b99c6b';
  ctx.fillRect(0, 0, 320, 640);
  // Aged Xuan paper center
  ctx.fillStyle = '#efe5cc';
  ctx.fillRect(24, 52, 272, 536);

  if (kind === 'plum') {
    // Ink plum branch
    ctx.strokeStyle = '#241e1b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(48, 520);
    ctx.quadraticCurveTo(130, 390, 210, 290);
    ctx.quadraticCurveTo(240, 240, 268, 170);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(148, 370);
    ctx.quadraticCurveTo(105, 290, 88, 220);
    ctx.stroke();

    // Red winter plum blossoms
    const petals: [number, number][] = [
      [212, 286],
      [246, 222],
      [262, 174],
      [182, 318],
      [104, 264],
      [90, 222],
      [126, 304],
      [226, 248],
      [164, 344],
    ];
    for (const [px, py] of petals) {
      ctx.fillStyle = '#bd2626';
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2cc6c';
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'landscape') {
    // Layered misty Jiangnan ink mountains
    ctx.fillStyle = 'rgba(52,58,66,0.28)';
    ctx.beginPath();
    ctx.moveTo(24, 340);
    ctx.quadraticCurveTo(110, 180, 195, 290);
    ctx.quadraticCurveTo(255, 220, 296, 310);
    ctx.lineTo(296, 588);
    ctx.lineTo(24, 588);
    ctx.fill();

    ctx.fillStyle = 'rgba(30,34,40,0.65)';
    ctx.beginPath();
    ctx.moveTo(24, 430);
    ctx.quadraticCurveTo(95, 310, 175, 420);
    ctx.quadraticCurveTo(245, 360, 296, 440);
    ctx.lineTo(296, 588);
    ctx.lineTo(24, 588);
    ctx.fill();

    // Red moon/sun seal
    ctx.fillStyle = '#bf2a24';
    ctx.beginPath();
    ctx.arc(228, 146, 24, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Large auspicious calligraphy scroll
    const chars = Array.from(caption);
    ctx.fillStyle = '#1b1410';
    ctx.font = 'bold 92px "Ma Shan Zheng", "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const step = 440 / chars.length;
    chars.forEach((ch, i) => {
      ctx.fillText(ch, 160, 100 + step * (i + 0.5));
    });
  }

  if (kind !== 'calligraphy') {
    ctx.fillStyle = '#251e19';
    ctx.font = '26px "Ma Shan Zheng", "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    Array.from(caption).forEach((ch, idx) => {
      ctx.fillText(ch, 72, 112 + idx * 32);
    });
  }

  // Red artist chop
  ctx.fillStyle = '#b4201c';
  ctx.fillRect(58, 252, 26, 26);

  return finalizeTexture(c, 1, 1, true);
}

export function createTextureBundle(): TextureBundle {
  const dark = createWoodTexture('#3a2316', '#1e1009', '#573624', 11);
  const warm = createWoodTexture('#6b4228', '#3e2413', '#8c5a38', 22);
  const red = createWoodTexture('#7a1c17', '#450c09', '#9c2c24', 33);
  const floor = createWoodTexture('#553520', '#2b190d', '#734a2f', 44, 6);
  const plaster = createWhitePlasterTexture();
  const roof = createRoofTilesTexture();
  const flag = createBluestonePavingTexture();
  const stone = createStoneBrickTexture();

  return {
    darkWood: dark.map,
    darkWoodBump: dark.bump,
    warmWood: warm.map,
    redWood: red.map,
    woodFloor: floor.map,
    woodFloorBump: floor.bump,
    whitePlaster: plaster.map,
    whitePlasterBump: plaster.bump,
    roofTiles: roof.map,
    roofTilesBump: roof.bump,
    stoneFlag: flag.map,
    stoneFlagBump: flag.bump,
    stoneFlagRough: flag.rough,
    stoneBrick: stone.map,
    stoneBrickBump: stone.bump,
    interiorBrick: createInteriorBrickTexture(),
    lanternSilk: createLanternSilkTexture(false),
    palaceSilk: createLanternSilkTexture(true),
    redSilk: createRedSilkTexture(),
    goldBrocade: createGoldBrocadeTexture(),
    latticeWindow: createLatticeWindowTexture(false),
    latticeWindowPapercut: createLatticeWindowTexture(true),
    doorGodLeft: createDoorGodTexture('left'),
    doorGodRight: createDoorGodTexture('right'),
    fuDiamond: createFuDiamondTexture(false),
    fuDiamondInverted: createFuDiamondTexture(true),
  };
}
