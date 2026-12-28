"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createRenderer, releaseRenderer } from "@/components/kit/webgl";
import { useWebildHold } from "@/components/kit/webildReady";

type KairosHeroEnvironmentProps = {
  className?: string;
};

/* -------------------------------------------------------------------------- */
/*  GLSL Shaders — Institutional Midnight Navy / Electric Blue / Ice / Violet */
/* -------------------------------------------------------------------------- */

const SKY_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SKY_FRAG = /* glsl */ `
uniform float uTime;
uniform float uAspect;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  float drift = sin(uTime * 0.14) * 0.025;

  // Deep midnight navy gradient foundation
  vec3 abyss = vec3(0.008, 0.015, 0.036);
  vec3 navyDeep = vec3(0.014, 0.032, 0.082);
  vec3 navyMid = vec3(0.024, 0.062, 0.155);
  vec3 electric = vec3(0.11, 0.36, 0.92);
  vec3 ice = vec3(0.56, 0.80, 1.0);
  vec3 violet = vec3(0.32, 0.18, 0.72);

  float horizon = exp(-pow((uv.y - 0.38) * 3.1, 2.0));
  vec3 col = mix(abyss, navyDeep, smoothstep(0.0, 0.55, uv.y));
  col = mix(col, navyMid, horizon * 0.85);

  // Focal atmospheric electric-blue bloom positioned right-center
  vec2 rightCenter = vec2(0.68 + drift, 0.44);
  vec2 dR = (uv - rightCenter) * vec2(max(uAspect * 0.62, 0.9), 1.35);
  float bloomBlue = exp(-dot(dR, dR) * 2.5);
  col += electric * bloomBlue * 0.24;

  // Crisp subtle ice-blue atmospheric core near the horizon
  vec2 iceCore = vec2(0.62 - drift * 0.6, 0.36);
  vec2 dI = (uv - iceCore) * vec2(max(uAspect * 0.75, 1.0), 2.1);
  float bloomIce = exp(-dot(dI, dI) * 4.2);
  col += ice * bloomIce * 0.11;

  // Restrained violet secondary atmospheric depth at upper-right & lower periphery
  vec2 violetPos = vec2(0.84, 0.70 - drift * 0.8);
  vec2 dV = (uv - violetPos) * vec2(max(uAspect * 0.52, 0.85), 1.25);
  float bloomViolet = exp(-dot(dV, dV) * 2.8);
  col += violet * bloomViolet * 0.18;

  vec2 violetLow = vec2(0.24, 0.18);
  vec2 dVL = (uv - violetLow) * vec2(0.95, 1.5);
  col += violet * exp(-dot(dVL, dVL) * 3.4) * 0.08;

  // Calm dark vignette behind the top-left headline area for crisp readability
  vec2 textZone = (uv - vec2(0.18, 0.62)) * vec2(1.1, 1.15);
  float calm = 1.0 - 0.58 * exp(-dot(textZone, textZone) * 2.4);
  col *= mix(0.68, 1.0, calm);

  // Subtle vertical atmospheric depth fade near top edge
  col *= (1.0 - smoothstep(0.62, 1.06, uv.y)) * 0.32 + 0.68;

  // Subtle edge vignette
  vec2 vig = uv - 0.5;
  col *= 1.0 - dot(vig, vig) * 0.52;

  gl_FragColor = vec4(col, 1.0);
}
`;

const WAVE_VERT = /* glsl */ `
uniform float uTime;
uniform float uLayer;
varying vec3 vWorldPos;
varying vec2 vUv;
varying float vElevation;
varying float vSlope;

float waveHeight(vec2 p, float t, float layer) {
  float h = 0.0;
  float phase = layer * 2.17;
  h += sin(p.x * 0.24 + t * 0.34 + p.y * 0.12 + phase) * 0.68;
  h += cos(p.y * 0.31 - t * 0.26 + p.x * 0.14 - phase * 0.6) * 0.42;
  h += sin((p.x * 0.52 - p.y * 0.38) + t * 0.48 + phase * 1.4) * 0.22;
  h += cos((p.x * 0.18 + p.y * 0.64) - t * 0.22) * 0.18;
  // Gentle valley shaping so centerpiece rises elegantly from mid-right to distance
  float mound = exp(-pow((p.x - 1.8) * 0.13, 2.0) - pow((p.y + 1.5) * 0.14, 2.0)) * 0.95;
  float calmLeft = smoothstep(-9.0, 2.0, p.x);
  return (h * (0.48 + 0.52 * calmLeft) + mound) * (layer < 0.5 ? 1.0 : 0.72);
}

void main() {
  vUv = uv;
  vec3 pos = position;
  float eps = 0.35;
  float h = waveHeight(pos.xy, uTime, uLayer);
  float hx = waveHeight(pos.xy + vec2(eps, 0.0), uTime, uLayer);
  float hy = waveHeight(pos.xy + vec2(0.0, eps), uTime, uLayer);

  pos.z += h;
  vElevation = h;
  vSlope = length(vec2(hx - h, hy - h)) / eps;

  vec4 wp = modelMatrix * vec4(pos, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const WAVE_FRAG = /* glsl */ `
uniform float uTime;
uniform float uLayer;
uniform float uOpacity;
varying vec3 vWorldPos;
varying vec2 vUv;
varying float vElevation;
varying float vSlope;

