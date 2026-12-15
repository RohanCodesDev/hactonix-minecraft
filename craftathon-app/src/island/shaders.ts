export function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error("Shader compile error:", gl.getShaderInfoLog(s));
  }
  return s;
}

export function createProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string) {
  const p = gl.createProgram()!;
  gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error("Program link error:", gl.getProgramInfoLog(p));
  }
  return p;
}

const FS_PREC = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif
`;

export const WORLD_VS = `
  attribute vec3 aPos;
  attribute vec3 aNorm;
  attribute vec2 aUV;
  attribute float aShade;
  attribute float aBlockLight;
  attribute float aWaterFlag;
  attribute float aWindFlag;

  uniform mat4 uProj;
  uniform mat4 uView;
  uniform mat4 uModel;
  uniform mat4 uLightProjView;
  uniform vec3 uOffset;
  uniform float uTime;

  varying vec2 vUV;
  varying float vShade;
  varying float vBlockLight;
  varying vec3 vWorldPos;
  varying vec3 vNorm;
  varying float vWater;
  varying float vTime;
  varying float vFoliage;
  varying vec4 vShadowCoord;

  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0) + vec4(uOffset, 0.0);
    if (aWaterFlag > 0.5 && aWaterFlag < 1.5) {
      float edgeFade = clamp(min(min(wp.x, 160.0 - wp.x), min(wp.z, 160.0 - wp.z)) * 0.25, 0.0, 1.0);
      wp.y += (sin(wp.x * 1.4 + uTime * 2.3) * 0.035 + cos(wp.z * 1.6 + uTime * 1.9) * 0.035) * edgeFade;
    }
    if (aWindFlag > 0.05 && aWaterFlag < 0.5) {
      float sway = sin(uTime * 2.4 + wp.x * 1.1 + wp.z * 0.9) * 0.075 * aWindFlag;
      wp.x += sway;
      wp.z += cos(uTime * 1.95 + wp.z * 1.2 + wp.y * 0.4) * 0.055 * aWindFlag;
    }
    vWorldPos = wp.xyz;
    vUV = aUV;
    vShade = aShade;
    vBlockLight = aBlockLight;
    vNorm = normalize(mat3(uModel) * aNorm);
    vWater = aWaterFlag;
    vTime = uTime;
    vFoliage = aWindFlag;
    vShadowCoord = uLightProjView * wp;
    gl_Position = uProj * uView * wp;
  }
