import { TILE, mulberry32, smooth, fbm2 } from "./textures";

export const WX = 160;
export const WY = 64;
export const WZ = 160;
export const WATER_LEVEL = 8;

export const B = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  SAND: 3,
  STONE: 4,
  COBBLESTONE: 5,
  OAK_LOG: 6,
  OAK_LEAVES: 7,
  BIRCH_LOG: 8,
  BIRCH_LEAVES: 9,
  OAK_PLANKS: 10,
  WATER: 11,
  GRAVEL: 12,
  CLAY: 13,
  SANDSTONE: 14,
  COAL_ORE: 15,
  IRON_ORE: 16,
  GOLD_ORE: 17,
  DIAMOND_ORE: 18,
  CRAFTING: 19,
  FURNACE: 20,
  CHEST: 21,
  PUMPKIN: 22,
  MOSSY_COBBLE: 23,
  GLOWSTONE: 24,
  OBSIDIAN: 25,
  CRYING_OBSIDIAN: 26,
  GOLD_BLOCK: 27,
  FARMLAND: 28,
  MELON: 29,
  HAY_BALE: 30,
  CORAL_PINK: 31,
  CORAL_BLUE: 32,
  CORAL_ORANGE: 33,
  STONE_BRICKS: 34,
  DEEPSLATE_BRICKS: 35,
  ROYAL_BANNER: 36,
  EMERALD_BLOCK: 37,
  MOSS: 38,
  AZALEA_LEAVES: 39,
  TALL_GRASS: 40,
  POPPY: 41,
  DANDELION: 42,
  SUGAR_CANE: 43,
  KELP: 44,
  WHEAT: 45,
  NETHER_PORTAL: 46,
  BAMBOO: 47,
  REEDS: 48,
  LOTUS: 49,
  TORCH: 50,
  FENCE: 51,
  LANTERN: 52,
  CAMPFIRE: 53,
  SEA_PICKLE: 54,
  VINE: 55,
  LILY_PAD: 56,
  WATERFALL: 57,
  PODZOL: 58,
  PINE_LEAVES: 59,
  FERN: 60,
  BLUE_ORCHID: 61,
  SNOW: 62,
  CHERRY_LEAVES: 63,
  CHERRY_LOG: 64,
  AUTUMN_LEAVES: 65,
  WARPED_LEAVES: 66,
  PINK_PETALS: 67,
};

export const isSolid = (id: number): boolean =>
  ((id >= 1 && id <= 39) ||
    id === B.PODZOL ||
    id === B.PINE_LEAVES ||
    id === B.SNOW ||
    id === B.CHERRY_LEAVES ||
    id === B.CHERRY_LOG ||
    id === B.AUTUMN_LEAVES ||
    id === B.WARPED_LEAVES) &&
  id !== B.WATER;

export const isOpaque = (id: number): boolean =>
  isSolid(id) &&
  id !== B.OAK_LEAVES &&
  id !== B.BIRCH_LEAVES &&
  id !== B.AZALEA_LEAVES &&
  id !== B.PINE_LEAVES &&
  id !== B.CHERRY_LEAVES &&
  id !== B.AUTUMN_LEAVES &&
  id !== B.WARPED_LEAVES;

export const isPlant = (id: number): boolean =>
  (id >= B.TALL_GRASS && id <= B.WHEAT) ||
  id === B.BAMBOO ||
  id === B.REEDS ||
  id === B.FERN ||
  id === B.BLUE_ORCHID;

export function getBlockTextures(id: number): number[] {
  switch (id) {
    case B.GRASS: return [TILE.GRASS_TOP, TILE.DIRT, TILE.GRASS_SIDE, TILE.GRASS_SIDE, TILE.GRASS_SIDE, TILE.GRASS_SIDE];
    case B.DIRT: return [TILE.DIRT, TILE.DIRT, TILE.DIRT, TILE.DIRT, TILE.DIRT, TILE.DIRT];
    case B.SAND: return [TILE.SAND, TILE.SAND, TILE.SAND, TILE.SAND, TILE.SAND, TILE.SAND];
    case B.STONE: return [TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE];
    case B.COBBLESTONE: return [TILE.COBBLESTONE, TILE.COBBLESTONE, TILE.COBBLESTONE, TILE.COBBLESTONE, TILE.COBBLESTONE, TILE.COBBLESTONE];
    case B.MOSSY_COBBLE: return [TILE.MOSSY_COBBLE, TILE.MOSSY_COBBLE, TILE.MOSSY_COBBLE, TILE.MOSSY_COBBLE, TILE.MOSSY_COBBLE, TILE.MOSSY_COBBLE];
    case B.OAK_LOG: return [TILE.OAK_LOG_TOP, TILE.OAK_LOG_TOP, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE];
    case B.OAK_LEAVES: return [TILE.OAK_LEAVES, TILE.OAK_LEAVES, TILE.OAK_LEAVES, TILE.OAK_LEAVES, TILE.OAK_LEAVES, TILE.OAK_LEAVES];
    case B.BIRCH_LOG: return [TILE.OAK_LOG_TOP, TILE.OAK_LOG_TOP, TILE.BIRCH_LOG_SIDE, TILE.BIRCH_LOG_SIDE, TILE.BIRCH_LOG_SIDE, TILE.BIRCH_LOG_SIDE];
    case B.BIRCH_LEAVES: return [TILE.BIRCH_LEAVES, TILE.BIRCH_LEAVES, TILE.BIRCH_LEAVES, TILE.BIRCH_LEAVES, TILE.BIRCH_LEAVES, TILE.BIRCH_LEAVES];
    case B.OAK_PLANKS: return [TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS];
    case B.WATER: return [TILE.WATER, TILE.WATER, TILE.WATER, TILE.WATER, TILE.WATER, TILE.WATER];
    case B.GRAVEL: return [TILE.GRAVEL, TILE.GRAVEL, TILE.GRAVEL, TILE.GRAVEL, TILE.GRAVEL, TILE.GRAVEL];
    case B.CLAY: return [TILE.CLAY, TILE.CLAY, TILE.CLAY, TILE.CLAY, TILE.CLAY, TILE.CLAY];
    case B.SANDSTONE: return [TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE];
    case B.COAL_ORE: return [TILE.COAL_ORE, TILE.COAL_ORE, TILE.COAL_ORE, TILE.COAL_ORE, TILE.COAL_ORE, TILE.COAL_ORE];
    case B.IRON_ORE: return [TILE.IRON_ORE, TILE.IRON_ORE, TILE.IRON_ORE, TILE.IRON_ORE, TILE.IRON_ORE, TILE.IRON_ORE];
    case B.GOLD_ORE: return [TILE.GOLD_ORE, TILE.GOLD_ORE, TILE.GOLD_ORE, TILE.GOLD_ORE, TILE.GOLD_ORE, TILE.GOLD_ORE];
    case B.DIAMOND_ORE: return [TILE.DIAMOND_ORE, TILE.DIAMOND_ORE, TILE.DIAMOND_ORE, TILE.DIAMOND_ORE, TILE.DIAMOND_ORE, TILE.DIAMOND_ORE];
    case B.CRAFTING: return [TILE.CRAFTING_TOP, TILE.OAK_PLANKS, TILE.CRAFTING_SIDE, TILE.CRAFTING_SIDE, TILE.CRAFTING_SIDE, TILE.CRAFTING_SIDE];
    case B.FURNACE: return [TILE.FURNACE_SIDE, TILE.FURNACE_SIDE, TILE.FURNACE_FRONT, TILE.FURNACE_SIDE, TILE.FURNACE_SIDE, TILE.FURNACE_SIDE];
    case B.CHEST: return [TILE.CHEST_TOP, TILE.CHEST_TOP, TILE.CHEST_FRONT, TILE.CHEST_SIDE, TILE.CHEST_SIDE, TILE.CHEST_SIDE];
    case B.PUMPKIN: return [TILE.PUMPKIN_TOP, TILE.PUMPKIN_TOP, TILE.PUMPKIN_SIDE, TILE.PUMPKIN_SIDE, TILE.PUMPKIN_SIDE, TILE.PUMPKIN_SIDE];
    case B.GLOWSTONE: return [TILE.GLOWSTONE, TILE.GLOWSTONE, TILE.GLOWSTONE, TILE.GLOWSTONE, TILE.GLOWSTONE, TILE.GLOWSTONE];
    case B.OBSIDIAN: return [TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN];
    case B.CRYING_OBSIDIAN: return [TILE.CRYING_OBSIDIAN, TILE.CRYING_OBSIDIAN, TILE.CRYING_OBSIDIAN, TILE.CRYING_OBSIDIAN, TILE.CRYING_OBSIDIAN, TILE.CRYING_OBSIDIAN];
    case B.GOLD_BLOCK: return [TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK];
    case B.FARMLAND: return [TILE.FARMLAND, TILE.DIRT, TILE.DIRT, TILE.DIRT, TILE.DIRT, TILE.DIRT];
    case B.MELON: return [TILE.MELON_TOP, TILE.MELON_TOP, TILE.MELON_SIDE, TILE.MELON_SIDE, TILE.MELON_SIDE, TILE.MELON_SIDE];
    case B.HAY_BALE: return [TILE.HAY_TOP, TILE.HAY_TOP, TILE.HAY_SIDE, TILE.HAY_SIDE, TILE.HAY_SIDE, TILE.HAY_SIDE];
    case B.CORAL_PINK: return [TILE.CORAL_PINK, TILE.CORAL_PINK, TILE.CORAL_PINK, TILE.CORAL_PINK, TILE.CORAL_PINK, TILE.CORAL_PINK];
    case B.CORAL_BLUE: return [TILE.CORAL_BLUE, TILE.CORAL_BLUE, TILE.CORAL_BLUE, TILE.CORAL_BLUE, TILE.CORAL_BLUE, TILE.CORAL_BLUE];
    case B.CORAL_ORANGE: return [TILE.CORAL_ORANGE, TILE.CORAL_ORANGE, TILE.CORAL_ORANGE, TILE.CORAL_ORANGE, TILE.CORAL_ORANGE, TILE.CORAL_ORANGE];
    case B.STONE_BRICKS: return [TILE.STONE_BRICKS, TILE.STONE_BRICKS, TILE.STONE_BRICKS, TILE.STONE_BRICKS, TILE.STONE_BRICKS, TILE.STONE_BRICKS];
    case B.DEEPSLATE_BRICKS: return [TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS];
    case B.ROYAL_BANNER: return [TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER];
    case B.EMERALD_BLOCK: return [TILE.EMERALD_BLOCK, TILE.EMERALD_BLOCK, TILE.EMERALD_BLOCK, TILE.EMERALD_BLOCK, TILE.EMERALD_BLOCK, TILE.EMERALD_BLOCK];
    case B.MOSS: return [TILE.MOSS, TILE.MOSS, TILE.MOSS, TILE.MOSS, TILE.MOSS, TILE.MOSS];
    case B.AZALEA_LEAVES: return [TILE.AZALEA_LEAVES, TILE.AZALEA_LEAVES, TILE.AZALEA_LEAVES, TILE.AZALEA_LEAVES, TILE.AZALEA_LEAVES, TILE.AZALEA_LEAVES];
    case B.PODZOL: return [TILE.PODZOL, TILE.DIRT, TILE.PODZOL, TILE.PODZOL, TILE.PODZOL, TILE.PODZOL];
    case B.PINE_LEAVES: return [TILE.PINE_LEAVES, TILE.PINE_LEAVES, TILE.PINE_LEAVES, TILE.PINE_LEAVES, TILE.PINE_LEAVES, TILE.PINE_LEAVES];
    case B.SNOW: return [TILE.SNOW, TILE.STONE, TILE.SNOW, TILE.SNOW, TILE.SNOW, TILE.SNOW];
    case B.CHERRY_LEAVES: return [TILE.CHERRY_LEAVES, TILE.CHERRY_LEAVES, TILE.CHERRY_LEAVES, TILE.CHERRY_LEAVES, TILE.CHERRY_LEAVES, TILE.CHERRY_LEAVES];
    case B.CHERRY_LOG: return [TILE.OAK_LOG_TOP, TILE.OAK_LOG_TOP, TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE];
    case B.AUTUMN_LEAVES: return [TILE.AUTUMN_LEAVES, TILE.AUTUMN_LEAVES, TILE.AUTUMN_LEAVES, TILE.AUTUMN_LEAVES, TILE.AUTUMN_LEAVES, TILE.AUTUMN_LEAVES];
    case B.WARPED_LEAVES: return [TILE.WARPED_LEAVES, TILE.WARPED_LEAVES, TILE.WARPED_LEAVES, TILE.WARPED_LEAVES, TILE.WARPED_LEAVES, TILE.WARPED_LEAVES];
    default: return [TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE];
  }
}

