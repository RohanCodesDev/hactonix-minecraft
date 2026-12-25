import React from "react";
import { sfx } from "./audio";
import {
  BLOOM_BLUR_FS,
  BLOOM_COMP_FS,
  BLOOM_EXTRACT_FS,
  GLOW_FS,
  GLOW_VS,
  PART_FS,
  PART_VS,
  QUAD_VS,
  RAIN_FS,
  RAIN_VS,
  SHADOW_FS,
  SHADOW_VS,
  SKY_FS,
  SKY_VS,
  WORLD_FS,
  WORLD_VS,
  createProgram,
} from "./shaders";
import { createTextureAtlas, mulberry32 } from "./textures";
import {
  LANDMARKS,
  type CamPresetKey,
  type CustomBlock,
  type EngineActions,
  type EngineState,
  type LandmarkId,
} from "./types";
import { B, WATER_LEVEL, WX, WZ, generateIsland, isSolid } from "./worldGen";
import { type UploadedBatch, buildWorldMeshes } from "./worldMeshes";

function mat4Transform(tx: number, ty: number, tz: number, rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  return new Float32Array([
    cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, 0,
    -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, 0,
    sy * cx, -sx, cy * cx, 0,
    tx, ty, tz, 1,
  ]);
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number) {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4Ortho(l: number, r: number, b: number, t: number, n: number, f: number) {
  const lr = 1 / (l - r), bt = 1 / (b - t), nf = 1 / (n - f);
  return new Float32Array([
    -2 * lr, 0, 0, 0,
    0, -2 * bt, 0, 0,
    0, 0, 2 * nf, 0,
    (l + r) * lr, (t + b) * bt, (f + n) * nf, 1,
  ]);
}

function mat4LookAt(eye: number[], target: number[], up: number[]) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;
  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

function mat4Mul(a: Float32Array, b: Float32Array) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[r] * b[c * 4] +
        a[4 + r] * b[c * 4 + 1] +
        a[8 + r] * b[c * 4 + 2] +
        a[12 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function mat4Invert(m: Float32Array) {
  const inv = new Float32Array(16);
  inv[0] = m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
  inv[4] = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
  inv[8] = m[4]*m[9]*m[15] - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
  inv[12] = -m[4]*m[9]*m[14] + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
  inv[1] = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
  inv[5] = m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
  inv[9] = -m[0]*m[9]*m[15] + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
  inv[13] = m[0]*m[9]*m[14] - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
  inv[2] = m[1]*m[6]*m[15] - m[1]*m[7]*m[14] - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7] - m[13]*m[3]*m[6];
  inv[6] = -m[0]*m[6]*m[15] + m[0]*m[7]*m[14] + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7] + m[12]*m[3]*m[6];
  inv[10] = m[0]*m[5]*m[15] - m[0]*m[7]*m[13] - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7] - m[12]*m[3]*m[5];
  inv[14] = -m[0]*m[5]*m[14] + m[0]*m[6]*m[13] + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6] + m[12]*m[2]*m[5];
  inv[3] = -m[1]*m[6]*m[11] + m[1]*m[7]*m[10] + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7] + m[9]*m[3]*m[6];
  inv[7] = m[0]*m[6]*m[11] - m[0]*m[7]*m[10] - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7] - m[8]*m[3]*m[6];
  inv[11] = -m[0]*m[5]*m[11] + m[0]*m[7]*m[9] + m[4]*m[1]*m[11] - m[4]*m[3]*m[9] - m[8]*m[1]*m[7] + m[8]*m[3]*m[5];
  inv[15] = m[0]*m[5]*m[10] - m[0]*m[6]*m[9] - m[4]*m[1]*m[10] + m[4]*m[2]*m[9] + m[8]*m[1]*m[6] - m[8]*m[2]*m[5];
  let det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
  det = det ? 1.0 / det : 1.0;
  for (let i = 0; i < 16; i++) inv[i] *= det;
  return inv;
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    2 * p1 +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
}

interface BloomTarget {
  fbo: WebGLFramebuffer | null;
  tex: WebGLTexture | null;
  depth: WebGLRenderbuffer | null;
  w: number;
  h: number;
}

function createRenderTarget(gl: WebGLRenderingContext, w: number, h: number, withDepth: boolean, nearest = false): BloomTarget | null {
  const tex = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!tex || !fbo) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

  let depth: WebGLRenderbuffer | null = null;
  if (withDepth) {
    depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
  }

  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (!ok) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    if (depth) gl.deleteRenderbuffer(depth);
    return null;
  }
  return { fbo, tex, depth, w, h };
}

export interface EngineCallbacks {
  onToggleWalk: (next: boolean) => void;
  onToggleAutoOrbit: (next: boolean) => void;
  onNearLandmark: (id: LandmarkId | null) => void;
  onInspectNear: () => void;
  onSelectLandmarkIdx: (idx: number) => void;
  onExitToHero: () => void;
  onWebGLError: () => void;
  onRegisterActions: (actions: EngineActions) => void;
  onQualityChange?: (q: "enhanced" | "balanced") => void;
  onTourProgress?: (active: boolean, progress01: number) => void;
}

