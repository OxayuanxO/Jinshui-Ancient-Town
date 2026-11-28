import * as THREE from 'three';
import { TextureBundle } from './textures';

export interface MaterialLibrary {
  darkWood: THREE.MeshStandardMaterial;
  warmWood: THREE.MeshStandardMaterial;
  redWood: THREE.MeshStandardMaterial;
  woodFloor: THREE.MeshStandardMaterial;
  whitePlaster: THREE.MeshStandardMaterial;
  roofTiles: THREE.MeshStandardMaterial;
  roofRidge: THREE.MeshStandardMaterial;
  stoneFlag: THREE.MeshStandardMaterial;
  stoneBrick: THREE.MeshStandardMaterial;
  carvedStone: THREE.MeshStandardMaterial;
  interiorBrick: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  redSilk: THREE.MeshStandardMaterial;
  goldBrocade: THREE.MeshStandardMaterial;
  lanternSilkLit: THREE.MeshStandardMaterial;
  palaceSilkLit: THREE.MeshStandardMaterial;
  porcelainWhite: THREE.MeshPhysicalMaterial;
  porcelainBlue: THREE.MeshPhysicalMaterial;
  terracotta: THREE.MeshStandardMaterial;
  redLacquer: THREE.MeshPhysicalMaterial;
  jade: THREE.MeshPhysicalMaterial;
  latticeWindowLit: THREE.MeshStandardMaterial;
  latticeWindowPapercutLit: THREE.MeshStandardMaterial;
  paperWhite: THREE.MeshStandardMaterial;
  paperRed: THREE.MeshStandardMaterial;
  waxCandle: THREE.MeshStandardMaterial;
  flameGlow: THREE.MeshBasicMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  plumBlossom: THREE.MeshStandardMaterial;
  tangerine: THREE.MeshPhysicalMaterial;
  hawthornGlaze: THREE.MeshPhysicalMaterial;
  riceCake: THREE.MeshStandardMaterial;
  pastry: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  textures: TextureBundle;
}