`;

export const WORLD_FS = `
  ${FS_PREC}

  uniform sampler2D uAtlas;
  uniform sampler2D uShadowMap;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uAmbientColor;
  uniform vec3 uFogColor;
  uniform vec3 uSkyTop;
  uniform vec3 uCamPos;
  uniform float uRainAmount;
  uniform float uUnderwater;
  uniform float uQuality;
  uniform float uMistFocus;
  uniform float uNightAmount;
  uniform float uSunsetAmount;
  uniform float uDuskProgress;
  uniform float uGoldenMist;
  uniform float uShadowOn;
  uniform float uShadowTexel;
  uniform vec3 uPlayerLightPos;
  uniform float uPlayerLightOn;
  uniform vec3 uFwPos0;
  uniform vec3 uFwCol0;
  uniform vec3 uFwPos1;
  uniform vec3 uFwCol1;
  uniform vec3 uFwPos2;
  uniform vec3 uFwCol2;

  varying vec2 vUV;
  varying float vShade;
  varying float vBlockLight;
  varying vec3 vWorldPos;
  varying vec3 vNorm;
  varying float vWater;
  varying float vTime;
  varying float vFoliage;
  varying vec4 vShadowCoord;

  float unpackDepth(vec4 c) {
    const vec4 bitShifts = vec4(1.0, 1.0 / 255.0, 1.0 / 65025.0, 1.0 / 16581375.0);
    return dot(c, bitShifts);
  }

  float sampleSunShadow(vec4 sc, float ndlVal) {
    if (uShadowOn < 0.5) return 1.0;
    vec3 p = sc.xyz / max(0.0001, sc.w);
    p = p * 0.5 + 0.5;
    if (p.x < 0.01 || p.x > 0.99 || p.y < 0.01 || p.y > 0.99 || p.z > 0.995) return 1.0;
    float bias = 0.0024 + 0.0045 * (1.0 - clamp(ndlVal, 0.0, 1.0));
    float vis = 0.0;
    vis += step(p.z - bias, unpackDepth(texture2D(uShadowMap, p.xy)));
    vis += step(p.z - bias, unpackDepth(texture2D(uShadowMap, p.xy + vec2(-uShadowTexel, -uShadowTexel))));
    vis += step(p.z - bias, unpackDepth(texture2D(uShadowMap, p.xy + vec2(uShadowTexel, -uShadowTexel))));
    vis += step(p.z - bias, unpackDepth(texture2D(uShadowMap, p.xy + vec2(-uShadowTexel, uShadowTexel))));
    vis += step(p.z - bias, unpackDepth(texture2D(uShadowMap, p.xy + vec2(uShadowTexel, uShadowTexel))));
    return mix(1.0, mix(0.26, 1.0, vis / 5.0), uShadowOn);
  }

  float fwContrib(vec3 wp, vec3 norm, vec3 fPos, vec3 fCol, float isWater, vec3 viewDir) {
    float strength = max(fCol.r, max(fCol.g, fCol.b));
    if (strength < 0.01) return 0.0;
    vec3 toL = fPos - wp;
    float d = length(toL);
    float atten = clamp(1.0 - d / 56.0, 0.0, 1.0);
    atten = atten * atten;
    if (isWater > 0.5) {
      vec3 refl = reflect(-normalize(toL), vec3(0.0, 1.0, 0.0));
      float glint = pow(max(dot(refl, -viewDir), 0.0), 10.0) * 1.4;
      return atten * (0.35 + glint);
    }
    float diff = max(dot(norm, normalize(toL)), 0.15);
    return atten * diff;
  }

  void main() {
    vec2 uv = vUV;
    if (vWater > 3.5 && vWater < 4.5) {
      uv.y = floor(vUV.y * 16.0) / 16.0 + mod(vUV.y * 16.0 - vTime * 1.6, 1.0) / 16.0;
    } else if (vWater > 2.5 && vWater < 3.5) {
      uv.y -= vTime * 0.45;
    } else if (vWater > 0.5 && vWater < 1.5) {
      uv += vec2(sin(vTime * 0.7) * 0.002, cos(vTime * 0.6) * 0.002);
    } else if (vWater > 1.5 && vWater < 2.5) {
      uv += vec2(sin(vTime * 2.1 + vWorldPos.y * 3.0) * 0.004, cos(vTime * 1.7 + vWorldPos.x * 3.0) * 0.004);
    }

    vec4 tex = texture2D(uAtlas, uv);
    if (tex.a < 0.5 && (vWater < 0.5 || vWater > 5.5)) discard;

    vec3 viewDir = normalize(uCamPos - vWorldPos);
    vec3 nNorm = normalize(vNorm);

    // 5. Layered Voxel Clouds (coral-pink & gold undersides at Sunset, deep translucent indigo with silver-blue rim at Night)
    if (vWater > 4.5 && vWater < 5.5) {
      vec3 dayC = mix(vec3(0.88, 0.94, 0.99), vec3(1.0, 0.99, 0.96), clamp(nNorm.y * 0.5 + 0.5, 0.0, 1.0));
      vec3 underCol = mix(vec3(0.98, 0.48, 0.44), vec3(1.0, 0.78, 0.36), smoothstep(-0.3, 0.5, nNorm.x));
      vec3 sunsetC = mix(underCol, vec3(1.0, 0.86, 0.72), smoothstep(-0.2, 0.9, nNorm.y));
      vec3 nightC = mix(vec3(0.06, 0.09, 0.22), vec3(0.22, 0.34, 0.56), smoothstep(-0.1, 0.95, nNorm.y));
      vec3 cCol = mix(dayC, sunsetC, uSunsetAmount);
      cCol = mix(cCol, nightC, uNightAmount);
      cCol = mix(cCol, vec3(0.45, 0.50, 0.58), uRainAmount * 0.75);
      cCol += uFwCol0 * fwContrib(vWorldPos, nNorm, uFwPos0, uFwCol0, 0.0, viewDir) * 0.7;
      cCol += uFwCol1 * fwContrib(vWorldPos, nNorm, uFwPos1, uFwCol1, 0.0, viewDir) * 0.7;
      cCol += uFwCol2 * fwContrib(vWorldPos, nNorm, uFwPos2, uFwCol2, 0.0, viewDir) * 0.7;
      float cloudAlpha = mix(0.86, 0.42, uNightAmount);
      gl_FragColor = vec4(cCol, cloudAlpha);
      return;
    }

    // 4. Animated Waterfall Cascade (subtle pale-cyan moonlit shimmer at Night)
    if (vWater > 3.5 && vWater < 4.5) {
      float foam = 0.85 + 0.15 * sin(vTime * 8.0 + vWorldPos.y * 2.4);
      vec3 wfDay = mix(tex.rgb * (uAmbientColor + uSunColor * 0.55), vec3(0.86, 0.96, 1.0), 0.35);
      float moonShimmer = 0.84 + 0.16 * sin(vTime * 5.2 + vWorldPos.y * 1.9);
      vec3 wfNight = mix(vec3(0.18, 0.42, 0.58), vec3(0.38, 0.86, 0.94), 0.52) * moonShimmer;
      vec3 wfCol = mix(wfDay, wfNight, uNightAmount * 0.82) * foam;
      gl_FragColor = vec4(wfCol, 0.86);
      return;
    }

    // 3. Lighthouse Volumetric Golden Beam
    if (vWater > 2.5 && vWater < 3.5) {
      float tipFade = pow(max(0.0001, clamp(vBlockLight, 0.0, 1.0)), 1.65);
      float glowMix = clamp(max(uNightAmount, uSunsetAmount * 0.98), 0.0, 1.0);
      float pulse = 0.90 + 0.10 * sin(vTime * 3.0);
      vec3 beamCol = mix(vec3(1.0, 0.96, 0.78), vec3(1.65, 1.16, 0.42), glowMix) * pulse;
      float beamAlpha = mix(0.12, 0.56, glowMix) * tipFade;
      gl_FragColor = vec4(beamCol, beamAlpha);
      return;
    }

    // 2. Swirling Nether Portal Glow
    if (vWater > 1.5 && vWater < 2.5) {
      float pulse = 0.88 + 0.18 * sin(vTime * 4.5 + vWorldPos.y * 2.0);
      gl_FragColor = vec4(tex.rgb * vec3(1.25, 0.85, 1.48) * pulse, 0.86);
      return;
    }

    vec2 tileCoord = floor(vUV * 16.0);
    float tileId = tileCoord.y * 16.0 + tileCoord.x;
    bool isSmoothTile = abs(tileId - 81.0) < 0.5 || abs(tileId - 47.0) < 0.5 || abs(tileId - 67.0) < 0.5 || abs(tileId - 19.0) < 0.5 || abs(tileId - 48.0) < 0.5;

    // Material-Aware Micro-Relief Normal Bump (stronger crisp relief on stone/wood, sleek on snow/crystals)
    if (uQuality > 0.5 && (vWater < 0.5 || vWater > 5.5)) {
      vec2 tileMin = tileCoord / 16.0 + vec2(0.0016);
      vec2 tileMax = tileMin + vec2(1.0 / 16.0 - 0.0032);
      float eps = 1.0 / 256.0;
      float lumC = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
      float lumX = dot(texture2D(uAtlas, clamp(uv + vec2(eps, 0.0), tileMin, tileMax)).rgb, vec3(0.299, 0.587, 0.114));
      float lumY = dot(texture2D(uAtlas, clamp(uv + vec2(0.0, eps), tileMin, tileMax)).rgb, vec3(0.299, 0.587, 0.114));
      float baseBump = isSmoothTile ? 0.85 : 2.65;
      float bumpGain = mix(baseBump, baseBump * 0.65, uMistFocus);
      float gx = (lumC - lumX) * bumpGain;
      float gy = (lumC - lumY) * bumpGain;
      if (abs(nNorm.y) > 0.7) nNorm = normalize(nNorm + vec3(gx, 0.0, gy));
      else if (abs(nNorm.z) > 0.7) nNorm = normalize(nNorm + vec3(gx, -gy, 0.0));
      else nNorm = normalize(nNorm + vec3(0.0, -gy, gx));
    }

    float ndl = max(dot(nNorm, normalize(uSunDir)), 0.0);
    // Moving drifting voxel cloud shadows on sunlit terrain in Day
    float cloudShadow = 1.0;
    if (uSunDir.y > 0.08 && uRainAmount < 0.65 && (vWater < 0.5 || vWater > 5.5)) {
      float cloudDriftX = sin(vTime * 0.032) * 32.0;
      float cloudDriftZ = sin(vTime * 0.024) * 10.0;
      float cField = sin((vWorldPos.x - cloudDriftX) * 0.095) * cos((vWorldPos.z - cloudDriftZ) * 0.085);
      cloudShadow = 1.0 - smoothstep(0.32, 0.72, cField) * 0.24 * clamp(uSunDir.y * 2.0, 0.0, 1.0);
    }

    // Directional Sun Shadow Map + Cloud Shadow + High-Contrast Sunlit/Shadow Split + Colored Voxel AO
    float sunShadow = sampleSunShadow(vShadowCoord, ndl);
    float hemi = nNorm.y * 0.5 + 0.5;
    vec3 stdHemi = uAmbientColor * mix(vec3(0.56, 0.72, 0.98), vec3(1.04, 1.04, 1.02), hemi);
    vec3 sunsetHemi = mix(vec3(0.16, 0.11, 0.23), vec3(0.98, 0.58, 0.44) * 0.52, hemi);
    vec3 skyLit = mix(stdHemi, sunsetHemi, uSunsetAmount) + uSunColor * (ndl * 1.24 * sunShadow * cloudShadow);
    float aoVal = clamp(vShade, 0.0, 1.0);
    vec3 aoTint = mix(mix(vec3(0.54, 0.68, 0.92), vec3(0.40, 0.30, 0.54), uSunsetAmount), vec3(1.0), aoVal);
    vec3 voxCell = floor(vWorldPos - nNorm * 0.02);
    float vHash = fract(sin(dot(voxCell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    vec3 vTint = mix(vec3(0.97, 0.99, 1.03), vec3(1.03, 1.00, 0.96), vHash);
    vec3 litColor = tex.rgb * skyLit * aoVal * aoTint * vTint;

    if (vWater < 0.5 || vWater > 5.5) {
      float macroVar = 0.93 + 0.08 * (sin(vWorldPos.x * 0.19) * cos(vWorldPos.z * 0.21) + 0.5 * sin((vWorldPos.x - vWorldPos.z) * 0.11));
      litColor *= macroVar;
      if (vWorldPos.y > 9.0 && vWorldPos.y < 19.0 && uSunDir.y > 0.12) {
        float dapple = 0.91 + 0.16 * smoothstep(0.15, 0.88, sin(vWorldPos.x * 0.95 + vTime * 0.42) * cos(vWorldPos.z * 1.05 - vTime * 0.36));
        litColor *= mix(1.0, dapple, 0.52);
      }
      // Fake Micro-Bevels on block edges (top rim catch-light + subtle seam darkening up close)
      if (vWater < 0.5) {
        vec2 localUV = fract(vUV * 16.0);
        float edgeDist = min(min(localUV.x, 1.0 - localUV.x), min(localUV.y, 1.0 - localUV.y));
        float topRim = step(localUV.y, 0.055) * 0.065;
        float seamShade = (1.0 - smoothstep(0.0, 0.032, edgeDist)) * 0.075;
        float bevelFade = smoothstep(75.0, 14.0, length(uCamPos - vWorldPos));
        litColor *= 1.0 + (topRim - seamShade) * bevelFade;
      }
      // Material-aware Roughness Specular masked by Sun Shadow
      vec3 Hsurf = normalize(normalize(uSunDir) + viewDir);
      float specPow = isSmoothTile ? mix(54.0, 68.0, uRainAmount) : mix(14.0, 38.0, uRainAmount);
      float wetBoost = isSmoothTile ? mix(0.42, 0.56, uRainAmount) : mix(0.06, 0.34, uRainAmount);
      if (uQuality > 0.5 || uRainAmount > 0.1 || isSmoothTile) {
        float microSpec = pow(max(dot(nNorm, Hsurf), 0.0001), specPow);
        litColor += (uSunColor + vec3(0.24, 0.30, 0.45) * uRainAmount) * microSpec * wetBoost * mix(0.15, 1.0, sunShadow);
      }
      float luma = dot(litColor, vec3(0.299, 0.587, 0.114));
      litColor = mix(vec3(luma), litColor, 1.14);
    }

    // Stronger Subsurface Leaf & Hanging Vine Translucency + Night Tree Bioluminescence
    if (vFoliage > 0.12 && vWater < 0.5) {
      float sunBack = pow(max(dot(-viewDir, normalize(uSunDir)), 0.0001), 2.4);
      float rimGlow = pow(max(1.0 - abs(dot(normalize(vNorm), viewDir)), 0.0001), 2.0) * 0.48;
      litColor += tex.rgb * uSunColor * vec3(0.55, 0.74, 0.28) * (sunBack * 1.25 + rimGlow) * mix(0.35, 1.0, sunShadow);
      float bioPulse = 0.88 + 0.12 * sin(vWorldPos.x * 0.5 + vWorldPos.z * 0.5 + vTime * 1.4);
      litColor += tex.rgb * vec3(0.16, 0.60, 0.62) * uNightAmount * 0.36 * bioPulse * vShade;
    }

    // Luminous Lily Pads & Lotuses at night
    if (vWater > 5.5 && vWater < 6.5) {
      litColor += vec3(0.16, 0.92, 0.74) * uNightAmount * 0.55;
    }

    // Ambient Night & Mist Illumination on HACKTONIX 27 Sky Banner (glowing golden plate + crisp dark lettering)
    if (vWater > 7.5 && vWater < 8.5) {
      float bannerBoost = max(uNightAmount, uMistFocus * 0.45);
      if (vBlockLight > 0.35) {
        litColor = mix(litColor, tex.rgb * vec3(1.12, 0.94, 0.56) * max(vShade, 0.78), bannerBoost * 0.85);
      } else {
        litColor = mix(litColor, tex.rgb * vec3(0.24, 0.26, 0.34) * max(vShade, 0.65), bannerBoost * 0.55);
      }
    }

    // Upward-traveling emerald energy pulses along Floating Sky Citadel Tethers
    if (vWater > 8.5) {
      float pulseWave = pow(max(0.0, sin(vWorldPos.y * 0.90 - vTime * 3.4)), 5.0);
      float pulseSub = pow(max(0.0, sin(vWorldPos.y * 0.90 - vTime * 3.4 + 2.2)), 6.0) * 0.45;
      litColor += vec3(0.18, 0.98, 0.62) * (pulseWave * 0.90 + pulseSub) * (0.55 + 0.65 * uNightAmount);
    }

    // Sequential Dusk Torch Ignition + Balanced Point Lights (softly lights parts of island without oversaturating)
    float flicker = 0.94 + 0.06 * sin(vTime * 9.0 + vWorldPos.x * 2.1 + vWorldPos.z * 1.7);
    float blRaw = clamp(vBlockLight, 0.0, 1.0);
    float nightBoost = max(uNightAmount, uSunsetAmount * 0.75);
    float igniteGate = smoothstep(0.0, 0.22, uDuskProgress - clamp((vWorldPos.y - 9.0) / 26.0, 0.0, 0.78));
    float bl = blRaw > 0.001 ? pow(blRaw, 1.85) * flicker * (0.18 + 0.84 * igniteGate * (0.45 + 0.45 * nightBoost)) : 0.0;

    vec3 ptCol = vec3(1.04, 0.70, 0.32);
    if (vWorldPos.x < 54.0 && vWorldPos.z > 74.0 && vWorldPos.z < 90.0) {
      ptCol = vec3(0.84, 0.42, 1.12);
    } else if (vWorldPos.x > 102.0 || vWorldPos.y > 28.0) {
      ptCol = vec3(0.28, 0.88, 0.94);
    }
    vec3 torchGlow = tex.rgb * ptCol * (bl * 0.50) * vShade;
    float bloom = blRaw > 0.88 ? pow((blRaw - 0.88) / 0.12, 1.8) * (0.02 + 0.06 * nightBoost) * igniteGate : 0.0;
    litColor += torchGlow + ptCol * bloom;

    // Walk Mode Subtle Cozy Handheld Lantern Light (warms nearby blocks without blowing out wood/chests)
    if (uPlayerLightOn > 0.5) {
      float dPl = length(vWorldPos - uPlayerLightPos);
      float plFalloff = pow(clamp(1.0 - dPl / 7.5, 0.0, 1.0), 1.8);
      litColor += tex.rgb * vec3(0.42, 0.28, 0.14) * plFalloff * (0.18 + 0.36 * nightBoost);
    }

    // Dynamic Firework Point-Light Flashes lighting up terrain, water & clouds
    float isW = (vWater > 0.5 && vWater < 1.5) ? 1.0 : 0.0;
    litColor += uFwCol0 * fwContrib(vWorldPos, nNorm, uFwPos0, uFwCol0, isW, viewDir) * (vWater > 0.5 ? 1.1 : 0.85);
    litColor += uFwCol1 * fwContrib(vWorldPos, nNorm, uFwPos1, uFwCol1, isW, viewDir) * (vWater > 0.5 ? 1.1 : 0.85);
    litColor += uFwCol2 * fwContrib(vWorldPos, nNorm, uFwPos2, uFwCol2, isW, viewDir) * (vWater > 0.5 ? 1.1 : 0.85);

    // Water depth absorption & underwater caustics on shallow seabed
    if (vWater < 0.5 && vWorldPos.y < 8.86 && uUnderwater < 0.5) {
      float waterDepth = clamp(8.86 - vWorldPos.y, 0.0, 6.5);
      if (waterDepth < 4.8 && uSunDir.y > 0.02) {
        float cWave = sin(vWorldPos.x * 1.9 + vTime * 2.2 + sin(vWorldPos.z * 1.4 - vTime * 1.5))
                    + cos(vWorldPos.z * 2.1 - vTime * 1.8 + sin(vWorldPos.x * 1.3 + vTime * 1.3));
        float caustic = smoothstep(1.05, 1.95, cWave) * (1.0 - waterDepth / 5.0) * clamp(uSunDir.y * 1.6, 0.0, 1.0);
        litColor += uSunColor * vec3(0.30, 0.48, 0.44) * caustic * mix(0.65, 1.1, uQuality);
      }
      vec3 deepSeaCol = vec3(0.05, 0.22, 0.34) * max(uAmbientColor * 1.8, vec3(0.08, 0.12, 0.22));
      litColor = mix(litColor, deepSeaCol, clamp(waterDepth * 0.16, 0.0, 0.86));
    }

    // Reflective Water Shader (Deep Twilight Blue at Sunset, Darkened at Night + Bioluminescent Shore + Wet Rain Ripples)
    if (vWater > 0.5 && vWater < 1.5) {
      vec3 sunsetWaterCol = vec3(0.114, 0.231, 0.361) * (0.65 + 0.35 * ndl);
      litColor = mix(litColor, sunsetWaterCol, uSunsetAmount * 0.86);
      vec3 nightWaterCol = litColor * vec3(0.14, 0.20, 0.38);
      litColor = mix(litColor, nightWaterCol, uNightAmount * 0.88);
      litColor += vec3(0.66, 0.44, 0.18) * bl * (0.24 + 0.38 * max(uNightAmount, uSunsetAmount * 0.65));

      float rx = sin(vWorldPos.x * 2.2 + vTime * 2.5 + vWorldPos.z * 0.9) * 0.056
               + cos(vWorldPos.x * 4.3 - vTime * 1.9) * 0.022;
      float rz = cos(vWorldPos.z * 2.5 - vTime * 2.1 + vWorldPos.x * 0.8) * 0.056
               + sin(vWorldPos.z * 4.1 + vTime * 1.7) * 0.022;
      vec3 wNorm = normalize(vec3(rx, 1.0, rz));
      float fresnel = pow(max(1.0 - max(dot(wNorm, viewDir), 0.0), 0.0001), 2.5);
      vec3 skyRefl = mix(uFogColor, uSkyTop, 0.36);
      // Sheltered lagoon canopy/island reflection tinted subtly with rippled green foliage bounce
      float lagoonMask = smoothstep(32.0, 6.0, length(vWorldPos.xz - vec2(76.0, 88.0)));
      float rippleBand = 0.72 + 0.28 * sin(vWorldPos.x * 2.4 + vWorldPos.z * 1.9 + wNorm.x * 16.0);
      vec3 canopyRefl = mix(skyRefl, vec3(0.18, 0.44, 0.24) * max(uAmbientColor * 2.0, vec3(0.48)) * rippleBand, lagoonMask * 0.54 * (1.0 - uNightAmount * 0.75));
      litColor = mix(litColor, canopyRefl, fresnel * mix(0.56, 0.76, uQuality) * (1.0 - uRainAmount * 0.38));

      vec3 H = normalize(normalize(uSunDir) + viewDir);
      float specDot = max(dot(wNorm, H), 0.0);
      float spec = specDot > 0.001 ? pow(specDot, mix(uQuality > 0.5 ? 64.0 : 44.0, 34.0, uSunsetAmount)) : 0.0;
      litColor += uSunColor * spec * sunShadow * mix(uQuality > 0.5 ? 1.08 : 0.82, 1.52, uSunsetAmount) * (1.0 - uRainAmount * 0.75);
      // Subtle shallow wave-crest shimmer so the water surface plane reads unmistakably near piers & beaches
      float crest = smoothstep(0.62, 0.96, sin(vWorldPos.x * 1.8 - vWorldPos.z * 1.4 + vTime * 2.2) * 0.5 + 0.5);
      litColor += mix(vec3(0.10, 0.20, 0.24), vec3(0.06, 0.10, 0.18), uNightAmount) * crest * (1.0 - uRainAmount * 0.5);

      // Crisp 1-voxel shoreline & pier-piling foam collar + night cyan bioluminescent ripples
      if (vFoliage > 0.2) {
        float foamWave = 0.36 + 0.64 * smoothstep(0.18, 0.86, sin(vWorldPos.x * 3.1 + vWorldPos.z * 2.7 + vTime * 2.4) * 0.5 + 0.5);
        vec3 dayFoam = vec3(0.95, 0.99, 1.0) * max(uSunColor * 0.85 + uAmbientColor * 0.55, vec3(0.86));
        vec3 bioFoam = vec3(0.14, 0.98, 0.92);
        litColor = mix(litColor, mix(dayFoam, bioFoam, uNightAmount * 0.92), vFoliage * foamWave * (0.76 + uNightAmount * 0.22));
      }

      // Rain expanding white ripple rings across water surface
      if (uRainAmount > 0.05) {
        vec2 cell = floor(vWorldPos.xz * 0.55);
        vec2 fpos = fract(vWorldPos.xz * 0.55) - 0.5;
        float seed = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
        float phase = fract(vTime * 1.65 + seed);
        float ring = smoothstep(0.06, 0.0, abs(length(fpos) - phase * 0.45)) * (1.0 - phase);
        litColor = mix(litColor, vec3(0.88, 0.95, 1.0), ring * uRainAmount * 0.55);
      }

      if (vWorldPos.x > 62.0 && vWorldPos.x < 86.0 && vWorldPos.z > 62.0 && vWorldPos.z < 114.0) {
        float streak = smoothstep(0.62, 0.95, sin(vWorldPos.z * 2.1 - vTime * 3.8 + sin(vWorldPos.x * 1.6)) * 0.5 + 0.5);
        litColor = mix(litColor, mix(vec3(0.86, 0.96, 0.98) * max(uAmbientColor * 1.8, vec3(0.35)), vec3(0.24, 0.86, 0.88), uNightAmount * 0.5), streak * 0.34);
      }
      float dw1 = length(vWorldPos.xz - vec2(67.5, 60.0));
      float dw2 = length(vWorldPos.xz - vec2(109.5, 59.5));
      float wSplash = max(
        smoothstep(4.6, 0.4, dw1) * smoothstep(0.35, 0.92, sin(dw1 * 4.4 - vTime * 6.5) * 0.5 + 0.5),
        smoothstep(4.4, 0.4, dw2) * smoothstep(0.35, 0.92, sin(dw2 * 4.4 - vTime * 6.5) * 0.5 + 0.5)
      );
      if (wSplash > 0.01) {
        litColor = mix(litColor, vec3(0.92, 0.98, 1.0) * max(uAmbientColor * 1.9, vec3(0.42)), wSplash * 0.72);
      }
    }

    // Atmospheric Aurora-Mist, Valley Fog & Golden Mist Weather (clean, airy Day/Sunset)
    float dist = length(uCamPos - vWorldPos);
    float fogStart = mix(mix(125.0, 94.0, uMistFocus), 3.5, uUnderwater);
    float fogSpan = mix(mix(220.0, 170.0, uMistFocus), 28.0, uUnderwater);
    float horizonFog = clamp((dist - fogStart) / fogSpan, 0.0, 1.0);
    float valleyWisp = 0.55 + 0.45 * sin(vWorldPos.x * 0.13 + vTime * 0.26) * cos(vWorldPos.z * 0.11 - vTime * 0.20);
    float valleyMist = smoothstep(16.0, 8.8, vWorldPos.y) * smoothstep(28.0, 84.0, dist) * valleyWisp * (0.045 + 0.055 * uMistFocus) * (1.0 - uUnderwater);
    float mtnWisp = 0.70 + 0.30 * sin(vWorldPos.x * 0.09 - vTime * 0.18 + vWorldPos.y * 0.15);
    float mountainMist = smoothstep(22.0, 40.0, vWorldPos.y) * smoothstep(26.0, 78.0, dist) * mtnWisp * (0.055 + 0.065 * uMistFocus) * (1.0 - uUnderwater);
    float auroraVeil = uMistFocus * 0.055 * smoothstep(24.0, 78.0, dist) * (0.65 + 0.35 * sin(vWorldPos.x * 0.07 + vTime * 0.28)) * (1.0 - uUnderwater);

    // Golden Mist weather hovering low over the central cove & behind-Prizes hidden grotto
    float gCove = smoothstep(28.0, 4.0, length(vWorldPos.xz - vec2(78.0, 96.0))) + smoothstep(22.0, 4.0, length(vWorldPos.xz - vec2(80.0, 61.0)));
    float goldenMistAmt = uGoldenMist * clamp(gCove, 0.0, 1.0) * smoothstep(15.5, 8.5, vWorldPos.y) * (0.42 + 0.35 * valleyWisp) * (1.0 - uUnderwater);

    float fogFactor = clamp(max(horizonFog, max(auroraVeil, max(mountainMist, valleyMist))), 0.0, 1.0);
    if (vWater > 7.5 && vWater < 8.5) fogFactor *= 0.22;
    float aurWave = 0.5 + 0.5 * sin(vWorldPos.x * 0.055 + vWorldPos.z * 0.035 + vTime * 0.32);
    vec3 aurTint = mix(vec3(0.58, 0.92, 0.88), vec3(0.84, 0.78, 0.98), aurWave);
    vec3 mistTint = mix(vec3(0.804, 0.902, 0.961), vec3(0.92, 0.60, 0.42), uSunsetAmount);
    vec3 baseMist = mix(uFogColor, mistTint, clamp((mountainMist + valleyMist) * 1.15, 0.0, 0.34));
    vec3 mistCol = mix(baseMist, mix(baseMist, aurTint, 0.45), uMistFocus * 0.42);
    vec3 fogCol = mix(mistCol, vec3(0.07, 0.26, 0.46), uUnderwater);
    if (uUnderwater < 0.5 && uSunDir.y > -0.05) {
      float sunScatter = pow(max(dot(-viewDir, normalize(uSunDir)), 0.0001), 4.2);
      float valleyHaze = clamp(1.0 - vWorldPos.y / 65.0, 0.25, 1.0);
      float thinBeam = smoothstep(0.42, 0.95, sin(vWorldPos.x * 0.28 - vWorldPos.y * 0.44 + vTime * 0.32) * 0.5 + 0.5);
      fogCol += uSunColor * vec3(0.30, 0.26, 0.14) * (sunScatter * valleyHaze * (0.62 + 0.42 * uMistFocus) + thinBeam * 0.16 * uMistFocus) * (1.0 - uRainAmount * 0.75) * (1.0 - uNightAmount);
    }

    // ACES Filmic Tone Mapping applied to lit world surfaces BEFORE distance fog so horizon & ocean match Sky Dome 1:1
    vec3 x = litColor * 0.90;
    vec3 toneLit = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);

    vec3 finalRGB = mix(toneLit, fogCol, fogFactor);
    finalRGB = mix(finalRGB, vec3(1.0, 0.80, 0.42), clamp(goldenMistAmt, 0.0, 0.58));

    float oceanExpFog = 1.0 - exp(-pow(max(0.0, dist - 105.0) / 145.0, 2.0));
    if (vWater > 7.5 && vWater < 8.5) oceanExpFog *= 0.20;
    finalRGB = mix(finalRGB, uFogColor, clamp(oceanExpFog * (1.0 - uUnderwater), 0.0, 1.0));
    if (uUnderwater > 0.5 && vWater < 0.5) {
      finalRGB = mix(finalRGB, finalRGB * vec3(0.62, 0.84, 1.10), 0.55);
    }

    float waterBaseAlpha = clamp(mix(0.74, 0.86, uNightAmount) + vFoliage * 0.16, 0.0, 1.0);
    float alpha = (vWater > 0.5 && vWater < 1.5) ? mix(waterBaseAlpha, 1.0, clamp(oceanExpFog * (1.0 - uUnderwater), 0.0, 1.0)) : 1.0;
    gl_FragColor = vec4(finalRGB, alpha);
  }
`;

export const SKY_VS = `
  attribute vec2 aPos;
  varying vec2 vScreen;
  void main() {
    vScreen = aPos;
    gl_Position = vec4(aPos, 0.9999, 1.0);
  }
`;

export const SKY_FS = `
  ${FS_PREC}
  varying vec2 vScreen;
  uniform mat4 uInvProjView;
  uniform vec3 uCamPos;
  uniform vec3 uSkyTop;
  uniform vec3 uSkyHorizon;
  uniform vec3 uSunDir;
  uniform float uNightAmount;
  uniform float uSunsetAmount;
  uniform float uRainAmount;
  uniform float uUnderwater;
  uniform float uQuality;
  uniform float uTime;
  uniform float uMistFocus;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float skyNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec4 worldFar = uInvProjView * vec4(vScreen, 1.0, 1.0);
    vec3 dir = normalize(worldFar.xyz / worldFar.w - uCamPos);

    float h = clamp(dir.y * 1.35, 0.0, 1.0);
    float skySmooth = h * h * (3.0 - 2.0 * h);
    vec3 sky = mix(uSkyHorizon, uSkyTop, skySmooth);
    // Sunset 3-stop sky gradient: gold horizon (#ffb35c) -> coral mid-sky (#d96b52) -> dusk violet top (#2b244d)
    if (uSunsetAmount > 0.01) {
      float coralBand = exp(-pow((h - 0.28) / 0.22, 2.0));
      sky = mix(sky, vec3(0.851, 0.420, 0.322), coralBand * uSunsetAmount * 0.78);
    }

    // Glowing Voxel Sun (enlarged low-horizon golden anchor in Sunset)
    vec3 sDir = normalize(uSunDir);
    vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), sDir + vec3(0.001, 0.0, 0.0)));
    vec3 up = cross(sDir, right);
    float sunVis = (1.0 - uRainAmount * 0.88) * (1.0 - uNightAmount * 0.95);
    float sunHalf = mix(0.085, 0.115, uSunsetAmount);
    float haloHalf = mix(0.16, 0.24, uSunsetAmount);
    if (dot(dir, sDir) > 0.0 && sunVis > 0.05) {
      float sx = abs(dot(dir - sDir, right));
      float sy = abs(dot(dir - sDir, up));
      if (sx < sunHalf && sy < sunHalf) {
        vec3 coreCol = mix(vec3(1.0, 0.96, 0.72), vec3(1.0, 0.82, 0.42), uSunsetAmount);
        vec3 rimCol = vec3(1.0, 0.55, 0.26);
        float isRim = step(sunHalf * 0.62, max(sx, sy));
        sky = mix(sky, mix(coreCol, rimCol, isRim * uSunsetAmount), sunVis);
      } else if (sx < haloHalf && sy < haloHalf) {
        sky += vec3(0.42, 0.24, 0.10) * (1.0 - max(sx, sy) / haloHalf) * sunVis;
      }
    }
    if (sunVis > 0.08 && sDir.y > -0.05) {
      float sunGlow = pow(max(dot(dir, sDir), 0.0), 3.6);
      float thinShafts = smoothstep(0.32, 0.96, sin((dir.x * 20.0 - dir.y * 13.0) + uTime * 0.28) * 0.5 + 0.5);
      vec3 gTint = mix(vec3(0.36, 0.38, 0.24), vec3(0.88, 0.42, 0.18), uSunsetAmount);
      sky += gTint * sunGlow * (0.35 + 0.75 * thinShafts) * sunVis * clamp(1.0 - dir.y * 1.3, 0.0, 1.0) * (0.55 + 0.65 * uMistFocus);
    }

    // High Atmospheric Rainbow (Day)
    if (sDir.y > 0.08 && uRainAmount < 0.65 && uNightAmount < 0.3 && dir.y > 0.02 && dir.z < -0.08) {
      float rbR = length(vec2(dir.x - 0.16, dir.y - 0.02));
      float band = (rbR - 0.38) / 0.065;
      if (band > 0.0 && band < 1.0) {
        float arcMask = sin(band * 3.14159) * smoothstep(0.02, 0.16, dir.y) * smoothstep(-0.08, -0.35, dir.z);
        vec3 rbSpec = 0.5 + 0.5 * cos(6.28318 * (band * 0.80 + vec3(0.0, 0.33, 0.67)));
        float rbAlpha = arcMask * (1.0 - uNightAmount) * clamp((sDir.y - 0.08) * 3.0, 0.0, 1.0) * 0.22;
        sky = mix(sky, rbSpec, rbAlpha);
      }
    }

    // Twinkling Pinpoint Spherical Starfield (Night, tiny crisp dots)
    float starVis = uNightAmount * (1.0 - uRainAmount * 0.92);
    if (starVis > 0.04 && dir.y > 0.015) {
      float lat = asin(clamp(dir.y, -1.0, 1.0));
      vec2 starUV = vec2(atan(dir.z, dir.x) * max(0.25, cos(lat)), lat) * 90.0;
      vec2 grid = floor(starUV);
      float star = hash(grid);
      if (star > 0.965) {
        vec2 offset = vec2(fract(star * 17.3), fract(star * 31.7)) * 0.5 - 0.25;
        float d = length(fract(starUV) - 0.5 - offset);
        float dotMask = smoothstep(0.14, 0.03, d);
        float twinkle = 0.45 + 0.55 * sin(uTime * (2.2 + star * 4.5) + star * 90.0);
        vec3 stCol = mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.92, 0.74), fract(star * 43.0));
        sky += stCol * dotMask * starVis * twinkle * (0.60 + 0.65 * (star - 0.965) / 0.035);
      }
      vec2 fineUV = starUV * 1.65 + vec2(17.3);
      vec2 fineGrid = floor(fineUV);
      float star2 = hash(fineGrid);
      if (star2 > 0.972) {
        vec2 off2 = vec2(fract(star2 * 13.7), fract(star2 * 29.3)) * 0.5 - 0.25;
        float d2 = length(fract(fineUV) - 0.5 - off2);
        float dot2 = smoothstep(0.11, 0.02, d2);
        float tw2 = 0.40 + 0.60 * cos(uTime * 3.1 + star2 * 120.0);
        sky += vec3(0.84, 0.90, 1.0) * dot2 * starVis * tw2 * 0.60;
      }
    }

    // Framed Crescent Moon tucked cleanly below top edge & above HACKTONIX 27 (Night)
    if (starVis > 0.04) {
      vec3 moonDir = normalize(vec3(-0.14, 0.13, -0.98));
      float md = dot(dir, moonDir);
      if (md > 0.0) {
        vec3 mRight = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
        vec3 mUp = cross(moonDir, mRight);
        vec2 mPos = vec2(dot(dir - moonDir, mRight), dot(dir - moonDir, mUp));
        float distMain = length(mPos);
        float distCut = length(mPos - vec2(0.032, 0.020));
        float crescent = smoothstep(0.076, 0.068, distMain) * smoothstep(0.056, 0.066, distCut);
        float moonHalo = exp(-distMain * 12.0) * 0.40;
        sky += vec3(0.62, 0.78, 1.0) * moonHalo * starVis;
        sky = mix(sky, vec3(0.96, 0.98, 1.0), crescent * starVis);
      }
    }

    // Silky Curved Translucent Teal & Violet Aurora Ribbon (soft feathered edges, zero vertical bars)
    float aurStrength = max(uNightAmount, uMistFocus * 0.22);
    if (aurStrength > 0.04 && dir.y > 0.03 && uRainAmount < 0.78) {
      float ribbonCurve = 0.20 + 0.06 * sin(dir.x * 2.2 + uTime * 0.18) + 0.03 * cos(dir.x * 3.4 - uTime * 0.12);
      float ribbonMask = exp(-pow((dir.y - ribbonCurve) / 0.13, 2.0));
      float vertFeather = smoothstep(0.03, 0.18, dir.y) * smoothstep(0.62, 0.24, dir.y);
      float silkWave = 0.72 + 0.28 * sin(dir.x * 2.0 + dir.z * 1.4 + uTime * 0.24);
      float northBias = smoothstep(0.25, -0.35, dir.z);
      vec3 nightAur = mix(vec3(0.10, 0.88, 0.76), vec3(0.58, 0.34, 0.94), 0.5 + 0.5 * sin(dir.x * 2.4 + uTime * 0.25));
      vec3 dayAur = mix(vec3(0.36, 0.88, 0.80), vec3(0.76, 0.60, 0.96), 0.5 + 0.5 * sin(dir.x * 2.2 - uTime * 0.18));
      vec3 aurCol = mix(dayAur, nightAur, uNightAmount);
      float aurAlpha = ribbonMask * vertFeather * silkWave * mix(0.35, 1.0, northBias * uNightAmount + (1.0 - uNightAmount) * 0.5);
      sky += aurCol * aurAlpha * aurStrength * (1.0 - uRainAmount * 0.8) * mix(0.12, 0.44, uNightAmount);
    }

    // Soft Drifting Atmospheric Sky Clouds (Coral-pink & Gold at Sunset, deep translucent indigo at Night)
    if (dir.y > 0.03) {
      vec2 cUV = dir.xz / (dir.y + 0.16) * 1.4 + vec2(uTime * 0.014, uTime * 0.005);
      float cn = skyNoise(cUV) * 0.65 + skyNoise(cUV * 2.2 - vec2(uTime * 0.008)) * 0.35;
      float cMask = smoothstep(0.56 - uRainAmount * 0.14, 0.86, cn) * smoothstep(0.03, 0.24, dir.y) * smoothstep(0.95, 0.35, dir.y);
      vec3 dayCloud = mix(vec3(0.88, 0.94, 0.99), vec3(1.0, 0.95, 0.86), clamp(dot(dir, sDir) * 0.5 + 0.5, 0.0, 1.0));
      vec3 sunsetCloud = mix(vec3(0.98, 0.48, 0.44), vec3(1.0, 0.78, 0.38), clamp(dot(dir, sDir) * 0.5 + 0.5, 0.0, 1.0));
      vec3 cloudCol = mix(dayCloud, sunsetCloud, uSunsetAmount);
      cloudCol = mix(cloudCol, vec3(0.08, 0.12, 0.26), uNightAmount);
      sky = mix(sky, cloudCol, cMask * (0.48 - uNightAmount * 0.32));
    }

    // Subtle Distant Archipelago Silhouettes (faded softly into horizon so no dark equator band forms)
    if (dir.y > 0.002 && dir.y < 0.060) {
      float az = atan(dir.z, dir.x + 0.0001);
      float silH = 0.026 * max(0.0, sin(az * 5.0 + 0.8) * 0.6 + cos(az * 9.0 - 0.4) * 0.4);
      if (dir.y < silH) {
        float silFade = smoothstep(silH, 0.002, dir.y) * smoothstep(0.0, 0.010, dir.y);
        vec3 silCol = mix(uSkyHorizon, vec3(0.32, 0.46, 0.62), 0.18 + uNightAmount * 0.24);
        sky = mix(sky, silCol, silFade * 0.42);
      }
    }

    if (uUnderwater > 0.5) {
      sky = mix(vec3(0.05, 0.17, 0.42), vec3(0.09, 0.28, 0.62), clamp(dir.y * 0.5 + 0.5, 0.0, 1.0));
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

export const PART_VS = `
  attribute vec3 aPos;
  attribute vec4 aColor;
  attribute float aSize;
  uniform mat4 uProj;
  uniform mat4 uView;
  uniform float uPixelRatio;
  varying vec4 vColor;
  void main() {
    vec4 vp = uView * vec4(aPos, 1.0);
    gl_Position = uProj * vp;
    gl_PointSize = clamp(aSize * uPixelRatio / max(0.8, -vp.z), 2.0, 36.0);
    vColor = aColor;
  }
`;

export const PART_FS = `
  ${FS_PREC}
  varying vec4 vColor;
  void main() {
    gl_FragColor = vColor;
  }
`;

export const GLOW_VS = `
  attribute vec3 aPos;
  attribute vec4 aColor;
  attribute float aSize;
  uniform mat4 uProj;
  uniform mat4 uView;
  uniform float uPixelRatio;
  varying vec4 vColor;
  void main() {
    vec4 vp = uView * vec4(aPos, 1.0);
    gl_Position = uProj * vp;
    gl_PointSize = clamp(aSize * uPixelRatio / max(1.0, -vp.z), 4.0, 72.0);
    vColor = aColor;
  }
`;

export const GLOW_FS = `
  ${FS_PREC}
  varying vec4 vColor;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
    float radial = smoothstep(1.0, 0.0, d);
    radial = radial * radial;
    gl_FragColor = vec4(vColor.rgb, vColor.a * radial);
  }
`;

export const RAIN_VS = `
  attribute vec3 aPos;
  uniform mat4 uProj;
  uniform mat4 uView;
  void main() {
    gl_Position = uProj * uView * vec4(aPos, 1.0);
  }
`;

export const RAIN_FS = `
  ${FS_PREC}
  void main() {
    gl_FragColor = vec4(0.68, 0.80, 0.96, 0.42);
  }
`;

// Post-Processing Selective Bloom FBO Shaders (High Graphics Mode)
export const QUAD_VS = `
  attribute vec2 aPos;
  varying vec2 vUV;
  void main() {
    vUV = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

export const BLOOM_EXTRACT_FS = `
  ${FS_PREC}
  uniform sampler2D uTex;
  varying vec2 vUV;
  void main() {
    vec3 c = texture2D(uTex, vUV).rgb;
    float lum = dot(c, vec3(0.299, 0.587, 0.114));
    float mask = smoothstep(0.84, 1.15, lum);
    gl_FragColor = vec4(c * mask, 1.0);
  }
`;

export const BLOOM_BLUR_FS = `
  ${FS_PREC}
  uniform sampler2D uTex;
  uniform vec2 uDir;
  varying vec2 vUV;
  void main() {
    vec3 sum = texture2D(uTex, vUV).rgb * 0.227027;
    sum += texture2D(uTex, vUV + uDir * 1.384615).rgb * 0.316216;
    sum += texture2D(uTex, vUV - uDir * 1.384615).rgb * 0.316216;
    sum += texture2D(uTex, vUV + uDir * 3.230769).rgb * 0.070270;
    sum += texture2D(uTex, vUV - uDir * 3.230769).rgb * 0.070270;
    gl_FragColor = vec4(sum, 1.0);
  }
`;

export const SHADOW_VS = `
  attribute vec3 aPos;
  attribute vec2 aUV;
  attribute float aWaterFlag;
  uniform mat4 uLightProjView;
  uniform mat4 uModel;
  varying vec2 vUV;
  varying float vWater;
  varying float vDepth;
  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    vec4 lp = uLightProjView * wp;
    vUV = aUV;
    vWater = aWaterFlag;
    vDepth = lp.z * 0.5 + 0.5;
    gl_Position = lp;
  }