export function initMinecraftWorld(
  canvas: HTMLCanvasElement,
  stateRef: React.MutableRefObject<EngineState>,
  tagRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>,
  compassRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>,
  hudMarginRefs: {
    titleBadge: React.MutableRefObject<HTMLDivElement | null>;
    controls: React.MutableRefObject<HTMLDivElement | null>;
    drawerOpen: React.MutableRefObject<boolean>;
  },
  callbacks: EngineCallbacks
): () => void {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 &&
      (window.matchMedia?.("(pointer: coarse)").matches ?? false) &&
      Math.min(window.innerWidth, window.innerHeight) <= 950);
  const glCtx = canvas.getContext(
    "webgl",
    isMobile
      ? { antialias: false, alpha: false, powerPreference: "high-performance" }
      : { antialias: false, alpha: false }
  );
  if (!glCtx) {
    callbacks.onWebGLError();
    return () => {};
  }
  const gl = glCtx;

  const worldProg = createProgram(gl, WORLD_VS, WORLD_FS);
  const skyProg = createProgram(gl, SKY_VS, SKY_FS);
  const partProg = createProgram(gl, PART_VS, PART_FS);
  const glowProg = createProgram(gl, GLOW_VS, GLOW_FS);
  const rainProg = createProgram(gl, RAIN_VS, RAIN_FS);
  const extractProg = createProgram(gl, QUAD_VS, BLOOM_EXTRACT_FS);
  const blurProg = createProgram(gl, QUAD_VS, BLOOM_BLUR_FS);
  const compProg = createProgram(gl, QUAD_VS, BLOOM_COMP_FS);
  const shadowProg = createProgram(gl, SHADOW_VS, SHADOW_FS);

  const atlasCanvas = createTextureAtlas();
  const atlasTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, atlasTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const wd = generateIsland();
  const {
    getB, getSurfaceY, torchPositions, lanternFlickerPositions, campfirePositions,
    portalPositions, flowerPositions, cherryPetalPositions, waterfallPositions,
    waterFireflyPositions, grassFireflyPositions, cyanLightPositions,
  } = wd;
  const meshes = buildWorldMeshes(gl, wd);

  const skyQuad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, skyQuad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const IDENTITY_MAT = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);

  // Animated Land Mobs
  const mobRng = mulberry32(777);
  const landMobs = [
    { kind: "sheep", x: 74.5, z: 90.5, y: 12, yaw: 0.4, phase: 0, walkTime: 1.5, pauseTime: 0 },
    { kind: "sheep", x: 94.5, z: 89.5, y: 12, yaw: 2.1, phase: 1.7, walkTime: 2.2, pauseTime: 0 },
    { kind: "pig", x: 56.5, z: 88.5, y: 12, yaw: -1.1, phase: 0.8, walkTime: 1.8, pauseTime: 0 },
    { kind: "sheep", x: 42.5, z: 82.5, y: 13, yaw: 1.3, phase: 2.9, walkTime: 1.6, pauseTime: 0 },
  ];
  for (const m of landMobs) {
    let sy = getSurfaceY(m.x, m.z);
    const sb = getB(Math.floor(m.x), sy - 1, Math.floor(m.z));
    if (sb !== B.GRASS && sb !== B.MOSS && sb !== B.SAND) {
      outer: for (let r = 1; r <= 8; r++) {
        for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
          const cx = Math.floor(m.x) + dx + 0.5, cz = Math.floor(m.z) + dz + 0.5;
          const cy = getSurfaceY(cx, cz), cb = getB(Math.floor(cx), cy - 1, Math.floor(cz));
          if ((cb === B.GRASS || cb === B.MOSS || cb === B.SAND) && getB(Math.floor(cx), cy, Math.floor(cz)) !== B.WATER) {
            m.x = cx; m.z = cz; sy = cy; break outer;
          }
        }
      }
    }
    m.y = sy;
  }

  function updateLandMobs(dt: number) {
    for (const m of landMobs) {
      if (m.pauseTime > 0) {
        m.pauseTime -= dt;
        if (m.pauseTime <= 0) { m.yaw += (mobRng() - 0.5) * 2.6; m.walkTime = 1.4 + mobRng() * 2.4; }
        continue;
      }
      m.walkTime -= dt;
      if (m.walkTime <= 0) { m.pauseTime = 0.8 + mobRng() * 1.8; continue; }
      const speed = 1.15;
      const nx = m.x + Math.sin(m.yaw) * speed * dt;
      const nz = m.z + Math.cos(m.yaw) * speed * dt;
      const ny = getSurfaceY(nx, nz);
      const curBlock = getB(Math.floor(nx), ny - 1, Math.floor(nz));
      const aboveBlock = getB(Math.floor(nx), ny, Math.floor(nz));
      const valid =
        nx > 26 && nx < 134 && nz > 64 && nz < 110 &&
        (curBlock === B.GRASS || curBlock === B.MOSS || curBlock === B.PODZOL || curBlock === B.SAND || curBlock === B.OAK_PLANKS) &&
        aboveBlock !== B.WATER && Math.abs(ny - m.y) <= 1.05;
      if (valid) {
        m.x = nx; m.z = nz; m.y += (ny - m.y) * Math.min(1, dt * 12); m.phase += dt * 7.5;
      } else {
        m.yaw += 1.4 + mobRng() * 1.4;
        m.pauseTime = 0.25 + mobRng() * 0.45;
      }
    }
  }

  const swimmers = [
    { kind: "fish", cx: 80, cz: 116, r: 3.6, y: 7.4, speed: 0.70, phase: 0.0 },
    { kind: "fish", cx: 79, cz: 119, r: 2.8, y: 7.3, speed: -0.78, phase: 1.4 },
    { kind: "fish", cx: 87, cz: 115, r: 3.8, y: 6.4, speed: -0.68, phase: 1.8 },
    { kind: "fish", cx: 68, cz: 66, r: 2.4, y: 7.0, speed: 0.65, phase: 3.1 },
    { kind: "koi", cx: 81.2, cz: 61.2, r: 1.45, y: 8.35, speed: 0.92, phase: 0.9 },
    { kind: "koi", cx: 81.2, cz: 61.2, r: 1.85, y: 8.28, speed: -0.78, phase: 3.7 },
    { kind: "fish", cx: 95, cz: 117, r: 3.8, y: 6.8, speed: 0.72, phase: 4.2 },
    { kind: "squid", cx: 64, cz: 120, r: 4.2, y: 5.8, speed: 0.28, phase: 0.7 },
    { kind: "squid", cx: 100, cz: 118, r: 3.6, y: 5.6, speed: -0.25, phase: 2.6 },
  ];

  const birds = [
    { cx: 80, cy: 42, cz: 47, rx: 14, rz: 10, speed: 0.55, phase: 0.4 },
    { cx: 77, cy: 40, cz: 49, rx: 11, rz: 9, speed: -0.62, phase: 2.5 },
    { cx: 80, cy: 33, cz: 74, rx: 30, rz: 22, speed: 0.42, phase: 0.0 },
    { cx: 80, cy: 35, cz: 70, rx: 34, rz: 24, speed: 0.38, phase: 0.7 },
    { cx: 56, cy: 25, cz: 78, rx: 16, rz: 13, speed: -0.50, phase: 1.9 },
    { cx: 102, cy: 26, cz: 80, rx: 17, rz: 14, speed: 0.46, phase: 2.8 },
    { cx: 80, cy: 19, cz: 114, rx: 22, rz: 10, speed: 0.56, phase: 3.7 },
    { cx: 48, cy: 29, cz: 58, rx: 14, rz: 11, speed: -0.48, phase: 4.4 },
    { cx: 112, cy: 28, cz: 60, rx: 15, rz: 11, speed: 0.45, phase: 5.1 },
  ];

  const npcs = [
    { x: 47.5, z: 84.5, yaw: 0.55, phase: 0.2 },
    { x: 46.2, z: 57.5, yaw: -0.8, phase: 1.4 },
    { x: 82.0, z: 83.5, yaw: -0.3, phase: 2.5 },
    { x: 103.5, z: 83.5, yaw: -0.9, phase: 3.7 },
    { x: 110.2, z: 96.2, yaw: 0.65, phase: 4.9 },
  ].map((n) => ({ ...n, y: getSurfaceY(n.x, n.z) }));

  let customBlocks: CustomBlock[] = [];
  try {
    const rawB = window.localStorage.getItem("hacktonix_custom_blocks");
    if (rawB) customBlocks = JSON.parse(rawB);
  } catch { /* ignore */ }

  const beeAnchors = flowerPositions.length ? flowerPositions.slice(0, 4) : [[52.5, 13.2, 57.5], [64.5, 13.5, 58.5], [48.5, 14.5, 55.5]];
  const bees = beeAnchors.map((anc, i) => ({ ax: anc[0], ay: anc[1] + 0.55, az: anc[2], phase: i * 2.1, r: 1.4 + i * 0.35 }));

  // Particles, Fireworks + Burst Light Flashes
  const MAX_PARTICLES = isMobile ? 540 : 640;
  interface Particle {
    x: number; y: number; z: number;
    vx: number; vy: number; vz: number;
    life: number; maxLife: number;
    r: number; g: number; b: number; a: number;
    size: number; grav?: number; trail?: boolean; flutter?: boolean; phase?: number;
  }
  interface FireworkRocket {
    x: number; y: number; z: number; vy: number;
    color: [number, number, number]; fuse: number; delay: number; launched: boolean;
  }
  interface FwFlash { x: number; y: number; z: number; r: number; g: number; b: number; life: number; maxLife: number; }
  const particles: Particle[] = [];
  const fireworks: FireworkRocket[] = [];
  const fwFlashes: FwFlash[] = [];
  const partPosArr = new Float32Array(MAX_PARTICLES * 3);
  const partColArr = new Float32Array(MAX_PARTICLES * 4);
  const partSizeArr = new Float32Array(MAX_PARTICLES);
  const partPosBuf = gl.createBuffer();
  const partColBuf = gl.createBuffer();
  const partSizeBuf = gl.createBuffer();
  let partAccum = 0;

  // Lightweight Additive Glow Sprite list (used when qualityLevel === 0 / Balanced-Fast)
  interface GlowNode { x: number; y: number; z: number; r: number; g: number; b: number; size: number; phase: number; minYGate: number; }
  const glowNodes: GlowNode[] = [
    ...torchPositions.map(([x, y, z], i) => ({ x: x + 0.5, y: y + 0.6, z: z + 0.5, r: 1.0, g: 0.72, b: 0.25, size: 15, phase: i * 0.7, minYGate: y })),
    ...lanternFlickerPositions.map(([x, y, z], i) => ({ x: x + 0.5, y: y + 0.4, z: z + 0.5, r: 1.0, g: 0.80, b: 0.32, size: 18, phase: i * 1.1, minYGate: y })),
    ...campfirePositions.map(([x, y, z], i) => ({ x: x + 0.5, y: y + 0.5, z: z + 0.5, r: 1.0, g: 0.58, b: 0.18, size: 22, phase: i * 1.9, minYGate: y })),
    ...portalPositions.map(([x, y, z], i) => ({ x: x + 0.5, y: y + 0.5, z: z + 0.5, r: 0.78, g: 0.34, b: 1.0, size: 24, phase: i * 0.9, minYGate: 0 })),
    ...cyanLightPositions.slice(0, 14).map(([x, y, z], i) => ({ x: x + 0.5, y: y + 0.5, z: z + 0.5, r: 0.22, g: 0.92, b: 0.92, size: 16, phase: i * 1.3, minYGate: 0 })),
    { x: 80.0, y: 18.6, z: 82.0, r: 1.0, g: 0.85, b: 0.30, size: 24, phase: 0.4, minYGate: 0 },
  ];
  const MAX_GLOW = 96;
  const glowPosArr = new Float32Array(MAX_GLOW * 3);
  const glowColArr = new Float32Array(MAX_GLOW * 4);
  const glowSizeArr = new Float32Array(MAX_GLOW);
  const glowPosBuf = gl.createBuffer();
  const glowColBuf = gl.createBuffer();
  const glowSizeBuf = gl.createBuffer();

  function spawnParticle(
    x: number, y: number, z: number,
    vx: number, vy: number, vz: number,
    life: number, r: number, g: number, b: number, a: number, size: number,
    grav = 0, trail = false, flutter = false
  ) {
    if (particles.length >= MAX_PARTICLES) return;
    particles.push({ x, y, z, vx, vy, vz, life, maxLife: life, r, g, b, a, size, grav, trail, flutter, phase: Math.random() * 6.283 });
  }

  function launchFireworks(count = 10) {
    const palette: [number, number, number][] = [
      [1.0, 0.85, 0.25], [0.35, 0.95, 0.45], [0.35, 0.85, 1.0], [0.85, 0.35, 1.0], [1.0, 0.35, 0.45],
    ];
    for (let i = 0; i < count; i++) {
      fireworks.push({
        x: 68 + Math.random() * 24,
        y: 38.0,
        z: 45.0 + Math.random() * 7,
        vy: 12.5 + Math.random() * 4.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        fuse: 0.72 + Math.random() * 0.35,
        delay: i * 0.46,
        launched: false,
      });
    }
  }

  function updateParticles(dt: number, t: number, atm: { nightT: number; sunsetT: number; duskProgress: number }) {
    const st = stateRef.current;
    partAccum += dt;
    while (partAccum >= 0.045) {
      partAccum -= 0.045;
      // Warm embers rising above campfires & torches (torches ignite sequentially up hillside at dusk!)
      for (const [cx, cy, cz] of campfirePositions) {
        spawnParticle(cx + 0.35 + Math.random() * 0.3, cy + 0.35, cz + 0.35 + Math.random() * 0.3, (Math.random() - 0.5) * 0.25, 0.9 + Math.random() * 0.7, (Math.random() - 0.5) * 0.25, 0.9 + Math.random() * 0.6, 1.0, 0.55 + Math.random() * 0.35, 0.1, 0.95, 14);
        if (Math.random() < 0.7) {
          spawnParticle(cx + 0.3 + Math.random() * 0.4, cy + 0.5, cz + 0.3 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, 0.7 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, 2.2 + Math.random(), 0.45, 0.45, 0.48, 0.62, 22);
        }
      }
      for (const [tx, ty, tz] of torchPositions) {
        const elevGate = Math.max(0, Math.min(0.8, (ty - 9.0) / 26.0));
        if (atm.duskProgress >= elevGate && Math.random() < 0.38) {
          spawnParticle(tx + 0.45 + Math.random() * 0.1, ty + 0.68, tz + 0.45 + Math.random() * 0.1, (Math.random() - 0.5) * 0.12, 0.65, (Math.random() - 0.5) * 0.12, 0.65, 1.0, 0.68, 0.18, 0.9, 10);
        }
      }
      for (const [px, py, pz] of portalPositions) {
        if (Math.random() < 0.28) {
          spawnParticle(px + Math.random(), py + Math.random(), pz + 0.2 + Math.random() * 0.6, (Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.45, 1.1, 0.80, 0.32, 1.0, 0.94, 13);
        }
      }
      for (const [wx, wy, wz] of waterfallPositions) {
        if (Math.random() < 0.52) {
          spawnParticle(wx + (Math.random() - 0.5) * 0.8, wy + Math.random() * 0.5, wz + (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.65, 0.65 + Math.random() * 0.7, 0.4 + Math.random() * 0.5, 1.25, 0.88, 0.96, 1.0, 0.56, 26);
        }
      }
      for (const [mx, my, mz] of [[109.5, 9.5, 56.5], [110.5, 9.6, 57.6], [109.8, 9.7, 58.8]]) {
        if (Math.random() < 0.62) {
          const isN = atm.nightT > 0.35;
          spawnParticle(mx + (Math.random() - 0.5) * 1.1, my + Math.random() * 0.6, mz + (Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 0.55, 1.05 + Math.random() * 0.85, (Math.random() - 0.5) * 0.55, 1.7 + Math.random() * 0.5, isN ? 0.62 : 0.94, isN ? 0.94 : 0.98, 1.0, isN ? 0.74 : 0.68, 30);
        }
      }
      // Tracks biome pink petals
      for (const [px, py, pz] of cherryPetalPositions) {
        if (Math.random() < 0.16) {
          spawnParticle(px + (Math.random() - 0.5) * 4.5, py + Math.random() * 1.4, pz + (Math.random() - 0.5) * 4.5, 0.24 + (Math.random() - 0.5) * 0.25, -0.38 - Math.random() * 0.22, 0.15 + (Math.random() - 0.5) * 0.25, 3.2 + Math.random() * 1.4, 1.0, 0.68 + Math.random() * 0.14, 0.84 + Math.random() * 0.10, 0.88, 12);
        }
      }
      // Rain splash drops & water ripples
      if (st.weatherMode === "rain" && Math.random() < 0.65) {
        spawnParticle(42 + Math.random() * 76, 8.95, 56 + Math.random() * 68, 0, 0.45, 0, 0.45, 0.86, 0.95, 1.0, 0.72, 14);
      }
      // Golden Fireflies waking smoothly as dusk/stars appear (over Grass Meadows & Shoreline!)
      const fireflyAmt = Math.max(atm.nightT, atm.sunsetT * 0.65);
      if (fireflyAmt > 0.12 && Math.random() < 0.28 * fireflyAmt) {
        for (const [fx, fy, fz] of [...waterFireflyPositions, ...grassFireflyPositions]) {
          if (Math.random() < 0.22) {
            spawnParticle(fx + (Math.random() - 0.5) * 2.6, fy + Math.random() * 1.3, fz + (Math.random() - 0.5) * 2.6, (Math.random() - 0.5) * 0.36, 0.15 + (Math.random() - 0.5) * 0.24, (Math.random() - 0.5) * 0.36, 1.9 + Math.random() * 1.2, 1.0, 0.92, 0.38, 0.92 * fireflyAmt, 12);
          }
        }
      }
      if (atm.nightT > 0.55 && Math.random() < 0.14) {
        spawnParticle(62 + Math.random() * 36, 11 + Math.random() * 2, 92 + Math.random() * 20, (Math.random() - 0.5) * 0.28, 0.95 + Math.random() * 0.55, -0.32 + (Math.random() - 0.5) * 0.22, 8.5 + Math.random() * 3.5, 1.0, 0.66 + Math.random() * 0.18, 0.22, 0.96, 24);
      }
      for (const [sx, sy, sz, col] of [[58.0, 42.2, 46.2, [0.35, 0.98, 0.62]], [102.0, 42.5, 46.2, [0.78, 0.42, 1.0]], [80.0, 42.8, 46.2, [1.0, 0.90, 0.52]]] as [number, number, number, [number, number, number]][]) {
        if (Math.random() < 0.24) {
          spawnParticle(sx + (Math.random() - 0.5) * (sx === 80 ? 14 : 3.4), sy + (Math.random() - 0.5) * 1.6, sz + (Math.random() - 0.5) * 2.0, (Math.random() - 0.5) * 0.25, 0.18 + Math.random() * 0.25, (Math.random() - 0.5) * 0.25, 1.9 + Math.random(), col[0], col[1], col[2], 0.85, 11);
        }
      }
    }

    // Firework Rockets + Point-Light Flash + Trailing Sparks
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const fw = fireworks[i];
      if (fw.delay > 0) { fw.delay -= dt; continue; }
      if (!fw.launched) { fw.launched = true; sfx.fireworkLaunch(); }
      fw.y += fw.vy * dt;
      fw.fuse -= dt;
      spawnParticle(fw.x, fw.y, fw.z, (Math.random() - 0.5) * 0.4, -1.2, (Math.random() - 0.5) * 0.4, 0.35, 1.0, 0.9, 0.5, 0.95, 12);
      if (fw.fuse <= 0) {
        sfx.fireworkBurst();
        fwFlashes.push({ x: fw.x, y: fw.y, z: fw.z, r: fw.color[0] * 1.6, g: fw.color[1] * 1.6, b: fw.color[2] * 1.6, life: 0.72, maxLife: 0.72 });
        if (fwFlashes.length > 3) fwFlashes.shift();
        for (let s = 0; s < 42; s++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = 3.2 + Math.random() * 4.6;
          spawnParticle(fw.x, fw.y, fw.z, Math.sin(phi) * Math.cos(theta) * spd, Math.cos(phi) * spd, Math.sin(phi) * Math.sin(theta) * spd, 1.25 + Math.random() * 0.45, fw.color[0], fw.color[1], fw.color[2], 1.0, 18, 4.2, true);
        }
        fireworks.splice(i, 1);
      }
    }

    for (let i = fwFlashes.length - 1; i >= 0; i--) {
      fwFlashes[i].life -= dt;
      if (fwFlashes[i].life <= 0) fwFlashes.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      if (p.grav) p.vy -= p.grav * dt;
      if (p.flutter) {
        const ph = p.phase ?? 0;
        p.x += (p.vx + Math.sin(t * 5.2 + ph) * 1.15) * dt;
        p.y += (p.vy + Math.cos(t * 4.1 + ph) * 0.42) * dt;
        p.z += (p.vz + Math.cos(t * 4.8 + ph) * 0.85) * dt;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }
      if (p.trail && Math.random() < 0.25 && particles.length < MAX_PARTICLES - 2) {
        spawnParticle(p.x, p.y, p.z, 0, -0.3, 0, 0.28, p.r, p.g, p.b, 0.6, p.size * 0.48, 0, false);
      }
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const fade = Math.max(0, p.life / p.maxLife);
      partPosArr[i * 3] = p.x;
      partPosArr[i * 3 + 1] = p.y;
      partPosArr[i * 3 + 2] = p.z;
      partColArr[i * 4] = p.r;
      partColArr[i * 4 + 1] = p.g;
      partColArr[i * 4 + 2] = p.b;
      partColArr[i * 4 + 3] = p.a * fade;
      partSizeArr[i] = p.size * (0.7 + 0.3 * fade);
    }
  }

  const RAIN_COUNT = isMobile ? 360 : 480;
  const rainDrops = Array.from({ length: RAIN_COUNT }, () => ({
    ox: (Math.random() - 0.5) * 38,
    oy: Math.random() * 26,
    oz: (Math.random() - 0.5) * 38,
    spd: 17 + Math.random() * 7,
  }));
  const rainVerts = new Float32Array(RAIN_COUNT * 6);
  const rainBuf = gl.createBuffer();

  const camPresets: Record<CamPresetKey, { yaw: number; pitch: number; dist: number; target: [number, number, number] }> = {
    overview: { yaw: 0.05, pitch: 0.30, dist: 106, target: [80.0, 22.8, 78.0] },
    sign: { yaw: 0.04, pitch: 0.11, dist: 54, target: [80.0, 41.8, 46.0] },
    cove: { yaw: 0.32, pitch: 0.30, dist: 28, target: [80.0, 10.5, 114.0] },
    cave: { yaw: 0.72, pitch: 0.28, dist: 24, target: [112.0, 12.0, 95.0] },
    tower: { yaw: 2.35, pitch: 0.28, dist: 25, target: [44.0, 25.5, 57.0] },
    portal: { yaw: -2.20, pitch: 0.30, dist: 22, target: [45.5, 13.5, 82.5] },
    farm: { yaw: 0.65, pitch: 0.34, dist: 24, target: [101.5, 13.5, 82.5] },
    camp: { yaw: 0.42, pitch: 0.32, dist: 24, target: [80.0, 13.5, 82.5] },
  };

  const cam = { ...camPresets.sign, target: [...camPresets.sign.target] as [number, number, number] };
  const camGoal = { ...camPresets.overview, target: [...camPresets.overview.target] as [number, number, number] };
  let rainBlend = 0;
  let goldenMistBlend = 0;
  let cycleAngle = 0.85;
  let tourTime = 0;
  let lastTourPct = -1;
  let manualCamTimer = 0;
  let orbitPauseTimer = 0;

  const player = { x: 79.5, y: 10.1, z: 122.0, vy: 0, yaw: 2.86, pitch: 0.14, onGround: false };
  const playerGoal = { yaw: 2.86, pitch: 0.14 };
  let walkBobPhase = 0;
  let hasHoverPos = false;
  let hoverEdgeTurn = 0;

  function resetPlayerForWalk() {
    player.x = 79.5;
    player.z = 122.0;
    player.y = getSurfaceY(player.x, player.z) + 0.1;
    player.vy = 0;
    player.yaw = 2.86;
    player.pitch = 0.14;
    playerGoal.yaw = 2.86;
    playerGoal.pitch = 0.14;
    walkBobPhase = 0;
    hasHoverPos = false;
    hoverEdgeTurn = 0;
  }

  function placeGlowBlock() {
    const px = Math.floor(player.x + Math.sin(player.yaw) * 2.2) + 0.5;
    const pz = Math.floor(player.z + Math.cos(player.yaw) * 2.2) + 0.5;
    const py = getSurfaceY(px, pz);
    const kind = customBlocks.length % 4;
    customBlocks.push({ x: px, y: py, z: pz, kind });
    if (customBlocks.length > 24) customBlocks.shift();
    try { window.localStorage.setItem("hacktonix_custom_blocks", JSON.stringify(customBlocks)); } catch { /* ignore */ }
    sfx.blockPlace();
  }

  function applyPreset(name: CamPresetKey) {
    if (tourTime > 0) {
      tourTime = 0;
      lastTourPct = -1;
      callbacks.onTourProgress?.(false, 0);
    }
    const p = camPresets[name];
    camGoal.yaw = p.yaw;
    camGoal.pitch = p.pitch;
    camGoal.dist = p.dist;
    camGoal.target = [...p.target] as [number, number, number];
  }

  const keys = new Set<string>();
  callbacks.onRegisterActions({
    enterWorld: () => {
      if (tourTime > 0) { tourTime = 0; lastTourPct = -1; callbacks.onTourProgress?.(false, 0); }
      const s = camPresets.sign;
      cam.yaw = s.yaw; cam.pitch = s.pitch; cam.dist = s.dist;
      cam.target = [...s.target] as [number, number, number];
      applyPreset("overview");
    },
    returnToHero: () => {
      if (tourTime > 0) { tourTime = 0; lastTourPct = -1; callbacks.onTourProgress?.(false, 0); }
      const s = camPresets.sign;
      cam.yaw = s.yaw; cam.pitch = s.pitch; cam.dist = s.dist;
      cam.target = [...s.target] as [number, number, number];
      applyPreset("overview");
    },
    applyPreset,
    resetPlayerForWalk,
    exitWalkSmooth: () => {
      tourTime = 0;
      const s = camPresets.overview;
      cam.yaw = player.yaw + Math.PI;
      cam.pitch = 0.22;
      cam.dist = 36;
      cam.target = [player.x, player.y + 4, player.z];
      camGoal.yaw = s.yaw;
      camGoal.pitch = s.pitch;
      camGoal.dist = s.dist;
      camGoal.target = [...s.target] as [number, number, number];
    },
    setVirtualKey: (code, pressed) => { if (pressed) keys.add(code); else keys.delete(code); },
    launchFireworks,
    startTour: () => { tourTime = 18.0; lastTourPct = 0; callbacks.onTourProgress?.(true, 0); },
    stopTour: () => { tourTime = 0; lastTourPct = -1; callbacks.onTourProgress?.(false, 0); applyPreset("overview"); },
    clearCustomBlocks: () => {
      customBlocks.length = 0;
      try { window.localStorage.removeItem("hacktonix_custom_blocks"); } catch { /* ignore */ }
    },
    placeGlowBlock,
  });

  const onKeyDown = (e: KeyboardEvent) => {
    sfx.unlock();
    const st = stateRef.current;
    if (e.code === "Escape" && st.siteMode === "world") { callbacks.onExitToHero(); return; }
    if (st.siteMode !== "world") return;
    const activeTag = document.activeElement?.tagName;
    if (activeTag === "INPUT" || activeTag === "SELECT" || activeTag === "TEXTAREA") return;
    if (e.code === "KeyF") {
      tourTime = 0;
      const nextWalk = !st.walkMode;
      if (nextWalk) resetPlayerForWalk();
      else {
        const s = camPresets.overview;
        cam.yaw = player.yaw + Math.PI; cam.pitch = 0.22; cam.dist = 36;
        cam.target = [player.x, player.y + 4, player.z];
        camGoal.yaw = s.yaw; camGoal.pitch = s.pitch; camGoal.dist = s.dist;
        camGoal.target = [...s.target] as [number, number, number];
      }
      callbacks.onToggleWalk(nextWalk);
      e.preventDefault();
    } else if (e.code === "KeyE" && st.walkMode) {
      callbacks.onInspectNear(); e.preventDefault();
    } else if (e.code === "KeyB" && st.walkMode) {
      placeGlowBlock(); e.preventDefault();
    } else if (e.code === "Space" && !st.walkMode) {
      callbacks.onToggleAutoOrbit(!st.autoOrbit); e.preventDefault();
    } else if (/^Digit[1-5]$/.test(e.code)) {
      tourTime = 0; callbacks.onSelectLandmarkIdx(Number(e.code.slice(5)) - 1); e.preventDefault();
    } else {
      if (e.code === "Space") e.preventDefault();
      keys.add(e.code);
    }
  };
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  let dragMode: "look" | "pan" | "orbit" | null = null;
  let lastMX = 0, lastMY = 0;
  let landscapeLockTried = false;
  const isAutoRotatedPortrait = () =>
    (window.matchMedia?.("(pointer: coarse) and (orientation: portrait) and (max-width: 900px)").matches ?? false) ||
    (isMobile && window.innerHeight > window.innerWidth && window.innerWidth <= 900);
  const tryLockLandscape = () => {
    if (!isMobile || landscapeLockTried) return;
    landscapeLockTried = true;
    const orient = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> } | undefined;
    orient?.lock?.("landscape")?.catch(() => {});
  };
  const mapInputDelta = (rawDx: number, rawDy: number): [number, number] =>
    isAutoRotatedPortrait() ? [rawDy, -rawDx] : [rawDx, rawDy];

  const onContextMenu = (e: MouseEvent) => e.preventDefault();
  const onMouseDown = (e: MouseEvent) => {
    sfx.unlock();
    tryLockLandscape();
    tourTime = 0;
    manualCamTimer = 0.65;
    orbitPauseTimer = 1.25;
    dragMode = stateRef.current.walkMode ? "look" : e.button === 2 || e.shiftKey ? "pan" : "orbit";
    lastMX = e.clientX; lastMY = e.clientY; hasHoverPos = true;
  };
  const onMouseUp = () => { dragMode = null; };
  const onMouseLeave = () => { hasHoverPos = false; hoverEdgeTurn = 0; };
  const onMouseMove = (e: MouseEvent) => {
    const st = stateRef.current;
    if (st.walkMode && st.siteMode === "world") {
      const targetEl = e.target as HTMLElement | null;
      const overPanel = !!targetEl?.closest?.(".mc-panel, .hotbar, .settings-drawer, .info-drawer, .modal-card, .proximity-toast, .touch-dpad");
      if (overPanel && !dragMode) { hasHoverPos = false; hoverEdgeTurn = 0; return; }
      if (!hasHoverPos) { lastMX = e.clientX; lastMY = e.clientY; hasHoverPos = true; return; }
      const [dx, dy] = mapInputDelta(e.clientX - lastMX, e.clientY - lastMY);
      lastMX = e.clientX; lastMY = e.clientY;
      if (Math.abs(dx) < 80 && Math.abs(dy) < 80) {
        const sens = Math.max(0.4, Math.min(2.4, st.lookSens || 1.0));
        playerGoal.yaw -= dx * 0.0045 * sens;
        playerGoal.pitch = Math.max(-1.35, Math.min(1.35, playerGoal.pitch - dy * 0.0040 * sens));
      }
      const edgeW = 42;
      const localX = isAutoRotatedPortrait() ? e.clientY : e.clientX;
      if (localX < edgeW) hoverEdgeTurn = (1 - localX / edgeW) * 1.45;
      else if (localX > cachedHud.vw - edgeW) hoverEdgeTurn = -((localX - (cachedHud.vw - edgeW)) / edgeW) * 1.45;
      else hoverEdgeTurn = 0;
      return;
    }
    hasHoverPos = false; hoverEdgeTurn = 0;
    if (!dragMode) return;
    manualCamTimer = 0.65;
    orbitPauseTimer = 1.25;
    const [mDx, mDy] = mapInputDelta(e.clientX - lastMX, e.clientY - lastMY);
    const dx = Math.max(-80, Math.min(80, mDx));
    const dy = Math.max(-80, Math.min(80, mDy));
    lastMX = e.clientX; lastMY = e.clientY;
    if (dragMode === "orbit") {
      camGoal.yaw -= dx * 0.0068;
      camGoal.pitch = Math.max(-0.5, Math.min(1.42, camGoal.pitch + dy * 0.0068));
    } else {
      const panScale = camGoal.dist * 0.0018;
      const rx = Math.cos(camGoal.yaw), rz = -Math.sin(camGoal.yaw);
      camGoal.target[0] -= (rx * dx + Math.sin(camGoal.yaw) * dy) * panScale;
      camGoal.target[2] -= (rz * dx + Math.cos(camGoal.yaw) * dy) * panScale;
    }
  };
  const onWheel = (e: WheelEvent) => {
    tourTime = 0;
    if (!stateRef.current.walkMode) {
      manualCamTimer = 0.75;
      orbitPauseTimer = 1.1;
      const scale = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 320 : 1;
      const dy = Math.max(-140, Math.min(140, e.deltaY * scale));
      camGoal.dist = Math.max(5, Math.min(125, camGoal.dist * Math.exp(dy * 0.0011)));
    }
    e.preventDefault();
  };
  let lastTouchDist = 0;
  const onTouchStart = (e: TouchEvent) => {
    sfx.unlock();
    tryLockLandscape();
    tourTime = 0;
    manualCamTimer = 0.65;
    orbitPauseTimer = 1.25;
    if (e.touches.length === 1) {
      dragMode = stateRef.current.walkMode ? "look" : "orbit";
      lastMX = e.touches[0].clientX; lastMY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      dragMode = null;
      lastTouchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    }
  };
  const onTouchMove = (e: TouchEvent) => {
    manualCamTimer = 0.65;
    orbitPauseTimer = 1.25;
    if (e.touches.length === 1 && dragMode) {
      const [dx, dy] = mapInputDelta(e.touches[0].clientX - lastMX, e.touches[0].clientY - lastMY);
      lastMX = e.touches[0].clientX; lastMY = e.touches[0].clientY;
      if (stateRef.current.walkMode) {
        const sens = Math.max(0.4, Math.min(2.4, stateRef.current.lookSens || 1.0));
        playerGoal.yaw -= dx * 0.006 * sens;
        playerGoal.pitch = Math.max(-1.35, Math.min(1.35, playerGoal.pitch - dy * 0.006 * sens));
      } else {
        camGoal.yaw -= dx * 0.0075;
        camGoal.pitch = Math.max(-0.5, Math.min(1.42, camGoal.pitch + dy * 0.0075));
      }
    } else if (e.touches.length === 2 && !stateRef.current.walkMode) {
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      camGoal.dist = Math.max(5, Math.min(115, camGoal.dist * (lastTouchDist / Math.max(1, d))));
      lastTouchDist = d;
    }
  };
  canvas.addEventListener("contextmenu", onContextMenu);
  canvas.addEventListener("mousedown", onMouseDown);
  canvas.addEventListener("mouseleave", onMouseLeave);
  window.addEventListener("mouseup", onMouseUp);
  window.addEventListener("mousemove", onMouseMove);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("touchstart", onTouchStart, { passive: true });
  canvas.addEventListener("touchmove", onTouchMove, { passive: true });

  function collidesAt(px: number, py: number, pz: number) {
    const r = 0.28;
    for (const dx of [-r, r]) for (const dz of [-r, r]) for (const dy of [0.1, 0.9, 1.65]) {
      if (isSolid(getB(Math.floor(px + dx), Math.floor(py + dy), Math.floor(pz + dz)))) return true;
    }
    return false;
  }

  const getUnderSurface = (): "grass" | "sand" | "wood" | "stone" => {
    const under = getB(Math.floor(player.x), Math.floor(player.y - 0.35), Math.floor(player.z));
    return under === B.SAND || under === B.SANDSTONE ? "sand"
      : under === B.OAK_PLANKS || under === B.OAK_LOG ? "wood"
      : under === B.STONE || under === B.COBBLESTONE || under === B.STONE_BRICKS || under === B.DEEPSLATE_BRICKS ? "stone"
      : "grass";
  };

  let wasInWater = false;
  let stepAccum = 0;
  function updatePlayer(dt: number) {
    if (hoverEdgeTurn !== 0) playerGoal.yaw += hoverEdgeTurn * dt;
    const lookK = 1 - Math.exp(-26 * dt);
    player.yaw += (playerGoal.yaw - player.yaw) * lookK;
    player.pitch += (playerGoal.pitch - player.pitch) * lookK;
    const inWater = getB(Math.floor(player.x), Math.floor(player.y + 0.5), Math.floor(player.z)) === B.WATER;
    if (inWater && !wasInWater) sfx.splash();
    wasInWater = inWater;
    const prevOnGround = player.onGround;
    const prevVy = player.vy;
    const moveSpeed = inWater ? 3.2 : 5.2;
    let mx = 0, mz = 0;
    const fx = Math.sin(player.yaw), fz = Math.cos(player.yaw);
    const rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
    if (keys.has("KeyW") || keys.has("ArrowUp")) { mx += fx; mz += fz; }
    if (keys.has("KeyS") || keys.has("ArrowDown")) { mx -= fx; mz -= fz; }
    if (keys.has("KeyD") || keys.has("ArrowRight")) { mx -= rx; mz -= rz; }
    if (keys.has("KeyA") || keys.has("ArrowLeft")) { mx += rx; mz += rz; }

    const mLen = Math.hypot(mx, mz);
    if (mLen > 0.001) {
      mx = (mx / mLen) * moveSpeed * dt;
      mz = (mz / mLen) * moveSpeed * dt;
      if (!collidesAt(player.x + mx, player.y, player.z)) player.x += mx;
      else if (player.onGround && !collidesAt(player.x + mx, player.y + 1.05, player.z)) { player.x += mx; player.y += 1.02; }
      if (!collidesAt(player.x, player.y, player.z + mz)) player.z += mz;
      else if (player.onGround && !collidesAt(player.x, player.y + 1.05, player.z + mz)) { player.z += mz; player.y += 1.02; }
    }
    player.x = Math.max(2, Math.min(WX - 2, player.x));
    player.z = Math.max(2, Math.min(WZ - 2, player.z));

    if (inWater) {
      player.vy += (keys.has("Space") ? 14.0 : -3.5) * dt;
      player.vy *= Math.exp(-5.0 * dt);
    } else {
      if (keys.has("Space") && player.onGround) { player.vy = 7.4; player.onGround = false; }
      player.vy -= 21.0 * dt;
    }

    const nextY = player.y + player.vy * dt;
    if (player.vy <= 0 && collidesAt(player.x, nextY, player.z)) { player.vy = 0; player.onGround = true; }
    else if (player.vy > 0 && collidesAt(player.x, nextY, player.z)) { player.vy = 0; }
    else { player.y = Math.max(1.5, nextY); player.onGround = false; }

    if (!prevOnGround && player.onGround && !inWater && prevVy < -3.5) {
      sfx.land(getUnderSurface(), Math.min(1, -prevVy / 13));
    }

    if (mLen > 0.001 && player.onGround && !inWater) {
      walkBobPhase += dt * 10.5;
      stepAccum += moveSpeed * dt;
      if (stepAccum >= 1.75) {
        stepAccum = 0;
        sfx.step(getUnderSurface());
      }
    } else {
      stepAccum = 0.9;
    }
  }

  function getAtmosphere(dt: number) {
    const st = stateRef.current;
    rainBlend += ((st.weatherMode === "rain" ? 1 : 0) - rainBlend) * Math.min(1, dt * 3.0);
    goldenMistBlend = 0;

    let sunElev = 0.72;
    let sunX = 0.65, sunZ = -0.55;
    if (st.timeMode === "day") {
      sunElev = 0.72;
    } else if (st.timeMode === "sunset") {
      // Low 14-degree sun behind the lighthouse/western ridge for golden-hour shadows & horizon anchor
      sunElev = 0.24; sunX = -0.72; sunZ = -0.65;
    } else if (st.timeMode === "night") {
      sunElev = -0.55;
    } else if (st.timeMode === "cycle") {
      cycleAngle += dt * 0.18;
      sunElev = Math.sin(cycleAngle);
      sunX = Math.cos(cycleAngle) * 0.78;
    }

    const sunDir = [sunX, sunElev, sunZ];
    const dayT = Math.max(0, Math.min(1, (sunElev + 0.15) / 0.75));
    const sunsetT = Math.max(0, 1.0 - Math.abs(sunElev - 0.22) * 3.2);
    const nightT = Math.max(0, Math.min(1, (-sunElev + 0.05) / 0.45));
    // Sequential hillside torch ignition progress during dusk (0..1)
    const duskProgress =
      st.timeMode === "day" ? 0.15
      : st.timeMode === "sunset" || st.timeMode === "night" ? 1.0
      : Math.max(0, Math.min(1, (0.34 - sunElev) / 0.48));
    const lerp3 = (a: number[], b: number[], k: number) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

    // Deep indigo-violet night ambient vs airy pastel-cyan (#cde6f5) Day horizon & fog
    let skyTop = lerp3([0.04, 0.07, 0.19], [0.24, 0.62, 0.95], dayT);
    let skyHorizon = lerp3([0.09, 0.15, 0.31], [0.804, 0.902, 0.961], dayT);
    let fogColor = [...skyHorizon];
    let sunColor = lerp3([0.24, 0.30, 0.50], [1.12, 1.05, 0.93], dayT);
    let ambient = lerp3([0.18, 0.21, 0.36], [0.36, 0.48, 0.64], dayT);

    if (sunsetT > 0.01) {
      // Sunset targets: #2b244d top, #ffb35c gold horizon, #e69367 peach-amber fog, #ff8c42 warm sun, #2d1e3e/#ff9e7d ambient
      skyTop = lerp3(skyTop, [0.169, 0.141, 0.302], sunsetT * 0.94);
      skyHorizon = lerp3(skyHorizon, [1.000, 0.702, 0.361], sunsetT * 0.96);
      fogColor = lerp3(fogColor, [0.902, 0.576, 0.404], sunsetT * 0.94);
      sunColor = lerp3(sunColor, [1.32, 0.72, 0.34], sunsetT);
      ambient = lerp3(ambient, [0.44, 0.28, 0.36], sunsetT * 0.86);
    }
    if (rainBlend > 0.01) {
      skyTop = lerp3(skyTop, [0.22, 0.26, 0.34], rainBlend * 0.78);
      skyHorizon = lerp3(skyHorizon, [0.36, 0.42, 0.50], rainBlend * 0.82);
      fogColor = lerp3(fogColor, [0.36, 0.42, 0.50], rainBlend * 0.82);
      sunColor = lerp3(sunColor, [0.32, 0.36, 0.44], rainBlend * 0.72);
      ambient = lerp3(ambient, [0.28, 0.32, 0.40], rainBlend * 0.55);
    }

    return { sunDir, skyTop, skyHorizon, fogColor, sunColor, ambient, nightT, sunsetT, dayT, duskProgress };
  }

  const getAttr = (p: WebGLProgram, n: string) => gl.getAttribLocation(p, n);
  const getUnif = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);

  const locWorld = {
    aPos: getAttr(worldProg, "aPos"), aNorm: getAttr(worldProg, "aNorm"), aUV: getAttr(worldProg, "aUV"),
    aShade: getAttr(worldProg, "aShade"), aBlockLight: getAttr(worldProg, "aBlockLight"),
    aWaterFlag: getAttr(worldProg, "aWaterFlag"), aWindFlag: getAttr(worldProg, "aWindFlag"),
    uProj: getUnif(worldProg, "uProj"), uView: getUnif(worldProg, "uView"), uModel: getUnif(worldProg, "uModel"),
    uLightProjView: getUnif(worldProg, "uLightProjView"), uShadowMap: getUnif(worldProg, "uShadowMap"),
    uShadowOn: getUnif(worldProg, "uShadowOn"), uShadowTexel: getUnif(worldProg, "uShadowTexel"),
    uOffset: getUnif(worldProg, "uOffset"), uTime: getUnif(worldProg, "uTime"), uAtlas: getUnif(worldProg, "uAtlas"),
    uSunDir: getUnif(worldProg, "uSunDir"), uSunColor: getUnif(worldProg, "uSunColor"), uAmbientColor: getUnif(worldProg, "uAmbientColor"),
    uFogColor: getUnif(worldProg, "uFogColor"), uSkyTop: getUnif(worldProg, "uSkyTop"), uCamPos: getUnif(worldProg, "uCamPos"),
    uRainAmount: getUnif(worldProg, "uRainAmount"), uUnderwater: getUnif(worldProg, "uUnderwater"),
    uQuality: getUnif(worldProg, "uQuality"), uMistFocus: getUnif(worldProg, "uMistFocus"),
    uNightAmount: getUnif(worldProg, "uNightAmount"), uSunsetAmount: getUnif(worldProg, "uSunsetAmount"),
    uDuskProgress: getUnif(worldProg, "uDuskProgress"), uGoldenMist: getUnif(worldProg, "uGoldenMist"),
    uPlayerLightPos: getUnif(worldProg, "uPlayerLightPos"), uPlayerLightOn: getUnif(worldProg, "uPlayerLightOn"),
    uFwPos0: getUnif(worldProg, "uFwPos0"), uFwCol0: getUnif(worldProg, "uFwCol0"),
    uFwPos1: getUnif(worldProg, "uFwPos1"), uFwCol1: getUnif(worldProg, "uFwCol1"),
    uFwPos2: getUnif(worldProg, "uFwPos2"), uFwCol2: getUnif(worldProg, "uFwCol2"),
  };

  const locSky = {
    aPos: getAttr(skyProg, "aPos"), uInvProjView: getUnif(skyProg, "uInvProjView"), uCamPos: getUnif(skyProg, "uCamPos"),
    uSkyTop: getUnif(skyProg, "uSkyTop"), uSkyHorizon: getUnif(skyProg, "uSkyHorizon"), uSunDir: getUnif(skyProg, "uSunDir"),
    uNightAmount: getUnif(skyProg, "uNightAmount"), uSunsetAmount: getUnif(skyProg, "uSunsetAmount"),
    uRainAmount: getUnif(skyProg, "uRainAmount"), uUnderwater: getUnif(skyProg, "uUnderwater"),
    uQuality: getUnif(skyProg, "uQuality"), uTime: getUnif(skyProg, "uTime"), uMistFocus: getUnif(skyProg, "uMistFocus"),
  };

  const locPart = {
    aPos: getAttr(partProg, "aPos"), aColor: getAttr(partProg, "aColor"), aSize: getAttr(partProg, "aSize"),
    uProj: getUnif(partProg, "uProj"), uView: getUnif(partProg, "uView"), uPixelRatio: getUnif(partProg, "uPixelRatio"),
  };
  const locGlow = {
    aPos: getAttr(glowProg, "aPos"), aColor: getAttr(glowProg, "aColor"), aSize: getAttr(glowProg, "aSize"),
    uProj: getUnif(glowProg, "uProj"), uView: getUnif(glowProg, "uView"), uPixelRatio: getUnif(glowProg, "uPixelRatio"),
  };
  const locRain = { aPos: getAttr(rainProg, "aPos"), uProj: getUnif(rainProg, "uProj"), uView: getUnif(rainProg, "uView") };

  const locExtract = { aPos: getAttr(extractProg, "aPos"), uTex: getUnif(extractProg, "uTex") };
  const locBlur = { aPos: getAttr(blurProg, "aPos"), uTex: getUnif(blurProg, "uTex"), uDir: getUnif(blurProg, "uDir") };
  const locComp = {
    aPos: getAttr(compProg, "aPos"), uScene: getUnif(compProg, "uScene"), uBloom: getUnif(compProg, "uBloom"),
    uStrength: getUnif(compProg, "uStrength"), uSunScreen: getUnif(compProg, "uSunScreen"),
    uGodRayAmt: getUnif(compProg, "uGodRayAmt"), uSunsetAmount: getUnif(compProg, "uSunsetAmount"),
  };
  const locShadow = {
    aPos: getAttr(shadowProg, "aPos"), aUV: getAttr(shadowProg, "aUV"), aWaterFlag: getAttr(shadowProg, "aWaterFlag"),
    uLightProjView: getUnif(shadowProg, "uLightProjView"), uModel: getUnif(shadowProg, "uModel"), uAtlas: getUnif(shadowProg, "uAtlas"),
  };
  const shadowRT = createRenderTarget(gl, 1024, 1024, true, true);
  let lightProjView: Float32Array = new Float32Array(IDENTITY_MAT);
  let shadowValid = false;
  let lastHeroShadow = false;
  const lastShadowDir = [0, -9, 0];

  function drawShadowBatches(batches: UploadedBatch[], modelMat = IDENTITY_MAT) {
    gl.uniformMatrix4fv(locShadow.uModel, false, modelMat);
    for (const b of batches) {
      bindAttrib(b.pos, locShadow.aPos, 3);
      bindAttrib(b.uv, locShadow.aUV, 2);
      bindAttrib(b.waterFlag, locShadow.aWaterFlag, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ibo);
      gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_SHORT, 0);
    }
  }

  function bindAttrib(buf: WebGLBuffer | null, loc: number, size: number) {
    if (loc < 0 || !buf) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }

  function drawBatches(batches: UploadedBatch[], offset: [number, number, number] = [0, 0, 0], modelMat = IDENTITY_MAT) {
    gl.uniform3f(locWorld.uOffset, offset[0], offset[1], offset[2]);
    gl.uniformMatrix4fv(locWorld.uModel, false, modelMat);
    for (const b of batches) {
      bindAttrib(b.pos, locWorld.aPos, 3);
      bindAttrib(b.norm, locWorld.aNorm, 3);
      bindAttrib(b.uv, locWorld.aUV, 2);
      bindAttrib(b.shade, locWorld.aShade, 1);
      bindAttrib(b.blockLight, locWorld.aBlockLight, 1);
      bindAttrib(b.waterFlag, locWorld.aWaterFlag, 1);
      bindAttrib(b.windFlag, locWorld.aWindFlag, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ibo);
      gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_SHORT, 0);
    }
  }

  function renderEntities(t: number, dayT: number) {
    const drawPart = (b: UploadedBatch[], m: Float32Array<ArrayBufferLike>) => drawBatches(b, [0, 0, 0], m as Float32Array<ArrayBuffer>);

    if (stateRef.current.siteMode !== "hero") {
      drawPart(meshes.sign, mat4Transform(80.0, 42.8 + Math.sin(t * 1.45) * 0.34, 46.0, 0, -0.58, 0));
    }
    drawPart(meshes.skyIsleWest, mat4Transform(0, Math.sin(t * 1.15 + 0.9) * 0.42, 0, 0, 0, 0));
    drawPart(meshes.skyIsleEast, mat4Transform(0, Math.sin(t * 1.25 + 2.4) * 0.46, 0, 0, 0, 0));
    drawPart(meshes.skyShards, mat4Transform(0, Math.sin(t * 1.65 + 4.1) * 0.52, 0, 0, 0, 0));

    // Clouds moved to translucent pass below so night clouds melt softly into starfield

    // Prizes Pavilion Golden Trophy centerpiece hovering & slowly spinning above roof
    drawPart(meshes.trophy, mat4Transform(80.0, 17.6 + Math.sin(t * 1.9) * 0.25, 82.0, 0, t * 0.85, 0));

    const bobY = WATER_LEVEL + 0.72 + Math.sin(t * 2.1) * 0.055;
    drawPart(meshes.boat, mat4Transform(82.4, bobY, 118.5, Math.sin(t * 1.7) * 0.04, 0.12, Math.cos(t * 1.4) * 0.045));
    drawPart(meshes.rowboat, mat4Transform(62.2, bobY, 92.2, Math.cos(t * 1.9) * 0.04, 0.65, Math.sin(t * 1.6) * 0.045));
    drawPart(meshes.rowboat, mat4Transform(73.8, bobY + 0.02, 104.5, Math.sin(t * 1.8 + 1.2) * 0.04, -0.45, Math.cos(t * 1.5 + 0.8) * 0.045));
    const galY = WATER_LEVEL + 0.72 + Math.sin(t * 1.4 + 1.0) * 0.08;
    drawPart(meshes.galleon, mat4Transform(46.0, galY, 118.0, Math.sin(t * 1.1) * 0.025, -0.55 + Math.sin(t * 0.5) * 0.04, Math.cos(t * 0.9) * 0.03));

    for (const cb of customBlocks) {
      drawPart(meshes.glowBlocks[cb.kind % meshes.glowBlocks.length], mat4Transform(cb.x, cb.y, cb.z, 0, 0, 0));
    }

    for (const npc of npcs) {
      const lookYaw = npc.yaw + Math.sin(t * 0.8 + npc.phase) * 0.32;
      const bodyMat = mat4Transform(npc.x, npc.y, npc.z, 0, npc.yaw, 0);
      drawPart(meshes.npcParts.legs, bodyMat);
      drawPart(meshes.npcParts.body, bodyMat);
      drawPart(meshes.npcParts.head, mat4Mul(bodyMat, mat4Transform(0, 1.12, 0, Math.sin(t * 1.4 + npc.phase) * 0.06, lookYaw - npc.yaw, 0)));
      drawPart(meshes.npcParts.arm, mat4Mul(bodyMat, mat4Transform(-0.30, 1.04, 0, Math.sin(t * 1.9 + npc.phase) * 0.14, 0, 0.08)));
      const rArmMat = mat4Mul(bodyMat, mat4Transform(0.30, 1.04, 0, -0.45 + Math.sin(t * 1.5 + npc.phase) * 0.08, 0, -0.06));
      drawPart(meshes.npcParts.arm, rArmMat);
      drawPart(meshes.npcParts.lantern, mat4Mul(rArmMat, mat4Transform(0, -0.46, 0.08, 0.45, 0, 0)));
    }

    // Iron Golem resting beside the beach campfire (nodding gently)
    const igMat = mat4Transform(84.4, WATER_LEVEL + 1.0, 110.2, 0, 0.72, 0);
    drawPart(meshes.ironGolemParts.leg, mat4Mul(igMat, mat4Transform(-0.22, 0, 0.25, -0.45, 0, 0)));
    drawPart(meshes.ironGolemParts.leg, mat4Mul(igMat, mat4Transform(0.22, 0, 0.25, -0.45, 0, 0)));
    drawPart(meshes.ironGolemParts.torso, igMat);
    drawPart(meshes.ironGolemParts.head, mat4Mul(igMat, mat4Transform(0, 1.72, 0.06, 0.12 + Math.sin(t * 0.9) * 0.06, Math.sin(t * 0.5) * 0.18, 0)));
    drawPart(meshes.ironGolemParts.arm, mat4Mul(igMat, mat4Transform(-0.58, 1.58, 0, -0.25 + Math.sin(t * 1.1) * 0.06, 0, 0.05)));
    drawPart(meshes.ironGolemParts.arm, mat4Mul(igMat, mat4Transform(0.58, 1.58, 0, -0.25 - Math.sin(t * 1.1) * 0.06, 0, -0.05)));

    // Enderman carrying a glowing emerald beside the Tracks Obsidian Portal
    const emY = getSurfaceY(42.2, 84.2);
    const emMat = mat4Transform(42.2, emY, 84.2, 0, 0.45 + Math.sin(t * 0.7) * 0.15, 0);
    drawPart(meshes.endermanParts.leg, mat4Mul(emMat, mat4Transform(-0.12, 0, 0, 0, 0, 0)));
    drawPart(meshes.endermanParts.leg, mat4Mul(emMat, mat4Transform(0.12, 0, 0, 0, 0, 0)));
    drawPart(meshes.endermanParts.torso, emMat);
    drawPart(meshes.endermanParts.head, mat4Mul(emMat, mat4Transform(0, 1.98, 0, Math.sin(t * 1.6) * 0.05, Math.sin(t * 1.1) * 0.25, 0)));
    drawPart(meshes.endermanParts.arm, mat4Mul(emMat, mat4Transform(-0.28, 1.88, 0.12, -0.78, 0, 0)));
    drawPart(meshes.endermanParts.arm, mat4Mul(emMat, mat4Transform(0.28, 1.88, 0.12, -0.78, 0, 0)));
    drawPart(meshes.endermanParts.held, mat4Mul(emMat, mat4Transform(0, 1.56, 0.62, 0.15, t * 0.5, 0)));

    for (const m of landMobs) {
      const parts = m.kind === "sheep" ? meshes.sheepParts : meshes.pigParts;
      const isWalking = m.pauseTime <= 0;
      const swing = isWalking ? Math.sin(m.phase) * 0.48 : 0;
      const bodyMat = mat4Transform(m.x, m.y, m.z, 0, m.yaw, 0);
      drawPart(parts.body, bodyMat);
      const headH = m.kind === "sheep" ? 0.90 : 0.66, headZ = m.kind === "sheep" ? 0.48 : 0.40;
      drawPart(parts.head, mat4Mul(bodyMat, mat4Transform(0, headH, headZ, isWalking ? 0 : Math.max(0, Math.sin(t * 1.1 + m.phase)) * 0.25, isWalking ? 0 : Math.sin(t * 1.8 + m.phase) * 0.18, 0)));
      const legY = m.kind === "sheep" ? 0.38 : 0.28, lx = m.kind === "sheep" ? 0.18 : 0.16, lz = m.kind === "sheep" ? 0.32 : 0.27;
      drawPart(parts.leg, mat4Mul(bodyMat, mat4Transform(-lx, legY, -lz, swing, 0, 0)));
      drawPart(parts.leg, mat4Mul(bodyMat, mat4Transform(lx, legY, -lz, -swing, 0, 0)));
      drawPart(parts.leg, mat4Mul(bodyMat, mat4Transform(-lx, legY, lz, -swing, 0, 0)));
      drawPart(parts.leg, mat4Mul(bodyMat, mat4Transform(lx, legY, lz, swing, 0, 0)));
    }

    for (const s of swimmers) {
      const ang = t * s.speed + s.phase;
      const sx = s.cx + Math.cos(ang) * s.r, sz = s.cz + Math.sin(ang) * s.r;
      const sy = s.y + Math.sin(t * 1.4 + s.phase) * 0.22;
      const heading = Math.atan2(-Math.sin(ang) * s.speed, Math.cos(ang) * s.speed);
      if (s.kind === "fish" || s.kind === "koi") {
        const parts = s.kind === "koi" ? meshes.koiParts : meshes.fishParts;
        const fm = mat4Transform(sx, sy, sz, 0, heading, 0);
        drawPart(parts.body, fm);
        drawPart(parts.tail, mat4Mul(fm, mat4Transform(0, 0, -0.22, 0, Math.sin(t * 11 + s.phase) * 0.38, 0)));
      } else {
        const sm = mat4Transform(sx, sy, sz, Math.sin(t * 2 + s.phase) * 0.15, heading, 0);
        drawPart(meshes.squidParts.head, sm);
        const splay = 0.22 + Math.sin(t * 3.5 + s.phase) * 0.18;
        for (let ti = 0; ti < 4; ti++) {
          const ta = (ti / 4) * Math.PI * 2;
          drawPart(meshes.squidParts.tentacle, mat4Mul(sm, mat4Transform(Math.cos(ta) * 0.12, 0, Math.sin(ta) * 0.12, Math.sin(ta) * splay, 0, -Math.cos(ta) * splay)));
        }
      }
    }

    if (dayT > 0.14) {
      for (const b of bees) {
        const ba = t * 1.55 + b.phase;
        const bm = mat4Transform(b.ax + Math.cos(ba) * b.r, b.ay + Math.sin(t * 4.0 + b.phase) * 0.22, b.az + Math.sin(ba * 1.3) * (b.r * 0.75), 0, Math.atan2(-Math.sin(ba), 1.3 * Math.cos(ba * 1.3)), 0);
        drawPart(meshes.beeParts.body, bm);
        const flap = Math.sin(t * 38 + b.phase) * 0.65;
        drawPart(meshes.beeParts.wing, mat4Mul(bm, mat4Transform(0.08, 0.12, 0, 0, 0, flap)));
        drawPart(meshes.beeParts.wing, mat4Mul(bm, mat4Transform(-0.08, 0.12, 0, 0, Math.PI, -flap)));
      }
      // Fade daytime birds smoothly out at dusk as crickets start
      for (const bd of birds) {
        const ba = t * bd.speed + bd.phase;
        const bx = bd.cx + Math.cos(ba) * bd.rx, bz = bd.cz + Math.sin(ba) * bd.rz;
        const by = bd.cy + Math.sin(t * 1.3 + bd.phase) * 1.4;
        const bYaw = Math.atan2(-Math.sin(ba) * bd.speed * bd.rx, Math.cos(ba) * bd.speed * bd.rz);
        const bm = mat4Transform(bx, by, bz, Math.sin(t * 1.2 + bd.phase) * 0.08, bYaw, 0);
        drawPart(meshes.birdParts.body, bm);
        const wingFlap = Math.sin(t * 11.0 + bd.phase) * 0.58;
        drawPart(meshes.birdParts.wing, mat4Mul(bm, mat4Transform(0.10, 0.06, 0, 0, 0, wingFlap)));
        drawPart(meshes.birdParts.wing, mat4Mul(bm, mat4Transform(-0.10, 0.06, 0, 0, Math.PI, -wingFlap)));
      }
    }
  }

  let qualityLevel = isMobile && stateRef.current.gfxPref !== "fast" ? 1 : 0;
  let mobileResTier: 0 | 1 | 2 = isMobile && stateRef.current.gfxPref === "fast" ? 0 : 2;
  let currentDpr = 1.0;
  let fpsFrames = 0, fpsAccum = 0, downgradeCooldown = 0;
  let sceneRT: BloomTarget | null = null;
  let bloomA: BloomTarget | null = null;
  let bloomB: BloomTarget | null = null;

  function freeTargets() {
    for (const rt of [sceneRT, bloomA, bloomB]) {
      if (!rt) continue;
      if (rt.fbo) gl.deleteFramebuffer(rt.fbo);
      if (rt.tex) gl.deleteTexture(rt.tex);
      if (rt.depth) gl.deleteRenderbuffer(rt.depth);
    }
    sceneRT = null; bloomA = null; bloomB = null;
  }

  const cachedHud = { vw: window.innerWidth, vh: window.innerHeight, tbRight: 180, tbBottom: 60, ctLeft: window.innerWidth - 280, ctBottom: 70 };
  function syncHudBounds() {
    cachedHud.vw = canvas.clientWidth || window.innerWidth;
    cachedHud.vh = canvas.clientHeight || window.innerHeight;
    const tbEl = hudMarginRefs.titleBadge.current;
    const ctEl = hudMarginRefs.controls.current;
    cachedHud.tbRight = tbEl ? 14 + tbEl.offsetLeft + tbEl.offsetWidth : 160;
    cachedHud.tbBottom = tbEl ? 14 + tbEl.offsetTop + tbEl.offsetHeight : 56;
    cachedHud.ctLeft = ctEl ? 14 + ctEl.offsetLeft : cachedHud.vw - 260;
    cachedHud.ctBottom = ctEl ? 14 + ctEl.offsetTop + ctEl.offsetHeight : 64;
  }

  function resize() {
    const cssW = canvas.clientWidth || window.innerWidth;
    const cssH = canvas.clientHeight || window.innerHeight;
    const rawDpr = window.devicePixelRatio || 1;
    let dpr: number;
    if (isMobile) {
      const pref = stateRef.current.gfxPref;
      const tierCap = pref === "high" ? 2.15 : mobileResTier === 2 ? 2.0 : mobileResTier === 1 ? 1.65 : 1.35;
      const pixelBudget = pref === "high" ? 2_250_000 : mobileResTier === 2 ? 1_900_000 : mobileResTier === 1 ? 1_350_000 : 950_000;
      const budgetDpr = Math.sqrt(pixelBudget / Math.max(1, cssW * cssH));
      dpr = Math.min(rawDpr, tierCap, budgetDpr);
    } else {
      dpr = Math.min(rawDpr, 1.25);
    }
    currentDpr = dpr;
    const w = Math.floor(cssW * dpr);
    const h = Math.floor(cssH * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
    }
    freeTargets();
    if (qualityLevel > 0 && w > 8 && h > 8) {
      sceneRT = createRenderTarget(gl, w, h, true);
      bloomA = createRenderTarget(gl, Math.max(2, w >> 1), Math.max(2, h >> 1), false);
      bloomB = createRenderTarget(gl, Math.max(2, w >> 1), Math.max(2, h >> 1), false);
    }
    gl.viewport(0, 0, w, h);
    syncHudBounds();
  }
  window.addEventListener("resize", resize);
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => resize()) : null;
  ro?.observe(canvas);
  resize();
  if (qualityLevel === 1) callbacks.onQualityChange?.("enhanced");

  let rafId = 0, lastTime = performance.now(), lastNearId: LandmarkId | null = null;
  let ambientAccum = 0, thunderCooldown = 0, musicAccum = 3.5, hudSyncAccum = 0;

  // Catmull-Rom Tour Waypoints (6 scenic beats)
  const tourWaypoints = [
    { yaw: 0.25, pitch: 0.26, dist: 38, target: [80.0, 12.0, 114.0] },
    { yaw: -0.45, pitch: 0.26, dist: 30, target: [45.5, 14.5, 82.0] },
    { yaw: 0.12, pitch: 0.30, dist: 24, target: [80.8, 12.5, 62.0] },
    { yaw: 0.48, pitch: 0.28, dist: 28, target: [82.0, 16.5, 82.5] },
    { yaw: 0.72, pitch: 0.24, dist: 32, target: [108.0, 22.0, 62.0] },
    { yaw: 0.05, pitch: 0.11, dist: 54, target: [80.0, 41.8, 46.0] },
  ];

  function frame(now: number) {
    rafId = requestAnimationFrame(frame);
    if (document.hidden) { lastTime = now; return; }
    const rawDt = (now - lastTime) / 1000;
    const dt = Math.min(0.05, rawDt);
    lastTime = now;

    const stNow = stateRef.current;
    if (stNow.gfxPref === "high") {
      if (qualityLevel !== 1 || (isMobile && mobileResTier !== 2)) {
        qualityLevel = 1; mobileResTier = 2; resize(); callbacks.onQualityChange?.("enhanced");
      }
    } else if (stNow.gfxPref === "fast") {
      if (qualityLevel !== 0 || (isMobile && mobileResTier !== 0)) {
        qualityLevel = 0; mobileResTier = 0; resize(); callbacks.onQualityChange?.("balanced");
      }
    } else if (stNow.gfxPref === "auto" && rawDt > 0 && rawDt < 0.25) {
      fpsFrames++; fpsAccum += rawDt;
      if (downgradeCooldown > 0) downgradeCooldown -= rawDt;
      const sampleWindow = isMobile ? 65 : (qualityLevel === 0 && downgradeCooldown <= 0 ? 35 : 55);
      if (fpsFrames >= sampleWindow) {
        const avgFps = fpsFrames / Math.max(0.001, fpsAccum);
        if (isMobile) {
          if (avgFps < 32) {
            if (mobileResTier === 2) {
              mobileResTier = 1; downgradeCooldown = 10.0; resize();
            } else if (qualityLevel === 1) {
              qualityLevel = 0; downgradeCooldown = 12.0; resize(); callbacks.onQualityChange?.("balanced");
            } else if (mobileResTier > 0) {
              mobileResTier = 0; downgradeCooldown = 12.0; resize();
            }
          } else if (downgradeCooldown <= 0 && avgFps >= 48) {
            if (qualityLevel === 0) {
              qualityLevel = 1; resize(); callbacks.onQualityChange?.("enhanced");
            } else if (mobileResTier < 2) {
              mobileResTier = (mobileResTier + 1) as 0 | 1 | 2; resize();
            }
          }
        } else {
          if (qualityLevel === 0 && downgradeCooldown <= 0 && avgFps >= 50) {
            qualityLevel = 1; resize(); callbacks.onQualityChange?.("enhanced");
          } else if (qualityLevel === 1 && avgFps < 40) {
            qualityLevel = 0; downgradeCooldown = 12.0; resize(); callbacks.onQualityChange?.("balanced");
          }
        }
        fpsFrames = 0; fpsAccum = 0;
      }
    }

    const t = now / 1000;
    const st = stNow;
    const atm = getAtmosphere(dt);
    manualCamTimer = Math.max(0, manualCamTimer - dt);
    orbitPauseTimer = Math.max(0, orbitPauseTimer - dt);
    hudSyncAccum += dt;
    if (hudSyncAccum >= 0.6) { hudSyncAccum = 0; syncHudBounds(); }

    updateLandMobs(dt);
    updateParticles(dt, t, atm);

    let eye: number[], target: number[];
    if (st.walkMode) {
      updatePlayer(dt);
      const isMoving = Math.abs(walkBobPhase) > 0.01 && player.onGround && (keys.has("KeyW") || keys.has("KeyS") || keys.has("KeyA") || keys.has("KeyD") || keys.has("ArrowUp") || keys.has("ArrowDown") || keys.has("ArrowLeft") || keys.has("ArrowRight"));
      const bobOffset = isMoving ? Math.sin(walkBobPhase) * 0.055 : 0;
      eye = [player.x, player.y + 1.62 + bobOffset, player.z];
      target = [
        eye[0] + Math.sin(player.yaw) * Math.cos(player.pitch),
        eye[1] + Math.sin(player.pitch),
        eye[2] + Math.cos(player.yaw) * Math.cos(player.pitch),
      ];
    } else {
      const panSpeed = camGoal.dist * 0.55 * dt;
      const fx = -Math.sin(camGoal.yaw), fz = -Math.cos(camGoal.yaw);
      const rx = Math.cos(camGoal.yaw), rz = -Math.sin(camGoal.yaw);
      if (st.siteMode === "world") {
        if (keys.has("KeyW") || keys.has("ArrowUp")) { camGoal.target[0] += fx * panSpeed; camGoal.target[2] += fz * panSpeed; }
        if (keys.has("KeyS") || keys.has("ArrowDown")) { camGoal.target[0] -= fx * panSpeed; camGoal.target[2] -= fz * panSpeed; }
        if (keys.has("KeyD") || keys.has("ArrowRight")) { camGoal.target[0] += rx * panSpeed; camGoal.target[2] += rz * panSpeed; }
        if (keys.has("KeyA") || keys.has("ArrowLeft")) { camGoal.target[0] -= rx * panSpeed; camGoal.target[2] -= rz * panSpeed; }
      }
      if (tourTime > 0 && st.siteMode === "world") {
        tourTime = Math.max(0, tourTime - dt);
        const prog = Math.min(0.9999, 1 - tourTime / 18.0);
        const segTotal = tourWaypoints.length - 1;
        const seg = Math.min(segTotal - 1, Math.floor(prog * segTotal));
        const u = Math.max(0, Math.min(1, prog * segTotal - seg));
        const p0 = tourWaypoints[Math.max(0, seg - 1)];
        const p1 = tourWaypoints[seg];
        const p2 = tourWaypoints[Math.min(segTotal, seg + 1)];
        const p3 = tourWaypoints[Math.min(segTotal, seg + 2)];
        camGoal.yaw = catmullRom(p0.yaw, p1.yaw, p2.yaw, p3.yaw, u);
        camGoal.pitch = catmullRom(p0.pitch, p1.pitch, p2.pitch, p3.pitch, u);
        camGoal.dist = catmullRom(p0.dist, p1.dist, p2.dist, p3.dist, u);
        camGoal.target = [
          catmullRom(p0.target[0], p1.target[0], p2.target[0], p3.target[0], u),
          catmullRom(p0.target[1], p1.target[1], p2.target[1], p3.target[1], u),
          catmullRom(p0.target[2], p1.target[2], p2.target[2], p3.target[2], u),
        ];
        const pct = Math.round(prog * 100);
        if (pct !== lastTourPct) {
          lastTourPct = pct;
          callbacks.onTourProgress?.(true, prog);
        }
        if (tourTime === 0) {
          lastTourPct = -1;
          callbacks.onTourProgress?.(false, 0);
          applyPreset("overview");
        }
      } else if (st.autoOrbit && !dragMode && orbitPauseTimer <= 0) {
        camGoal.yaw += dt * 0.14;
      }

      const isManual = dragMode !== null || manualCamTimer > 0;
      const kPos = 1 - Math.exp(-(isManual ? 18.0 : 4.2) * dt);
      const kDist = 1 - Math.exp(-(isManual ? 14.0 : 4.2) * dt);
      cam.yaw += (camGoal.yaw - cam.yaw) * kPos;
      cam.pitch += (camGoal.pitch - cam.pitch) * kPos;
      cam.dist += (camGoal.dist - cam.dist) * kDist;
      cam.target[0] += (camGoal.target[0] - cam.target[0]) * kPos;
      cam.target[1] += (camGoal.target[1] - cam.target[1]) * kPos;
      cam.target[2] += (camGoal.target[2] - cam.target[2]) * kPos;

      eye = [
        cam.target[0] + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
        cam.target[1] + Math.sin(cam.pitch) * cam.dist,
        cam.target[2] + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
      ];
      target = cam.target;
    }

    const underwater = eye[1] < WATER_LEVEL + 0.86 ? 1.0 : 0.0;
    const proj = mat4Perspective((st.walkMode ? 65 : 48) * Math.PI / 180, canvas.width / Math.max(1, canvas.height), 0.2, 1100);
    const view = mat4LookAt(eye, target, [0, 1, 0]);
    const projView = mat4Mul(proj, view);
    const invProjView = mat4Invert(projView);

    // Spatial Web Audio Ambience, Wildlife & Environment Triggers
    const calcPan = (sx: number, sy: number, sz: number) => {
      const dx = sx - eye[0], dy = sy - eye[1], dz = sz - eye[2];
      const d = Math.hypot(dx, dy, dz) || 1;
      return Math.max(-0.85, Math.min(0.85, (dx * view[0] + dy * view[4] + dz * view[8]) / d));
    };

    if (st.siteMode === "world") {
      // Nearest Waterfall, Portal & Bee positions for continuous spatial loops
      let wfDist = 999, wfCoord: [number, number, number] = [110, 14, 57];
      for (const wp of waterfallPositions) {
        const d = Math.hypot(wp[0] - eye[0], wp[1] - eye[1], wp[2] - eye[2]);
        if (d < wfDist) { wfDist = d; wfCoord = [wp[0], wp[1], wp[2]]; }
      }
      let pDist = 999, pCoord: [number, number, number] = [46, 13, 82];
      for (const pp of portalPositions) {
        const d = Math.hypot(pp[0] - eye[0], pp[1] - eye[1], pp[2] - eye[2]);
        if (d < pDist) { pDist = d; pCoord = [pp[0], pp[1], pp[2]]; }
      }
      let beeDist = 999, beeCoord: [number, number, number] = [52, 13, 57];
      if (atm.nightT < 0.45 && rainBlend < 0.4) {
        for (const b of bees) {
          const d = Math.hypot(b.ax - eye[0], b.ay - eye[1], b.az - eye[2]);
          if (d < beeDist) { beeDist = d; beeCoord = [b.ax, b.ay, b.az]; }
        }
      }
      const centerHoriz = Math.hypot(eye[0] - 80, eye[2] - 82);
      const lowAlt = Math.max(0.18, 1 - Math.max(0, eye[1] - 10) / 48);
      const oceanGain = lowAlt * (centerHoriz > 32 ? 0.85 : 0.40);

      sfx.updateAmbience({
        active: true,
        underwater: underwater > 0.5,
        waterfallGain: Math.max(0, Math.min(1, 1 - (wfDist - 8) / 72)),
        waterfallPan: calcPan(wfCoord[0], wfCoord[1], wfCoord[2]),
        oceanGain,
        rainGain: rainBlend,
        portalGain: Math.max(0, Math.min(1, 1 - (pDist - 4) / 34)),
        portalPan: calcPan(pCoord[0], pCoord[1], pCoord[2]),
        beeGain: Math.max(0, Math.min(1, 1 - (beeDist - 2) / 15)),
        beePan: calcPan(beeCoord[0], beeCoord[1], beeCoord[2]),
      });

      thunderCooldown = Math.max(0, thunderCooldown - dt);
      musicAccum += dt;
      if (musicAccum >= 9.5) {
        musicAccum = -Math.random() * 5.0;
        sfx.ambientNote();
      }
      ambientAccum += dt;
      if (ambientAccum >= 1.1) {
        ambientAccum = -Math.random() * 1.1;

        if (underwater > 0.5) {
          sfx.bubble(0.8);
        } else {
          // Nearby Animals (Sheep & Pigs)
          let closestMob: { kind: string; x: number; y: number; z: number; d: number } | null = null;
          for (const m of landMobs) {
            const d = Math.hypot(m.x - eye[0], m.y - eye[1], m.z - eye[2]);
            if (d < 42 && (!closestMob || d < closestMob.d)) {
              closestMob = { kind: m.kind, x: m.x, y: m.y, z: m.z, d };
            }
          }
          // Nearby Campfires
          let closestFire: { x: number; y: number; z: number; d: number } | null = null;
          for (const [cx, cy, cz] of campfirePositions) {
            const d = Math.hypot(cx - eye[0], cy - eye[1], cz - eye[2]);
            if (d < 30 && (!closestFire || d < closestFire.d)) closestFire = { x: cx, y: cy, z: cz, d };
          }
          // Nearby Crystals (Sponsors bay / Citadel summit)
          let closestCrystal: { x: number; y: number; z: number; d: number } | null = null;
          for (const [qx, qy, qz] of cyanLightPositions) {
            const d = Math.hypot(qx - eye[0], qy - eye[1], qz - eye[2]);
            if (d < 28 && (!closestCrystal || d < closestCrystal.d)) closestCrystal = { x: qx, y: qy, z: qz, d };
          }

          const roll = Math.random();
          if (rainBlend > 0.55 && thunderCooldown <= 0 && roll < 0.16) {
            sfx.thunder(0.75 + Math.random() * 0.25);
            thunderCooldown = 9 + Math.random() * 8;
          } else if (closestFire && roll < 0.34) {
            sfx.campfireCrackle(calcPan(closestFire.x, closestFire.y, closestFire.z), Math.max(0.25, 1 - closestFire.d / 30));
          } else if (closestMob && roll < 0.58) {
            const vol = Math.max(0.22, 1 - closestMob.d / 42);
            const pan = calcPan(closestMob.x, closestMob.y, closestMob.z);
            if (closestMob.kind === "sheep") sfx.sheepBleat(pan, vol);
            else sfx.pigOink(pan, vol);
          } else if (closestCrystal && roll < 0.72) {
            sfx.crystalChime(calcPan(closestCrystal.x, closestCrystal.y, closestCrystal.z), Math.max(0.25, 1 - closestCrystal.d / 28));
          } else if (atm.nightT >= 0.45 && rainBlend < 0.5) {
            if (Math.random() < 0.22) sfx.owlHoot((Math.random() - 0.5) * 1.1, 0.75);
            else sfx.cricket((Math.random() - 0.5) * 1.2, 0.75);
          } else if (rainBlend < 0.5) {
            const nearBird = birds[Math.floor(Math.random() * birds.length)];
            const ba = t * nearBird.speed + nearBird.phase;
            const bx = nearBird.cx + Math.cos(ba) * nearBird.rx;
            const bz = nearBird.cz + Math.sin(ba) * nearBird.rz;
            const pan = calcPan(bx, nearBird.cy, bz);
            if (eye[1] > 23 || Math.random() < 0.45) sfx.seagull(pan, 0.65);
            else sfx.birdChirp(pan, 0.75);
          }
        }
      }
      if (st.walkMode) {
        // Update RPG Top Compass markers via direct DOM transform (0 React re-renders)
        const fwdBearing = Math.atan2(Math.sin(player.yaw), -Math.cos(player.yaw));
        const compassMarkers: { key: string; ang: number }[] = [
          { key: "N", ang: 0 }, { key: "NE", ang: Math.PI * 0.25 }, { key: "E", ang: Math.PI * 0.5 },
          { key: "SE", ang: Math.PI * 0.75 }, { key: "S", ang: Math.PI }, { key: "SW", ang: -Math.PI * 0.75 },
          { key: "W", ang: -Math.PI * 0.5 }, { key: "NW", ang: -Math.PI * 0.25 },
          ...LANDMARKS.map((lm) => ({
            key: lm.id,
            ang: Math.atan2(lm.pos[0] - player.x, -(lm.pos[2] - player.z)),
          })),
        ];
        for (const cm of compassMarkers) {
          const el = compassRefs.current[cm.key];
          if (!el) continue;
          let diff = cm.ang - fwdBearing;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const xPx = diff * 115;
          const op = Math.max(0, Math.min(1, 1.25 - Math.abs(diff) / 1.35));
          el.style.transform = `translate(calc(-50% + ${xPx.toFixed(1)}px), -50%)`;
          el.style.opacity = op.toFixed(2);
        }
      }

      // Project 3D landmark floating nametags cleanly with cached HUD bounding-box overlap prevention (0 layout thrashing)
      const { vw, vh, tbRight, tbBottom, ctLeft, ctBottom } = cachedHud;
      for (const lm of LANDMARKS) {
        const el = tagRefs.current[lm.id];
        if (!el) continue;
        const [lx, ly, lz] = lm.pos;
        const bob = Math.sin(t * 2.2 + lx) * 0.22;
        const cx = projView[0]*lx + projView[4]*(ly+bob) + projView[8]*lz + projView[12];
        const cy = projView[1]*lx + projView[5]*(ly+bob) + projView[9]*lz + projView[13];
        const cw = projView[3]*lx + projView[7]*(ly+bob) + projView[11]*lz + projView[15];
        if (cw > 0.2) {
          const sx = (cx / cw * 0.5 + 0.5) * vw;
          const sy = (-cy / cw * 0.5 + 0.5) * vh;
          const tagDist = Math.hypot(lx - eye[0], ly - eye[1], lz - eye[2]);
          const distScale = Math.max(0.72, Math.min(1.04, 1.15 - (tagDist - 45) / 140));
          const distAlpha = Math.max(0.42, Math.min(1.0, 1.25 - (tagDist - 55) / 85));
          const inLeftHud = sx < tbRight + 44 && sy < tbBottom + 34;
          const inRightHud = sx > ctLeft - 56 && sy < ctBottom + 40;
          const inDrawer = hudMarginRefs.drawerOpen.current && sx > vw - Math.min(470, vw * 0.65);
          const botMargin = vh < 520 ? 58 : 88;
          const onScreen = sx > 28 && sx < vw - 28 && sy > 42 && sy < vh - botMargin && !inLeftHud && !inRightHud && !inDrawer;
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%) scale(${distScale.toFixed(2)})`;
          el.style.opacity = onScreen ? distAlpha.toFixed(2) : "0";
          el.style.pointerEvents = onScreen ? "auto" : "none";
        } else {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
        }
      }
    } else {
      sfx.stopAmbience();
    }

    let nearId: LandmarkId | null = null;
    if (st.siteMode === "world" && st.walkMode) {
      let bestDist = 4.8;
      for (const lm of LANDMARKS) {
        const d = Math.hypot(player.x - lm.pos[0], player.z - lm.pos[2]);
        if (d < bestDist && Math.abs(player.y - lm.pos[1]) < 7.5) { bestDist = d; nearId = lm.id; }
      }
    }
    if (nearId !== lastNearId) { lastNearId = nearId; callbacks.onNearLandmark(nearId); }

    const rawMist = st.walkMode ? 0.0 : Math.max(0, Math.min(1, (cam.dist - 28.0) / 52.0));
    const mistFocus = rawMist * rawMist * (3.0 - 2.0 * rawMist);

    // Directional Sun Shadow Map pass (cached when sun is stationary -> ~0 ms/frame in Day/Sunset)
    const sLen = Math.hypot(atm.sunDir[0], atm.sunDir[1], atm.sunDir[2]) || 1;
    const sdx = atm.sunDir[0] / sLen, sdy = atm.sunDir[1] / sLen, sdz = atm.sunDir[2] / sLen;
    const isHeroNow = st.siteMode === "hero";
    if (
      shadowRT && sdy > 0.02 &&
      (!shadowValid || lastHeroShadow !== isHeroNow || Math.hypot(sdx - lastShadowDir[0], sdy - lastShadowDir[1], sdz - lastShadowDir[2]) > 0.008)
    ) {
      lastShadowDir[0] = sdx; lastShadowDir[1] = sdy; lastShadowDir[2] = sdz;
      lastHeroShadow = isHeroNow;
      shadowValid = true;
      const lView = mat4LookAt([80 + sdx * 105, 18 + sdy * 105, 80 + sdz * 105], [80, 18, 80], [0, 1, 0]);
      const lProj = mat4Ortho(-72, 72, -72, 72, 10, 220);
      lightProjView = mat4Mul(lProj, lView);

      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowRT.fbo);
      gl.viewport(0, 0, shadowRT.w, shadowRT.h);
      gl.clearColor(1, 1, 1, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
      gl.useProgram(shadowProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.uniform1i(locShadow.uAtlas, 0);
      gl.uniformMatrix4fv(locShadow.uLightProjView, false, lightProjView);
      drawShadowBatches(meshes.solid, IDENTITY_MAT);
      drawShadowBatches(meshes.skyIsleWest, IDENTITY_MAT);
      drawShadowBatches(meshes.skyIsleEast, IDENTITY_MAT);
      drawShadowBatches(meshes.skyShards, IDENTITY_MAT);
      if (!isHeroNow) {
        drawShadowBatches(meshes.sign, mat4Transform(80.0, 42.8, 46.0, 0, -0.58, 0) as Float32Array<ArrayBuffer>);
      }
    }

    const useBloomFBO = qualityLevel > 0 && sceneRT !== null && bloomA !== null && bloomB !== null;
    if (useBloomFBO && sceneRT) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, sceneRT.fbo);
      gl.viewport(0, 0, sceneRT.w, sceneRT.h);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    gl.clearColor(0.05, 0.08, 0.14, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    gl.useProgram(skyProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, skyQuad);
    gl.enableVertexAttribArray(locSky.aPos);
    gl.vertexAttribPointer(locSky.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(locSky.uInvProjView, false, invProjView);
    gl.uniform3fv(locSky.uCamPos, eye);
    gl.uniform3fv(locSky.uSkyTop, atm.skyTop);
    gl.uniform3fv(locSky.uSkyHorizon, atm.fogColor);
    gl.uniform3fv(locSky.uSunDir, atm.sunDir);
    gl.uniform1f(locSky.uNightAmount, atm.nightT);
    gl.uniform1f(locSky.uSunsetAmount, atm.sunsetT);
    gl.uniform1f(locSky.uRainAmount, rainBlend);
    gl.uniform1f(locSky.uUnderwater, underwater);
    gl.uniform1f(locSky.uQuality, qualityLevel);
    gl.uniform1f(locSky.uTime, t);
    gl.uniform1f(locSky.uMistFocus, mistFocus);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(locSky.aPos);

    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.disable(gl.BLEND);

    gl.useProgram(worldProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.uniform1i(locWorld.uAtlas, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, shadowRT ? shadowRT.tex : atlasTex);
    gl.uniform1i(locWorld.uShadowMap, 1);
    const shadowStrength = shadowRT && sdy > 0.02 && rainBlend < 0.78 ? (1.0 - rainBlend) * Math.min(1, sdy * 6.0) : 0.0;
    gl.uniformMatrix4fv(locWorld.uLightProjView, false, lightProjView);
    gl.uniform1f(locWorld.uShadowOn, shadowStrength);
    gl.uniform1f(locWorld.uShadowTexel, shadowRT ? 1.0 / shadowRT.w : 1.0 / 1024.0);

    gl.uniformMatrix4fv(locWorld.uProj, false, proj);
    gl.uniformMatrix4fv(locWorld.uView, false, view);
    gl.uniform1f(locWorld.uTime, t);
    gl.uniform3fv(locWorld.uSunDir, atm.sunDir);
    gl.uniform3fv(locWorld.uSunColor, atm.sunColor);
    gl.uniform3fv(locWorld.uAmbientColor, atm.ambient);
    gl.uniform3fv(locWorld.uFogColor, atm.fogColor);
    gl.uniform3fv(locWorld.uSkyTop, atm.skyTop);
    gl.uniform3fv(locWorld.uCamPos, eye);
    gl.uniform1f(locWorld.uRainAmount, rainBlend);
    gl.uniform1f(locWorld.uUnderwater, underwater);
    gl.uniform1f(locWorld.uQuality, qualityLevel);
    gl.uniform1f(locWorld.uMistFocus, mistFocus);
    gl.uniform1f(locWorld.uNightAmount, atm.nightT);
    gl.uniform1f(locWorld.uSunsetAmount, atm.sunsetT);
    gl.uniform1f(locWorld.uDuskProgress, atm.duskProgress);
    gl.uniform1f(locWorld.uGoldenMist, goldenMistBlend);
    gl.uniform3f(locWorld.uPlayerLightPos, player.x, player.y + 1.4, player.z);
    gl.uniform1f(locWorld.uPlayerLightOn, st.walkMode ? 1.0 : 0.0);

    const f0 = fwFlashes[0], f1 = fwFlashes[1], f2 = fwFlashes[2];
    const setFwU = (pLoc: WebGLUniformLocation | null, cLoc: WebGLUniformLocation | null, fw?: FwFlash) => {
      if (fw) {
        const str = Math.max(0, fw.life / fw.maxLife);
        gl.uniform3f(pLoc, fw.x, fw.y, fw.z);
        gl.uniform3f(cLoc, fw.r * str, fw.g * str, fw.b * str);
      } else {
        gl.uniform3f(pLoc, 0, -50, 0);
        gl.uniform3f(cLoc, 0, 0, 0);
      }
    };
    setFwU(locWorld.uFwPos0, locWorld.uFwCol0, f0);
    setFwU(locWorld.uFwPos1, locWorld.uFwCol1, f1);
    setFwU(locWorld.uFwPos2, locWorld.uFwCol2, f2);

    drawBatches(meshes.solid, [0, 0, 0], IDENTITY_MAT);
    renderEntities(t, atm.dayT);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    drawBatches(meshes.clouds, [0, 0, 0], mat4Transform(Math.sin(t * 0.032) * 32, 0, Math.sin(t * 0.024) * 10, 0, 0, 0) as Float32Array<ArrayBuffer>);
    drawBatches(meshes.water, [0, 0, 0], IDENTITY_MAT);
    gl.disable(gl.CULL_FACE);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    drawBatches(meshes.lighthouseBeam, [0, 0, 0], mat4Transform(48.5, 18.5, 121.5, 0, t * 0.75, 0) as Float32Array<ArrayBuffer>);

    // Lightweight additive glow sprites on Balanced / Fast preset (60 FPS friendly)
    const glowVis = Math.max(atm.nightT, atm.sunsetT * 0.92);
    if (qualityLevel === 0 && glowVis > 0.08) {
      let gCount = 0;
      for (const gn of glowNodes) {
        if (gCount >= MAX_GLOW) break;
        const elevGate = gn.minYGate > 0 ? Math.max(0, Math.min(0.8, (gn.minYGate - 9.0) / 26.0)) : 0;
        if (atm.duskProgress < elevGate) continue;
        const pulse = 0.85 + 0.15 * Math.sin(t * 5.2 + gn.phase);
        glowPosArr[gCount * 3] = gn.x; glowPosArr[gCount * 3 + 1] = gn.y; glowPosArr[gCount * 3 + 2] = gn.z;
        glowColArr[gCount * 4] = gn.r; glowColArr[gCount * 4 + 1] = gn.g; glowColArr[gCount * 4 + 2] = gn.b;
        glowColArr[gCount * 4 + 3] = 0.20 * glowVis * pulse;
        glowSizeArr[gCount] = gn.size * 0.72 * pulse;
        gCount++;
      }
      if (gCount > 0) {
        for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
        gl.useProgram(glowProg);
        gl.uniformMatrix4fv(locGlow.uProj, false, proj);
        gl.uniformMatrix4fv(locGlow.uView, false, view);
        gl.uniform1f(locGlow.uPixelRatio, (isMobile ? currentDpr : Math.min(window.devicePixelRatio || 1, 2)) * 14.0);
        gl.bindBuffer(gl.ARRAY_BUFFER, glowPosBuf);
        gl.bufferData(gl.ARRAY_BUFFER, glowPosArr.subarray(0, gCount * 3), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(locGlow.aPos);
        gl.vertexAttribPointer(locGlow.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, glowColBuf);
        gl.bufferData(gl.ARRAY_BUFFER, glowColArr.subarray(0, gCount * 4), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(locGlow.aColor);
        gl.vertexAttribPointer(locGlow.aColor, 4, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, glowSizeBuf);
        gl.bufferData(gl.ARRAY_BUFFER, glowSizeArr.subarray(0, gCount), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(locGlow.aSize);
        gl.vertexAttribPointer(locGlow.aSize, 1, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.POINTS, 0, gCount);
      }
    }

    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.CULL_FACE);

    if (particles.length > 0) {
      for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
      gl.useProgram(partProg);
      gl.uniformMatrix4fv(locPart.uProj, false, proj);
      gl.uniformMatrix4fv(locPart.uView, false, view);
      gl.uniform1f(locPart.uPixelRatio, (isMobile ? currentDpr : Math.min(window.devicePixelRatio || 1, 2)) * 14.0);
      gl.bindBuffer(gl.ARRAY_BUFFER, partPosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, partPosArr.subarray(0, particles.length * 3), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(locPart.aPos);
      gl.vertexAttribPointer(locPart.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, partColBuf);
      gl.bufferData(gl.ARRAY_BUFFER, partColArr.subarray(0, particles.length * 4), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(locPart.aColor);
      gl.vertexAttribPointer(locPart.aColor, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, partSizeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, partSizeArr.subarray(0, particles.length), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(locPart.aSize);
      gl.vertexAttribPointer(locPart.aSize, 1, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, particles.length);
    }

    if (rainBlend > 0.05) {
      for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
      for (let i = 0; i < RAIN_COUNT; i++) {
        const d = rainDrops[i];
        d.oy -= d.spd * dt; d.ox -= 2.4 * dt;
        if (d.oy < -8) { d.oy += 26; d.ox = (Math.random() - 0.5) * 38; }
        const wx = eye[0] + d.ox, wy = eye[1] + d.oy, wz = eye[2] + d.oz;
        rainVerts[i * 6] = wx; rainVerts[i * 6 + 1] = wy; rainVerts[i * 6 + 2] = wz;
        rainVerts[i * 6 + 3] = wx - 0.14; rainVerts[i * 6 + 4] = wy - 1.05; rainVerts[i * 6 + 5] = wz;
      }
      gl.useProgram(rainProg);
      gl.uniformMatrix4fv(locRain.uProj, false, proj);
      gl.uniformMatrix4fv(locRain.uView, false, view);
      gl.bindBuffer(gl.ARRAY_BUFFER, rainBuf);
      gl.bufferData(gl.ARRAY_BUFFER, rainVerts, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(locRain.aPos);
      gl.vertexAttribPointer(locRain.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, RAIN_COUNT * 2);
    }

    gl.depthMask(true);
    gl.disable(gl.BLEND);

    // Multi-Pass Selective Bloom Composite on High / Enhanced Mode
    if (useBloomFBO && sceneRT && bloomA && bloomB) {
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);

      // 1. Bright extract -> bloomA
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fbo);
      gl.viewport(0, 0, bloomA.w, bloomA.h);
      gl.useProgram(extractProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sceneRT.tex);
      gl.uniform1i(locExtract.uTex, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, skyQuad);
      gl.enableVertexAttribArray(locExtract.aPos);
      gl.vertexAttribPointer(locExtract.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 2. Horizontal blur -> bloomB
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomB.fbo);
      gl.useProgram(blurProg);
      gl.bindTexture(gl.TEXTURE_2D, bloomA.tex);
      gl.uniform1i(locBlur.uTex, 0);
      gl.uniform2f(locBlur.uDir, 1.4 / bloomA.w, 0);
      gl.enableVertexAttribArray(locBlur.aPos);
      gl.vertexAttribPointer(locBlur.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 3. Vertical blur -> bloomA
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fbo);
      gl.bindTexture(gl.TEXTURE_2D, bloomB.tex);
      gl.uniform2f(locBlur.uDir, 0, 1.4 / bloomB.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 4. Composite scene + bloom -> screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(compProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sceneRT.tex);
      gl.uniform1i(locComp.uScene, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, bloomA.tex);
      gl.uniform1i(locComp.uBloom, 1);
      gl.uniform1f(locComp.uStrength, 0.16 + Math.max(atm.nightT, atm.sunsetT * 0.85) * 0.14);
      const sunWPos = [eye[0] + sdx * 400, eye[1] + sdy * 400, eye[2] + sdz * 400];
      const scx = projView[0]*sunWPos[0] + projView[4]*sunWPos[1] + projView[8]*sunWPos[2] + projView[12];
      const scy = projView[1]*sunWPos[0] + projView[5]*sunWPos[1] + projView[9]*sunWPos[2] + projView[13];
      const scw = projView[3]*sunWPos[0] + projView[7]*sunWPos[1] + projView[11]*sunWPos[2] + projView[15];
      const sunUVX = scw > 0.1 ? scx / scw * 0.5 + 0.5 : 0.5;
      const sunUVY = scw > 0.1 ? scy / scw * 0.5 + 0.5 : 0.5;
      const vfX = target[0] - eye[0], vfY = target[1] - eye[1], vfZ = target[2] - eye[2];
      const vfLen = Math.hypot(vfX, vfY, vfZ) || 1;
      const sunDot = (vfX * sdx + vfY * sdy + vfZ * sdz) / vfLen;
      const godRayAmt = scw > 0.1 && sdy > 0.02 && underwater < 0.5
        ? Math.max(0, Math.min(1, (sunDot + 0.35) / 1.1)) * (1 - atm.nightT) * (1 - rainBlend * 0.82) * (0.65 + 0.35 * mistFocus)
        : 0.0;
      gl.uniform2f(locComp.uSunScreen, sunUVX, sunUVY);
      gl.uniform1f(locComp.uGodRayAmt, godRayAmt);
      gl.uniform1f(locComp.uSunsetAmount, atm.sunsetT);
      gl.enableVertexAttribArray(locComp.aPos);
      gl.vertexAttribPointer(locComp.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.activeTexture(gl.TEXTURE0);
    }
  }

  rafId = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(rafId);
    sfx.stopAmbience();
    freeTargets();
    if (shadowRT) {
      if (shadowRT.fbo) gl.deleteFramebuffer(shadowRT.fbo);
      if (shadowRT.tex) gl.deleteTexture(shadowRT.tex);
      if (shadowRT.depth) gl.deleteRenderbuffer(shadowRT.depth);
    }
    ro?.disconnect();
    window.removeEventListener("resize", resize);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("mouseup", onMouseUp);
    window.removeEventListener("mousemove", onMouseMove);
    canvas.removeEventListener("contextmenu", onContextMenu);
    canvas.removeEventListener("mousedown", onMouseDown);
    canvas.removeEventListener("mouseleave", onMouseLeave);
    canvas.removeEventListener("wheel", onWheel);
    canvas.removeEventListener("touchstart", onTouchStart);
    canvas.removeEventListener("touchmove", onTouchMove);
  };
}
