import { TILE } from "./textures";
import { B, WATER_LEVEL, WX, WY, WZ, type WorldData, getBlockTextures, isOpaque, isPlant, isSolid } from "./worldGen";

export interface RawBatch {
  pos: number[];
  norm: number[];
  uv: number[];
  shade: number[];
  blockLight: number[];
  waterFlag: number[];
  windFlag: number[];
  idx: number[];
  vCount: number;
}

export interface UploadedBatch {
  pos: WebGLBuffer | null;
  norm: WebGLBuffer | null;
  uv: WebGLBuffer | null;
  shade: WebGLBuffer | null;
  blockLight: WebGLBuffer | null;
  waterFlag: WebGLBuffer | null;
  windFlag: WebGLBuffer | null;
  ibo: WebGLBuffer | null;
  count: number;
}

export class MeshBatcher {
  batches: RawBatch[] = [];
  cur!: RawBatch;

  constructor() {
    this.batches = [];
    this._newBatch();
  }

  _newBatch() {
    this.cur = { pos: [], norm: [], uv: [], shade: [], blockLight: [], waterFlag: [], windFlag: [], idx: [], vCount: 0 };
    this.batches.push(this.cur);
  }

  ensureSpace(vertsNeeded: number) {
    if (this.cur.vCount + vertsNeeded > 58000) this._newBatch();
  }

  addQuad(
    p0: number[],
    p1: number[],
    p2: number[],
    p3: number[],
    n: number[],
    tileIdx: number,
    shades: number[],
    lights: number[],
    waterFlag = 0,
    flipDiag = false,
    uvRect: number[] | null = null,
    windFlag = 0
  ) {
    this.ensureSpace(4);
    const b = this.cur;
    const base = b.vCount;

    const pad = 0.0012;
    const tx = (tileIdx % 16) / 16;
    const ty = Math.floor(tileIdx / 16) / 16;
    const s = 1 / 16;

    let u0 = tx + pad, v0 = ty + pad;
    let u1 = tx + s - pad, v1 = ty + s - pad;
    if (uvRect) {
      u0 = tx + uvRect[0] * s + pad;
      v0 = ty + uvRect[1] * s + pad;
      u1 = tx + uvRect[2] * s - pad;
      v1 = ty + uvRect[3] * s - pad;
    }

    const pts = [p0, p1, p2, p3];
    const uvs = [[u0, v0], [u0, v1], [u1, v1], [u1, v0]];

    for (let i = 0; i < 4; i++) {
      b.pos.push(pts[i][0], pts[i][1], pts[i][2]);
      b.norm.push(n[0], n[1], n[2]);
      b.uv.push(uvs[i][0], uvs[i][1]);
      b.shade.push(shades[i]);
      b.blockLight.push(lights[i]);
      b.waterFlag.push(waterFlag);
      const wf = windFlag > 0.9 ? (i === 0 || i === 3 ? 1.0 : 0.0) : windFlag;
      b.windFlag.push(wf);
    }

    if (flipDiag) {
      b.idx.push(base + 1, base + 2, base + 3, base + 1, base + 3, base + 0);
    } else {
      b.idx.push(base + 0, base + 1, base + 2, base + 0, base + 2, base + 3);
    }
    b.vCount += 4;
  }

  addBox(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    tileList: number[],
    shadeMul = 1.0,
    lightVal = 0.0,
    windFlag = 0,
    waterFlag = 0
  ) {
    const sTop = [1.0 * shadeMul, 1.0 * shadeMul, 1.0 * shadeMul, 1.0 * shadeMul];
    const sBot = [0.5 * shadeMul, 0.5 * shadeMul, 0.5 * shadeMul, 0.5 * shadeMul];
    const sNS = [0.82 * shadeMul, 0.82 * shadeMul, 0.82 * shadeMul, 0.82 * shadeMul];
    const sEW = [0.68 * shadeMul, 0.68 * shadeMul, 0.68 * shadeMul, 0.68 * shadeMul];
    const lArr = [lightVal, lightVal, lightVal, lightVal];

    this.addQuad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0], tileList[0], sTop, lArr, waterFlag, false, null, windFlag);
    this.addQuad([x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [0, -1, 0], tileList[1], sBot, lArr, waterFlag, false, null, windFlag);
    this.addQuad([x0, y1, z1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [0, 0, 1], tileList[2], sNS, lArr, waterFlag, false, null, windFlag);
    this.addQuad([x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [0, 0, -1], tileList[3], sNS, lArr, waterFlag, false, null, windFlag);
    this.addQuad([x1, y1, z1], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [1, 0, 0], tileList[4], sEW, lArr, waterFlag, false, null, windFlag);
    this.addQuad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [-1, 0, 0], tileList[5], sEW, lArr, waterFlag, false, null, windFlag);
  }

  upload(gl: WebGLRenderingContext): UploadedBatch[] {
    return this.batches.map((b) => {
      const makeVBO = (arr: number[]) => {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
        return buf;
      };
      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(b.idx), gl.STATIC_DRAW);
      return {
        pos: makeVBO(b.pos),
        norm: makeVBO(b.norm),
        uv: makeVBO(b.uv),
        shade: makeVBO(b.shade),
        blockLight: makeVBO(b.blockLight),
        waterFlag: makeVBO(b.waterFlag),
        windFlag: makeVBO(b.windFlag),
        ibo,
        count: b.idx.length,
      };
    });
  }
}

const AO_TABLE = [0.46, 0.66, 0.84, 1.0];
function vertexAO(s1: number, s2: number, c: number) {
  if (s1 && s2) return AO_TABLE[0];
  return AO_TABLE[3 - (s1 + s2 + c)];
}