`;

export const SHADOW_FS = `
  ${FS_PREC}
  uniform sampler2D uAtlas;
  varying vec2 vUV;
  varying float vWater;
  varying float vDepth;
  vec4 packDepth(float d) {
    const vec4 bitShift = vec4(1.0, 255.0, 65025.0, 16581375.0);
    const vec4 bitMask = vec4(1.0 / 255.0, 1.0 / 255.0, 1.0 / 255.0, 0.0);
    vec4 comp = fract(d * bitShift);
    comp -= comp.yzww * bitMask;
    return comp;
  }
  void main() {
    vec4 tex = texture2D(uAtlas, vUV);
    if (tex.a < 0.5 && vWater < 0.5) discard;
    gl_FragColor = packDepth(clamp(vDepth, 0.0, 0.9999));
  }
`;

export const BLOOM_COMP_FS = `
  ${FS_PREC}
  uniform sampler2D uScene;
  uniform sampler2D uBloom;
  uniform float uStrength;
  uniform vec2 uSunScreen;
  uniform float uGodRayAmt;
  uniform float uSunsetAmount;
  varying vec2 vUV;
  void main() {
    vec3 sceneCol = texture2D(uScene, vUV).rgb;
    vec3 bloomCol = texture2D(uBloom, vUV).rgb;
    vec3 outCol = sceneCol + bloomCol * uStrength;
    if (uGodRayAmt > 0.01) {
      vec2 delta = (vUV - uSunScreen) * 0.055;
      vec2 uvStep = vUV;
      float decay = 1.0;
      float raySum = 0.0;
      for (int i = 0; i < 12; i++) {
        uvStep -= delta;
        vec3 sc = texture2D(uScene, clamp(uvStep, 0.002, 0.998)).rgb;
        float sl = dot(sc, vec3(0.299, 0.587, 0.114));
        raySum += smoothstep(0.76, 0.97, sl) * decay;
        decay *= 0.90;
      }
      float sunProximity = smoothstep(1.40, 0.08, length(vUV - uSunScreen));
      vec3 rayCol = mix(vec3(1.0, 0.94, 0.78), vec3(1.0, 0.68, 0.36), uSunsetAmount);
      outCol += rayCol * (raySum / 12.0) * uGodRayAmt * sunProximity * 0.40;
    }
    gl_FragColor = vec4(outCol, 1.0);
  }
`;