export interface WorldData {
  world: Uint8Array;
  blockLight: Uint8Array;
  idx: (x: number, y: number, z: number) => number;
  inBounds: (x: number, y: number, z: number) => boolean;
  getB: (x: number, y: number, z: number) => number;
  getSurfaceY: (x: number, z: number) => number;
  torchPositions: [number, number, number][];
  lanternFlickerPositions: [number, number, number][];
  campfirePositions: [number, number, number][];
  portalPositions: [number, number, number][];
  flowerPositions: [number, number, number][];
  cyanLightPositions: [number, number, number][];
  cherryPetalPositions: [number, number, number][];
  waterfallPositions: [number, number, number][];
  waterFireflyPositions: [number, number, number][];
  grassFireflyPositions: [number, number, number][];
}

export function generateIsland(): WorldData {
  const world = new Uint8Array(WX * WY * WZ);
  const blockLight = new Uint8Array(WX * WY * WZ);
  const idx = (x: number, y: number, z: number) => (y * WZ + z) * WX + x;
  const inBounds = (x: number, y: number, z: number) =>
    x >= 0 && x < WX && y >= 0 && y < WY && z >= 0 && z < WZ;
  const getB = (x: number, y: number, z: number): number =>
    inBounds(x, y, z) ? world[idx(x, y, z)] : B.AIR;
  const setB = (x: number, y: number, z: number, v: number) => {
    if (inBounds(x, y, z)) world[idx(x, y, z)] = v;
  };

  const torchPositions: [number, number, number][] = [];
  const lanternFlickerPositions: [number, number, number][] = [];
  const campfirePositions: [number, number, number][] = [];
  const portalPositions: [number, number, number][] = [];
  const flowerPositions: [number, number, number][] = [];
  const cyanLightPositions: [number, number, number][] = [];
  const cherryPetalPositions: [number, number, number][] = [];
  const waterfallPositions: [number, number, number][] = [];
  const waterFireflyPositions: [number, number, number][] = [];
  const grassFireflyPositions: [number, number, number][] = [];

  const rng = mulberry32(1337);
  const heightMap = new Int32Array(WX * WZ);

  const gaussianHill = (x: number, z: number, cx: number, cz: number, rx: number, rz: number, amp: number) => {
    const d2 = ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2;
    return amp * Math.exp(-d2);
  };

  for (let z = 0; z < WZ; z++) {
    for (let x = 0; x < WX; x++) {
      const n = fbm2(x * 0.044, z * 0.044, 4, 1337);
      const detail = fbm2(x * 0.12, z * 0.12, 3, 4242);
      const mNoise = fbm2(x * 0.085, z * 0.085, 3, 909);

      const ang = Math.atan2(z - 78.0, x - 80.0);
      const lobe = 1.0 + 0.12 * Math.sin(ang * 2.0 + 0.5) + 0.08 * Math.cos(ang * 3.0 - 0.6);
      const dist = Math.hypot((x - 80.0) / (58.0 * lobe), (z - 78.0) / (52.0 * lobe));
      const southCove = gaussianHill(x, z, 80.0, 118.0, 16.0, 8.5, 0.22);
      const radial = Math.max(0, 1.0 - dist * 0.96 - southCove);

      let h = 2.6 + smooth(Math.min(1, radial * 1.15)) * 8.4 + (n - 0.45) * 4.2 + (detail - 0.5) * 1.6;
      if (radial > 0.22) {
        h += gaussianHill(x, z, 46.0, 82.0, 16.0, 12.0, 3.0);
        h += gaussianHill(x, z, 114.0, 81.0, 16.0, 12.0, 2.8);
      }

      const ridgeMask = radial > 0.10 ? smooth(Math.min(1, (radial - 0.10) / 0.24)) : 0;
      if (ridgeMask > 0) {
        const centerPeak = gaussianHill(x, z, 75.0, 44.0, 21.0, 13.5, 29.8);
        const eastSpur = gaussianHill(x, z, 93.0, 47.0, 12.5, 9.5, 22.8);
        const northCrag = gaussianHill(x, z, 84.0, 34.0, 15.0, 9.0, 19.5);
        const westPeak = gaussianHill(x, z, 42.0, 51.0, 16.0, 13.0, 21.5);
        const eastPeak = gaussianHill(x, z, 118.0, 51.0, 16.0, 13.0, 20.5);
        const foothills = gaussianHill(x, z, 80.0, 59.0, 36.0, 11.0, 7.5);
        const asymStrata =
          (Math.sin(x * 0.24 + z * 0.14) * 2.1 + Math.cos(x * 0.14 - z * 0.22) * 1.4) *
          Math.min(1, centerPeak / 14);
        const peakAdd =
          Math.max(centerPeak, eastSpur, northCrag, westPeak, eastPeak) +
          foothills * 0.35 +
          (mNoise - 0.45) * 5.8 * Math.min(1, centerPeak / 13) +
          asymStrata;
        h += peakAdd * ridgeMask;
      }

      const borderDist = Math.min(x, WX - 1 - x, z, WZ - 1 - z);
      const borderFade = borderDist < 10 ? smooth(borderDist / 10.0) : 1.0;
      h = 2.0 + (h - 2.0) * borderFade;
      heightMap[z * WX + x] = Math.max(2, Math.min(WY - 10, Math.round(h)));
    }
  }

  // 2. Fill Terrain Strata
  for (let z = 0; z < WZ; z++) {
    for (let x = 0; x < WX; x++) {
      const h = heightMap[z * WX + x];
      const neighborDrop = Math.max(
        h - heightMap[Math.max(0, z - 1) * WX + x],
        h - heightMap[Math.min(WZ - 1, z + 1) * WX + x],
        h - heightMap[z * WX + Math.max(0, x - 1)],
        h - heightMap[z * WX + Math.min(WX - 1, x + 1)]
      );
      const isCliffSide = h >= 15 && neighborDrop >= 2;
      const isBeachSide = z >= 96 || h <= WATER_LEVEL + 2;

      for (let y = 0; y <= h; y++) {
        if (y === 0) { setB(x, y, z, B.STONE); continue; }
        if (h <= WATER_LEVEL) {
          if (y === h) {
            const sN = fbm2(x * 0.18, z * 0.18, 2, 777);
            if (h <= 4 && sN > 0.62) setB(x, y, z, B.GRAVEL);
            else if (h <= 6 && sN < 0.28) setB(x, y, z, B.CLAY);
            else setB(x, y, z, B.SAND);
          } else if (y >= h - 2) setB(x, y, z, B.SAND);
          else setB(x, y, z, B.STONE);
        } else if (h <= WATER_LEVEL + 2 && isBeachSide && (z >= 94 || z <= 32 || Math.abs(x - 80) > 46)) {
          if (y >= h - 2) setB(x, y, z, B.SAND);
          else if (y === h - 3) setB(x, y, z, B.SANDSTONE);
          else setB(x, y, z, B.STONE);
        } else if (h >= 33 && y === h) {
          setB(x, y, z, (h >= 35 && !isCliffSide) || rng() < 0.45 ? B.SNOW : (x + z) % 5 === 0 ? B.DEEPSLATE_BRICKS : B.STONE);
        } else if (h >= 24) {
          if (y === h) {
            const isBasaltBand = (x + y * 2 - z) % 7 === 0 && isCliffSide;
            setB(x, y, z, isBasaltBand ? B.DEEPSLATE_BRICKS : isCliffSide ? (rng() < 0.35 ? B.COBBLESTONE : B.STONE) : rng() < 0.42 ? B.MOSS : B.STONE);
          } else {
            setB(x, y, z, y % 6 === 0 && isCliffSide ? B.DEEPSLATE_BRICKS : B.STONE);
          }
        } else if (isCliffSide && y >= h - 2) {
          setB(x, y, z, rng() < 0.35 ? B.MOSSY_COBBLE : B.STONE);
        } else {
          if (y === h) setB(x, y, z, rng() < 0.24 ? B.MOSS : rng() < 0.12 ? B.PODZOL : B.GRASS);
          else if (y >= h - 3) setB(x, y, z, B.DIRT);
          else setB(x, y, z, B.STONE);
        }
      }
      for (let y = h + 1; y <= WATER_LEVEL; y++) setB(x, y, z, B.WATER);
    }
  }

  // Dramatic Cliff Overhang & Glowing Crystal Centerpiece atop the Asymmetrical Summit
  for (let x = 70; x <= 77; x++) {
    for (let z = 51; z <= 55; z++) {
      for (let y = 13; y <= 19; y++) setB(x, y, z, B.AIR);
      for (let y = 20; y <= 24; y++) {
        if (z <= 54 || y >= 21) setB(x, y, z, (x + z) % 3 === 0 ? B.DEEPSLATE_BRICKS : B.STONE);
      }
    }
  }
  for (const [cx, cz, ch] of [[75, 44, 3], [79, 43, 4], [83, 45, 3], [73, 46, 2]] as [number, number, number][]) {
    const sy = heightMap[cz * WX + cx];
    if (sy >= 30) {
      for (let dy = 1; dy <= ch; dy++) {
        setB(cx, sy + dy, cz, dy === ch ? B.GLOWSTONE : cx % 2 === 0 ? B.EMERALD_BLOCK : B.CRYING_OBSIDIAN);
      }
      cyanLightPositions.push([cx, sy + ch, cz]);
    }
  }

  // 3. Twin Mountain Waterfalls -> Splash Pools -> River
  const carvePool = (cx: number, cz: number, rad: number, depth = 2) => {
    for (let z = Math.floor(cz - rad - 1); z <= Math.ceil(cz + rad + 1); z++) {
      for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rad) {
          const bedY = WATER_LEVEL - (d < rad * 0.55 ? depth : 1);
          for (let y = bedY; y <= WATER_LEVEL; y++) setB(x, y, z, y === bedY ? B.SAND : B.WATER);
          for (let y = WATER_LEVEL + 1; y <= WATER_LEVEL + 6; y++) setB(x, y, z, B.AIR);
        }
      }
    }
  };

  const buildMountainWaterfall = (
    xStart: number,
    width: number,
    startZ: number,
    tiers: { topY: number; botY: number; ledgeLen: number }[],
    poolRadius: number
  ) => {
    const xEnd = xStart + width - 1;
    const headY = tiers[0].topY;
    for (let sx = xStart - 3; sx <= xEnd + 3; sx++) {
      const shoulderDrop = sx < xStart || sx > xEnd ? Math.min(Math.abs(sx - xStart), Math.abs(sx - xEnd)) : 0;
      for (let sz = startZ - 4; sz <= startZ; sz++) {
        const targetH = shoulderDrop === 0 ? (sz < startZ - 2 ? headY + 2 : headY) : Math.max(WATER_LEVEL + 2, headY + 2 - shoulderDrop);
        for (let y = 1; y <= targetH; y++) setB(sx, y, sz, y === targetH && sz >= startZ - 2 ? B.MOSSY_COBBLE : B.STONE);
        if (shoulderDrop === 0 && sz >= startZ - 2) {
          setB(sx, headY, sz, B.WATER);
          for (let y = headY + 1; y <= headY + 6; y++) setB(sx, y, sz, B.AIR);
        }
      }
    }

    let cz = startZ + 1;
    for (let ti = 0; ti < tiers.length; ti++) {
      const tier = tiers[ti];
      for (let sx = xStart - 2; sx <= xEnd + 2; sx++) {
        const isBank = sx < xStart || sx > xEnd;
        const bankDrop = isBank ? (sx < xStart ? xStart - sx : sx - xEnd) : 0;
        const wallTop = isBank ? Math.max(tier.botY + 1, tier.topY + 1 - bankDrop * 2) : tier.topY;
        for (let y = 1; y <= wallTop; y++) setB(sx, y, cz - 1, y === wallTop ? (isBank ? B.MOSSY_COBBLE : B.WATER) : B.STONE);
        if (isBank) for (let y = wallTop + 1; y <= wallTop + 4; y++) setB(sx, y, cz - 1, B.AIR);
      }
      for (let wx = xStart; wx <= xEnd; wx++) {
        for (let y = tier.topY; y >= tier.botY; y--) {
          setB(wx, y, cz, B.WATERFALL);
          for (let az = cz + 1; az <= cz + 2; az++) if (getB(wx, y, az) !== B.WATER) setB(wx, y, az, B.AIR);
        }
        waterfallPositions.push([wx + 0.5, tier.botY + 0.5, cz + 0.45]);
      }
      for (let lz = 0; lz < tier.ledgeLen; lz++) {
        const poolZ = cz + lz;
        for (let sx = xStart - 2; sx <= xEnd + 2; sx++) {
          const isBank = sx < xStart || sx > xEnd;
          const ledgeH = isBank ? tier.botY + 1 : tier.botY;
          for (let y = 1; y <= ledgeH - 1; y++) setB(sx, y, poolZ, B.STONE);
          if (isBank) {
            setB(sx, ledgeH, poolZ, B.MOSSY_COBBLE);
            for (let y = ledgeH + 1; y <= ledgeH + 4; y++) setB(sx, y, poolZ, B.AIR);
          } else {
            if (lz > 0) setB(sx, tier.botY, poolZ, B.WATER);
            for (let y = tier.botY + 1; y <= tier.topY + 2; y++) {
              if (!(lz === 0 && y <= tier.topY)) setB(sx, y, poolZ, B.AIR);
            }
          }
        }
      }
      cz += tier.ledgeLen;
    }
    const poolCZ = cz + poolRadius - 0.8;
    carvePool(xStart + (width - 1) * 0.5, poolCZ, poolRadius, 2);
    return poolCZ;
  };

  const mainPoolZ = buildMountainWaterfall(
    67, 2, 50,
    [
      { topY: 29, botY: 22, ledgeLen: 2 },
      { topY: 22, botY: 15, ledgeLen: 2 },
      { topY: 15, botY: WATER_LEVEL, ledgeLen: 2 },
    ],
    5.8
  );
  const eastPoolZ = buildMountainWaterfall(
    109, 2, 52,
    [
      { topY: 25, botY: 16, ledgeLen: 2 },
      { topY: 16, botY: WATER_LEVEL, ledgeLen: 2 },
    ],
    4.6
  );

  for (let t = 0; t <= 44; t++) {
    const u = t / 44;
    const sx = 109.5 * (1 - u) + 69.5 * u;
    const sz = eastPoolZ + u * (74.0 - eastPoolZ) + Math.sin(u * Math.PI) * 3.5;
    for (let x = Math.floor(sx - 1.7); x <= Math.ceil(sx + 1.7); x++) {
      for (let z = Math.floor(sz - 1.7); z <= Math.ceil(sz + 1.7); z++) {
        if (Math.hypot(x - sx, z - sz) <= 1.75) {
          setB(x, WATER_LEVEL - 1, z, B.SAND);
          setB(x, WATER_LEVEL, z, B.WATER);
          for (let y = WATER_LEVEL + 1; y <= WATER_LEVEL + 4; y++) setB(x, y, z, B.AIR);
        }
      }
    }
  }

  for (let z = Math.floor(mainPoolZ); z <= 113; z++) {
    const rx = 67.5 + Math.sin((z - 68) * 0.18) * 3.8 + (z - 68) * 0.22;
    const rad = z > 102 ? 3.8 : 2.2;
    for (let x = Math.floor(rx - rad); x <= Math.ceil(rx + rad); x++) {
      if (Math.abs(x - rx) <= rad) {
        setB(x, WATER_LEVEL - 1, z, B.SAND);
        setB(x, WATER_LEVEL, z, B.WATER);
        for (let y = WATER_LEVEL + 1; y <= WATER_LEVEL + 5; y++) setB(x, y, z, B.AIR);
      }
    }
  }

  // 3b. Stepped Waterfall Cliff Ledges, Hanging Jungle Vines, Waterline Crystal Cave & Base Splash Boulders/Foam
  for (const [lx, ly, lz] of [[64, 15, 55], [65, 21, 53], [70, 17, 54], [71, 23, 52]]) {
    for (let dx = 0; dx <= 2; dx++) for (let dz = 0; dz <= 1; dz++) {
      for (let y = WATER_LEVEL + 1; y <= ly; y++) setB(lx + dx, y, lz + dz, y === ly ? B.MOSS : B.STONE);
      if (dz === 1) {
        const vLen = 2 + ((lx + dx) % 3);
        for (let v = 1; v <= vLen; v++) if (getB(lx + dx, ly - v, lz + 2) === B.AIR) setB(lx + dx, ly - v, lz + 2, B.VINE);
      }
    }
  }
  for (let dy = 0; dy <= 3; dy++) for (let dz = 0; dz <= 3; dz++) for (let dx = 0; dx <= 3; dx++) {
    if (Math.hypot(dx - 1.5, dy - 1.2, dz - 1.5) <= 2.1) setB(61 + dx, WATER_LEVEL + 1 + dy, 54 + dz, B.AIR);
  }
  setB(62, WATER_LEVEL + 3, 54, B.EMERALD_BLOCK); setB(63, WATER_LEVEL + 2, 54, B.CRYING_OBSIDIAN);
  setB(61, WATER_LEVEL + 1, 56, B.GLOWSTONE); cyanLightPositions.push([62, WATER_LEVEL + 3, 54], [61, WATER_LEVEL + 1, 56]);

  for (const [bx, bz, bh] of [[65, 59, 2], [70, 60, 2], [66, 62, 1], [107, 58, 2], [112, 59, 2], [110, 62, 2], [77, 111, 2]]) {
    for (let y = 2; y <= WATER_LEVEL + bh; y++) setB(bx, y, bz, (bx + y) % 2 === 0 ? B.DEEPSLATE_BRICKS : B.COBBLESTONE);
  }
  // Grounded harbor channel mooring buoy / post with warm lantern cap off the left pier cove
  for (let y = 2; y <= WATER_LEVEL + 1; y++) setB(71, y, 110, B.OAK_LOG);
  setB(71, WATER_LEVEL + 2, 110, B.FENCE);
  setB(71, WATER_LEVEL + 3, 110, B.LANTERN);
  lanternFlickerPositions.push([71, WATER_LEVEL + 3, 110]);
  for (const [fx, fz] of [[66, 59], [67, 60], [68, 60], [69, 59], [108, 58], [109, 59], [110, 59], [111, 58], [111, 59], [109, 60], [110, 60], [72, 110], [73, 111], [74, 112], [75, 111], [76, 110]]) {
    setB(fx, WATER_LEVEL, fz, B.SNOW);
  }
  waterfallPositions.push([109.5, 9.2, 59.5], [110.5, 9.2, 60.0], [74.5, 9.0, 111.5]);

  // 3c. Hidden Glowing Amethyst & Glowberry Grotto right behind Prizes (x=76..86, z=56..67)
  for (const [cx, cy, cz, rx, ry, rz] of [
    [81, 11, 61, 4.2, 3.2, 4.4],
    [80, 11, 65, 3.2, 2.8, 3.0],
    [81, 11, 57, 3.0, 2.6, 2.8],
  ]) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          if ((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 <= 1.0 && cy + dy >= WATER_LEVEL + 1) {
            setB(cx + dx, cy + dy, cz + dz, B.AIR);
          }
        }
      }
    }
  }
  for (let x = 79; x <= 83; x++) for (let z = 58; z <= 64; z++) {
    setB(x, WATER_LEVEL - 1, z, B.SAND);
    setB(x, WATER_LEVEL, z, B.WATER);
  }
  for (const [ax, ay, az, mat] of [
    [78, 12, 58, B.CRYING_OBSIDIAN], [78, 13, 58, B.CRYING_OBSIDIAN],
    [84, 11, 59, B.CRYING_OBSIDIAN], [84, 12, 59, B.CRYING_OBSIDIAN],
    [80, 13, 55, B.EMERALD_BLOCK], [82, 12, 56, B.DIAMOND_ORE],
  ] as [number, number, number, number][]) {
    setB(ax, ay, az, mat);
    cyanLightPositions.push([ax, ay, az]);
  }
  // Extra overhanging glow-berry vines draped across the grotto arch + pool
  for (const [gx, topY, botY, gz] of [
    [79, 13, 12, 60], [82, 13, 12, 61], [80, 14, 12, 64], [83, 13, 12, 63],
    [78, 14, 11, 62], [84, 14, 11, 62], [81, 14, 12, 58],
  ]) {
    for (let y = topY; y > botY; y--) setB(gx, y, gz, B.VINE);
    setB(gx, botY, gz, B.GLOWSTONE);
    lanternFlickerPositions.push([gx, botY, gz]);
  }
  // Stepping stones + luminous lily pads in the hidden grotto pool
  for (const [sx, sz] of [[79, 63], [81, 61], [82, 59]]) {
    setB(sx, WATER_LEVEL, sz, (sx + sz) % 2 === 0 ? B.MOSSY_COBBLE : B.STONE_BRICKS);
  }
  for (const [lx, lz, isLotus] of [[79, 61, true], [82, 62, false], [80, 59, false], [83, 60, true]] as [number, number, boolean][]) {
    if (getB(lx, WATER_LEVEL + 1, lz) === B.AIR) {
      setB(lx, WATER_LEVEL + 1, lz, isLotus ? B.LOTUS : B.LILY_PAD);
      cyanLightPositions.push([lx, WATER_LEVEL + 1, lz]);
    }
  }
  setB(78, 9, 65, B.LANTERN); setB(83, 9, 65, B.LANTERN);
  lanternFlickerPositions.push([78, 9, 65], [83, 9, 65]);

  // Arched Wooden Forest Bridge crossing the River (x=64..75, z=88..90)
  for (let x = 64; x <= 75; x++) {
    const t = (x - 64) / 11;
    const arch = Math.round(Math.sin(t * Math.PI) * 1.5);
    const by = WATER_LEVEL + 2 + arch;
    for (let z = 88; z <= 90; z++) {
      setB(x, by, z, z === 89 ? B.OAK_PLANKS : B.OAK_LOG);
      for (let cy = by + 1; cy <= by + 4; cy++) setB(x, cy, z, B.AIR);
      if (z !== 89 && x % 2 === 0) {
        setB(x, by + 1, z, B.FENCE);
        if (x === 64 || x === 69 || x === 75) {
          setB(x, by + 2, z, B.LANTERN);
          lanternFlickerPositions.push([x, by + 2, z]);
        }
      }
    }
    if (x === 64 || x === 75) {
      for (let py = 5; py < by; py++) { setB(x, py, 88, B.OAK_LOG); setB(x, py, 90, B.OAK_LOG); }
    }
  }

  // 4. Wide Beach Harbor Pier + 3-Voxel Walkable Walkway Anchored to the Sandy Beach
  const dockY = WATER_LEVEL + 1;
  for (let z = 104; z <= 123; z++) {
    for (let x = 78; x <= 81; x++) {
      setB(x, dockY, z, B.OAK_PLANKS);
      setB(x, dockY + 1, z, B.AIR);
    }
  }
  // Extend a 3-voxel wide wooden walkway north from z=103 until all columns cleanly meet dry beach sand
  for (let z = 103; z >= 88; z--) {
    let allOnDryBeach = true;
    for (let x = 78; x <= 80; x++) {
      if (heightMap[z * WX + x] < dockY) { allOnDryBeach = false; break; }
    }
    for (let x = 78; x <= 80; x++) {
      setB(x, dockY, z, B.OAK_PLANKS);
      for (let ay = dockY + 1; ay <= dockY + 3; ay++) setB(x, ay, z, B.AIR);
    }
    if (z % 3 === 0) {
      for (const px of [78, 80]) {
        for (let y = 2; y <= dockY; y++) setB(px, y, z, B.OAK_LOG);
      }
      if (z === 99) {
        setB(78, dockY + 1, z, B.FENCE); setB(78, dockY + 2, z, B.LANTERN);
        lanternFlickerPositions.push([78, dockY + 2, z]);
        setB(80, dockY + 1, z, B.FENCE); setB(80, dockY + 2, z, B.LANTERN);
        lanternFlickerPositions.push([80, dockY + 2, z]);
      }
    }
    if (allOnDryBeach) {
      // Smooth 2-block transition onto beach sand
      for (let tz = z - 1; tz >= z - 2; tz--) {
        for (let x = 78; x <= 80; x++) {
          if (heightMap[tz * WX + x] <= dockY) {
            setB(x, dockY, tz, B.OAK_PLANKS);
            setB(x, dockY + 1, tz, B.AIR);
          }
        }
      }
      break;
    }
  }
  for (const pz of [105, 108, 112, 115, 118, 121, 123]) {
    for (const px of [78, 81]) {
      for (let y = 2; y <= dockY; y++) setB(px, y, pz, B.OAK_LOG);
      if (pz === 112 || pz === 123) {
        setB(px, dockY + 1, pz, B.FENCE);
        setB(px, dockY + 2, pz, B.LANTERN);
        lanternFlickerPositions.push([px, dockY + 2, pz]);
      }
    }
  }
  for (let y = 2; y < dockY; y++) { setB(77, y, 111, B.OAK_LOG); setB(77, y, 112, B.OAK_LOG); setB(82, y, 111, B.OAK_LOG); }
  setB(77, dockY, 111, B.SAND); setB(77, dockY + 1, 111, B.CHEST);
  setB(77, dockY, 112, B.OAK_PLANKS); setB(77, dockY + 1, 112, B.CRAFTING);
  setB(78, dockY + 1, 116, B.CHEST); setB(81, dockY + 1, 120, B.CHEST);
  setB(82, dockY, 111, B.SAND); setB(82, dockY + 1, 111, B.OAK_PLANKS); setB(82, dockY + 2, 111, B.LANTERN);
  lanternFlickerPositions.push([82, dockY + 2, 111]);

  for (let x = 82; x <= 85; x++) {
    for (let z = 107; z <= 108; z++) {
      setB(x, dockY, z, B.OAK_PLANKS);
      setB(x, dockY + 1, z, B.AIR);
      setB(x, dockY + 2, z, B.AIR);
    }
  }
  for (const px of [83, 85]) {
    for (const pz of [107, 108]) for (let y = 2; y <= dockY; y++) setB(px, y, pz, B.OAK_LOG);
  }
  for (let x = 86; x <= 90; x++) {
    for (let z = 101; z <= 109; z++) {
      const targetTop = z <= 107 ? dockY : WATER_LEVEL;
      for (let y = WATER_LEVEL - 2; y <= targetTop; y++) setB(x, y, z, B.SAND);
      setB(x, targetTop + 1, z, B.AIR);
      setB(x, targetTop + 2, z, B.AIR);
    }
  }

  // Beach Campfires
  setB(86, dockY, 109, B.SAND);
  setB(86, dockY + 1, 109, B.CAMPFIRE); campfirePositions.push([86, dockY + 1, 109]);
  setB(84, dockY + 1, 109, B.OAK_LOG); setB(86, dockY + 1, 111, B.OAK_LOG);
  setB(103, dockY, 106, B.SAND);
  setB(103, dockY + 1, 106, B.CAMPFIRE); campfirePositions.push([103, dockY + 1, 106]);
  setB(101, dockY + 1, 106, B.OAK_LOG); setB(104, dockY + 1, 107, B.CHEST);

  // Driftwood, Boulders, Reeds, Sea Stacks & Lighthouse
  for (const [dx, dz] of [[54, 112], [55, 112], [68, 114], [104, 108], [105, 108], [44, 109]]) {
    const top = heightMap[dz * WX + dx];
    if (top >= WATER_LEVEL && top <= WATER_LEVEL + 2) setB(dx, top + 1, dz, B.OAK_LOG);
  }
  for (const [rx, rz, rr] of [[36, 98, 1.4], [43, 104, 1.3], [51, 108, 1.2]]) {
    const top = heightMap[rz * WX + rx];
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.hypot(dx, dz) <= rr) {
        const bh = dx === 0 && dz === 0 ? 2 : 1;
        for (let y = Math.max(WATER_LEVEL, top); y <= Math.max(WATER_LEVEL, top) + bh; y++) {
          setB(rx + dx, y, rz + dz, (rx + dx + y) % 2 === 0 ? B.COBBLESTONE : B.STONE);
        }
      }
    }
  }
  for (const [cx, cz] of [[38, 96], [39, 97], [46, 102], [47, 103], [53, 106], [54, 107]]) {
    const top = heightMap[cz * WX + cx];
    if (top >= WATER_LEVEL) {
      const ch = 2 + ((cx + cz) % 2);
      for (let y = 1; y <= ch; y++) if (getB(cx, top + y, cz) === B.AIR) setB(cx, top + y, cz, (cx + y) % 3 === 0 ? B.REEDS : B.SUGAR_CANE);
    }
  }
  for (const [sx, sz, sh, sr] of [
    [48, 121, 5, 1.8], [57, 117, 3, 1.3], [105, 116, 4, 1.6], [116, 111, 5, 1.9], [36, 107, 4, 1.5],
  ]) {
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= sr) {
        const topY = Math.round(WATER_LEVEL + sh * (1 - d / (sr + 0.5)));
        for (let y = 3; y <= topY; y++) {
          setB(sx + dx, y, sz + dz, y === topY && rng() < 0.45 ? B.MOSSY_COBBLE : (sx + dx + y) % 4 === 0 ? B.COBBLESTONE : B.STONE);
        }
      }
    }
  }
  for (let y = 13; y <= 17; y++) setB(48, y, 121, y % 2 === 0 ? B.ROYAL_BANNER : B.SNOW);
  setB(48, 18, 121, B.GLOWSTONE); setB(48, 19, 121, B.DEEPSLATE_BRICKS);
  lanternFlickerPositions.push([48, 18, 121]);

  for (const [rx, rz] of [[60, 124], [98, 123]]) {
    for (let y = 4; y <= 7; y++) { setB(rx - 2, y, rz, B.MOSSY_COBBLE); setB(rx + 2, y, rz, B.STONE_BRICKS); }
    for (let ax = rx - 2; ax <= rx + 2; ax++) setB(ax, 7, rz, ax % 2 === 0 ? B.MOSSY_COBBLE : B.STONE_BRICKS);
    setB(rx, 5, rz + 1, B.SEA_PICKLE);
    cyanLightPositions.push([rx, 5, rz + 1]);
  }

  // 5a. PRIZES Pavilion
  const campY = 12;
  for (let z = 77; z <= 87; z++) {
    for (let x = 73; x <= 87; x++) {
      const inCore = x >= 76 && x <= 84 && z >= 79 && z <= 85;
      const plazaTile = (x + z) % 3 === 0 ? B.MOSSY_COBBLE : (x + z) % 2 === 0 ? B.STONE_BRICKS : B.COBBLESTONE;
      for (let y = 8; y < campY; y++) setB(x, y, z, y === campY - 1 ? plazaTile : B.DIRT);
      for (let y = campY; y <= campY + (inCore ? 6 : 4); y++) setB(x, y, z, B.AIR);
    }
  }
  for (const [lx, lz] of [[73, 77], [87, 77], [73, 87], [87, 87]]) {
    setB(lx, campY, lz, B.STONE_BRICKS);
    setB(lx, campY + 1, lz, B.FENCE);
    setB(lx, campY + 2, lz, B.LANTERN);
    lanternFlickerPositions.push([lx, campY + 2, lz]);
  }
  for (const [px, pz] of [[77, 80], [83, 80], [77, 84], [83, 84]]) {
    for (let y = campY; y <= campY + 3; y++) setB(px, y, pz, B.OAK_LOG);
  }
  for (let x = 77; x <= 83; x++) for (let z = 80; z <= 84; z++) setB(x, campY + 4, z, (x + z) % 2 === 0 ? B.OAK_PLANKS : B.ROYAL_BANNER);
  setB(78, campY, 81, B.CHEST); setB(79, campY, 81, B.CHEST);
  setB(82, campY, 81, B.CRAFTING); setB(82, campY, 82, B.FURNACE); lanternFlickerPositions.push([82, campY, 82]);
  setB(80, campY, 83, B.CAMPFIRE); campfirePositions.push([80, campY, 83]);
  setB(76, campY + 1, 85, B.LANTERN); lanternFlickerPositions.push([76, campY + 1, 85]);
  setB(84, campY + 1, 85, B.LANTERN); lanternFlickerPositions.push([84, campY + 1, 85]);
  setB(79, campY + 2, 79, B.ROYAL_BANNER); setB(81, campY + 2, 79, B.ROYAL_BANNER);

  // 5b. SCHEDULE Watchtower
  const twBaseY = 23;
  for (let x = 43; x <= 45; x++) {
    for (let z = 56; z <= 58; z++) {
      for (let y = 10; y <= twBaseY; y++) setB(x, y, z, (x + y + z) % 4 === 0 ? B.DEEPSLATE_BRICKS : B.STONE_BRICKS);
      for (let y = twBaseY + 1; y <= twBaseY + 9; y++) setB(x, y, z, B.AIR);
    }
  }
  for (let y = twBaseY + 1; y <= twBaseY + 5; y++) {
    setB(43, y, 56, B.OAK_LOG); setB(45, y, 56, B.OAK_LOG);
    setB(43, y, 58, B.OAK_LOG); setB(45, y, 58, B.OAK_LOG);
  }
  for (let x = 43; x <= 45; x++) for (let z = 56; z <= 58; z++) { setB(x, twBaseY + 4, z, B.STONE_BRICKS); setB(x, twBaseY + 7, z, B.DEEPSLATE_BRICKS); }
  for (let y = twBaseY + 5; y <= twBaseY + 6; y++) {
    setB(43, y, 57, B.STONE_BRICKS); setB(45, y, 57, B.STONE_BRICKS);
    setB(44, y, 56, B.STONE_BRICKS); setB(44, y, 58, B.STONE_BRICKS);
  }
  setB(44, twBaseY + 5, 57, B.GLOWSTONE); setB(44, twBaseY + 6, 57, B.GLOWSTONE); lanternFlickerPositions.push([44, twBaseY + 5, 57]);
  setB(43, twBaseY + 6, 56, B.LANTERN); setB(45, twBaseY + 6, 58, B.LANTERN);
  setB(44, twBaseY + 8, 57, B.GOLD_BLOCK);

  // 5c. TRACKS Portal
  const rpY = 12;
  for (let x = 43; x <= 48; x++) {
    for (let z = 81; z <= 84; z++) {
      for (let y = 7; y < rpY; y++) setB(x, y, z, rng() < 0.35 ? B.MOSSY_COBBLE : B.STONE_BRICKS);
      for (let y = rpY; y <= rpY + 6; y++) setB(x, y, z, B.AIR);
    }
  }
  setB(43, rpY, 82, B.GOLD_BLOCK);
  for (let x = 44; x <= 47; x++) setB(x, rpY, 82, x === 45 ? B.CRYING_OBSIDIAN : B.OBSIDIAN);
  for (let y = rpY + 1; y <= rpY + 4; y++) {
    setB(44, y, 82, y === rpY + 3 ? B.CRYING_OBSIDIAN : B.OBSIDIAN);
    if (y <= rpY + 3) setB(47, y, 82, B.OBSIDIAN);
  }
  setB(44, rpY + 4, 82, B.CRYING_OBSIDIAN); setB(45, rpY + 4, 82, B.OBSIDIAN); setB(46, rpY + 4, 82, B.CRYING_OBSIDIAN);
  for (let x = 45; x <= 46; x++) for (let y = rpY + 1; y <= rpY + 3; y++) { setB(x, y, 82, B.NETHER_PORTAL); portalPositions.push([x, y, 82]); }
  setB(44, rpY, 84, B.LANTERN); setB(47, rpY, 84, B.LANTERN); lanternFlickerPositions.push([44, rpY, 84], [47, rpY, 84]);
  for (const [ox, oz, oh] of [[42, 81, 2], [49, 82, 3], [43, 85, 2]]) {
    for (let y = rpY; y < rpY + oh; y++) setB(ox, y, oz, y === rpY + oh - 1 ? B.CRYING_OBSIDIAN : B.OBSIDIAN);
    cyanLightPositions.push([ox, rpY + oh - 1, oz]);
  }

  // 5d. RULES Meadow Farm
  const fmY = 12;
  for (let z = 80; z <= 85; z++) {
    for (let x = 99; x <= 104; x++) {
      for (let y = 8; y < fmY; y++) setB(x, y, z, y === fmY - 1 ? B.GRASS : B.DIRT);
      for (let y = fmY; y <= fmY + 4; y++) setB(x, y, z, B.AIR);
    }
  }
  for (let z = 80; z <= 84; z++) {
    setB(101, fmY - 1, z, B.WATER);
    setB(100, fmY - 1, z, B.FARMLAND); setB(100, fmY, z, B.WHEAT);
    setB(102, fmY - 1, z, B.FARMLAND); setB(102, fmY, z, z % 2 === 0 ? B.MELON : B.WHEAT);
  }
  setB(99, fmY, 80, B.HAY_BALE); setB(104, fmY, 80, B.HAY_BALE);
  setB(102, fmY, 84, B.FENCE); setB(102, fmY + 1, 84, B.OAK_PLANKS); setB(102, fmY + 2, 84, B.PUMPKIN);
  setB(99, fmY, 85, B.TORCH); setB(104, fmY, 85, B.TORCH); torchPositions.push([99, fmY, 85], [104, fmY, 85]);

  // 5e. SPONSORS Crystal Sea Cave
  for (let x = 108; x <= 116; x++) {
    for (let z = 91; z <= 99; z++) {
      const d = Math.hypot(x - 112, z - 95);
      if (d <= 4.4) {
        setB(x, 8, z, B.MOSSY_COBBLE);
        setB(x, 9, z, B.STONE_BRICKS);
        for (let y = 10; y <= 14; y++) if (y === 14) setB(x, y, z, B.MOSS);
      }
    }
  }
  for (const [cx, cy, cz, rad] of [[111, 11, 95, 2.3], [113, 11, 95, 2.2], [114, 10, 96, 2.2]]) {
    for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy * 1.15, dz) <= rad && cy + dy >= WATER_LEVEL + 1) setB(cx + dx, cy + dy, cz + dz, B.AIR);
    }
  }
  for (const [ox, oy, oz, ore] of [[111, 13, 93, B.DIAMOND_ORE], [113, 12, 93, B.GOLD_ORE], [112, 10, 93, B.IRON_ORE]] as [number, number, number, number][]) {
    if (isSolid(getB(ox, oy, oz))) setB(ox, oy, oz, ore);
  }
  setB(111, 10, 94, B.TORCH); setB(113, 10, 94, B.TORCH); torchPositions.push([111, 10, 94], [113, 10, 94]);
  for (const [sx, sz, sh, cMat] of [
    [106, 94, 4, B.CRYING_OBSIDIAN], [108, 99, 3, B.EMERALD_BLOCK],
    [117, 92, 4, B.CRYING_OBSIDIAN], [116, 98, 3, B.DIAMOND_ORE],
  ] as [number, number, number, number][]) {
    const base = heightMap[sz * WX + sx];
    if (base >= WATER_LEVEL) {
      for (let y = base + 1; y <= base + sh; y++) setB(sx, y, sz, y === base + sh ? B.GLOWSTONE : cMat);
      cyanLightPositions.push([sx, base + sh, sz]);
      for (const [bx, bz] of [[sx - 1, sz], [sx + 1, sz + 1], [sx, sz - 1]]) {
        const bTop = heightMap[bz * WX + bx];
        if (bTop >= WATER_LEVEL) setB(bx, bTop + 1, bz, (bx + bz) % 2 === 0 ? B.DEEPSLATE_BRICKS : B.MOSSY_COBBLE);
      }
    }
  }
  for (const [tx, tz, gem] of [
    [116, 93, B.CRYING_OBSIDIAN], [115, 93, B.MOSSY_COBBLE],
    [114, 94, B.EMERALD_BLOCK], [113, 94, B.DIAMOND_ORE],
  ] as [number, number, number][]) {
    const ty = heightMap[tz * WX + tx];
    if (ty >= WATER_LEVEL) { setB(tx, ty + 1, tz, gem); cyanLightPositions.push([tx, ty + 1, tz]); }
  }

  // Stepping-Stone Trails & Fortress Pennants climbing toward Schedule
  const pavePath = (x0: number, z0: number, x1: number, z1: number) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
    for (let i = 0; i <= steps; i++) {
      const t = i / Math.max(1, steps);
      const px = Math.round(x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * 1.4);
      const pz = Math.round(z0 + (z1 - z0) * t);
      for (let dx = 0; dx <= 1; dx++) {
        for (let y = WY - 6; y > WATER_LEVEL; y--) {
          const b = getB(px + dx, y, pz);
          if (b === B.GRASS || b === B.MOSS || b === B.PODZOL || b === B.SAND || b === B.DEEPSLATE_BRICKS || b === B.MOSSY_COBBLE) {
            setB(px + dx, y, pz, (px + pz + dx) % 3 === 0 ? B.MOSSY_COBBLE : B.COBBLESTONE);
            break;
          }
        }
      }
    }
  };
  pavePath(79, 111, 80, 88);
  pavePath(73, 84, 64, 89);
  pavePath(63, 89, 49, 84);
  pavePath(87, 83, 99, 83);
  pavePath(104, 84, 110, 94);

  // Ascending Stone Rampart Stairs + Wind-Swept Fortress Pennants toward Schedule
  for (let i = 0; i <= 22; i++) {
    const u = i / 22;
    const sx = Math.round(46 - u * 1.5);
    const sz = Math.round(80 - u * 21);
    const sy = Math.round(12 + u * 11);
    for (let dx = 0; dx <= 1; dx++) {
      setB(sx + dx, sy, sz, i % 3 === 0 ? B.MOSSY_COBBLE : B.STONE_BRICKS);
      for (let ay = sy + 1; ay <= sy + 4; ay++) setB(sx + dx, ay, sz, B.AIR);
      for (let py = sy - 1; py >= sy - 5 && !isSolid(getB(sx + dx, py, sz)); py--) setB(sx + dx, py, sz, B.COBBLESTONE);
    }
    if (i === 5 || i === 11 || i === 17) {
      setB(sx - 1, sy, sz, B.STONE_BRICKS);
      setB(sx - 1, sy + 1, sz, B.FENCE);
      setB(sx - 1, sy + 2, sz, B.ROYAL_BANNER);
      setB(sx - 1, sy + 3, sz, B.TORCH);
      torchPositions.push([sx - 1, sy + 3, sz]);
    }
  }
  for (const [fx, fz] of [[77, 96], [62, 87], [92, 85]]) {
    const fy = heightMap[fz * WX + fx];
    if (fy >= WATER_LEVEL + 1) {
      setB(fx, fy + 1, fz, B.FENCE);
      setB(fx, fy + 2, fz, B.OAK_PLANKS);
      setB(fx, fy + 3, fz, B.TORCH);
      torchPositions.push([fx, fy + 3, fz]);
    }
  }
  for (let i = 0; i <= 34; i++) {
    const u = i / 34;
    const sx = Math.round(46 + u * 34);
    const sz = Math.round(57 - u * 6 + Math.sin(u * Math.PI) * 1.5);
    const sy = Math.round(23 + u * 7);
    for (let zOff = 0; zOff <= 1; zOff++) {
      setB(sx, sy, sz + zOff, B.OAK_PLANKS);
      for (let ay = sy + 1; ay <= sy + 4; ay++) setB(sx, ay, sz + zOff, B.AIR);
      if (sy > 24 && i % 4 === 0 && zOff === 0) {
        setB(sx, sy + 1, sz, B.FENCE);
        if (i % 8 === 0) {
          setB(sx, sy + 2, sz, B.LANTERN);
          lanternFlickerPositions.push([sx, sy + 2, sz]);
        } else {
          setB(sx, sy + 2, sz, B.ROYAL_BANNER);
        }
      }
      for (let py = sy - 1; py >= sy - 5 && !isSolid(getB(sx, py, sz + zOff)); py--) {
        setB(sx, py, sz + zOff, i % 3 === 0 ? B.STONE_BRICKS : B.OAK_LOG);
      }
    }
  }
  for (let x = 78; x <= 83; x++) for (let z = 50; z <= 52; z++) {
    setB(x, 30, z, B.DEEPSLATE_BRICKS);
    for (let ay = 31; ay <= 35; ay++) setB(x, ay, z, B.AIR);
  }
  setB(78, 31, 50, B.LANTERN); setB(83, 31, 50, B.LANTERN);
  lanternFlickerPositions.push([78, 31, 50], [83, 31, 50]);

  for (const [bx, bz, rad] of [[61, 63, 1.6], [74, 62, 1.5], [105, 62, 1.4], [45, 110, 1.5], [111, 106, 1.5], [35, 78, 1.3]]) {
    const bTop = heightMap[bz * WX + bx];
    if (bTop >= WATER_LEVEL) {
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          const colH = d < 0.6 ? 2 : 1;
          for (let y = bTop + 1; y <= bTop + colH; y++) {
            if (getB(bx + dx, y, bz + dz) === B.AIR) setB(bx + dx, y, bz + dz, (bx + dx + bz + dz) % 2 === 0 ? B.MOSSY_COBBLE : B.COBBLESTONE);
          }
        }
      }
    }
  }

  // Cozy Timber-Framed A-Frame Festival Cottages along the forest trails
  const buildCottage = (cx: number, cz: number) => {
    const base = Math.max(WATER_LEVEL + 2, heightMap[cz * WX + cx]);
    // Grounded cobblestone plinth + clear interior
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const px = cx + dx, pz = cz + dz;
        for (let y = base - 4; y <= base; y++) {
          setB(px, y, pz, y === base ? ((px + pz) % 2 === 0 ? B.COBBLESTONE : B.MOSSY_COBBLE) : B.STONE);
        }
        for (let y = base + 1; y <= base + 6; y++) setB(px, y, pz, B.AIR);
      }
    }
    // Half-timbered walls (corner oak logs, warm sandstone plaster + oak beams + glowing windows)
    for (let y = base + 1; y <= base + 3; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          const isEdge = Math.abs(dx) === 2 || Math.abs(dz) === 2;
          if (!isEdge) continue;
          const isCorner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
          const isDoor = dz === 2 && dx === 0 && (y === base + 1 || y === base + 2);
          if (isDoor) continue;
          const isWin = y === base + 2 && ((Math.abs(dx) === 2 && dz === 0) || (dz === -2 && dx === 0));
          const px = cx + dx, pz = cz + dz;
          if (isCorner) setB(px, y, pz, B.OAK_LOG);
          else if (isWin) setB(px, y, pz, B.GLOWSTONE);
          else if (y === base + 3) setB(px, y, pz, B.OAK_PLANKS);
          else setB(px, y, pz, B.SANDSTONE);
        }
      }
    }
    // Stepped A-frame pitched gable roof with overhanging eaves
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        const stepH = 3 - Math.abs(dx);
        if (stepH < 0) continue;
        const ry = base + 3 + stepH;
        const px = cx + dx, pz = cz + dz;
        const isEave = Math.abs(dz) === 3 || Math.abs(dx) === 3;
        setB(px, ry, pz, isEave || dx === 0 ? B.DEEPSLATE_BRICKS : B.OAK_PLANKS);
        if (stepH > 0 && Math.abs(dz) === 2 && Math.abs(dx) < 2) {
          for (let gy = base + 3; gy < ry; gy++) setB(px, gy, pz, B.SANDSTONE);
        }
      }
    }
    // Stone chimney + welcoming porch lantern
    setB(cx - 2, base + 5, cz - 1, B.STONE_BRICKS);
    setB(cx - 2, base + 6, cz - 1, B.COBBLESTONE);
    setB(cx + 1, base + 1, cz + 3, B.FENCE);
    setB(cx + 1, base + 2, cz + 3, B.LANTERN);
    lanternFlickerPositions.push([cx + 1, base + 2, cz + 3]);
    setB(cx, base, cz + 3, B.COBBLESTONE);
  };
  buildCottage(56, 76);
  buildCottage(58, 95);
  buildCottage(92, 68);

  // 6. EXPANSIVE DENSE FOREST + 4 MICRO-BIOMES
  function placeTree(
    tx: number,
    tz: number,
    type: "oak" | "birch" | "ancient" | "palm" | "pine" | "cherry" | "autumn" | "warped" = "oak"
  ) {
    let topY = -1;
    for (let y = WY - 8; y > WATER_LEVEL; y--) {
      const b = getB(tx, y, tz);
      if (b === B.GRASS || b === B.MOSS || b === B.PODZOL || b === B.DEEPSLATE_BRICKS || b === B.MOSSY_COBBLE || (type === "palm" && b === B.SAND)) {
        topY = y;
        break;
      }
    }
    if (topY < 0) return;

    const logId = type === "birch" ? B.BIRCH_LOG : type === "cherry" || type === "warped" ? B.CHERRY_LOG : B.OAK_LOG;
    const trunkH =
      type === "ancient" ? 6 + Math.floor(rng() * 2)
      : type === "cherry" || type === "autumn" ? 5 + Math.floor(rng() * 2)
      : type === "pine" ? 7 + Math.floor(rng() * 4)
      : type === "palm" ? 5
      : 4 + Math.floor(rng() * 2);

    for (let y = 1; y <= trunkH + 2; y++) if (getB(tx, topY + y, tz) !== B.AIR) return;
    setB(tx, topY, tz, B.DIRT);
    if (type === "ancient" || type === "pine") {
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dz) <= 2.2 && getB(tx + dx, topY, tz + dz) === B.GRASS && rng() < 0.72) setB(tx + dx, topY, tz + dz, B.PODZOL);
      }
    }
    let curX = tx, curZ = tz;
    for (let y = 1; y <= trunkH; y++) {
      if (type === "palm" && y > 2 && y % 2 === 0) curX += tx < 80 ? -1 : 1;
      if ((type === "cherry" || type === "warped") && y === 3) curX += rng() < 0.5 ? 1 : -1;
      setB(curX, topY + y, curZ, logId);
    }

    if (type === "pine") {
      const layers = trunkH - 1;
      for (let dy = 0; dy <= layers; dy++) {
        const ly = topY + 2 + dy;
        const r = dy <= 1 ? 2 : dy <= layers - 2 ? 1 : 0;
        for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
          if (dx === 0 && dz === 0 && dy < layers - 1) continue;
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          if (dy % 2 === 1 && Math.abs(dx) === r && Math.abs(dz) === r && r > 0) continue;
          if (getB(curX + dx, ly, curZ + dz) === B.AIR) setB(curX + dx, ly, curZ + dz, B.PINE_LEAVES);
        }
      }
      setB(curX, topY + trunkH + 1, curZ, B.PINE_LEAVES);
      setB(curX, topY + trunkH + 2, curZ, B.PINE_LEAVES);
      return;
    }

    const crownStart = topY + trunkH - (type === "palm" ? 1 : 2);
    const maxDy = type === "palm" ? 1 : type === "ancient" || type === "cherry" ? 4 : 3;
    for (let dy = 0; dy <= maxDy; dy++) {
      const ly = crownStart + dy;
      const r = type === "palm" ? (dy === 0 ? 3 : 1) : type === "ancient" || type === "cherry" ? (dy <= 2 ? 3 : 2) : dy <= 1 ? 2 : 1;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (dx === 0 && dz === 0 && dy < maxDy) continue;
        if (type === "palm" && dy === 0 && Math.abs(dx) > 0 && Math.abs(dz) > 0 && Math.abs(dx) + Math.abs(dz) > 2) continue;
        const isCorner = Math.abs(dx) === r && Math.abs(dz) === r;
        if (isCorner && (dy === maxDy || rng() < 0.52)) continue;
        if (type === "cherry" && Math.abs(dx) + Math.abs(dz) >= r * 2 - 1 && rng() < 0.56) continue;
        const cx = curX + dx, cz = curZ + dz;
        if (getB(cx, ly, cz) === B.AIR) {
          const leaf =
            type === "birch" ? B.BIRCH_LEAVES
            : type === "cherry" ? B.CHERRY_LEAVES
            : type === "autumn" ? B.AUTUMN_LEAVES
            : type === "warped" ? B.WARPED_LEAVES
            : type === "ancient" && rng() < 0.34 ? B.AZALEA_LEAVES
            : B.OAK_LEAVES;
          setB(cx, ly, cz, leaf);
          if (type === "cherry" && dy === 0 && Math.max(Math.abs(dx), Math.abs(dz)) >= r - 1 && rng() < 0.36) {
            const dropLen = 1 + (rng() < 0.45 ? 1 : 0);
            for (let dv = 1; dv <= dropLen; dv++) {
              if (getB(cx, ly - dv, cz) === B.AIR && ly - dv > WATER_LEVEL + 1) {
                setB(cx, ly - dv, cz, dv === dropLen ? B.PINK_PETALS : B.CHERRY_LEAVES);
              } else break;
            }
          } else if (dy === 0 && (type === "ancient" || type === "oak" || type === "warped") && (Math.abs(dx) === r || Math.abs(dz) === r) && rng() < 0.25) {
            const vLen = 1 + Math.floor(rng() * 3);
            for (let v = 1; v <= vLen; v++) {
              if (getB(cx, ly - v, cz) === B.AIR && ly - v > WATER_LEVEL + 1) setB(cx, ly - v, cz, B.VINE);
              else break;
            }
          }
        }
      }
    }
    const topLeaf =
      type === "birch" ? B.BIRCH_LEAVES
      : type === "cherry" ? B.CHERRY_LEAVES
      : type === "autumn" ? B.AUTUMN_LEAVES
      : type === "warped" ? B.WARPED_LEAVES
      : B.OAK_LEAVES;
    setB(curX, crownStart + maxDy, curZ, topLeaf);
    if (type === "cherry") cherryPetalPositions.push([curX + 0.5, crownStart + 1.0, curZ + 0.5]);
  }

  for (const [px, pz] of [[42, 108], [56, 109], [72, 108], [92, 107], [106, 104], [34, 96], [122, 90], [116, 101], [40, 101], [62, 106], [98, 102]]) {
    placeTree(px, pz, "palm");
  }
  for (const [cx, cz] of [[32, 74], [38, 80], [34, 88], [41, 70], [49, 73], [29, 82], [39, 91], [51, 90], [36, 84], [51, 79]]) {
    placeTree(cx, cz, "cherry");
  }
  for (const [ax, az] of [[72, 76], [88, 76], [72, 89], [89, 89]]) placeTree(ax, az, "autumn");
  for (const [wx, wz] of [[107, 89], [117, 90], [115, 100], [106, 99]]) placeTree(wx, wz, "warped");

  for (let x = 43; x <= 48; x++) for (let z = 83; z <= 88; z++) for (let y = 12; y <= 19; y++) {
    const b = getB(x, y, z);
    if (b === B.CHERRY_LEAVES || b === B.OAK_LEAVES || b === B.BIRCH_LEAVES) setB(x, y, z, B.AIR);
  }

  const forestTrees: [number, number, "oak" | "birch" | "ancient"][] = [
    [54, 68, "birch"], [56, 95, "oak"], [72, 97, "birch"], [90, 96, "ancient"],
    [94, 88, "oak"], [92, 74, "birch"], [108, 70, "ancient"], [116, 82, "oak"],
    [118, 69, "birch"], [51, 66, "ancient"], [74, 72, "oak"], [86, 70, "birch"],
    [60, 78, "birch"], [88, 80, "oak"], [73, 91, "ancient"], [102, 92, "birch"],
    [106, 63, "oak"], [82, 99, "oak"], [50, 99, "oak"], [60, 86, "birch"],
    [96, 73, "ancient"], [112, 76, "birch"], [124, 76, "oak"], [66, 100, "oak"],
    [94, 99, "birch"], [59, 63, "oak"], [104, 77, "ancient"], [120, 86, "oak"],
  ];
  for (const [tx, tz, kind] of forestTrees) placeTree(tx, tz, kind);

  const alpinePines: [number, number][] = [
    [32, 60], [50, 58], [60, 62], [75, 62], [90, 60], [105, 60], [120, 62], [126, 66],
    [38, 36], [48, 32], [58, 28], [68, 26], [80, 25], [92, 26], [102, 28], [112, 32], [121, 37],
    [30, 44], [54, 36], [104, 36], [126, 46], [64, 31], [96, 31], [42, 42], [118, 42],
  ];
  for (const [px, pz] of alpinePines) placeTree(px, pz, "pine");

  for (const [bx, bz] of [[40, 84], [42, 86], [49, 79], [93, 70], [95, 72], [92, 74], [58, 71], [57, 73]]) {
    const bTop = heightMap[bz * WX + bx];
    if (bTop > WATER_LEVEL) {
      const bh = 3 + Math.floor(rng() * 3);
      for (let i = 1; i <= bh; i++) if (getB(bx, bTop + i, bz) === B.AIR) setB(bx, bTop + i, bz, B.BAMBOO);
    }
  }

  for (let z = 3; z < WZ - 3; z++) {
    for (let x = 3; x < WX - 3; x++) {
      let topY = 0;
      for (let y = WY - 5; y >= 1; y--) {
        if (getB(x, y, z) !== B.AIR && getB(x, y, z) !== B.WATER) { topY = y; break; }
      }
      const topBlock = getB(x, topY, z);

      if ((topBlock === B.SAND || topBlock === B.GRASS || topBlock === B.MOSS) && topY === WATER_LEVEL + 1 && getB(x, topY + 1, z) === B.AIR) {
        const adjWater =
          getB(x + 1, WATER_LEVEL, z) === B.WATER ||
          getB(x - 1, WATER_LEVEL, z) === B.WATER ||
          getB(x, WATER_LEVEL, z + 1) === B.WATER ||
          getB(x, WATER_LEVEL, z - 1) === B.WATER;
        if (adjWater && rng() < 0.08 && waterFireflyPositions.length < 18) waterFireflyPositions.push([x + 0.5, WATER_LEVEL + 1.4, z + 0.5]);
        if (adjWater && rng() < 0.16) {
          if (rng() < 0.65) setB(x, topY + 1, z, B.REEDS);
          else {
            const caneH = 2 + Math.floor(rng() * 2);
            for (let c = 1; c <= caneH; c++) setB(x, topY + c, z, B.SUGAR_CANE);
          }
          continue;
        }
      }

      if ((topBlock === B.GRASS || topBlock === B.MOSS || topBlock === B.PODZOL) && getB(x, topY + 1, z) === B.AIR) {
        if (topY >= 10 && topY <= 15 && rng() < 0.014 && grassFireflyPositions.length < 18) {
          grassFireflyPositions.push([x + 0.5, topY + 1.6, z + 0.5]);
        }
        const inCherryZone = x >= 28 && x <= 54 && z >= 68 && z <= 95;
        const isForegroundTerrace = topY >= WATER_LEVEL + 1 && topY <= 16 && z >= 72;
        const r = rng();
        if (inCherryZone && r < 0.16) setB(x, topY + 1, z, B.PINK_PETALS);
        else if (r < (isForegroundTerrace ? 0.20 : 0.16)) setB(x, topY + 1, z, B.TALL_GRASS);
        else if (r < (isForegroundTerrace ? 0.34 : 0.25)) setB(x, topY + 1, z, B.FERN);
        else if (r < (isForegroundTerrace ? 0.37 : 0.272)) setB(x, topY + 1, z, B.AZALEA_LEAVES);
        else if (r < (isForegroundTerrace ? 0.39 : 0.285)) setB(x, topY + 1, z, B.MOSS);
        else if (r < (isForegroundTerrace ? 0.43 : 0.305)) {
          setB(x, topY + 1, z, B.BLUE_ORCHID);
          if (Math.hypot(x - 68, z - 70) < 16 || Math.hypot(x - 100, z - 66) < 12) cyanLightPositions.push([x, topY + 1, z]);
          flowerPositions.push([x + 0.5, topY + 1.5, z + 0.5]);
        } else if (r < (isForegroundTerrace ? 0.47 : 0.322)) { setB(x, topY + 1, z, B.POPPY); flowerPositions.push([x + 0.5, topY + 1.5, z + 0.5]); }
        else if (r < (isForegroundTerrace ? 0.51 : 0.338)) { setB(x, topY + 1, z, B.DANDELION); flowerPositions.push([x + 0.5, topY + 1.5, z + 0.5]); }
      }

      if ((topBlock === B.SAND || topBlock === B.GRAVEL || topBlock === B.CLAY) && topY <= WATER_LEVEL - 1) {
        const inLagoon = Math.hypot(x - 68.0, z - 64) < 8 || Math.hypot(x - 109.5, z - 62) < 5.5;
        if (inLagoon && topY <= WATER_LEVEL - 1 && getB(x, WATER_LEVEL + 1, z) === B.AIR && rng() < 0.22) {
          setB(x, WATER_LEVEL + 1, z, rng() < 0.32 ? B.LOTUS : B.LILY_PAD);
        } else if (topY <= WATER_LEVEL - 2) {
          const inReef = (x >= 84 && x <= 114 && z >= 108 && z <= 132) || (x >= 44 && x <= 74 && z >= 108 && z <= 132);
          if (inReef && rng() < 0.26) {
            const corals = [B.CORAL_PINK, B.CORAL_BLUE, B.CORAL_ORANGE];
            const coral = corals[Math.floor(rng() * corals.length)];
            setB(x, topY + 1, z, coral);
            if (topY + 2 <= WATER_LEVEL - 1 && rng() < 0.45) setB(x, topY + 2, z, coral);
            else if (topY + 2 <= WATER_LEVEL - 1 && rng() < 0.44) {
              setB(x, topY + 2, z, B.SEA_PICKLE);
              cyanLightPositions.push([x, topY + 2, z]);
            }
          } else if (rng() < 0.045) {
            const kelpH = Math.min(WATER_LEVEL - topY - 1, 1 + Math.floor(rng() * 3));
            for (let k = 1; k <= kelpH; k++) if (getB(x, topY + k, z) === B.WATER) setB(x, topY + k, z, B.KELP);
          }
        }
      }
    }
  }

  // 9. Propagate Minecraft Blocklight (BFS 0..15)
  const queue: number[] = [];
  for (const [lx, ly, lz] of torchPositions) {
    if (inBounds(lx, ly, lz)) { blockLight[idx(lx, ly, lz)] = 14; queue.push(lx, ly, lz); }
  }
  for (const [lx, ly, lz] of campfirePositions) {
    if (inBounds(lx, ly, lz)) { blockLight[idx(lx, ly, lz)] = 15; queue.push(lx, ly, lz); }
  }
  for (const [lx, ly, lz] of lanternFlickerPositions) {
    if (inBounds(lx, ly, lz)) { blockLight[idx(lx, ly, lz)] = 15; queue.push(lx, ly, lz); }
  }
  for (const [lx, ly, lz] of portalPositions) {
    if (inBounds(lx, ly, lz)) { blockLight[idx(lx, ly, lz)] = 11; queue.push(lx, ly, lz); }
  }
  for (const [lx, ly, lz] of cyanLightPositions) {
    if (inBounds(lx, ly, lz)) { blockLight[idx(lx, ly, lz)] = 11; queue.push(lx, ly, lz); }
  }

  const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  let qHead = 0;
  while (qHead < queue.length) {
    const cx = queue[qHead++];
    const cy = queue[qHead++];
    const cz = queue[qHead++];
    const curL = blockLight[idx(cx, cy, cz)];
    if (curL <= 1) continue;
    for (const [dx, dy, dz] of dirs) {
      const nx = cx + dx, ny = cy + dy, nz = cz + dz;
      if (!inBounds(nx, ny, nz)) continue;
      if (isOpaque(getB(nx, ny, nz))) continue;
      const nextL = curL - 1;
      const nIdx = idx(nx, ny, nz);
      if (nextL > blockLight[nIdx]) {
        blockLight[nIdx] = nextL;
        queue.push(nx, ny, nz);
      }
    }
  }

  const getSurfaceY = (x: number, z: number) => {
    const ix = Math.floor(x), iz = Math.floor(z);
    for (let y = WY - 2; y >= 1; y--) if (isSolid(getB(ix, y, iz))) return y + 1;
    return 3;
  };

  return {
    world,
    blockLight,
    idx,
    inBounds,
    getB,
    getSurfaceY,
    torchPositions,
    lanternFlickerPositions,
    campfirePositions,
    portalPositions,
    flowerPositions,
    cyanLightPositions,
    cherryPetalPositions,
    waterfallPositions,
    waterFireflyPositions,
    grassFireflyPositions,
  };
}
