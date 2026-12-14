export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash2(ix: number, iz: number, seed = 1337) {
  let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h, 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

export function noise2(x: number, z: number, seed = 1337) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash2(ix, iz, seed);
  const b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed);
  const d = hash2(ix + 1, iz + 1, seed);
  const u = a + (b - a) * fx;
  const v = c + (d - c) * fx;
  return u + (v - u) * fz;
}

export function fbm2(x: number, z: number, octaves = 4, seed = 1337) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    val += amp * noise2(x * freq, z * freq, seed + i * 97);
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return val / norm;
}

export const TILE = {
  GRASS_TOP: 0,
  GRASS_SIDE: 1,
  DIRT: 2,
  SAND: 3,
  STONE: 4,
  COBBLESTONE: 5,
  OAK_LOG_SIDE: 6,
  OAK_LOG_TOP: 7,
  OAK_LEAVES: 8,
  BIRCH_LOG_SIDE: 9,
  BIRCH_LEAVES: 10,
  OAK_PLANKS: 11,
  WATER: 12,
  GRAVEL: 13,
  CLAY: 14,
  SANDSTONE: 15,

  COAL_ORE: 16,
  IRON_ORE: 17,
  GOLD_ORE: 18,
  DIAMOND_ORE: 19,
  CRAFTING_TOP: 20,
  CRAFTING_SIDE: 21,
  FURNACE_FRONT: 22,
  FURNACE_SIDE: 23,
  CHEST_FRONT: 24,
  CHEST_SIDE: 25,
  CHEST_TOP: 26,
  PUMPKIN_SIDE: 27,
  PUMPKIN_TOP: 28,
  MOSSY_COBBLE: 29,
  WOOL_WHITE: 30,
  PIG_SKIN: 31,

  TALL_GRASS: 32,
  POPPY: 33,
  DANDELION: 34,
  SUGAR_CANE: 35,
  KELP: 36,
  TORCH_SIDE: 37,
  TORCH_TOP: 38,
  CLOUD: 39,
  SHEEP_FACE: 40,
  PIG_FACE: 41,
  CAMPFIRE_LOG: 42,
  LANTERN_SIDE: 43,
  LANTERN_TOP: 44,
  GLOWSTONE: 45,
  OBSIDIAN: 46,
  CRYING_OBSIDIAN: 47,
  GOLD_BLOCK: 48,
  NETHER_PORTAL: 49,
  FARMLAND: 50,
  WHEAT: 51,
  MELON_SIDE: 52,
  MELON_TOP: 53,
  HAY_SIDE: 54,
  HAY_TOP: 55,
  CORAL_PINK: 56,
  CORAL_BLUE: 57,
  CORAL_ORANGE: 58,
  SEA_PICKLE: 59,
  BEE_FACE: 60,
  BEE_BODY: 61,
  SQUID_SKIN: 62,
  FISH_ORANGE: 63,
  STONE_BRICKS: 64,
  DEEPSLATE_BRICKS: 65,
  ROYAL_BANNER: 66,
  EMERALD_BLOCK: 67,
  BEACON_BEAM: 68,
  FLOWERING_VINE: 69,
  LILY_PAD: 70,
  LOTUS_PINK: 71,
  BAMBOO: 72,
  REEDS: 73,
  WATERFALL: 74,
  MOSS: 75,
  AZALEA_LEAVES: 76,
  PODZOL: 77,
  PINE_LEAVES: 78,
  FERN: 79,
  BLUE_ORCHID: 80,
  SNOW: 81,
  BIRD_BODY: 82,
  BIRD_WING: 83,
  CHERRY_LEAVES: 84,
  CHERRY_LOG_SIDE: 85,
  AUTUMN_LEAVES: 86,
  WARPED_LEAVES: 87,
  PINK_PETALS: 88,
  BANNER_PLATE: 89,
};