export function buildWorldMeshes(gl: WebGLRenderingContext, wd: WorldData) {
  const { blockLight, idx, inBounds, getB } = wd;
  const solidBatcher = new MeshBatcher();
  const waterBatcher = new MeshBatcher();

  const occludesAO = (x: number, y: number, z: number) => (isOpaque(getB(x, y, z)) ? 1 : 0);
  const sampleLight = (x: number, y: number, z: number) => (inBounds(x, y, z) ? blockLight[idx(x, y, z)] / 15.0 : 0.0);

  for (let y = 0; y < WY; y++) {
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        const id = getB(x, y, z);
        if (id === B.AIR) continue;

        if (id === B.WATER) {
          const topBlock = getB(x, y + 1, z);
          const hTop = topBlock === B.WATER ? 1.0 : 0.86;
          const l = Math.max(sampleLight(x, y, z), sampleLight(x, y + 1, z));

          if (topBlock !== B.WATER && !isOpaque(topBlock)) {
            const f0 = isSolid(getB(x - 1, y, z)) || isSolid(getB(x, y, z - 1)) || isSolid(getB(x - 1, y, z - 1)) ? 0.9 : 0.0;
            const f1 = isSolid(getB(x - 1, y, z)) || isSolid(getB(x, y, z + 1)) || isSolid(getB(x - 1, y, z + 1)) ? 0.9 : 0.0;
            const f2 = isSolid(getB(x + 1, y, z)) || isSolid(getB(x, y, z + 1)) || isSolid(getB(x + 1, y, z + 1)) ? 0.9 : 0.0;
            const f3 = isSolid(getB(x + 1, y, z)) || isSolid(getB(x, y, z - 1)) || isSolid(getB(x + 1, y, z - 1)) ? 0.9 : 0.0;
            waterBatcher.addQuad(
              [x, y + hTop, z], [x, y + hTop, z + 1], [x + 1, y + hTop, z + 1], [x + 1, y + hTop, z],
              [0, 1, 0], TILE.WATER, [1, 1, 1, 1], [l, l, l, l], 1.0, false, null, Math.max(f0, f1, f2, f3)
            );
          }
          if (z + 1 < WZ && getB(x, y, z + 1) === B.AIR) {
            waterBatcher.addQuad([x, y + hTop, z + 1], [x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + hTop, z + 1], [0, 0, 1], TILE.WATER, [0.85, 0.85, 0.85, 0.85], [l, l, l, l], 1.0);
          }
          if (z - 1 >= 0 && getB(x, y, z - 1) === B.AIR) {
            waterBatcher.addQuad([x + 1, y + hTop, z], [x + 1, y, z], [x, y, z], [x, y + hTop, z], [0, 0, -1], TILE.WATER, [0.85, 0.85, 0.85, 0.85], [l, l, l, l], 1.0);
          }
          if (x + 1 < WX && getB(x + 1, y, z) === B.AIR) {
            waterBatcher.addQuad([x + 1, y + hTop, z + 1], [x + 1, y, z + 1], [x + 1, y, z], [x + 1, y + hTop, z], [1, 0, 0], TILE.WATER, [0.75, 0.75, 0.75, 0.75], [l, l, l, l], 1.0);
          }
          if (x - 1 >= 0 && getB(x - 1, y, z) === B.AIR) {
            waterBatcher.addQuad([x, y + hTop, z], [x, y, z], [x, y, z + 1], [x, y + hTop, z + 1], [-1, 0, 0], TILE.WATER, [0.75, 0.75, 0.75, 0.75], [l, l, l, l], 1.0);
          }
          continue;
        }

        if (id === B.NETHER_PORTAL) {
          const lArr = [0.95, 0.95, 0.95, 0.95];
          const sArr = [1, 1, 1, 1];
          waterBatcher.addQuad([x, y + 1, z + 0.62], [x, y, z + 0.62], [x + 1, y, z + 0.62], [x + 1, y + 1, z + 0.62], [0, 0, 1], TILE.NETHER_PORTAL, sArr, lArr, 2.0);
          waterBatcher.addQuad([x + 1, y + 1, z + 0.38], [x + 1, y, z + 0.38], [x, y, z + 0.38], [x, y + 1, z + 0.38], [0, 0, -1], TILE.NETHER_PORTAL, sArr, lArr, 2.0);
          continue;
        }

        if (id === B.WATERFALL) {
          const lArr = [0.58, 0.58, 0.58, 0.58];
          const sArr = [1, 1, 1, 1];
          waterBatcher.addQuad([x, y + 1, z + 0.42], [x, y, z + 0.42], [x + 1, y, z + 0.42], [x + 1, y + 1, z + 0.42], [0, 0, 1], TILE.WATERFALL, sArr, lArr, 4.0);
          waterBatcher.addQuad([x + 1, y + 1, z + 0.02], [x + 1, y, z + 0.02], [x, y, z + 0.02], [x, y + 1, z + 0.02], [0, 0, -1], TILE.WATERFALL, sArr, lArr, 4.0);
          waterBatcher.addQuad([x + 0.96, y + 1, z + 0.42], [x + 0.96, y, z + 0.42], [x + 0.96, y, z + 0.02], [x + 0.96, y + 1, z + 0.02], [1, 0, 0], TILE.WATERFALL, sArr, lArr, 4.0);
          waterBatcher.addQuad([x + 0.04, y + 1, z + 0.02], [x + 0.04, y, z + 0.02], [x + 0.04, y, z + 0.42], [x + 0.04, y + 1, z + 0.42], [-1, 0, 0], TILE.WATERFALL, sArr, lArr, 4.0);
          if (getB(x, y + 1, z) !== B.WATERFALL) {
            waterBatcher.addQuad([x, y + 0.92, z], [x, y + 0.92, z + 0.42], [x + 1, y + 0.92, z + 0.42], [x + 1, y + 0.92, z], [0, 1, 0], TILE.WATERFALL, sArr, lArr, 4.0);
          }
          continue;
        }

        if (id === B.VINE) {
          const l = Math.max(0.28, sampleLight(x, y, z));
          const lArr = [l, l, l, l];
          const s = [0.95, 0.95, 0.95, 0.95];
          const o = 0.18;
          solidBatcher.addQuad([x + o, y + 1, z + o], [x + o, y, z + o], [x + 1 - o, y, z + 1 - o], [x + 1 - o, y + 1, z + 1 - o], [0.7, 0.2, -0.7], TILE.FLOWERING_VINE, s, lArr, 0, false, null, 0.72);
          solidBatcher.addQuad([x + 1 - o, y + 1, z + 1 - o], [x + 1 - o, y, z + 1 - o], [x + o, y, z + o], [x + o, y + 1, z + o], [-0.7, 0.2, 0.7], TILE.FLOWERING_VINE, s, lArr, 0, false, null, 0.72);
          solidBatcher.addQuad([x + 1 - o, y + 1, z + o], [x + 1 - o, y, z + o], [x + o, y, z + 1 - o], [x + o, y + 1, z + 1 - o], [-0.7, 0.2, -0.7], TILE.FLOWERING_VINE, s, lArr, 0, false, null, 0.72);
          solidBatcher.addQuad([x + o, y + 1, z + 1 - o], [x + o, y, z + 1 - o], [x + 1 - o, y, z + o], [x + 1 - o, y + 1, z + o], [0.7, 0.2, 0.7], TILE.FLOWERING_VINE, s, lArr, 0, false, null, 0.72);
          continue;
        }

        // Floating Luminous Lily Pad & Pink Lotus Bloom (waterFlag = 6.0 for subtle night bioluminescence)
        if (id === B.LILY_PAD || id === B.LOTUS) {
          const l = Math.max(0.42, sampleLight(x, y, z));
          const lArr = [l, l, l, l];
          const s = [0.98, 0.98, 0.98, 0.98];
          const py = y - 0.11;
          solidBatcher.addQuad([x + 0.06, py, z + 0.06], [x + 0.06, py, z + 0.94], [x + 0.94, py, z + 0.94], [x + 0.94, py, z + 0.06], [0, 1, 0], TILE.LILY_PAD, s, lArr, 6.0, false, null, 0.15);
          solidBatcher.addQuad([x + 0.94, py - 0.01, z + 0.06], [x + 0.94, py - 0.01, z + 0.94], [x + 0.06, py - 0.01, z + 0.94], [x + 0.06, py - 0.01, z + 0.06], [0, -1, 0], TILE.LILY_PAD, s, lArr, 6.0);
          if (id === B.LOTUS) {
            const lo = 0.22;
            const flArr = [0.85, 0.85, 0.85, 0.85];
            solidBatcher.addQuad([x + lo, py + 0.56, z + lo], [x + lo, py, z + lo], [x + 1 - lo, py, z + 1 - lo], [x + 1 - lo, py + 0.56, z + 1 - lo], [0.7, 0.4, -0.7], TILE.LOTUS_PINK, s, flArr, 6.0, false, null, 0.4);
            solidBatcher.addQuad([x + 1 - lo, py + 0.56, z + 1 - lo], [x + 1 - lo, py, z + 1 - lo], [x + lo, py, z + lo], [x + lo, py + 0.56, z + lo], [-0.7, 0.4, 0.7], TILE.LOTUS_PINK, s, flArr, 6.0, false, null, 0.4);
            solidBatcher.addQuad([x + 1 - lo, py + 0.56, z + lo], [x + 1 - lo, py, z + lo], [x + lo, py, z + 1 - lo], [x + lo, py + 0.56, z + 1 - lo], [-0.7, 0.4, -0.7], TILE.LOTUS_PINK, s, flArr, 6.0, false, null, 0.4);
            solidBatcher.addQuad([x + lo, py + 0.56, z + 1 - lo], [x + lo, py, z + 1 - lo], [x + 1 - lo, py, z + lo], [x + 1 - lo, py + 0.56, z + lo], [0.7, 0.4, 0.7], TILE.LOTUS_PINK, s, flArr, 6.0, false, null, 0.4);
          }
          continue;
        }

        if (id === B.PINK_PETALS) {
          const l = Math.max(0.18, sampleLight(x, y, z));
          const lArr = [l, l, l, l];
          const s = [0.98, 0.98, 0.98, 0.98];
          const py = y + 0.04;
          solidBatcher.addQuad([x + 0.04, py, z + 0.04], [x + 0.04, py, z + 0.96], [x + 0.96, py, z + 0.96], [x + 0.96, py, z + 0.04], [0, 1, 0], TILE.PINK_PETALS, s, lArr, 0, false, null, 0.12);
          continue;
        }

        if (isPlant(id)) {
          const tileMap: Record<number, number> = {
            [B.TALL_GRASS]: TILE.TALL_GRASS,
            [B.POPPY]: TILE.POPPY,
            [B.DANDELION]: TILE.DANDELION,
            [B.SUGAR_CANE]: TILE.SUGAR_CANE,
            [B.KELP]: TILE.KELP,
            [B.WHEAT]: TILE.WHEAT,
            [B.BAMBOO]: TILE.BAMBOO,
            [B.REEDS]: TILE.REEDS,
            [B.FERN]: TILE.FERN,
            [B.BLUE_ORCHID]: TILE.BLUE_ORCHID,
          };
          const tile = tileMap[id];
          const l = sampleLight(x, y, z);
          const lArr = [l, l, l, l];
          const s = [0.94, 0.94, 0.94, 0.94];
          const o = id === B.BAMBOO ? 0.18 : 0.14;
          const wf = id === B.SUGAR_CANE || id === B.BAMBOO || id === B.REEDS ? 0.48 : 1.0;
          solidBatcher.addQuad([x + o, y + 1, z + o], [x + o, y, z + o], [x + 1 - o, y, z + 1 - o], [x + 1 - o, y + 1, z + 1 - o], [0.7, 0.4, -0.7], tile, s, lArr, 0, false, null, wf);
          solidBatcher.addQuad([x + 1 - o, y + 1, z + 1 - o], [x + 1 - o, y, z + 1 - o], [x + o, y, z + o], [x + o, y + 1, z + o], [-0.7, 0.4, 0.7], tile, s, lArr, 0, false, null, wf);
          solidBatcher.addQuad([x + 1 - o, y + 1, z + o], [x + 1 - o, y, z + o], [x + o, y, z + 1 - o], [x + o, y + 1, z + 1 - o], [-0.7, 0.4, -0.7], tile, s, lArr, 0, false, null, wf);
          solidBatcher.addQuad([x + o, y + 1, z + 1 - o], [x + o, y, z + 1 - o], [x + 1 - o, y, z + o], [x + 1 - o, y + 1, z + o], [0.7, 0.4, 0.7], tile, s, lArr, 0, false, null, wf);
          continue;
        }

        // Animated flapping fortress pennants mounted on fence posts
        if (id === B.ROYAL_BANNER && getB(x, y - 1, z) === B.FENCE) {
          const l = Math.max(0.45, sampleLight(x, y, z));
          const bT = [TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER];
          solidBatcher.addBox(x + 0.42, y, z + 0.08, x + 0.58, y + 0.96, z + 0.92, bT, 1.0, l, 0.75);
          continue;
        }

        if (id === B.TORCH) {
          solidBatcher.addBox(x + 0.4375, y, z + 0.4375, x + 0.5625, y + 0.625, z + 0.5625, [
            TILE.TORCH_TOP, TILE.OAK_PLANKS, TILE.TORCH_SIDE, TILE.TORCH_SIDE, TILE.TORCH_SIDE, TILE.TORCH_SIDE,
          ], 1.0, 1.0);
          continue;
        }

        if (id === B.LANTERN) {
          solidBatcher.addBox(x + 0.3125, y, z + 0.3125, x + 0.6875, y + 0.56, z + 0.6875, [
            TILE.LANTERN_TOP, TILE.LANTERN_TOP, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE,
          ], 1.0, 1.0);
          continue;
        }

        if (id === B.CAMPFIRE) {
          const logT = [TILE.CAMPFIRE_LOG, TILE.CAMPFIRE_LOG, TILE.CAMPFIRE_LOG, TILE.CAMPFIRE_LOG, TILE.CAMPFIRE_LOG, TILE.CAMPFIRE_LOG];
          solidBatcher.addBox(x + 0.06, y, z + 0.14, x + 0.94, y + 0.22, z + 0.38, logT, 1.0, 1.0);
          solidBatcher.addBox(x + 0.06, y, z + 0.62, x + 0.94, y + 0.22, z + 0.86, logT, 1.0, 1.0);
          solidBatcher.addBox(x + 0.14, y + 0.18, z + 0.06, x + 0.38, y + 0.40, z + 0.94, logT, 1.0, 1.0);
          solidBatcher.addBox(x + 0.62, y + 0.18, z + 0.06, x + 0.86, y + 0.40, z + 0.94, logT, 1.0, 1.0);
          solidBatcher.addBox(x + 0.34, y + 0.04, z + 0.34, x + 0.66, y + 0.26, z + 0.66, [
            TILE.TORCH_TOP, TILE.CAMPFIRE_LOG, TILE.TORCH_TOP, TILE.TORCH_TOP, TILE.TORCH_TOP, TILE.TORCH_TOP,
          ], 1.0, 1.0);
          continue;
        }

        if (id === B.SEA_PICKLE) {
          const spT = [TILE.SEA_PICKLE, TILE.SEA_PICKLE, TILE.SEA_PICKLE, TILE.SEA_PICKLE, TILE.SEA_PICKLE, TILE.SEA_PICKLE];
          solidBatcher.addBox(x + 0.28, y, z + 0.28, x + 0.52, y + 0.38, z + 0.52, spT, 1.0, 1.0);
          solidBatcher.addBox(x + 0.54, y, z + 0.48, x + 0.74, y + 0.28, z + 0.68, spT, 1.0, 1.0);
          continue;
        }

        if (id === B.FENCE) {
          const l = sampleLight(x, y, z);
          solidBatcher.addBox(x + 0.375, y, z + 0.375, x + 0.625, y + 1.0, z + 0.625, [
            TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS,
          ], 1.0, l);
          continue;
        }

        const tex = getBlockTextures(id);
        const isLeaf =
          id === B.OAK_LEAVES || id === B.BIRCH_LEAVES || id === B.AZALEA_LEAVES ||
          id === B.PINE_LEAVES || id === B.CHERRY_LEAVES || id === B.AUTUMN_LEAVES || id === B.WARPED_LEAVES;
        const wf = isLeaf ? 0.28 : 0.0;
        const blockTopOffset = (bx: number, by: number, bz: number): number => {
          const bid = getB(bx, by, bz);
          if (bid === B.FARMLAND) return 0.9375;
          if (bid === B.SNOW && getB(bx, by + 1, bz) === B.AIR) return 0.58;
          if (bid === B.SAND && getB(bx, by + 1, bz) === B.AIR) {
            if (by === WATER_LEVEL && (getB(bx + 1, by, bz) === B.WATER || getB(bx - 1, by, bz) === B.WATER || getB(bx, by, bz + 1) === B.WATER || getB(bx, by, bz - 1) === B.WATER)) {
              return 0.86;
            }
            let airCount = 0;
            if (getB(bx + 1, by, bz) === B.AIR) airCount++;
            if (getB(bx - 1, by, bz) === B.AIR) airCount++;
            if (getB(bx, by, bz + 1) === B.AIR) airCount++;
            if (getB(bx, by, bz - 1) === B.AIR) airCount++;
            if (airCount >= 2) return 0.72;
          }
          if ((bid === B.GRASS || bid === B.MOSS || bid === B.PODZOL) && getB(bx, by + 1, bz) === B.AIR) {
            let airCount = 0;
            if (getB(bx + 1, by, bz) === B.AIR) airCount++;
            if (getB(bx - 1, by, bz) === B.AIR) airCount++;
            if (getB(bx, by, bz + 1) === B.AIR) airCount++;
            if (getB(bx, by, bz - 1) === B.AIR) airCount++;
            if (airCount >= 2) return 0.74;
          }
          return 1.0;
        };
        const isOpaqueFull = (bx: number, by: number, bz: number) =>
          isOpaque(getB(bx, by, bz)) && blockTopOffset(bx, by, bz) >= 0.99;
        const topOffset = blockTopOffset(x, y, z);
        // Deterministic per-voxel brightness jitter (±4.5%) so adjacent stone/snow/grass blocks never look uniform
        const vh = (((Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1442695041)) >>> 0) % 1024) / 1024;
        const vJitter = 1.0 + (vh - 0.5) * 0.09;
        const blockAO = (v: number) => (id === B.SAND ? 0.94 + 0.06 * v : v) * vJitter;
        // Tag wettable stone/wood with slight waterFlag (0) & glowstone/emissive with high blockLight
        const isSelfLit = id === B.GLOWSTONE || id === B.EMERALD_BLOCK || id === B.CRYING_OBSIDIAN || id === B.FURNACE;

        if (!isOpaque(getB(x, y + 1, z))) {
          const l = isSelfLit ? 1.0 : sampleLight(x, y + 1, z);
          const ny = y + 1;
          const ao0 = blockAO(vertexAO(occludesAO(x - 1, ny, z), occludesAO(x, ny, z - 1), occludesAO(x - 1, ny, z - 1)));
          const ao1 = blockAO(vertexAO(occludesAO(x - 1, ny, z), occludesAO(x, ny, z + 1), occludesAO(x - 1, ny, z + 1)));
          const ao2 = blockAO(vertexAO(occludesAO(x + 1, ny, z), occludesAO(x, ny, z + 1), occludesAO(x + 1, ny, z + 1)));
          const ao3 = blockAO(vertexAO(occludesAO(x + 1, ny, z), occludesAO(x, ny, z - 1), occludesAO(x + 1, ny, z - 1)));
          solidBatcher.addQuad(
            [x, y + topOffset, z], [x, y + topOffset, z + 1], [x + 1, y + topOffset, z + 1], [x + 1, y + topOffset, z],
            [0, 1, 0], tex[0], [ao0, ao1, ao2, ao3], [l, l, l, l], 0, ao0 + ao2 < ao1 + ao3, null, wf
          );
        }

        if (y > 0 && !isOpaque(getB(x, y - 1, z))) {
          const l = isSelfLit ? 1.0 : sampleLight(x, y - 1, z);
          const m = 0.52;
          solidBatcher.addQuad([x, y, z + 1], [x, y, z], [x + 1, y, z], [x + 1, y, z + 1], [0, -1, 0], tex[1], [m, m, m, m], [l, l, l, l], 0, false, null, wf);
        }

        if ((z < WZ - 1 || y > 2) && !isOpaqueFull(x, y, z + 1)) {
          const l = isSelfLit ? 1.0 : sampleLight(x, y, z + 1);
          const nz = z + 1;
          const m = id === B.SAND ? 0.96 : 0.84;
          const ao0 = blockAO(vertexAO(occludesAO(x - 1, y, nz), occludesAO(x, y + 1, nz), occludesAO(x - 1, y + 1, nz))) * m;
          const ao1 = blockAO(vertexAO(occludesAO(x - 1, y, nz), occludesAO(x, y - 1, nz), occludesAO(x - 1, y - 1, nz))) * m;
          const ao2 = blockAO(vertexAO(occludesAO(x + 1, y, nz), occludesAO(x, y - 1, nz), occludesAO(x + 1, y - 1, nz))) * m;
          const ao3 = blockAO(vertexAO(occludesAO(x + 1, y, nz), occludesAO(x, y + 1, nz), occludesAO(x + 1, y + 1, nz))) * m;
          solidBatcher.addQuad([x, y + topOffset, z + 1], [x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + topOffset, z + 1], [0, 0, 1], tex[2], [ao0, ao1, ao2, ao3], [l, l, l, l], 0, ao0 + ao2 < ao1 + ao3, null, wf);
        }

        if ((z > 0 || y > 2) && !isOpaqueFull(x, y, z - 1)) {
          const l = isSelfLit ? 1.0 : sampleLight(x, y, z - 1);
          const nz = z - 1;
          const m = id === B.SAND ? 0.96 : 0.84;
          const ao0 = blockAO(vertexAO(occludesAO(x + 1, y, nz), occludesAO(x, y + 1, nz), occludesAO(x + 1, y + 1, nz))) * m;
          const ao1 = blockAO(vertexAO(occludesAO(x + 1, y, nz), occludesAO(x, y - 1, nz), occludesAO(x + 1, y - 1, nz))) * m;
          const ao2 = blockAO(vertexAO(occludesAO(x - 1, y, nz), occludesAO(x, y - 1, nz), occludesAO(x - 1, y - 1, nz))) * m;
          const ao3 = blockAO(vertexAO(occludesAO(x - 1, y, nz), occludesAO(x, y + 1, nz), occludesAO(x - 1, y + 1, nz))) * m;
          solidBatcher.addQuad([x + 1, y + topOffset, z], [x + 1, y, z], [x, y, z], [x, y + topOffset, z], [0, 0, -1], tex[3], [ao0, ao1, ao2, ao3], [l, l, l, l], 0, ao0 + ao2 < ao1 + ao3, null, wf);
        }

        if ((x < WX - 1 || y > 2) && !isOpaqueFull(x + 1, y, z)) {
          const l = isSelfLit ? 1.0 : sampleLight(x + 1, y, z);
          const nx = x + 1;
          const m = id === B.SAND ? 0.92 : 0.70;
          const ao0 = blockAO(vertexAO(occludesAO(nx, y, z + 1), occludesAO(nx, y + 1, z), occludesAO(nx, y + 1, z + 1))) * m;
          const ao1 = blockAO(vertexAO(occludesAO(nx, y, z + 1), occludesAO(nx, y - 1, z), occludesAO(nx, y - 1, z + 1))) * m;
          const ao2 = blockAO(vertexAO(occludesAO(nx, y, z - 1), occludesAO(nx, y - 1, z), occludesAO(nx, y - 1, z - 1))) * m;
          const ao3 = blockAO(vertexAO(occludesAO(nx, y, z - 1), occludesAO(nx, y + 1, z), occludesAO(nx, y + 1, z - 1))) * m;
          solidBatcher.addQuad([x + 1, y + topOffset, z + 1], [x + 1, y, z + 1], [x + 1, y, z], [x + 1, y + topOffset, z], [1, 0, 0], tex[4], [ao0, ao1, ao2, ao3], [l, l, l, l], 0, ao0 + ao2 < ao1 + ao3, null, wf);
        }

        if ((x > 0 || y > 2) && !isOpaqueFull(x - 1, y, z)) {
          const l = isSelfLit ? 1.0 : sampleLight(x - 1, y, z);
          const nx = x - 1;
          const m = id === B.SAND ? 0.92 : 0.70;
          const ao0 = blockAO(vertexAO(occludesAO(nx, y, z - 1), occludesAO(nx, y + 1, z), occludesAO(nx, y + 1, z - 1))) * m;
          const ao1 = blockAO(vertexAO(occludesAO(nx, y, z - 1), occludesAO(nx, y - 1, z), occludesAO(nx, y - 1, z - 1))) * m;
          const ao2 = blockAO(vertexAO(occludesAO(nx, y, z + 1), occludesAO(nx, y - 1, z), occludesAO(nx, y - 1, z + 1))) * m;
          const ao3 = blockAO(vertexAO(occludesAO(nx, y, z + 1), occludesAO(nx, y + 1, z), occludesAO(nx, y + 1, z + 1))) * m;
          solidBatcher.addQuad([x, y + topOffset, z], [x, y, z], [x, y, z + 1], [x, y + topOffset, z + 1], [-1, 0, 0], tex[5], [ao0, ao1, ao2, ao3], [l, l, l, l], 0, ao0 + ao2 < ao1 + ao3, null, wf);
        }
      }
    }
  }

  function makePart(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tiles: number[], lightVal = 0) {
    const mb = new MeshBatcher();
    mb.addBox(x0, y0, z0, x1, y1, z1, tiles, 1.0, lightVal);
    return mb.upload(gl);
  }

  // Double-Sided Framed HACKTONIX 6.0 Sky Banner
  const FONT_3X5: Record<string, string[]> = {
    H: ["101", "101", "111", "101", "101"],
    A: ["010", "101", "111", "101", "101"],
    C: ["111", "100", "100", "100", "111"],
    K: ["101", "101", "110", "101", "101"],
    T: ["111", "010", "010", "010", "010"],
    O: ["111", "101", "101", "101", "111"],
    N: ["1001", "1101", "1011", "1001", "1001"],
    I: ["111", "010", "010", "010", "111"],
    X: ["101", "101", "010", "101", "101"],
    "6": ["111", "100", "111", "101", "111"],
    "0": ["111", "101", "101", "101", "111"],
    ".": ["0", "0", "0", "0", "1"],
    " ": ["000", "000", "000", "000", "000"],
  };
  const signBatch = new MeshBatcher();
  const signWord = "HACKTONIX 6.0";
  const sUnit = 0.60;
  let totalUnits = 0;
  for (let li = 0; li < signWord.length; li++) {
    totalUnits += FONT_3X5[signWord[li]][0].length + (li < signWord.length - 1 ? 1 : 0);
  }
  const signW = totalUnits * sUnit;
  const signStartX = -signW * 0.5;
  const signBaseY = -2.5 * sUnit;
  const signZ = 0.0;
  const allT = (t: number) => [t, t, t, t, t, t];
  const darkTextT = allT(TILE.OBSIDIAN);
  const shadowTextT = allT(TILE.DEEPSLATE_BRICKS);
  const goldPlateT = allT(TILE.BANNER_PLATE);
  const woodFrameT = allT(TILE.CHERRY_LOG_SIDE);

  const padX = 0.65, padY = 0.55;
  const fx0 = signStartX - padX, fx1 = signStartX + signW + padX;
  const fy0 = signBaseY - padY, fy1 = signBaseY + 5 * sUnit + padY;
  signBatch.addBox(fx0, fy0, signZ - 0.14, fx1, fy1, signZ + 0.14, goldPlateT, 0.96, 0.72, 0, 8.0);
  signBatch.addBox(fx0 - 0.25, fy1, signZ - 0.32, fx1 + 0.25, fy1 + 0.40, signZ + 0.32, woodFrameT, 0.92, 0.08, 0, 8.0);
  signBatch.addBox(fx0 - 0.25, fy0 - 0.40, signZ - 0.32, fx1 + 0.25, fy0, signZ + 0.32, woodFrameT, 0.92, 0.08, 0, 8.0);
  signBatch.addBox(fx0 - 0.40, fy0 - 0.40, signZ - 0.32, fx0, fy1 + 0.40, signZ + 0.32, woodFrameT, 0.92, 0.08, 0, 8.0);
  signBatch.addBox(fx1, fy0 - 0.40, signZ - 0.32, fx1 + 0.40, fy1 + 0.40, signZ + 0.32, woodFrameT, 0.92, 0.08, 0, 8.0);

  let curXFront = signStartX;
  let curXBack = signStartX + signW;
  for (let li = 0; li < signWord.length; li++) {
    const glyph = FONT_3X5[signWord[li]];
    const gW = glyph[0].length;
    curXBack -= gW * sUnit;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < gW; col++) {
        if (glyph[row][col] === "1") {
          const by = signBaseY + (4 - row) * sUnit;
          const bxF = curXFront + col * sUnit;
          signBatch.addBox(bxF + 0.09, by - 0.09, signZ + 0.13, bxF + sUnit + 0.09, by + sUnit - 0.09, signZ + 0.22, shadowTextT, 0.45, 0.0, 0, 8.0);
          signBatch.addBox(bxF, by, signZ + 0.14, bxF + sUnit, by + sUnit, signZ + 0.44, darkTextT, 0.92, 0.0, 0, 8.0);
          const bxB = curXBack + (gW - 1 - col) * sUnit;
          signBatch.addBox(bxB - 0.09, by - 0.09, signZ - 0.22, bxB + sUnit - 0.09, by + sUnit - 0.09, signZ - 0.13, shadowTextT, 0.45, 0.0, 0, 8.0);
          signBatch.addBox(bxB, by, signZ - 0.44, bxB + sUnit, by + sUnit, signZ - 0.14, darkTextT, 0.92, 0.0, 0, 8.0);
        }
      }
    }
    curXFront += (gW + 1) * sUnit;
    curXBack -= sUnit;
  }

  // Floating Sky Citadel Ruins & Solidly Connected Anchor Chains
  const skyIsleWestBatch = new MeshBatcher();
  const skyIsleEastBatch = new MeshBatcher();
  const skyShardBatch = new MeshBatcher();
  const grassIsleT = [TILE.GRASS_TOP, TILE.DIRT, TILE.GRASS_SIDE, TILE.GRASS_SIDE, TILE.GRASS_SIDE, TILE.GRASS_SIDE];
  const lanternIsleT = [TILE.LANTERN_TOP, TILE.LANTERN_TOP, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE];

  const addSkyCitadelIsle = (mb: MeshBatcher, cx: number, cy: number, cz: number, theme: "emerald" | "amethyst") => {
    mb.addBox(cx - 2.3, cy, cz - 1.9, cx + 2.3, cy + 0.85, cz + 1.9, grassIsleT, 0.96, 0.05);
    mb.addBox(cx - 2.8, cy + 0.1, cz - 1.1, cx - 2.1, cy + 0.72, cz + 1.1, allT(TILE.MOSS), 0.94, 0.05);
    mb.addBox(cx + 2.1, cy + 0.1, cz - 1.2, cx + 2.8, cy + 0.75, cz + 1.2, allT(TILE.MOSS), 0.94, 0.05);
    mb.addBox(cx - 1.8, cy - 1.2, cz - 1.5, cx + 1.8, cy, cz + 1.5, allT(TILE.MOSSY_COBBLE), 0.86, 0.0);
    mb.addBox(cx - 1.15, cy - 2.3, cz - 1.05, cx + 1.15, cy - 1.2, cz + 1.05, allT(TILE.STONE), 0.80, 0.0);
    mb.addBox(cx - 0.55, cy - 3.6, cz - 0.55, cx + 0.55, cy - 2.3, cz + 0.55, allT(TILE.CRYING_OBSIDIAN), 0.92, 0.45);
    mb.addBox(cx - 1.4, cy + 0.85, cz - 1.2, cx + 1.4, cy + 1.35, cz + 1.2, allT(TILE.STONE_BRICKS), 0.92, 0.08);
    mb.addBox(cx - 1.25, cy + 1.35, cz - 0.9, cx - 0.75, cy + 3.7, cz - 0.4, allT(TILE.DEEPSLATE_BRICKS), 0.90, 0.08);
    mb.addBox(cx + 0.75, cy + 1.35, cz - 0.9, cx + 1.25, cy + 2.9, cz - 0.4, allT(TILE.STONE_BRICKS), 0.90, 0.08);
    mb.addBox(cx - 1.3, cy + 3.7, cz - 0.95, cx - 0.35, cy + 4.15, cz - 0.35, allT(TILE.MOSSY_COBBLE), 0.90, 0.08);

    const coreTile = theme === "emerald" ? TILE.EMERALD_BLOCK : TILE.CRYING_OBSIDIAN;
    const trimTile = theme === "emerald" ? TILE.DIAMOND_ORE : TILE.GOLD_BLOCK;
    mb.addBox(cx - 0.42, cy + 1.35, cz - 0.42, cx + 0.42, cy + 2.15, cz + 0.42, allT(trimTile), 0.95, 0.55);
    mb.addBox(cx - 0.32, cy + 2.15, cz - 0.32, cx + 0.32, cy + 3.05, cz + 0.32, allT(coreTile), 1.0, 0.95);
    mb.addBox(cx - 0.18, cy + 3.05, cz - 0.18, cx + 0.18, cy + 3.45, cz + 0.18, allT(TILE.GLOWSTONE), 1.0, 1.0);

    for (const [vx, vz, vLen] of [[cx - 1.9, cz + 0.9, 1.8], [cx + 1.8, cz + 0.8, 2.2], [cx + 1.2, cz - 1.2, 1.5]]) {
      mb.addBox(vx - 0.08, cy - vLen, vz - 0.08, vx + 0.08, cy, vz + 0.08, allT(TILE.FLOWERING_VINE), 0.95, 0.25, 0.55);
      mb.addBox(vx - 0.14, cy - vLen - 0.26, vz - 0.14, vx + 0.14, cy - vLen, vz + 0.14, allT(TILE.GLOWSTONE), 1.0, 1.0);
    }
    mb.addBox(cx - 1.35, cy - 1.5, cz - 0.05, cx - 1.25, cy - 0.1, cz + 0.05, allT(TILE.DEEPSLATE_BRICKS), 0.85, 0.1);
    mb.addBox(cx - 1.52, cy - 2.05, cz - 0.22, cx - 1.08, cy - 1.5, cz + 0.22, lanternIsleT, 1.0, 1.0);
    // 4 staggered hanging rock spikes tapering the citadel underside
    for (const [spX, spZ, spH, spR, spTile] of [
      [cx - 1.25, cz - 0.65, 2.6, 0.42, TILE.STONE],
      [cx + 1.20, cz - 0.55, 2.2, 0.38, TILE.MOSSY_COBBLE],
      [cx - 0.65, cz + 0.95, 3.1, 0.46, TILE.DEEPSLATE_BRICKS],
      [cx + 0.95, cz + 0.85, 2.5, 0.36, TILE.STONE],
    ] as [number, number, number, number, number][]) {
      mb.addBox(spX - spR, cy - spH * 0.55, spZ - spR, spX + spR, cy - 0.4, spZ + spR, allT(spTile), 0.84, 0.0);
      mb.addBox(spX - spR * 0.52, cy - spH, spZ - spR * 0.52, spX + spR * 0.52, cy - spH * 0.55, spZ + spR * 0.52, allT(TILE.DEEPSLATE_BRICKS), 0.78, 0.0);
    }
    mb.addBox(cx - 0.9, cy - 4.7, cz + 0.3, cx - 0.2, cy - 3.9, cz + 1.0, allT(TILE.STONE), 0.78, 0.0);
    mb.addBox(cx + 0.3, cy - 5.4, cz - 0.8, cx + 0.9, cy - 4.8, cz - 0.2, allT(TILE.MOSSY_COBBLE), 0.76, 0.0);
  };

  addSkyCitadelIsle(skyIsleWestBatch, 58.0, 40.4, 46.2, "emerald");
  addSkyCitadelIsle(skyIsleEastBatch, 102.0, 40.7, 46.2, "amethyst");

  const findTerrainAnchorY = (tx: number, tz: number, fallbackY: number): number => {
    const ix = Math.max(0, Math.min(WX - 1, Math.floor(tx)));
    const iz = Math.max(0, Math.min(WZ - 1, Math.floor(tz)));
    for (let y = WY - 2; y >= WATER_LEVEL; y--) {
      const b = getB(ix, y, iz);
      if (
        b !== B.AIR && b !== B.WATER && b !== B.VINE && b !== B.TALL_GRASS &&
        b !== B.OAK_LEAVES && b !== B.BIRCH_LEAVES && b !== B.AZALEA_LEAVES &&
        b !== B.PINE_LEAVES && b !== B.CHERRY_LEAVES && b !== B.AUTUMN_LEAVES && b !== B.WARPED_LEAVES
      ) {
        return y + 1.0;
      }
    }
    return fallbackY;
  };
  const addAnchorTether = (x0: number, y0: number, z0: number, x1: number, fallbackY1: number, z1: number, gemTile: number) => {
    const groundY = findTerrainAnchorY(x1, z1, fallbackY1);
    const y1 = groundY - 0.25;
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(48, Math.ceil(dist * 4.5));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sag = Math.sin(u * Math.PI) * 1.4;
      const tx = x0 + (x1 - x0) * u;
      const ty = y0 + (y1 - y0) * u - sag;
      const tz = z0 + (z1 - z0) * u;
      solidBatcher.addBox(tx - 0.21, ty - 0.21, tz - 0.21, tx + 0.21, ty + 0.21, tz + 0.21, allT(TILE.DEEPSLATE_BRICKS), 0.94, 0.12, 0, 9.0);
      if (i % 5 === 0 && i > 0 && i < steps) {
        solidBatcher.addBox(tx - 0.26, ty - 0.26, tz - 0.26, tx + 0.26, ty + 0.26, tz + 0.26, allT(gemTile), 0.98, 0.85, 0, 9.0);
      }
    }
    solidBatcher.addBox(x1 - 0.45, groundY - 1.2, z1 - 0.45, x1 + 0.45, groundY + 0.55, z1 + 0.45, allT(TILE.DEEPSLATE_BRICKS), 0.92, 0.08, 0, 9.0);
    solidBatcher.addBox(x1 - 0.28, groundY + 0.55, z1 - 0.28, x1 + 0.28, groundY + 0.92, z1 + 0.28, allT(gemTile), 1.0, 0.88, 0, 9.0);
  };
  addAnchorTether(57.8, 38.0, 46.2, 44.5, 31.0, 56.5, TILE.EMERALD_BLOCK);
  addAnchorTether(58.2, 37.8, 46.2, 67.0, 34.0, 46.0, TILE.EMERALD_BLOCK);
  addAnchorTether(101.8, 37.8, 46.2, 93.0, 34.0, 46.0, TILE.EMERALD_BLOCK);
  addAnchorTether(102.2, 38.0, 46.2, 115.5, 31.0, 56.5, TILE.EMERALD_BLOCK);

  for (const [sx, sy, sz, rad, gemTile] of [
    [62.8, 39.2, 46.7, 0.62, TILE.EMERALD_BLOCK],
    [97.2, 39.5, 46.1, 0.62, TILE.CRYING_OBSIDIAN],
    [61.6, 45.5, 45.7, 0.48, TILE.CRYING_OBSIDIAN],
    [98.4, 45.7, 45.7, 0.48, TILE.EMERALD_BLOCK],
    [53.0, 38.2, 47.0, 0.56, TILE.GOLD_BLOCK],
    [107.0, 38.4, 47.0, 0.56, TILE.DIAMOND_ORE],
  ] as [number, number, number, number, number][]) {
    skyShardBatch.addBox(sx - rad, sy - rad * 0.35, sz - rad, sx + rad, sy + rad * 0.45, sz + rad, allT(TILE.MOSSY_COBBLE), 0.88, 0.0);
    skyShardBatch.addBox(sx - rad * 0.72, sy - rad * 0.95, sz - rad * 0.72, sx + rad * 0.72, sy - rad * 0.35, sz + rad * 0.72, allT(TILE.STONE), 0.82, 0.0);
    // Staggered tapered hanging rock spikes so shards never read as flat slabs
    skyShardBatch.addBox(sx - rad * 0.36, sy - rad * 2.15, sz - rad * 0.36, sx + rad * 0.36, sy - rad * 0.95, sz + rad * 0.36, allT(TILE.STONE), 0.78, 0.0);
    skyShardBatch.addBox(sx - rad * 0.78, sy - rad * 1.55, sz - rad * 0.15, sx - rad * 0.28, sy - rad * 0.55, sz + rad * 0.35, allT(TILE.DEEPSLATE_BRICKS), 0.76, 0.0);
    skyShardBatch.addBox(sx + rad * 0.24, sy - rad * 1.80, sz - rad * 0.42, sx + rad * 0.68, sy - rad * 0.60, sz + rad * 0.08, allT(TILE.STONE), 0.76, 0.0);
    skyShardBatch.addBox(sx - rad * 0.14, sy - rad * 2.75, sz - rad * 0.14, sx + rad * 0.14, sy - rad * 2.15, sz + rad * 0.14, allT(TILE.GLOWSTONE), 1.0, 1.0);
    skyShardBatch.addBox(sx - rad * 0.6, sy + rad * 0.45, sz - rad * 0.6, sx + rad * 0.6, sy + rad * 1.45, sz + rad * 0.6, allT(gemTile), 1.0, 0.92);
  }

  // Glowing Golden Trophy hovering above Prizes Pavilion roof
  const trophyBatch = new MeshBatcher();
  trophyBatch.addBox(-0.55, 0.0, -0.55, 0.55, 0.35, 0.55, allT(TILE.DEEPSLATE_BRICKS), 0.95, 0.25);
  trophyBatch.addBox(-0.22, 0.35, -0.22, 0.22, 0.85, 0.22, allT(TILE.GOLD_BLOCK), 1.0, 0.95);
  trophyBatch.addBox(-0.56, 0.85, -0.56, 0.56, 1.65, 0.56, allT(TILE.GOLD_BLOCK), 1.0, 1.0);
  trophyBatch.addBox(-0.78, 1.05, -0.14, -0.56, 1.48, 0.14, allT(TILE.GOLD_BLOCK), 1.0, 0.92);
  trophyBatch.addBox(0.56, 1.05, -0.14, 0.78, 1.48, 0.14, allT(TILE.GOLD_BLOCK), 1.0, 0.92);
  trophyBatch.addBox(-0.26, 1.65, -0.26, 0.26, 2.12, 0.26, allT(TILE.EMERALD_BLOCK), 1.0, 1.0);

  const relicBatch = new MeshBatcher();
  relicBatch.addBox(-0.34, -0.34, -0.34, 0.34, 0.34, 0.34, allT(TILE.EMERALD_BLOCK), 1.0, 1.0);
  relicBatch.addBox(-0.22, 0.34, -0.22, 0.22, 0.56, 0.22, allT(TILE.GOLD_BLOCK), 1.0, 1.0);
  relicBatch.addBox(-0.22, -0.56, -0.22, 0.22, -0.34, 0.22, allT(TILE.GLOWSTONE), 1.0, 1.0);

  const glowBlockBatches = [TILE.EMERALD_BLOCK, TILE.GOLD_BLOCK, TILE.CRYING_OBSIDIAN, TILE.LANTERN_SIDE].map((tile) => {
    const gb = new MeshBatcher();
    gb.addBox(-0.5, 0, -0.5, 0.5, 1.0, 0.5, allT(tile), 1.0, 0.95);
    return gb.upload(gl);
  });

  const plankT = allT(TILE.OAK_PLANKS);
  const boatLogT = [TILE.OAK_LOG_TOP, TILE.OAK_LOG_TOP, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE];
  const boatSailT = allT(TILE.WOOL_WHITE);
  const rowboatBatch = new MeshBatcher();
  rowboatBatch.addBox(-0.70, 0, -0.40, 0.70, 0.22, 0.40, plankT);
  rowboatBatch.addBox(-0.70, 0.22, -0.40, 0.70, 0.46, -0.28, plankT);
  rowboatBatch.addBox(-0.70, 0.22, 0.28, 0.70, 0.46, 0.40, plankT);
  rowboatBatch.addBox(-0.70, 0.22, -0.28, -0.56, 0.46, 0.28, plankT);
  rowboatBatch.addBox(0.56, 0.22, -0.28, 0.70, 0.46, 0.28, plankT);

  const boatBatch = new MeshBatcher();
  boatBatch.addBox(-0.85, 0, -0.5, 0.85, 0.24, 0.5, plankT);
  boatBatch.addBox(-0.85, 0.24, -0.5, 0.85, 0.52, -0.35, plankT);
  boatBatch.addBox(-0.85, 0.24, 0.35, 0.85, 0.52, 0.5, plankT);
  boatBatch.addBox(-0.85, 0.24, -0.35, -0.70, 0.52, 0.35, plankT);
  boatBatch.addBox(0.70, 0.24, -0.35, 0.85, 0.52, 0.35, plankT);
  boatBatch.addBox(-0.08, 0.24, -0.08, 0.08, 2.35, 0.08, boatLogT);
  boatBatch.addBox(-0.04, 0.85, -0.75, 0.08, 2.05, 0.75, boatSailT, 1.0, 0.15);
  boatBatch.addBox(-0.55, 0.24, -0.25, -0.15, 0.64, 0.15, [TILE.CHEST_TOP, TILE.CHEST_TOP, TILE.CHEST_FRONT, TILE.CHEST_SIDE, TILE.CHEST_SIDE, TILE.CHEST_SIDE]);

  const lighthouseBeamBatch = new MeshBatcher();
  lighthouseBeamBatch.addQuad([0.35, 0.25, -0.25], [0.35, -0.25, -0.25], [17.5, -2.0, -3.2], [17.5, 2.0, -3.2], [0, 1, 0], TILE.BEACON_BEAM, [1, 1, 1, 1], [1.0, 1.0, 0.0, 0.0], 3.0);
  lighthouseBeamBatch.addQuad([0.35, 0.25, 0.25], [0.35, -0.25, 0.25], [17.5, -2.0, 3.2], [17.5, 2.0, 3.2], [0, 1, 0], TILE.BEACON_BEAM, [1, 1, 1, 1], [1.0, 1.0, 0.0, 0.0], 3.0);
  lighthouseBeamBatch.addQuad([0.35, 0.0, -0.28], [0.35, 0.0, 0.28], [17.5, 0.0, 3.4], [17.5, 0.0, -3.4], [0, 1, 0], TILE.BEACON_BEAM, [1, 1, 1, 1], [1.0, 1.0, 0.0, 0.0], 3.0);

  const galleonBatch = new MeshBatcher();
  galleonBatch.addBox(-2.2, -0.1, -1.0, 2.2, 0.45, 1.0, plankT);
  galleonBatch.addBox(-2.4, 0.45, -1.15, 2.4, 0.9, -0.95, boatLogT);
  galleonBatch.addBox(-2.4, 0.45, 0.95, 2.4, 0.9, 1.15, boatLogT);
  galleonBatch.addBox(-2.4, 0.45, -0.95, -2.15, 1.35, 0.95, plankT);
  galleonBatch.addBox(-2.35, 0.9, -1.1, -1.1, 1.45, 1.1, plankT);
  galleonBatch.addBox(2.2, 0.45, -0.55, 2.85, 0.95, 0.55, boatLogT);
  galleonBatch.addBox(-0.18, 0.45, -0.18, 0.18, 5.4, 0.18, boatLogT);
  galleonBatch.addBox(-0.45, 4.1, -0.45, 0.45, 4.35, 0.45, plankT);
  galleonBatch.addBox(-0.08, 1.65, -1.65, 0.16, 3.85, 1.65, boatSailT, 1.0, 0.12);
  galleonBatch.addBox(-0.06, 4.55, -0.06, 0.95, 5.25, 0.06, allT(TILE.ROYAL_BANNER), 1.0, 0.15, 0.65);

  const sheepParts = {
    body: makePart(-0.34, 0.38, -0.52, 0.34, 0.96, 0.52, allT(TILE.WOOL_WHITE)),
    head: makePart(-0.22, -0.22, -0.05, 0.22, 0.22, 0.42, [TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.SHEEP_FACE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE]),
    leg: makePart(-0.10, -0.38, -0.10, 0.10, 0.0, 0.10, allT(TILE.SANDSTONE)),
  };

  const pigParts = {
    body: makePart(-0.28, 0.28, -0.42, 0.28, 0.72, 0.42, allT(TILE.PIG_SKIN)),
    head: makePart(-0.22, -0.20, -0.04, 0.22, 0.24, 0.38, [TILE.PIG_SKIN, TILE.PIG_SKIN, TILE.PIG_FACE, TILE.PIG_SKIN, TILE.PIG_SKIN, TILE.PIG_SKIN]),
    leg: makePart(-0.08, -0.28, -0.08, 0.08, 0.0, 0.08, allT(TILE.PIG_SKIN)),
  };

  const fishParts = {
    body: makePart(-0.11, -0.12, -0.22, 0.11, 0.12, 0.22, allT(TILE.FISH_ORANGE)),
    tail: makePart(-0.04, -0.10, -0.22, 0.04, 0.10, 0.0, allT(TILE.FISH_ORANGE)),
  };

  // Glowing Koi Fish for the Hidden Grotto Pool behind Prizes
  const koiParts = {
    body: makePart(-0.14, -0.13, -0.26, 0.14, 0.13, 0.26, [TILE.GOLD_BLOCK, TILE.FISH_ORANGE, TILE.FISH_ORANGE, TILE.FISH_ORANGE, TILE.GOLD_BLOCK, TILE.FISH_ORANGE], 0.9),
    tail: makePart(-0.05, -0.11, -0.25, 0.05, 0.11, 0.0, allT(TILE.GOLD_BLOCK), 0.9),
  };

  const squidParts = {
    head: makePart(-0.22, 0.0, -0.22, 0.22, 0.56, 0.22, allT(TILE.SQUID_SKIN)),
    tentacle: makePart(-0.05, -0.42, -0.05, 0.05, 0.0, 0.05, allT(TILE.SQUID_SKIN)),
  };

  const beeParts = {
    body: makePart(-0.12, -0.10, -0.18, 0.12, 0.12, 0.18, [TILE.BEE_BODY, TILE.BEE_BODY, TILE.BEE_FACE, TILE.BEE_BODY, TILE.BEE_BODY, TILE.BEE_BODY]),
    wing: makePart(0.0, 0.0, -0.08, 0.24, 0.02, 0.08, allT(TILE.CLOUD)),
  };

  const birdParts = {
    body: makePart(-0.14, -0.10, -0.26, 0.14, 0.12, 0.26, allT(TILE.BIRD_BODY)),
    wing: makePart(0.0, -0.02, -0.14, 0.56, 0.03, 0.12, allT(TILE.BIRD_WING)),
  };

  const npcParts = {
    legs: makePart(-0.20, 0.0, -0.12, 0.20, 0.48, 0.12, allT(TILE.DEEPSLATE_BRICKS)),
    body: makePart(-0.24, 0.48, -0.14, 0.24, 1.12, 0.14, allT(TILE.ROYAL_BANNER)),
    head: makePart(-0.20, 0.0, -0.20, 0.20, 0.40, 0.20, [TILE.SANDSTONE, TILE.SANDSTONE, TILE.SHEEP_FACE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE]),
    arm: makePart(-0.08, -0.44, -0.08, 0.08, 0.06, 0.08, allT(TILE.ROYAL_BANNER)),
    lantern: makePart(-0.14, -0.34, -0.14, 0.14, 0.0, 0.14, lanternIsleT, 1.0),
  };

  // Iron Golem (sitting/resting by the beach campfire) & Enderman (guarding Tracks Obsidian Portal)
  const ironGolemParts = {
    leg: makePart(-0.15, 0.0, -0.15, 0.15, 0.72, 0.15, allT(TILE.DEEPSLATE_BRICKS)),
    torso: makePart(-0.46, 0.72, -0.26, 0.46, 1.72, 0.26, [TILE.STONE, TILE.STONE, TILE.IRON_ORE, TILE.MOSSY_COBBLE, TILE.STONE, TILE.MOSSY_COBBLE]),
    head: makePart(-0.22, 0.0, -0.22, 0.22, 0.46, 0.22, [TILE.STONE, TILE.STONE, TILE.IRON_ORE, TILE.STONE, TILE.STONE, TILE.STONE]),
    arm: makePart(-0.12, -1.05, -0.12, 0.12, 0.08, 0.12, allT(TILE.COBBLESTONE)),
  };
  const endermanParts = {
    leg: makePart(-0.07, 0.0, -0.07, 0.07, 1.18, 0.07, allT(TILE.OBSIDIAN)),
    torso: makePart(-0.22, 1.18, -0.14, 0.22, 1.98, 0.14, allT(TILE.OBSIDIAN)),
    head: makePart(-0.22, 0.0, -0.22, 0.22, 0.44, 0.22, [TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.CRYING_OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN], 0.9),
    arm: makePart(-0.06, -1.05, -0.06, 0.06, 0.05, 0.06, allT(TILE.OBSIDIAN)),
    held: makePart(-0.16, -0.16, -0.16, 0.16, 0.16, 0.16, allT(TILE.EMERALD_BLOCK), 0.95),
  };

  // Layered Drifting Voxel Clouds (waterFlag = 5.0 -> coral-pink & gold sunset undersides!)
  const voxelCloudBatch = new MeshBatcher();
  const cloudT = allT(TILE.CLOUD);
  const cloudSpecs: [number, number, number, number, number][] = [
    [-28, 53, 28, 10, 6], [18, 56, 46, 13, 7], [68, 59, 18, 12, 6],
    [114, 54, 42, 11, 6], [156, 57, 74, 14, 7], [-18, 55, 102, 11, 6],
    [44, 58, 132, 12, 6], [108, 53, 126, 10, 6], [76, 61, 86, 15, 7],
  ];
  for (const [cx, cy, cz, cw, cd] of cloudSpecs) {
    voxelCloudBatch.addBox(cx - cw * 0.5, cy, cz - cd * 0.5, cx + cw * 0.5, cy + 1.2, cz + cd * 0.5, cloudT, 0.96, 0.12, 0, 5.0);
    voxelCloudBatch.addBox(cx - cw * 0.3, cy + 1.2, cz - cd * 0.32, cx + cw * 0.3, cy + 2.1, cz + cd * 0.32, cloudT, 1.0, 0.16, 0, 5.0);
  }

  for (const [ix, iz, ir, ih] of [[-34, -26, 8, 9], [192, 22, 9, 11], [182, 168, 7, 8]]) {
    solidBatcher.addBox(ix - ir, 2.0, iz - ir, ix + ir, WATER_LEVEL + 1.2, iz + ir, allT(TILE.SAND), 0.78, 0.0);
    solidBatcher.addBox(ix - ir * 0.65, WATER_LEVEL + 1.2, iz - ir * 0.65, ix + ir * 0.65, WATER_LEVEL + ih * 0.55, iz + ir * 0.65, allT(TILE.STONE), 0.74, 0.0);
    solidBatcher.addBox(ix - ir * 0.35, WATER_LEVEL + ih * 0.55, iz - ir * 0.35, ix + ir * 0.35, WATER_LEVEL + ih, iz + ir * 0.35, allT(TILE.PINE_LEAVES), 0.76, 0.0);
  }

  const far = 520;
  const wy = WATER_LEVEL + 0.86;
  const addSkirt = (x0: number, z0: number, x1: number, z1: number) => {
    solidBatcher.addQuad([x0, 3.0, z0], [x0, 3.0, z1], [x1, 3.0, z1], [x1, 3.0, z0], [0, 1, 0], TILE.SAND, [0.64, 0.64, 0.64, 0.64], [0, 0, 0, 0], 0, false, [0.35, 0.35, 0.65, 0.65]);
    waterBatcher.addQuad([x0, wy, z0], [x0, wy, z1], [x1, wy, z1], [x1, wy, z0], [0, 1, 0], TILE.WATER, [1, 1, 1, 1], [0, 0, 0, 0], 1.0);
  };
  addSkirt(-far, -far, WX + far, 0);
  addSkirt(-far, WZ, WX + far, WZ + far);
  addSkirt(-far, 0, 0, WZ);
  addSkirt(WX, 0, WX + far, WZ);

  return {
    solid: solidBatcher.upload(gl),
    water: waterBatcher.upload(gl),
    clouds: voxelCloudBatch.upload(gl),
    trophy: trophyBatch.upload(gl),
    relic: relicBatch.upload(gl),
    glowBlocks: glowBlockBatches,
    sign: signBatch.upload(gl),
    skyIsleWest: skyIsleWestBatch.upload(gl),
    skyIsleEast: skyIsleEastBatch.upload(gl),
    skyShards: skyShardBatch.upload(gl),
    boat: boatBatch.upload(gl),
    rowboat: rowboatBatch.upload(gl),
    lighthouseBeam: lighthouseBeamBatch.upload(gl),
    galleon: galleonBatch.upload(gl),
    sheepParts,
    pigParts,
    fishParts,
    koiParts,
    squidParts,
    beeParts,
    birdParts,
    npcParts,
    ironGolemParts,
    endermanParts,
  };
}