void main() {
  // Smooth flowing longitudinal depth contours (NOT a blocky square grid)
  float flowCoord = vUv.y * 28.0 + uTime * 0.22 * (uLayer < 0.5 ? 1.0 : -0.6);
  float streamLine = abs(fract(flowCoord) - 0.5);
  float lateralLine = smoothstep(0.455, 0.494, streamLine);

  // Elevation isotherms simulating institutional liquidity bathymetry
  float elevFreq = vElevation * 3.4 + 0.5;
  float contourDist = abs(fract(elevFreq) - 0.5);
  float contour = smoothstep(0.445, 0.492, contourDist);

  // Subtle cross-harmonic shimmer lines flowing horizontally
  float sweep = sin(vWorldPos.x * 0.22 - uTime * 0.55 + vElevation * 1.6) * 0.5 + 0.5;
  sweep = pow(sweep, 7.0);

  vec3 abyss = vec3(0.014, 0.032, 0.088);
  vec3 electric = vec3(0.16, 0.49, 1.0);
  vec3 ice = vec3(0.68, 0.89, 1.0);
  vec3 violet = vec3(0.45, 0.28, 0.90);

  float crest = smoothstep(-0.55, 1.45, vElevation);
  vec3 baseCol = mix(abyss, electric, crest * 0.36);
  baseCol = mix(baseCol, violet, (1.0 - crest) * 0.24 * (1.0 - smoothstep(-6.0, 8.0, vWorldPos.x)));

  // Fresnel grazing reflection sheen
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float fresnel = pow(1.0 - max(dot(viewDir, vec3(0.0, 1.0, 0.0)), 0.0), 2.5);

  vec3 col = baseCol;
  col += mix(electric, ice, crest) * contour * (0.34 + 0.58 * crest);
  col += mix(violet, electric, crest) * lateralLine * 0.24;
  col += ice * sweep * (0.26 + 0.32 * vSlope);
  col += mix(electric, ice, 0.55) * fresnel * 0.26;

  // Radial & distance fade into atmospheric horizon fog
  float edgeX = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));
  float edgeY = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.68, 1.0, vUv.y));
  float distFade = exp(-max(0.0, -vWorldPos.z - 5.0) * 0.055);
  float lineEnergy = clamp(contour * 0.78 + lateralLine * 0.38 + sweep * 0.42 + crest * 0.22 + fresnel * 0.22, 0.0, 1.0);

  // Subtle calm under left-side headline
  float heroCalm = smoothstep(-9.5, 1.5, vWorldPos.x) * 0.58 + 0.42;
  float alpha = lineEnergy * edgeX * edgeY * distFade * uOpacity * heroCalm;

  gl_FragColor = vec4(col, alpha);
}
`;

const FLOOR_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorldPos;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FLOOR_FRAG = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
varying vec3 vWorldPos;

void main() {
  // Ultra-refined concentric radar/liquidity horizon rings on dark obsidian plane
  vec2 center = vWorldPos.xz - vec2(1.4, -2.2);
  float r = length(center);

  float rings = abs(fract(r * 0.34) - 0.5);
  float ringLine = smoothstep(0.476, 0.495, rings) * smoothstep(1.0, 3.0, r) * (1.0 - smoothstep(4.5, 20.0, r));

  // Faint perspective latitude lines receding horizontally
  float hLines = abs(fract((vWorldPos.z + uTime * 0.26) * 0.38) - 0.5);
  float hLine = smoothstep(0.478, 0.496, hLines) * 0.42;

  // Radial obsidian reflection sheen under candlestick arc
  float glowPool = exp(-dot(center * vec2(0.14, 0.22), center * vec2(0.14, 0.22)));
  float violetPool = exp(-dot((vWorldPos.xz - vec2(5.2, -5.0)) * vec2(0.16, 0.20), (vWorldPos.xz - vec2(5.2, -5.0)) * vec2(0.16, 0.20)));

  vec3 electric = vec3(0.18, 0.48, 0.98);
  vec3 ice = vec3(0.68, 0.88, 1.0);
  vec3 violet = vec3(0.46, 0.28, 0.92);

  vec3 col = electric * glowPool * 0.14 + violet * violetPool * 0.10;
  col += mix(electric, ice, glowPool) * ringLine * 0.24;
  col += electric * hLine * 0.15 * glowPool;

  float edgeFade = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x))
                 * smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
  float alpha = clamp((ringLine * 0.72 + hLine * 0.38 + glowPool * 0.45 + violetPool * 0.26) * edgeFade, 0.0, 0.72);

  gl_FragColor = vec4(col, alpha);
}
`;

const CANDLE_BODY_VERT = /* glsl */ `
attribute float aBull;
attribute float aPhase;
attribute float aGlow;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying vec2 vUv;
varying float vBull;
varying float vGlow;
varying float vPhase;

void main() {
  vUv = uv;
  vBull = aBull;
  vGlow = aGlow;
  vPhase = aPhase;

  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = modelMatrix * instanceMatrix;
  #endif

  vec4 wp = m * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vNormalW = normalize(mat3(m) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const CANDLE_BODY_FRAG = /* glsl */ `
uniform float uTime;
uniform float uOpacityScale;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying vec2 vUv;
varying float vBull;
varying float vGlow;
varying float vPhase;