export function createTextureAtlas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;

  function drawTile(
    index: number,
    fn: (set: (x: number, y: number, r: number, g: number, b: number, a?: number) => void, rng: () => number) => void
  ) {
    const tx = (index % 16) * 16;
    const ty = Math.floor(index / 16) * 16;
    const img = ctx.createImageData(16, 16);
    const rng = mulberry32(9001 + index * 313);
    const set = (x: number, y: number, r: number, g: number, b: number, a = 255) => {
      if (x < 0 || x >= 16 || y < 0 || y >= 16) return;
      const p = (y * 16 + x) * 4;
      img.data[p] = Math.max(0, Math.min(255, r | 0));
      img.data[p + 1] = Math.max(0, Math.min(255, g | 0));
      img.data[p + 2] = Math.max(0, Math.min(255, b | 0));
      img.data[p + 3] = a | 0;
    };
    fn(set, rng);
    ctx.putImageData(img, tx, ty);
  }

  const vary = (base: number[], amt: number, rng: () => number): number[] => {
    const d = (rng() - 0.5) * amt;
    return [base[0] + d, base[1] + d, base[2] + d];
  };

  drawTile(TILE.GRASS_TOP, (set, rng) => {
    const palette = [[88, 156, 66], [78, 144, 58], [102, 168, 72], [72, 134, 52], [108, 174, 78]];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const c = palette[Math.floor(rng() * palette.length)];
        set(x, y, c[0], c[1], c[2]);
      }
    }
  });

  drawTile(TILE.DIRT, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rng();
        if (r < 0.08) set(x, y, 95, 92, 90);
        else if (r < 0.35) set(x, y, 114, 80, 54);
        else if (r < 0.72) set(x, y, 134, 96, 67);
        else set(x, y, 148, 108, 76);
      }
    }
  });

  drawTile(TILE.GRASS_SIDE, (set, rng) => {
    const overhang = [3, 4, 3, 2, 3, 4, 5, 3, 2, 3, 4, 3, 4, 5, 3, 2];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const oh = overhang[x];
        if (y < oh) {
          const g = rng() < 0.5 ? [92, 158, 66] : [76, 138, 56];
          if (y === oh - 1) set(x, y, g[0] - 16, g[1] - 18, g[2] - 10);
          else set(x, y, g[0], g[1], g[2]);
        } else if (y === oh) {
          set(x, y, 96, 68, 46);
        } else {
          const r = rng();
          if (r < 0.07) set(x, y, 95, 92, 90);
          else if (r < 0.4) set(x, y, 118, 84, 57);
          else if (r < 0.78) set(x, y, 134, 96, 67);
          else set(x, y, 147, 106, 75);
        }
      }
    }
  });

  drawTile(TILE.SAND, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const c = vary([222, 212, 164], 22, rng);
        if (rng() < 0.08) set(x, y, 198, 186, 138);
        else set(x, y, c[0], c[1], c[2]);
      }
    }
  });

  drawTile(TILE.STONE, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const streak = hash2(x >> 1, y, 77);
        const v = 114 + Math.floor((streak - 0.5) * 26 + (rng() - 0.5) * 14);
        set(x, y, v, v, v + 2);
      }
    }
  });

  drawTile(TILE.COBBLESTONE, (set, rng) => {
    const mortar = [72, 72, 74];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const cell = hash2(Math.floor(x / 4), Math.floor(y / 4), 51);
        const isEdge =
          (x % 4 === 0 && (y + Math.floor(x / 4) * 2) % 4 !== 1) ||
          (y % 4 === 0 && (x + Math.floor(y / 4)) % 4 !== 2);
        if (isEdge) {
          set(x, y, mortar[0], mortar[1], mortar[2]);
        } else {
          const b = 108 + Math.floor(cell * 45 + (rng() - 0.5) * 16);
          set(x, y, b, b, b + 2);
        }
      }
    }
  });

  drawTile(TILE.MOSSY_COBBLE, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const isEdge = x % 4 === 0 || y % 4 === 0;
        const moss = hash2(x >> 1, y >> 1, 222) > 0.56;
        if (moss && (isEdge || rng() < 0.72)) {
          set(x, y, 74 + rng() * 24, 128 + rng() * 28, 62 + rng() * 18);
        } else if (isEdge) {
          set(x, y, 70, 72, 70);
        } else {
          const b = 112 + rng() * 34;
          set(x, y, b, b, b);
        }
      }
    }
  });

  drawTile(TILE.OAK_LOG_SIDE, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const col = hash2(x, 0, 12);
        const ridge = x % 3 === 0 || col > 0.65 ? -14 : 8;
        const d = (rng() - 0.5) * 14 + ridge;
        set(x, y, 106 + d, 82 + d * 0.8, 50 + d * 0.6);
      }
    }
  });

  drawTile(TILE.OAK_LOG_TOP, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const dist = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
        if (dist > 6.2) set(x, y, 96 + rng() * 16, 74 + rng() * 14, 45 + rng() * 10);
        else if (Math.floor(dist) % 2 === 0) set(x, y, 184 + rng() * 14, 146 + rng() * 12, 92 + rng() * 10);
        else set(x, y, 154 + rng() * 12, 118 + rng() * 10, 72 + rng() * 8);
      }
    }
  });

  drawTile(TILE.OAK_LEAVES, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (rng() < 0.21) { set(x, y, 0, 0, 0, 0); continue; }
        const r = rng();
        if (r < 0.25) set(x, y, 42, 92, 34, 255);
        else if (r < 0.7) set(x, y, 64, 128, 48, 255);
        else set(x, y, 88, 156, 62, 255);
      }
    }
  });

  drawTile(TILE.BIRCH_LOG_SIDE, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const w = 224 + rng() * 20;
        set(x, y, w, w - 3, w - 10);
      }
    }
    const marks = [[2, 2, 4], [9, 3, 3], [4, 7, 5], [11, 9, 4], [1, 12, 3], [7, 14, 5]];
    for (const [mx, my, len] of marks) {
      for (let k = 0; k < len; k++) {
        set((mx + k) % 16, my, 46, 46, 44);
        if (rng() < 0.5) set((mx + k) % 16, (my + 1) % 16, 75, 74, 70);
      }
    }
  });

  drawTile(TILE.BIRCH_LEAVES, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (rng() < 0.2) { set(x, y, 0, 0, 0, 0); continue; }
        const r = rng();
        if (r < 0.28) set(x, y, 62, 110, 46, 255);
        else if (r < 0.72) set(x, y, 88, 146, 62, 255);
        else set(x, y, 116, 174, 80, 255);
      }
    }
  });

  drawTile(TILE.OAK_PLANKS, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const plankRow = Math.floor(y / 4);
        const seamH = y % 4 === 0;
        const seamV = x === (plankRow * 5 + 3) % 16;
        if (seamH || seamV) set(x, y, 116, 88, 50);
        else {
          const d = (rng() - 0.5) * 16 + (y % 4 === 1 ? 10 : 0);
          set(x, y, 168 + d, 134 + d * 0.85, 82 + d * 0.65);
        }
      }
    }
  });

  drawTile(TILE.WATER, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const wave = Math.sin((x + y) * 0.8) * 10;
        const c = rng() < 0.14 ? 22 : 0;
        set(x, y, 42 + c, 118 + wave + c, 218 + wave * 0.6 + c, 210);
      }
    }
  });

  drawTile(TILE.GRAVEL, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rng();
        if (r < 0.25) set(x, y, 102, 98, 96);
        else if (r < 0.55) set(x, y, 132, 128, 124);
        else if (r < 0.85) set(x, y, 152, 146, 140);
        else set(x, y, 168, 158, 148);
      }
    }
  });

  drawTile(TILE.CLAY, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const c = vary([158, 166, 180], 12, rng);
        set(x, y, c[0], c[1], c[2]);
      }
    }
  });

  drawTile(TILE.SANDSTONE, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const band = y === 4 || y === 11 ? -18 : y < 4 ? 10 : 0;
        const c = vary([212 + band, 200 + band, 152 + band], 14, rng);
        set(x, y, c[0], c[1], c[2]);
      }
    }
  });

  function drawOre(index: number, oreColor: number[], highlight: number[]) {
    drawTile(index, (set, rng) => {
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const v = 116 + (rng() - 0.5) * 22;
          set(x, y, v, v, v + 2);
        }
      }
      const spots = [[3,3],[4,3],[4,4],[10,2],[11,3],[11,2],[6,8],[7,8],[7,9],[2,11],[3,12],[11,11],[12,11],[12,12]];
      for (let i = 0; i < spots.length; i++) {
        const [ox, oy] = spots[i];
        const col = i % 3 === 0 ? highlight : oreColor;
        set(ox, oy, col[0], col[1], col[2]);
      }
    });
  }
  drawOre(TILE.COAL_ORE, [34, 34, 38], [58, 58, 62]);
  drawOre(TILE.IRON_ORE, [202, 165, 134], [228, 198, 170]);
  drawOre(TILE.GOLD_ORE, [242, 204, 52], [255, 240, 128]);
  drawOre(TILE.DIAMOND_ORE, [64, 218, 224], [156, 252, 255]);

  drawTile(TILE.CRAFTING_TOP, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (x === 0 || x === 15 || y === 0 || y === 15) set(x, y, 102, 68, 38);
        else if (x === 5 || x === 10 || y === 5 || y === 10) set(x, y, 64, 42, 24);
        else { const c = vary([174, 126, 78], 14, rng); set(x, y, c[0], c[1], c[2]); }
      }
    }
  });

  drawTile(TILE.CRAFTING_SIDE, (set) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (y < 3) set(x, y, 112, 76, 44);
        else if (y === 3) set(x, y, 64, 42, 24);
        else { const seam = y % 4 === 0; set(x, y, seam ? 116 : 168, seam ? 86 : 132, seam ? 50 : 80); }
      }
    }
    for (let y = 5; y <= 11; y++) { set(4, y, 60, 62, 68); set(11, y, 64, 46, 32); }
    set(3, 5, 180, 185, 192); set(5, 5, 180, 185, 192);
    set(10, 6, 175, 180, 188); set(12, 6, 175, 180, 188);
  });

  drawTile(TILE.FURNACE_FRONT, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = 114 + (rng() - 0.5) * 20; set(x, y, v, v, v); }
    for (let y = 3; y <= 5; y++) for (let x = 4; x <= 11; x++) set(x, y, 42, 42, 46);
    for (let y = 9; y <= 13; y++) for (let x = 4; x <= 11; x++) {
      if (y >= 11) set(x, y, 255, 138 + rng() * 80, 32); else set(x, y, 68, 30, 18);
    }
  });

  drawTile(TILE.FURNACE_SIDE, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const border = y === 0 || y === 15 || y === 7;
      const v = border ? 82 : 120 + (rng() - 0.5) * 18;
      set(x, y, v, v, v);
    }
  });

  drawTile(TILE.CHEST_FRONT, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const border = x <= 1 || x >= 14 || y <= 1 || y >= 14 || y === 6;
      if (border) set(x, y, 72, 48, 22);
      else { const c = vary([168, 120, 52], 14, rng); set(x, y, c[0], c[1], c[2]); }
    }
    for (let y = 5; y <= 8; y++) for (let x = 7; x <= 8; x++) set(x, y, 210, 214, 222);
  });
  drawTile(TILE.CHEST_SIDE, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const border = x <= 1 || x >= 14 || y <= 1 || y >= 14 || y === 6;
      set(x, y, border ? 72 : 165, border ? 48 : 118, border ? 22 : 50);
    }
  });
  drawTile(TILE.CHEST_TOP, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const border = x <= 1 || x >= 14 || y <= 1 || y >= 14;
      set(x, y, border ? 72 : 172, border ? 48 : 124, border ? 22 : 54);
    }
  });

  drawTile(TILE.PUMPKIN_SIDE, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const rib = x % 4 === 0 ? -24 : 0;
      const c = vary([216 + rib, 126 + rib * 0.7, 24], 12, rng);
      set(x, y, c[0], c[1], c[2]);
    }
  });
  drawTile(TILE.PUMPKIN_TOP, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const stem = x >= 6 && x <= 9 && y >= 6 && y <= 9;
      if (stem) set(x, y, 108, 122, 54); else set(x, y, 210, 120, 22);
    }
  });

  drawTile(TILE.WOOL_WHITE, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const w = 232 + (rng() - 0.5) * 18;
      set(x, y, w, w, w - 4);
    }
  });

  drawTile(TILE.PIG_SKIN, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const c = vary([242, 168, 174], 10, rng);
      set(x, y, c[0], c[1], c[2]);
    }
  });

  drawTile(TILE.TALL_GRASS, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (const bx of [2, 4, 6, 8, 10, 12, 14]) {
      const h = 7 + Math.floor(rng() * 7);
      const lean = rng() < 0.5 ? 0 : rng() < 0.5 ? -1 : 1;
      for (let y = 15; y >= 16 - h; y--) {
        const px = Math.max(0, Math.min(15, bx + (y < 10 ? lean : 0)));
        const shade = y < 10 ? [116, 186, 74] : [82, 146, 52];
        set(px, y, shade[0], shade[1], shade[2], 255);
      }
    }
  });

  drawTile(TILE.POPPY, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (let y = 8; y < 16; y++) set(8, y, 62, 128, 44, 255);
    set(7, 12, 74, 142, 52, 255); set(9, 10, 74, 142, 52, 255);
    for (const [px, py] of [[7,4],[8,4],[9,4],[6,5],[7,5],[8,5],[9,5],[10,5],[6,6],[7,6],[8,6],[9,6],[10,6],[7,7],[8,7],[9,7]]) {
      set(px, py, 224, 36, 36, 255);
    }
    set(8, 6, 36, 22, 22, 255); set(7, 5, 248, 76, 64, 255);
  });

  drawTile(TILE.DANDELION, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (let y = 8; y < 16; y++) set(8, y, 68, 134, 48, 255);
    set(7, 13, 82, 152, 56, 255);
    for (let y = 5; y <= 7; y++) for (let x = 6; x <= 10; x++) {
      set(x, y, x === 8 && y === 6 ? 210 : 252, x === 8 && y === 6 ? 162 : 226, 44, 255);
    }
    set(7, 4, 255, 236, 74, 255); set(9, 4, 255, 236, 74, 255);
  });

  drawTile(TILE.SUGAR_CANE, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (const sx of [3, 7, 12]) {
      for (let y = 0; y < 16; y++) {
        const node = y % 5 === 0;
        set(sx, y, node ? 116 : 142, node ? 166 : 204, node ? 72 : 96, 255);
        set(sx + 1, y, node ? 104 : 128, node ? 152 : 188, node ? 64 : 84, 255);
        if (node && rng() < 0.7) set(sx - 1, y, 134, 194, 88, 255);
      }
    }
  });

  drawTile(TILE.KELP, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    let cx = 8;
    for (let y = 0; y < 16; y++) {
      if (y % 3 === 0) cx += rng() < 0.5 ? -1 : 1;
      cx = Math.max(4, Math.min(11, cx));
      set(cx, y, 48, 126, 56, 255);
      set(cx + 1, y, 62, 148, 68, 255);
      if (y % 2 === 0) set(cx - 1, y, 42, 112, 48, 255);
    }
  });

  drawTile(TILE.TORCH_SIDE, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (y < 4) set(x, y, 255, y < 2 ? 236 : 162, y < 2 ? 120 : 42, 255);
      else set(x, y, 124, 88, 48, 255);
    }
  });
  drawTile(TILE.TORCH_TOP, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 255, 224, 108, 255);
  });
  drawTile(TILE.CLOUD, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 248, 251, 255, 232);
  });

  drawTile(TILE.SHEEP_FACE, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (y < 3 || x < 2 || x > 13) set(x, y, 236, 236, 232);
      else set(x, y, 214, 182, 162);
    }
    set(3, 6, 255, 255, 255); set(4, 6, 30, 30, 30);
    set(11, 6, 30, 30, 30); set(12, 6, 255, 255, 255);
    for (let y = 10; y <= 13; y++) for (let x = 6; x <= 9; x++) set(x, y, 228, 154, 154);
  });

  drawTile(TILE.PIG_FACE, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 242, 168, 174);
    set(2, 6, 255, 255, 255); set(3, 6, 30, 30, 30);
    set(12, 6, 30, 30, 30); set(13, 6, 255, 255, 255);
    for (let y = 9; y <= 12; y++) for (let x = 5; x <= 10; x++) set(x, y, 232, 132, 142);
    set(6, 10, 96, 46, 52); set(9, 10, 96, 46, 52);
  });

  drawTile(TILE.CAMPFIRE_LOG, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (y > 10 && rng() < 0.35) set(x, y, 255, 118 + rng() * 90, 22);
      else { const d = (rng() - 0.5) * 18; set(x, y, 86 + d, 64 + d, 42 + d); }
    }
  });

  drawTile(TILE.LANTERN_SIDE, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x <= 2 || x >= 13 || y <= 2 || y >= 13) set(x, y, 52, 56, 66);
      else set(x, y, 255, 200 + rng() * 45, 92);
    }
  });
  drawTile(TILE.LANTERN_TOP, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 54, 58, 68);
    for (let y = 5; y <= 10; y++) for (let x = 5; x <= 10; x++) set(x, y, 92, 96, 108);
  });

  drawTile(TILE.GLOWSTONE, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const r = rng();
      if (r < 0.25) set(x, y, 162, 116, 52);
      else if (r < 0.65) set(x, y, 242, 202, 108);
      else set(x, y, 255, 238, 168);
    }
  });

  drawTile(TILE.OBSIDIAN, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const r = rng();
      if (r < 0.2) set(x, y, 52, 32, 82);
      else if (r < 0.65) set(x, y, 26, 18, 42);
      else set(x, y, 14, 10, 24);
    }
  });

  drawTile(TILE.CRYING_OBSIDIAN, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const tear = (x === 3 && y >= 5 && y <= 11) || (x === 11 && y >= 3 && y <= 9) || (x === 7 && y >= 8 && y <= 14);
      if (tear) set(x, y, 178, 72, 255);
      else if (rng() < 0.25) set(x, y, 64, 34, 108);
      else set(x, y, 24, 16, 40);
    }
  });

  drawTile(TILE.GOLD_BLOCK, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x === 0 || y === 0 || x === 15 || y === 15) set(x, y, 212, 152, 26);
      else { const d = (rng() - 0.5) * 18; set(x, y, 250 + d, 212 + d, 58); }
    }
  });

  drawTile(TILE.NETHER_PORTAL, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const swirl = Math.sin((x - 7.5) * 0.6 + Math.cos((y - 7.5) * 0.6) * 2.0);
      set(x, y, 152 + swirl * 42 + rng() * 18, 46 + swirl * 18, 232 + swirl * 20, 215);
    }
  });

  drawTile(TILE.FARMLAND, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const row = y % 4 === 0 ? -18 : 0;
      set(x, y, 78 + row + rng() * 12, 52 + row + rng() * 10, 34 + row * 0.5 + rng() * 8);
    }
  });

  drawTile(TILE.WHEAT, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (const sx of [2, 5, 8, 11, 14]) {
      for (let y = 3; y < 16; y++) {
        if (y < 7) set(sx, y, 232 + rng() * 20, 198 + rng() * 20, 68, 255);
        else set(sx, y, 162, 168, 64, 255);
      }
    }
  });

  drawTile(TILE.MELON_SIDE, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x % 4 === 0) set(x, y, 52 + rng() * 14, 108 + rng() * 16, 36);
      else set(x, y, 134 + rng() * 16, 178 + rng() * 18, 52);
    }
  });
  drawTile(TILE.MELON_TOP, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (Math.hypot(x - 7.5, y - 7.5) < 2.2) set(x, y, 62, 112, 42);
      else set(x, y, 128 + rng() * 20, 172 + rng() * 20, 50);
    }
  });

  drawTile(TILE.HAY_SIDE, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (y === 5 || y === 10) set(x, y, 178, 48, 42);
      else { const d = (rng() - 0.5) * 24; set(x, y, 214 + d, 182 + d, 68 + d * 0.5); }
    }
  });
  drawTile(TILE.HAY_TOP, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const d = (rng() - 0.5) * 26;
      set(x, y, 210 + d, 178 + d, 66);
    }
  });

  function drawCoral(idxT: number, c1: number[], c2: number[]) {
    drawTile(idxT, (set, rng) => {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const col = (x + y * 3) % 5 === 0 && rng() < 0.45 ? c2 : c1;
        const d = (rng() - 0.5) * 20;
        set(x, y, col[0] + d, col[1] + d, col[2] + d);
      }
    });
  }
  drawCoral(TILE.CORAL_PINK, [224, 92, 168], [156, 48, 108]);
  drawCoral(TILE.CORAL_BLUE, [62, 118, 224], [36, 72, 168]);
  drawCoral(TILE.CORAL_ORANGE, [238, 126, 48], [178, 74, 24]);

  drawTile(TILE.SEA_PICKLE, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 86, 134, 72);
    for (let y = 0; y <= 3; y++) for (let x = 4; x <= 11; x++) set(x, y, 134, 246, 198);
  });

  drawTile(TILE.BEE_FACE, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 244, 198, 42);
    for (let y = 5; y <= 9; y++) {
      for (let x = 2; x <= 4; x++) set(x, y, 24, 24, 28);
      for (let x = 11; x <= 13; x++) set(x, y, 24, 24, 28);
    }
    set(3, 6, 140, 225, 255); set(12, 6, 140, 225, 255);
  });
  drawTile(TILE.BEE_BODY, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const stripe = Math.floor(x / 4) % 2 === 1;
      set(x, y, stripe ? 38 : 244, stripe ? 32 : 198, stripe ? 28 : 42);
    }
  });

  drawTile(TILE.SQUID_SKIN, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 66 + rng() * 18, 92 + rng() * 22, 134 + rng() * 24);
  });

  drawTile(TILE.FISH_ORANGE, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const band = (x >= 5 && x <= 7) || (x >= 11 && x <= 13);
      set(x, y, band ? 245 : 242, band ? 245 : 118, band ? 245 : 42);
    }
  });

  drawTile(TILE.STONE_BRICKS, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const row = Math.floor(y / 8);
      if (y % 8 === 0 || (x + row * 8) % 16 === 0) set(x, y, 78, 80, 84);
      else { const v = 126 + (rng() - 0.5) * 18 + (y % 8 === 1 ? 10 : 0); set(x, y, v, v, v + 3); }
    }
  });

  drawTile(TILE.DEEPSLATE_BRICKS, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const row = Math.floor(y / 8);
      if (y % 8 === 0 || (x + row * 8) % 16 === 0) set(x, y, 28, 30, 36);
      else { const v = 56 + (rng() - 0.5) * 14 + (y % 8 === 1 ? 8 : 0); set(x, y, v, v + 2, v + 6); }
    }
  });

  drawTile(TILE.ROYAL_BANNER, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const border = x <= 1 || x >= 14 || y <= 1 || y >= 14;
      const crown =
        y >= 5 && y <= 10 && x >= 4 && x <= 11 &&
        (y === 10 || x === 4 || x === 7 || x === 8 || x === 11 || (y >= 7 && x >= 5 && x <= 10));
      if (border || crown) set(x, y, 246 + rng() * 9, 202, 48);
      else set(x, y, 104 + rng() * 14, 34, 152 + rng() * 14);
    }
  });

  drawTile(TILE.EMERALD_BLOCK, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x === 0 || y === 0 || x === 15 || y === 15) set(x, y, 24, 148, 66);
      else { const d = (rng() - 0.5) * 20; set(x, y, 48 + d, 212 + d, 102 + d * 0.5); }
    }
  });

  drawTile(TILE.BEACON_BEAM, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const core = x >= 4 && x <= 11;
      set(x, y, core ? 185 : 95, core ? 255 : 235, 255, core ? 215 : 130);
    }
  });

  drawTile(TILE.FLOWERING_VINE, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (const sx of [3, 8, 12]) {
      for (let y = 0; y < 16; y++) {
        if (y > 12 && sx !== 8 && rng() < 0.45) continue;
        const px = Math.max(0, Math.min(15, sx + Math.round(Math.sin(y * 0.55 + sx) * 0.8)));
        set(px, y, 52 + rng() * 24, 134 + rng() * 34, 48 + rng() * 18, 255);
        if (rng() < 0.45) set(Math.min(15, px + 1), y, 68, 152, 58, 255);
        if (rng() < 0.14) {
          const pink = rng() < 0.45;
          set(px, y, pink ? 252 : 248, pink ? 182 : 246, pink ? 204 : 232, 255);
        }
      }
    }
  });

  drawTile(TILE.LILY_PAD, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) {
      const d = Math.hypot(x - 7.5, y - 7.5);
      const notch = x >= 7 && x <= 14 && Math.abs(y - 7.5) <= (x - 7) * 0.42;
      if (d <= 6.4 && !notch) {
        const edge = d > 5.3;
        set(x, y, edge ? 44 : 66 + rng() * 22, edge ? 116 : 158 + rng() * 26, edge ? 42 : 58 + rng() * 18, 255);
      }
    }
  });

  drawTile(TILE.LOTUS_PINK, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    const petals = [
      [7,4],[8,4],[6,5],[7,5],[8,5],[9,5],[5,6],[6,6],[7,6],[8,6],[9,6],[10,6],
      [4,7],[5,7],[6,7],[9,7],[10,7],[11,7],[5,8],[6,8],[7,8],[8,8],[9,8],[10,8],
      [4,9],[6,9],[7,9],[8,9],[9,9],[11,9],[5,10],[6,10],[7,10],[8,10],[9,10],[10,10],
      [6,11],[7,11],[8,11],[9,11],
    ];
    for (const [px, py] of petals) set(px, py, 248 + rng() * 7, 152 + rng() * 34, 186 + rng() * 24, 255);
    set(7, 7, 255, 224, 96, 255); set(8, 7, 255, 224, 96, 255);
    set(7, 8, 255, 208, 74, 255); set(8, 8, 255, 208, 74, 255);
  });

  drawTile(TILE.BAMBOO, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (let y = 0; y < 16; y++) {
      const joint = y % 5 === 0;
      for (let x = 6; x <= 9; x++) set(x, y, joint ? 124 : 88 + rng() * 14, joint ? 196 : 168 + rng() * 20, joint ? 64 : 46 + rng() * 12, 255);
      if (y === 3 || y === 11) { set(4, y, 96, 178, 52, 255); set(5, y, 96, 178, 52, 255); }
      if (y === 7) { set(10, y, 96, 178, 52, 255); set(11, y, 96, 178, 52, 255); }
    }
  });

  drawTile(TILE.REEDS, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (const [sx, topY, hasHead] of [[4, 3, true], [8, 1, true], [12, 5, false]] as [number, number, boolean][]) {
      for (let y = topY; y < 16; y++) set(sx, y, 74, 142, 52, 255);
      if (hasHead) for (let y = topY + 1; y <= topY + 4; y++) { set(sx - 1, y, 118, 72, 38, 255); set(sx, y, 134, 84, 46, 255); }
    }
  });

  drawTile(TILE.WATERFALL, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const foam = rng() < 0.28 || x % 3 === 0 || (x + y) % 5 === 0;
      if (foam) set(x, y, 214 + rng() * 38, 244 + rng() * 11, 255, 210);
      else set(x, y, 64 + rng() * 26, 168 + rng() * 28, 224 + rng() * 24, 175);
    }
  });

  drawTile(TILE.MOSS, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const d = (rng() - 0.5) * 26;
      set(x, y, 76 + d, 146 + d, 48 + d * 0.6);
    }
  });

  drawTile(TILE.AZALEA_LEAVES, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (rng() < 0.16) { set(x, y, 0, 0, 0, 0); continue; }
      const r = rng();
      if (r < 0.11) set(x, y, 250, 178, 206, 255);
      else if (r < 0.18) set(x, y, 250, 246, 232, 255);
      else if (r < 0.55) set(x, y, 62 + rng() * 18, 134 + rng() * 24, 48 + rng() * 12, 255);
      else set(x, y, 88 + rng() * 22, 168 + rng() * 24, 62 + rng() * 16, 255);
    }
  });

  drawTile(TILE.PODZOL, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const r = rng();
      if (r < 0.14) set(x, y, 74, 114, 44);
      else if (r < 0.45) set(x, y, 92, 62, 38);
      else if (r < 0.8) set(x, y, 112, 74, 44);
      else set(x, y, 126, 86, 52);
    }
  });

  drawTile(TILE.PINE_LEAVES, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (rng() < 0.14) { set(x, y, 0, 0, 0, 0); continue; }
      const r = rng();
      if (r < 0.35) set(x, y, 36, 84, 44, 255);
      else if (r < 0.78) set(x, y, 48, 106, 54, 255);
      else set(x, y, 62, 124, 64, 255);
    }
  });

  drawTile(TILE.FERN, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (const [cx, lean] of [[4, -1], [8, 0], [12, 1]] as [number, number][]) {
      for (let y = 4; y < 16; y++) {
        const px = Math.max(0, Math.min(15, cx + (y < 9 ? lean : 0)));
        set(px, y, 64 + rng() * 18, 146 + rng() * 24, 54 + rng() * 12, 255);
        if (y % 2 === 0 && y < 14) { set(Math.max(0, px - 1), y, 84, 166, 66, 255); set(Math.min(15, px + 1), y, 52, 128, 44, 255); }
      }
    }
  });

  drawTile(TILE.BLUE_ORCHID, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (let y = 7; y < 16; y++) set(8, y, 58, 128, 52, 255);
    set(7, 12, 74, 146, 62, 255); set(9, 11, 74, 146, 62, 255);
    for (const [px, py] of [[6,4],[7,3],[8,4],[9,3],[10,4],[6,6],[7,5],[8,6],[9,5],[10,6],[7,7],[9,7]]) {
      set(px, py, 72 + rng() * 26, 212 + rng() * 34, 248, 255);
    }
    set(8, 5, 224, 252, 255, 255);
  });

  drawTile(TILE.SNOW, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = 238 + rng() * 17;
      set(x, y, v - 4, v, 255);
    }
  });

  drawTile(TILE.BIRD_BODY, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 242, 246, 250);
    for (let y = 4; y <= 7; y++) for (let x = 4; x <= 6; x++) set(x, y, 28, 32, 38);
    for (let y = 8; y <= 10; y++) for (let x = 6; x <= 9; x++) set(x, y, 246, 178, 52);
  });
  drawTile(TILE.BIRD_WING, (set) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, x > 10 ? 196 : 238, x > 10 ? 206 : 242, x > 10 ? 222 : 248);
  });

  drawTile(TILE.CHERRY_LEAVES, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (rng() < 0.16) { set(x, y, 0, 0, 0, 0); continue; }
      const r = rng();
      if (r < 0.25) set(x, y, 255, 212, 228, 255);
      else if (r < 0.68) set(x, y, 246, 166, 202, 255);
      else set(x, y, 224, 134, 176, 255);
    }
  });
  drawTile(TILE.CHERRY_LOG_SIDE, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (y % 4 === 1 && rng() < 0.45) set(x, y, 108, 70, 82);
      else { const d = (rng() - 0.5) * 14; set(x, y, 66 + d, 42 + d, 52 + d); }
    }
  });

  drawTile(TILE.AUTUMN_LEAVES, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (rng() < 0.16) { set(x, y, 0, 0, 0, 0); continue; }
      const r = rng();
      if (r < 0.3) set(x, y, 244, 178, 44, 255);
      else if (r < 0.72) set(x, y, 224, 134, 34, 255);
      else set(x, y, 186, 86, 28, 255);
    }
  });

  drawTile(TILE.WARPED_LEAVES, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (rng() < 0.15) { set(x, y, 0, 0, 0, 0); continue; }
      const r = rng();
      if (r < 0.28) set(x, y, 42, 188, 178, 255);
      else if (r < 0.72) set(x, y, 24, 138, 146, 255);
      else set(x, y, 118, 74, 182, 255);
    }
  });

  drawTile(TILE.PINK_PETALS, (set, rng) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
    for (const [px, py] of [[3,3],[4,3],[3,4],[11,2],[12,3],[6,8],[7,9],[8,8],[2,12],[3,13],[12,11],[13,12],[9,13]]) {
      set(px, py, 252, 168 + rng() * 30, 206 + rng() * 24, 255);
      if (px + 1 < 16) set(px + 1, py, 244, 152, 194, 255);
    }
  });

  // Warm Golden Wood-Plank Banner Plate with subtle horizontal wood grain + weathered edge vignette
  drawTile(TILE.BANNER_PLATE, (set, rng) => {
    for (let y = 0; y < 16; y++) {
      const seam = y % 4 === 0 ? -24 : y % 4 === 3 ? 10 : 0;
      for (let x = 0; x < 16; x++) {
        const edgeDist = Math.min(x, 15 - x, y, 15 - y);
        const vig = edgeDist === 0 ? -36 : edgeDist === 1 ? -16 : 0;
        const streak = (hash2(x >> 2, y, 901) - 0.5) * 22 + (rng() - 0.5) * 10;
        const r = 244 + seam + vig + streak;
        const g = 198 + seam * 0.9 + vig * 0.9 + streak * 0.85;
        const b = 52 + seam * 0.4 + vig * 0.5 + streak * 0.4;
        set(x, y, r, g, b, 255);
      }
    }
  });

  return canvas;
}