export function createMaterialLibrary(tex: TextureBundle): MaterialLibrary {
  return {
    textures: tex,
    darkWood: new THREE.MeshStandardMaterial({
      map: tex.darkWood,
      bumpMap: tex.darkWoodBump,
      bumpScale: 0.018,
      roughness: 0.72,
      metalness: 0.04,
    }),
    warmWood: new THREE.MeshStandardMaterial({
      map: tex.warmWood,
      bumpMap: tex.darkWoodBump,
      bumpScale: 0.015,
      roughness: 0.62,
      metalness: 0.05,
    }),
    redWood: new THREE.MeshStandardMaterial({
      map: tex.redWood,
      bumpMap: tex.darkWoodBump,
      bumpScale: 0.012,
      roughness: 0.44,
      metalness: 0.06,
    }),
    woodFloor: new THREE.MeshStandardMaterial({
      map: tex.woodFloor,
      bumpMap: tex.woodFloorBump,
      bumpScale: 0.016,
      roughness: 0.56,
      metalness: 0.04,
    }),
    whitePlaster: new THREE.MeshStandardMaterial({
      map: tex.whitePlaster,
      bumpMap: tex.whitePlasterBump,
      bumpScale: 0.025,
      roughness: 0.92,
      metalness: 0.0,
    }),
    roofTiles: new THREE.MeshStandardMaterial({
      map: tex.roofTiles,
      bumpMap: tex.roofTilesBump,
      bumpScale: 0.045,
      roughness: 0.68,
      metalness: 0.08,
    }),
    roofRidge: new THREE.MeshStandardMaterial({
      color: 0x2d333d,
      roughness: 0.74,
      metalness: 0.08,
    }),
    stoneFlag: new THREE.MeshStandardMaterial({
      map: tex.stoneFlag,
      bumpMap: tex.stoneFlagBump,
      bumpScale: 0.026,
      roughnessMap: tex.stoneFlagRough,
      roughness: 0.72,
      metalness: 0.06,
    }),
    stoneBrick: new THREE.MeshStandardMaterial({
      map: tex.stoneBrick,
      bumpMap: tex.stoneBrickBump,
      bumpScale: 0.032,
      roughness: 0.84,
      metalness: 0.04,
    }),
    carvedStone: new THREE.MeshStandardMaterial({
      color: 0x7b7f82,
      bumpMap: tex.whitePlasterBump,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.04,
    }),
    interiorBrick: new THREE.MeshStandardMaterial({
      map: tex.interiorBrick,
      roughness: 0.76,
      metalness: 0.04,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xc99c42,
      roughness: 0.34,
      metalness: 0.84,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xe8bc4c,
      roughness: 0.28,
      metalness: 0.88,
    }),
    iron: new THREE.MeshStandardMaterial({
      color: 0x26282c,
      roughness: 0.6,
      metalness: 0.72,
    }),
    redSilk: new THREE.MeshStandardMaterial({
      map: tex.redSilk,
      roughness: 0.74,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    goldBrocade: new THREE.MeshStandardMaterial({
      map: tex.goldBrocade,
      roughness: 0.54,
      metalness: 0.22,
    }),
    lanternSilkLit: new THREE.MeshStandardMaterial({
      map: tex.lanternSilk,
      emissive: new THREE.Color(0xff4218),
      emissiveMap: tex.lanternSilk,
      emissiveIntensity: 1.55,
      roughness: 0.58,
      metalness: 0.0,
    }),
    palaceSilkLit: new THREE.MeshStandardMaterial({
      map: tex.palaceSilk,
      emissive: new THREE.Color(0xff9b38),
      emissiveMap: tex.palaceSilk,
      emissiveIntensity: 1.45,
      roughness: 0.52,
      metalness: 0.0,
    }),
    porcelainWhite: new THREE.MeshPhysicalMaterial({
      color: 0xeae6dc,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
    porcelainBlue: new THREE.MeshPhysicalMaterial({
      color: 0x3b638f,
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    }),
    terracotta: new THREE.MeshStandardMaterial({
      color: 0x6f3e29,
      roughness: 0.82,
      metalness: 0.02,
    }),
    redLacquer: new THREE.MeshPhysicalMaterial({
      color: 0x8d1512,
      roughness: 0.24,
      metalness: 0.06,
      clearcoat: 0.78,
      clearcoatRoughness: 0.18,
    }),
    jade: new THREE.MeshPhysicalMaterial({
      color: 0x3f8f6b,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.65,
    }),
    latticeWindowLit: new THREE.MeshStandardMaterial({
      map: tex.latticeWindow,
      emissive: new THREE.Color(0xffa94a),
      emissiveMap: tex.latticeWindow,
      emissiveIntensity: 0.55,
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
    latticeWindowPapercutLit: new THREE.MeshStandardMaterial({
      map: tex.latticeWindowPapercut,
      emissive: new THREE.Color(0xff963d),
      emissiveMap: tex.latticeWindowPapercut,
      emissiveIntensity: 0.6,
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
    paperWhite: new THREE.MeshStandardMaterial({
      color: 0xeee4cc,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    paperRed: new THREE.MeshStandardMaterial({
      color: 0xb81a18,
      roughness: 0.8,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    waxCandle: new THREE.MeshStandardMaterial({
      color: 0xc2221c,
      roughness: 0.45,
      metalness: 0.0,
    }),
    flameGlow: new THREE.MeshBasicMaterial({
      color: 0xffdf80,
    }),
    foliageDark: new THREE.MeshStandardMaterial({
      color: 0x1d3b24,
      roughness: 0.86,
      metalness: 0.0,
    }),
    plumBlossom: new THREE.MeshStandardMaterial({
      color: 0xd94b66,
      emissive: new THREE.Color(0x4a101d),
      emissiveIntensity: 0.25,
      roughness: 0.72,
      metalness: 0.0,
    }),
    tangerine: new THREE.MeshPhysicalMaterial({
      color: 0xe67212,
      roughness: 0.36,
      clearcoat: 0.35,
    }),
    hawthornGlaze: new THREE.MeshPhysicalMaterial({
      color: 0xb81316,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
    riceCake: new THREE.MeshStandardMaterial({
      color: 0xe6caa0,
      roughness: 0.52,
      metalness: 0.0,
    }),
    pastry: new THREE.MeshStandardMaterial({
      color: 0xd49c56,
      roughness: 0.65,
      metalness: 0.0,
    }),
    bark: new THREE.MeshStandardMaterial({
      color: 0x2b2019,
      bumpMap: tex.darkWoodBump,
      bumpScale: 0.04,
      roughness: 0.94,
      metalness: 0.0,
    }),
  };
}