void main() {
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  vec3 n = normalize(vNormalW);

  // Studio-grade Fresnel glass rim lighting
  float fresnel = pow(1.0 - max(abs(dot(n, viewDir)), 0.0), 2.0);

  // Subtle vertical specular gradient inside translucent crystalline body (UV is 0..1)
  float vertGrad = smoothstep(0.0, 1.0, vUv.y);
  float edgeX = smoothstep(0.36, 0.495, abs(vUv.x - 0.5));
  float edgeY = smoothstep(0.41, 0.495, abs(vUv.y - 0.5));
  float border = max(edgeX, edgeY);

  // Bullish: electric blue -> luminous ice blue top
  vec3 bullLow = vec3(0.07, 0.28, 0.84);
  vec3 bullHigh = vec3(0.56, 0.86, 1.0);
  // Bearish: deep sapphire slate -> restrained violet rim
  vec3 bearLow = vec3(0.10, 0.14, 0.34);
  vec3 bearHigh = vec3(0.50, 0.35, 0.92);

  vec3 lowC = mix(bearLow, bullLow, vBull);
  vec3 highC = mix(bearHigh, bullHigh, vBull);
  vec3 col = mix(lowC, highC, 0.18 + 0.82 * vertGrad);

  // Soft travelling internal shimmer wave
  float breath = 0.88 + 0.12 * sin(uTime * 1.4 + vPhase * 6.2831);
  col *= (0.85 + 0.38 * vGlow) * breath;

  // Crisp reflective ice-blue edge highlights catching studio light
  vec3 rimColor = mix(vec3(0.68, 0.56, 1.0), vec3(0.86, 0.96, 1.0), vBull);
  col += rimColor * (fresnel * 0.78 + border * 0.48);

  // Luminous cap sheen at top/bottom faces
  float capFace = smoothstep(0.8, 0.98, abs(n.y));
  col += rimColor * capFace * 0.42;

  float alpha = mix(0.46, 0.84, fresnel * 0.6 + border * 0.35 + capFace * 0.25) * uOpacityScale;
  gl_FragColor = vec4(col, alpha);
}
`;

const STREAM_VERT = /* glsl */ `
attribute float aArc;
varying float vArc;
void main() {
  vArc = aArc;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const STREAM_FRAG = /* glsl */ `
uniform float uTime;
uniform float uSpeed;
uniform float uOffset;
uniform float uBaseAlpha;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying float vArc;

void main() {
  // Smooth continuous data pulse gliding along the spline
  float head = fract(uTime * uSpeed + uOffset);
  float dist = fract(head - vArc + 1.0);
  float pulse = exp(-dist * 9.5) * smoothstep(0.0, 0.03, dist);
  float pulse2 = exp(-fract(head + 0.5 - vArc + 1.0) * 14.0) * 0.48;

  // Subtle fade at curve ends
  float endFade = smoothstep(0.0, 0.14, vArc) * (1.0 - smoothstep(0.86, 1.0, vArc));

  vec3 col = mix(uColorA, uColorB, clamp(vArc * 0.85 + pulse * 0.6, 0.0, 1.0));
  col += vec3(0.82, 0.93, 1.0) * (pulse * 0.9 + pulse2 * 0.5);

  float alpha = (uBaseAlpha + pulse * 0.72 + pulse2 * 0.42) * endFade;
  gl_FragColor = vec4(col, alpha);
}
`;

const RIBBON_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorldPos;
uniform float uTime;
uniform float uShift;

void main() {
  vUv = uv;
  vec3 p = position;
  p.y += sin(p.x * 0.34 + uTime * 0.46 + uShift) * 0.24;
  p.z += cos(p.x * 0.28 - uTime * 0.32 + uShift) * 0.18;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const RIBBON_FRAG = /* glsl */ `
uniform float uTime;
uniform float uShift;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uOpacity;
varying vec2 vUv;
varying vec3 vWorldPos;

void main() {
  float pulse = pow(sin(vUv.x * 9.0 - uTime * 0.85 + uShift) * 0.5 + 0.5, 4.0);
  float crossFade = smoothstep(0.0, 0.45, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
  float endFade = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));
  vec3 col = mix(uColorA, uColorB, vUv.x);
  col += vec3(0.75, 0.91, 1.0) * pulse * 0.55;
  float alpha = (0.34 + pulse * 0.46) * crossFade * endFade * uOpacity;
  gl_FragColor = vec4(col, alpha);
}
`;

const NODE_VERT = /* glsl */ `
attribute float aSize;
attribute float aSeed;
uniform float uTime;
uniform float uPR;
varying float vSeed;
varying float vAlpha;

void main() {
  vSeed = aSeed;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float pulse = 0.72 + 0.28 * sin(uTime * 1.55 + aSeed * 18.0);
  gl_PointSize = aSize * uPR * (12.0 / max(-mv.z, 4.0)) * pulse;
  vAlpha = pulse * smoothstep(1.5, 4.0, -mv.z) * (1.0 - smoothstep(12.0, 32.0, -mv.z));
  gl_Position = projectionMatrix * mv;
}
`;

const NODE_FRAG = /* glsl */ `
varying float vSeed;
varying float vAlpha;

void main() {
  // Strictly soft circular radial glow — zero square edges
  float d = length(gl_PointCoord - vec2(0.5));
  if (d > 0.5) discard;
  float core = 1.0 - smoothstep(0.0, 0.16, d);
  float halo = pow(1.0 - smoothstep(0.0, 0.5, d), 2.2);
  vec3 c = mix(vec3(0.45, 0.76, 1.0), vec3(0.68, 0.52, 1.0), step(0.65, vSeed));
  vec3 col = mix(c, vec3(0.92, 0.97, 1.0), core * 0.85);
  gl_FragColor = vec4(col, (halo * 0.65 + core * 0.75) * vAlpha);
}
`;

/* -------------------------------------------------------------------------- */
/*  Deterministic Market Structure Generator                                  */
/* -------------------------------------------------------------------------- */

type CandleSpec = {
  x: number;
  z: number;
  baseOpen: number;
  baseClose: number;
  wickHighExt: number;
  wickLowExt: number;
  bull: boolean;
  phase: number;
  scaleW: number;
  glow: number;
};

function generateMarketSequence(count: number): {
  candles: CandleSpec[];
  swingHighs: THREE.Vector3[];
  swingLows: THREE.Vector3[];
  liquidityLevels: { y: number; xStart: number; xEnd: number; z: number }[];
} {
  // Curated institutional wave structure: accumulation -> liquidity sweep -> displacement expansion -> pullback -> continuation
  const anchorPrices = [
    -1.05, -0.82, -0.94, -0.68, -0.52, -0.74, -0.96, -1.18, // Accumulation & sell-side sweep
    -0.88, -0.45, -0.10, 0.24, 0.12, 0.42, 0.76, 0.58,      // Displacement rally (BOS)
    0.36, 0.18, 0.32, 0.64, 0.96, 1.24, 1.08, 1.38,         // Order block mitigation & leg up
    1.16, 0.92, 1.12, 1.48, 1.72, 1.54, 1.26, 1.44,         // Liquidity expansion & equilibrium
    1.68, 1.94, 1.76, 1.52, 1.66, 1.98, 2.24, 2.08,         // Premium continuation wave
    2.36, 2.52, 2.28, 2.48,                                 // Institutional apex
  ];

  const candles: CandleSpec[] = [];
  const total = Math.min(count, anchorPrices.length - 1);

  for (let i = 0; i < total; i++) {
    const t = i / Math.max(1, total - 1);
    // Graceful sweeping perspective arc from lower-center-left into upper-right distance
    const x = THREE.MathUtils.lerp(-3.6, 8.8, t);
    const z = Math.sin(t * Math.PI * 1.18) * -2.2 - t * 3.8 + 0.6;

    const baseOpen = anchorPrices[i];
    const baseClose = anchorPrices[i + 1];
    const body = Math.abs(baseClose - baseOpen);
    const bull = baseClose >= baseOpen;

    // Deterministic refined wicks (slender, proportional, never noisy)
    const wSeedA = Math.abs(Math.sin(i * 4.13 + 0.9));
    const wSeedB = Math.abs(Math.cos(i * 2.71 + 1.4));
    const wickHighExt = 0.16 + wSeedA * 0.38 + (i === 14 || i === 28 || i === 38 ? 0.24 : 0);
    const wickLowExt = 0.16 + wSeedB * 0.38 + (i === 7 || i === 17 ? 0.28 : 0);

    // Subtle institutional depth taper
    const scaleW = THREE.MathUtils.lerp(0.145, 0.115, t);
    const glow = THREE.MathUtils.clamp(body * 2.1 + 0.25, 0.2, 1.0);

    candles.push({
      x,
      z,
      baseOpen,
      baseClose,
      wickHighExt,
      wickLowExt,
      bull,
      phase: (i * 0.19) % 1,
      scaleW,
      glow,
    });
  }

  // Extract major structural swing highs & lows for razor-thin BOS / market structure lines
  const highIndices = [1, 4, 11, 14, 21, 28, 33, 38, 41];
  const lowIndices = [0, 7, 12, 17, 25, 30, 35, 39];

  const swingHighs = highIndices
    .filter((idx) => idx < candles.length)
    .map((idx) => {
      const c = candles[idx];
      return new THREE.Vector3(c.x, Math.max(c.baseOpen, c.baseClose) + c.wickHighExt, c.z);
    });

  const swingLows = lowIndices
    .filter((idx) => idx < candles.length)
    .map((idx) => {
      const c = candles[idx];
      return new THREE.Vector3(c.x, Math.min(c.baseOpen, c.baseClose) - c.wickLowExt, c.z);
    });

  const liquidityLevels = [
    { y: 1.08, xStart: candles[4]?.x ?? -1.5, xEnd: candles[22]?.x ?? 4.0, z: -1.4 },
    { y: 1.98, xStart: candles[16]?.x ?? 1.5, xEnd: candles[38]?.x ?? 7.8, z: -2.6 },
    { y: -1.26, xStart: candles[0]?.x ?? -3.2, xEnd: candles[15]?.x ?? 1.8, z: -0.6 },
  ];

  return { candles, swingHighs, swingLows, liquidityLevels };
}

function buildSplineGeometry(points: THREE.Vector3[], segments = 140): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal", 0.5);
  const sampled = curve.getPoints(segments);
  const positions = new Float32Array(sampled.length * 3);
  const arcs = new Float32Array(sampled.length);

  for (let i = 0; i < sampled.length; i++) {
    positions[i * 3] = sampled[i].x;
    positions[i * 3 + 1] = sampled[i].y;
    positions[i * 3 + 2] = sampled[i].z;
    arcs[i] = i / (sampled.length - 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aArc", new THREE.BufferAttribute(arcs, 1));
  return geo;
}

function buildRibbonGeometry(points: THREE.Vector3[], width: number, segments = 120): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal", 0.5);
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPoint(t);
    const half = width * 0.5;

    // Ribbon edge 0
    const v0 = i * 2;
    positions[v0 * 3] = p.x;
    positions[v0 * 3 + 1] = p.y - half;
    positions[v0 * 3 + 2] = p.z;
    uvs[v0 * 2] = t;
    uvs[v0 * 2 + 1] = 0;

    // Ribbon edge 1
    const v1 = i * 2 + 1;
    positions[v1 * 3] = p.x;
    positions[v1 * 3 + 1] = p.y + half;
    positions[v1 * 3 + 2] = p.z;
    uvs[v1 * 2] = t;
    uvs[v1 * 2 + 1] = 1;

    if (i < segments) {
      indices.push(v0, v1, v0 + 2);
      indices.push(v1, v1 + 2, v0 + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export default function KairosHeroEnvironment({ className }: KairosHeroEnvironmentProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ready = useWebildHold(wrapRef);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = !matchMedia("(min-width: 880px)").matches;

    const renderer = createRenderer({
      canvas,
      alpha: false,
      antialias: !small,
      powerPreference: "high-performance",
    });

    if (!renderer) {
      ready();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x02050c, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030714, 0.042);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 90);
    const baseCamPos = new THREE.Vector3(0.4, 2.35, 11.2);
    const baseLookAt = new THREE.Vector3(1.8, 0.45, -2.1);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    /* ---- 1. Deep Atmospheric Sky Plane ---- */
    const skyGeo = track(new THREE.PlaneGeometry(2, 2));
    const skyMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uAspect: { value: 1.6 },
        },
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        depthWrite: false,
        depthTest: false,
      }),
    );
    const skyScene = new THREE.Scene();
    const skyCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    skyScene.add(new THREE.Mesh(skyGeo, skyMat));

    /* ---- 2. Root World Group for subtle parallax framing ---- */
    const world = new THREE.Group();
    scene.add(world);

    /* ---- 3. Dark Reflective Obsidian Floor Plane ---- */
    const floorGeo = track(new THREE.PlaneGeometry(36, 26, 1, 1));
    const floorMat = track(
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: FLOOR_VERT,
        fragmentShader: FLOOR_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(1.5, -2.2, -3.5);
    world.add(floorMesh);

    /* ---- 4. Flowing 3D Liquidity Waves (Dual Layered Shader Meshes) ---- */
    const waveSegX = small ? 84 : 132;
    const waveSegY = small ? 48 : 76;

    const waveGeo1 = track(new THREE.PlaneGeometry(32, 20, waveSegX, waveSegY));
    const waveMat1 = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uLayer: { value: 0.0 },
          uOpacity: { value: 0.85 },
        },
        vertexShader: WAVE_VERT,
        fragmentShader: WAVE_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );
    const wave1 = new THREE.Mesh(waveGeo1, waveMat1);
    wave1.rotation.x = -Math.PI / 2 + 0.06;
    wave1.position.set(1.6, -1.78, -4.4);
    world.add(wave1);

    const waveGeo2 = track(new THREE.PlaneGeometry(30, 16, Math.round(waveSegX * 0.72), Math.round(waveSegY * 0.72)));
    const waveMat2 = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uLayer: { value: 1.0 },
          uOpacity: { value: 0.44 },
        },
        vertexShader: WAVE_VERT,
        fragmentShader: WAVE_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );
    const wave2 = new THREE.Mesh(waveGeo2, waveMat2);
    wave2.rotation.x = -Math.PI / 2 + 0.11;
    wave2.position.set(1.2, -2.5, -6.8);
    world.add(wave2);

    /* ---- 5. Graceful Liquidity Corridor Silk Ribbons ---- */
    const ribbonConfigs = [
      {
        pts: [
          new THREE.Vector3(-9.5, -1.4, -4.8),
          new THREE.Vector3(-3.2, -0.5, -2.2),
          new THREE.Vector3(1.8, 0.75, -1.8),
          new THREE.Vector3(6.2, 1.85, -3.5),
          new THREE.Vector3(12.2, 2.55, -5.8),
        ],
        width: 0.42,
        shift: 0.0,
        a: new THREE.Color(0x1f62ff),
        b: new THREE.Color(0x88cbff),
        opacity: 0.30,
      },
      {
        pts: [
          new THREE.Vector3(-10.2, -2.0, -6.2),
          new THREE.Vector3(-2.6, -1.1, -3.4),
          new THREE.Vector3(2.8, 0.15, -2.8),
          new THREE.Vector3(7.6, 1.1, -4.9),
          new THREE.Vector3(13.0, 1.65, -7.2),
        ],
        width: 0.56,
        shift: 2.3,
        a: new THREE.Color(0x5b3fd6),
        b: new THREE.Color(0x3a8aff),
        opacity: 0.22,
      },
    ];

    const ribbonMats: THREE.ShaderMaterial[] = [];
    for (const rc of ribbonConfigs) {
      const rGeo = track(buildRibbonGeometry(rc.pts, rc.width, small ? 72 : 112));
      const rMat = track(
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uShift: { value: rc.shift },
            uColorA: { value: rc.a },
            uColorB: { value: rc.b },
            uOpacity: { value: rc.opacity },
          },
          vertexShader: RIBBON_VERT,
          fragmentShader: RIBBON_FRAG,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        }),
      );
      ribbonMats.push(rMat);
      world.add(new THREE.Mesh(rGeo, rMat));
    }

    /* ---- 6. Centerpiece 3D Institutional Candlestick Arc ---- */
    const { candles, swingHighs, swingLows, liquidityLevels } = generateMarketSequence(44);
    const candleCount = candles.length;
    // Account for worst-case downward waveShift (-0.21) and bodyPulse (-0.04)
    const minCandleLocalY = candles.reduce(
      (minY, c) => Math.min(minY, Math.min(c.baseOpen, c.baseClose) - 0.25 - c.wickLowExt),
      Infinity,
    );

    const candleGroup = new THREE.Group();
    candleGroup.position.set(0.2, -0.32, 0.3);
    world.add(candleGroup);

    // Instanced Candlestick Bodies
    const bodyGeo = track(new THREE.BoxGeometry(1, 1, 1));
    const bullArr = new Float32Array(candleCount);
    const phaseArr = new Float32Array(candleCount);
    const glowArr = new Float32Array(candleCount);
    for (let i = 0; i < candleCount; i++) {
      bullArr[i] = candles[i].bull ? 1.0 : 0.0;
      phaseArr[i] = candles[i].phase;
      glowArr[i] = candles[i].glow;
    }
    bodyGeo.setAttribute("aBull", new THREE.InstancedBufferAttribute(bullArr, 1));
    bodyGeo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phaseArr, 1));
    bodyGeo.setAttribute("aGlow", new THREE.InstancedBufferAttribute(glowArr, 1));

    const bodyMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacityScale: { value: 1.0 },
        },
        vertexShader: CANDLE_BODY_VERT,
        fragmentShader: CANDLE_BODY_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      }),
    );

    const bodyMesh = new THREE.InstancedMesh(bodyGeo, bodyMat, candleCount);
    candleGroup.add(bodyMesh);

    // Soft mirrored reflections cast underneath onto the dark obsidian plane
    const reflMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacityScale: { value: 0.22 },
        },
        vertexShader: CANDLE_BODY_VERT,
        fragmentShader: CANDLE_BODY_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const reflMesh = new THREE.InstancedMesh(bodyGeo, reflMat, candleCount);
    candleGroup.add(reflMesh);

    // Slender luminous candlestick wicks
    const wickGeo = track(new THREE.CylinderGeometry(0.011, 0.011, 1, 6));
    const wickMat = track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0x9bd1ff),
        transparent: true,
        opacity: 0.56,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const wickMesh = new THREE.InstancedMesh(wickGeo, wickMat, candleCount);
    candleGroup.add(wickMesh);

    // Soft vertical specular reflection wicks beneath floor
    const wickReflMat = track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0x3a7cff),
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const wickReflMesh = new THREE.InstancedMesh(wickGeo, wickReflMat, candleCount);
    candleGroup.add(wickReflMesh);

    /* ---- 7. Market Structure Formations (BOS Lines & Liquidity Levels) ---- */
    const streamMats: THREE.ShaderMaterial[] = [];

    const addStream = (
      pts: THREE.Vector3[],
      opts: { speed: number; offset: number; baseAlpha: number; colorA: number; colorB: number; segments?: number },
    ) => {
      const sGeo = track(buildSplineGeometry(pts, opts.segments ?? 120));
      const sMat = track(
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uSpeed: { value: opts.speed },
            uOffset: { value: opts.offset },
            uBaseAlpha: { value: opts.baseAlpha },
            uColorA: { value: new THREE.Color(opts.colorA) },
            uColorB: { value: new THREE.Color(opts.colorB) },
          },
          vertexShader: STREAM_VERT,
          fragmentShader: STREAM_FRAG,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      streamMats.push(sMat);
      return new THREE.Line(sGeo, sMat);
    };

    // High-structure trajectory connecting swing highs
    candleGroup.add(
      addStream(swingHighs, {
        speed: 0.11,
        offset: 0.12,
        baseAlpha: 0.18,
        colorA: 0x2f7cff,
        colorB: 0x9bd1ff,
        segments: 150,
      }),
    );

    // Support structure trajectory connecting swing lows
    candleGroup.add(
      addStream(swingLows, {
        speed: 0.085,
        offset: 0.56,
        baseAlpha: 0.15,
        colorA: 0x6c4cf0,
        colorB: 0x3b82f6,
        segments: 150,
      }),
    );

    // Whisper-thin horizontal liquidity pool threshold lines
    for (let i = 0; i < liquidityLevels.length; i++) {
      const lvl = liquidityLevels[i];
      candleGroup.add(
        addStream(
          [
            new THREE.Vector3(lvl.xStart - 0.8, lvl.y, lvl.z),
            new THREE.Vector3((lvl.xStart + lvl.xEnd) * 0.5, lvl.y, lvl.z - 0.4),
            new THREE.Vector3(lvl.xEnd + 1.2, lvl.y, lvl.z - 0.8),
          ],
          {
            speed: 0.07 + i * 0.02,
            offset: i * 0.34,
            baseAlpha: 0.11,
            colorA: i === 2 ? 0x7c5cff : 0x3a8aff,
            colorB: 0xaad8ff,
            segments: 60,
          },
        ),
      );
    }

    /* ---- 8. Subtle Streams of Financial Data (Luminous Background Splines) ---- */
    const dataStreamCount = small ? 10 : 18;
    for (let i = 0; i < dataStreamCount; i++) {
      const frac = i / Math.max(1, dataStreamCount - 1);
      const baseY = THREE.MathUtils.lerp(-1.9, 3.2, frac);
      const baseZ = THREE.MathUtils.lerp(-1.2, -9.8, (i * 0.37) % 1);
      const amp = 0.25 + ((i * 0.53) % 1) * 0.72;
      const phase = i * 1.15;

      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 5; s++) {
        const u = s / 5;
        const x = THREE.MathUtils.lerp(-12.5, 14.5, u);
        const y = baseY + Math.sin(u * Math.PI * 1.8 + phase) * amp + (u - 0.3) * (0.45 + (i % 3) * 0.25);
        const z = baseZ + Math.cos(u * Math.PI * 1.4 - phase) * 1.1;
        pts.push(new THREE.Vector3(x, y, z));
      }

      world.add(
        addStream(pts, {
          speed: 0.045 + ((i * 0.29) % 1) * 0.085,
          offset: (i * 0.41) % 1,
          baseAlpha: 0.04 + (i % 3 === 0 ? 0.045 : 0.015),
          colorA: i % 4 === 0 ? 0x6f4aff : 0x1d63ff,
          colorB: i % 3 === 0 ? 0xaad8ff : 0x4ca1ff,
          segments: 96,
        }),
      );
    }

    /* ---- 9. Crisp Structural Anchor Nodes (Only on Swing Highs/Lows, NOT a Particle Cloud) ---- */
    const anchorPts = [...swingHighs, ...swingLows];
    const nodePos = new Float32Array(anchorPts.length * 3);
    const nodeSize = new Float32Array(anchorPts.length);
    const nodeSeed = new Float32Array(anchorPts.length);
    for (let i = 0; i < anchorPts.length; i++) {
      nodePos[i * 3] = anchorPts[i].x;
      nodePos[i * 3 + 1] = anchorPts[i].y;
      nodePos[i * 3 + 2] = anchorPts[i].z;
      nodeSize[i] = i < swingHighs.length ? 16 : 12;
      nodeSeed[i] = (i * 0.27) % 1;
    }

    const nodeGeo = track(new THREE.BufferGeometry());
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
    nodeGeo.setAttribute("aSize", new THREE.BufferAttribute(nodeSize, 1));
    nodeGeo.setAttribute("aSeed", new THREE.BufferAttribute(nodeSeed, 1));
    const nodeMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPR: { value: dpr },
        },
        vertexShader: NODE_VERT,
        fragmentShader: NODE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    candleGroup.add(new THREE.Points(nodeGeo, nodeMat));

    /* ---- Pre-allocated transform helper (zero allocations in frame loop) ---- */
    const dummy = new THREE.Object3D();

    const updateCandles = (t: number) => {
      const mirrorY = floorMesh.position.y - candleGroup.position.y;
      for (let i = 0; i < candleCount; i++) {
        const c = candles[i];
        // Gentle living breathing wave along market structure — calm, hypnotic, institutional
        const waveShift = Math.sin(t * 0.65 + i * 0.34) * 0.14 + Math.cos(t * 0.42 - i * 0.21) * 0.07;
        const bodyPulse = Math.sin(t * 1.05 + c.phase * Math.PI * 2) * 0.04;

        const open = c.baseOpen + waveShift;
        const close = c.baseClose + waveShift + bodyPulse;
        const bodyMin = Math.min(open, close);
        const bodyMax = Math.max(open, close);
        const bodyH = Math.max(0.09, bodyMax - bodyMin);
        const bodyCenterY = (bodyMin + bodyMax) * 0.5;

        const high = bodyMax + c.wickHighExt;
        const low = bodyMin - c.wickLowExt;
        const wickH = high - low;
        const wickCenterY = (high + low) * 0.5;

        // Main candlestick body
        dummy.position.set(c.x, bodyCenterY, c.z);
        dummy.rotation.set(0, 0.18, 0);
        dummy.scale.set(c.scaleW, bodyH, c.scaleW * 0.72);
        dummy.updateMatrix();
        bodyMesh.setMatrixAt(i, dummy.matrix);

        // Main candlestick wick
        dummy.position.set(c.x, wickCenterY, c.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, wickH, 1);
        dummy.updateMatrix();
        wickMesh.setMatrixAt(i, dummy.matrix);

        // Ground reflection below obsidian horizon plane
        const reflBodyCenterY = mirrorY - (bodyCenterY - mirrorY) * 0.62;
        dummy.position.set(c.x, reflBodyCenterY, c.z);
        dummy.rotation.set(0, 0.18, 0);
        dummy.scale.set(c.scaleW * 0.96, bodyH * 0.62, c.scaleW * 0.68);
        dummy.updateMatrix();
        reflMesh.setMatrixAt(i, dummy.matrix);

        const reflWickCenterY = mirrorY - (wickCenterY - mirrorY) * 0.62;
        dummy.position.set(c.x, reflWickCenterY, c.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.85, wickH * 0.62, 0.85);
        dummy.updateMatrix();
        wickReflMesh.setMatrixAt(i, dummy.matrix);
      }

      bodyMesh.instanceMatrix.needsUpdate = true;
      wickMesh.instanceMatrix.needsUpdate = true;
      reflMesh.instanceMatrix.needsUpdate = true;
      wickReflMesh.instanceMatrix.needsUpdate = true;
    };

    /* ---- Responsive Resize ---- */
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const aspect = w / h;

      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      skyMat.uniforms.uAspect.value = aspect;

      if (aspect < 0.78) {
        // Mobile portrait: widen framing and drop focal arc slightly beneath headline
        camera.fov = 48;
        baseCamPos.set(1.8, 2.2, 16.5);
        baseLookAt.set(2.0, 0.85, -2.5);
        candleGroup.position.set(-0.2, -1.15, 0.0);
      } else if (aspect < 1.15) {
        // Tablet / compact window
        camera.fov = 44;
        baseCamPos.set(1.0, 2.25, 13.4);
        baseLookAt.set(1.8, 0.55, -2.2);
        candleGroup.position.set(0.0, -0.62, 0.15);
      } else {
        // Desktop wide cinematic frame
        camera.fov = 40;
        baseCamPos.set(0.15, 2.35, 11.2);
        baseLookAt.set(1.9, 0.42, -2.1);
        candleGroup.position.set(0.35, -0.35, 0.25);
      }

      // Keep every candle and wick above the obsidian mirror plane across all breakpoints
      const floorY = Math.min(-2.2, candleGroup.position.y + minCandleLocalY - 0.12);
      floorMesh.position.y = floorY;
      wave1.position.y = floorY + 0.42;
      wave2.position.y = floorY - 0.3;

      camera.position.copy(baseCamPos);
      camera.lookAt(baseLookAt);
      camera.updateProjectionMatrix();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    /* ---- Restrained Mouse Parallax ---- */
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerTarget.y = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    };
    const onPointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    if (!reduced) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
    }

    /* ---- Render Pipeline ---- */
    renderer.autoClear = false;

    const renderFrame = (t: number) => {
      skyMat.uniforms.uTime.value = t;
      floorMat.uniforms.uTime.value = t;
      waveMat1.uniforms.uTime.value = t;
      waveMat2.uniforms.uTime.value = t;
      bodyMat.uniforms.uTime.value = t;
      reflMat.uniforms.uTime.value = t;
      nodeMat.uniforms.uTime.value = t;

      for (let i = 0; i < ribbonMats.length; i++) {
        ribbonMats[i].uniforms.uTime.value = t;
      }
      for (let i = 0; i < streamMats.length; i++) {
        streamMats[i].uniforms.uTime.value = t;
      }

      updateCandles(t);

      // Gentle breathing camera drift + smooth mouse parallax
      const driftX = reduced ? 0 : Math.sin(t * 0.19) * 0.24;
      const driftY = reduced ? 0 : Math.cos(t * 0.15) * 0.12;
      camera.position.set(
        baseCamPos.x + driftX + pointerSmooth.x * 0.55,
        baseCamPos.y + driftY + pointerSmooth.y * 0.26,
        baseCamPos.z,
      );
      camera.lookAt(
        baseLookAt.x + pointerSmooth.x * 0.22,
        baseLookAt.y + pointerSmooth.y * 0.1,
        baseLookAt.z,
      );

      renderer.clear();
      renderer.render(skyScene, skyCam);
      renderer.render(scene, camera);
    };

    // Initial synchronous paint so the first frame is immediately rich
    renderFrame(1.2);
    ready();

    if (reduced) {
      return () => {
        ro.disconnect();
        for (const d of disposables) d.dispose();
        releaseRenderer(renderer);
      };
    }

    let inView = true;
    let raf = 0;
    const start = performance.now() - 1200;

    const tick = (now: number) => {
      if (!inView || document.hidden) {
        raf = 0;
        return;
      }

      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * 0.04;
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * 0.04;

      renderFrame((now - start) / 1000);
      raf = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (inView && !document.hidden && !raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) ensureLoop();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(wrap);

    const onVisibility = () => {
      if (!document.hidden) ensureLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    ensureLoop();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      for (const d of disposables) d.dispose();
      releaseRenderer(renderer);
    };
  }, [ready]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#02050c] ${className ?? ""}`}
      style={{
        maskImage: "linear-gradient(180deg, #000 0%, #000 84%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 84%, transparent 100%)",
      }}
    >
      {/* WebGL fallback atmospheric gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_68%_48%,rgba(30,90,220,0.28),transparent_68%),radial-gradient(ellipse_55%_45%_at_84%_28%,rgba(105,65,215,0.18),transparent_64%),linear-gradient(180deg,#02050c_0%,#040a18_58%,#02050c_100%)]" />

      {/* 3D Institutional Financial Visualization Canvas */}
      <canvas ref={canvasRef} className="relative block size-full" />

      {/* Sculpted atmospheric readability scrim: preserves vibrant 3D depth on right while keeping headline razor sharp */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_70%_at_18%_38%,rgba(2,5,12,0.74)_0%,rgba(2,5,12,0.38)_54%,transparent_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,5,12,0.52)_0%,transparent_24%,transparent_66%,rgba(4,7,14,0.88)_100%)]" />
    </div>
  );
}
