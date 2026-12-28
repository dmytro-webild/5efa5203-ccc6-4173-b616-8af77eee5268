"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createRenderer, releaseRenderer } from "@/components/kit/webgl";
import { useWebildHold } from "@/components/kit/webildReady";

type KairosHeroEnvironmentProps = {
  className?: string;
};

/* -------------------------------------------------------------------------- */
/*  GLSL Shaders — Seamless Full-Width Liquidity & Market-Structure Field     */
/*  Strict WebGL1/2 safe math: zero pow() with negative bases, zero squares   */
/* -------------------------------------------------------------------------- */

const BACKDROP_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`;

const BACKDROP_FRAG = /* glsl */ `
uniform float uTime;
uniform float uAspect;
uniform vec2 uPointer;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * vnoise(p);
    p = rot * p * 2.03 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = vUv;
  float t = uTime * 0.085;
  float px = (uv.x - 0.5) * max(uAspect, 0.8);
  vec2 p = vec2(px, uv.y - 0.5) + uPointer * 0.03;

  // Domain-warped fluid liquidity currents filling the entire viewport seamlessly
  vec2 q = vec2(
    fbm(p * 1.45 + vec2(t * 0.9, -t * 0.45)),
    fbm(p * 1.45 + vec2(5.2 - t * 0.55, 1.3 + t * 0.35))
  );
  float flow = fbm(p * 1.75 + q * 1.85 + vec2(t * 0.45, -t * 0.25));
  float filament = fbm(p * 3.1 - q * 1.35 + vec2(-t * 0.6, t * 0.3));
  float caustic = smoothstep(0.46, 0.84, flow) * 0.62 + smoothstep(0.56, 0.90, filament) * 0.38;

  // Institutional palette: deep midnight navy, electric blue, ice blue, restrained violet
  vec3 siteBg = vec3(0.0157, 0.0275, 0.0549);       // #04070e exact site background
  vec3 midnight = vec3(0.008, 0.018, 0.048);
  vec3 navyDeep = vec3(0.016, 0.042, 0.115);
  vec3 electric = vec3(0.11, 0.41, 0.98);
  vec3 iceBlue = vec3(0.54, 0.82, 1.0);
  vec3 violet = vec3(0.36, 0.19, 0.78);

  // Seamless atmospheric vertical base gradient
  float hy = (uv.y - 0.36) * 2.6;
  float horizonBand = exp(-hy * hy);
  vec3 col = mix(midnight, navyDeep, smoothstep(0.0, 0.65, uv.y) * 0.78 + horizonBand * 0.55);

  // Flowing electric-blue & ice-blue liquidity luminescence across the full width
  vec2 blueCenter = vec2(0.70 + sin(uTime * 0.14) * 0.035, 0.44 + cos(uTime * 0.11) * 0.02);
  vec2 dBlue = (uv - blueCenter) * vec2(max(uAspect * 0.52, 0.75), 1.32);
  float blueBloom = exp(-dot(dBlue, dBlue) * 1.85);

  // Secondary sweep extending gracefully toward the far left horizon for true full-width continuity
  vec2 midCenter = vec2(0.34 - sin(uTime * 0.12) * 0.03, 0.28);
  vec2 dMid = (uv - midCenter) * vec2(max(uAspect * 0.46, 0.72), 1.65);
  float midBloom = exp(-dot(dMid, dMid) * 2.4);

  // Restrained violet upper atmospheric depth
  vec2 vCenter = vec2(0.84, 0.74 + sin(uTime * 0.1) * 0.025);
  vec2 dViolet = (uv - vCenter) * vec2(max(uAspect * 0.45, 0.72), 1.25);
  float violetBloom = exp(-dot(dViolet, dViolet) * 2.1);

  vec2 vLeft = vec2(0.14, 0.16);
  vec2 dVioletL = (uv - vLeft) * vec2(0.82, 1.5);
  float violetLow = exp(-dot(dVioletL, dVioletL) * 2.8);

  col += electric * (blueBloom * 0.30 + midBloom * 0.12);
  col += violet * (violetBloom * 0.20 + violetLow * 0.10);
  col += mix(electric, iceBlue, 0.45) * caustic * (0.10 + blueBloom * 0.18 + horizonBand * 0.10);
  col += violet * smoothstep(0.42, 0.85, q.x) * (0.06 + violetBloom * 0.14);

  // Soft diagonal caustic light sheen sweeping gently from upper-right across center
  float diagCoord = (uv.x * 0.78 - uv.y * 0.55) + sin(uTime * 0.16) * 0.04;
  float beam1 = exp(-(diagCoord - 0.30) * (diagCoord - 0.30) * 18.0);
  float beam2 = exp(-(diagCoord - 0.08) * (diagCoord - 0.08) * 11.0);
  col += mix(iceBlue, electric, 0.55) * beam1 * smoothstep(0.1, 0.9, uv.y) * 0.10;
  col += violet * beam2 * smoothstep(0.05, 0.85, uv.x) * 0.07;

  // Crisp subtle ice-blue atmospheric core along the rising horizon
  vec2 icePos = vec2(0.60, 0.38);
  vec2 dIce = (uv - icePos) * vec2(max(uAspect * 0.62, 0.85), 2.35);
  col += iceBlue * exp(-dot(dIce, dIce) * 3.1) * 0.12;

  // Calm dark contrast region behind the headline on left/upper-left (soft radial, zero box edge)
  vec2 textZone = (uv - vec2(0.18, 0.62)) * vec2(0.95, 1.15);
  float calm = 1.0 - 0.56 * exp(-dot(textZone, textZone) * 2.2);
  col *= mix(0.64, 1.0, calm);

  // Gentle vignette at top edge for navbar clarity
  col *= 1.0 - smoothstep(0.68, 1.02, uv.y) * 0.24;

  // Seamless dissolve directly into exact site --background (#04070e) at the bottom edge
  float bottomBlend = smoothstep(0.0, 0.22, uv.y);
  col = mix(siteBg, col, bottomBlend);

  gl_FragColor = vec4(col, 1.0);
}
`;

const WAVE_SURFACE_VERT = /* glsl */ `
uniform float uTime;
uniform float uLayer;
uniform vec2 uPointer;
varying vec3 vWorldPos;
varying vec2 vUv;
varying float vElev;
varying float vSlope;
varying float vRidge;

float liquidityField(vec2 p, float t, float layer) {
  float ph = layer * 1.93;
  float driftX = p.x * 0.17 + t * 0.24;
  float driftY = p.y * 0.21 - t * 0.16;

  // Broad sweeping institutional swells spanning infinitely across X
  float w1 = sin(driftX + p.y * 0.08 + ph) * 1.15;
  float w2 = cos(driftY - p.x * 0.09 - ph * 0.7) * 0.72;
  float w3 = sin((p.x * 0.29 - p.y * 0.24) + t * 0.34 + ph * 1.3) * 0.42;
  float w4 = cos((p.x * 0.48 + p.y * 0.33) - t * 0.28 + ph * 0.5) * 0.22;

  // Sweeping structural rise sweeping upward from left-foreground toward mid-right distance
  float rise = smoothstep(-22.0, 18.0, p.x) * 1.65;
  float crestDx = (p.x - 4.2) * 0.095;
  float crestDy = (p.y + 0.8) * 0.16;
  float crest = exp(-crestDx * crestDx - crestDy * crestDy) * 1.55;

  // Gentle counter-swell on the left for seamless full-width balance without distracting headline
  float leftDx = (p.x + 12.0) * 0.085;
  float leftDy = (p.y - 1.5) * 0.14;
  float leftSwell = exp(-leftDx * leftDx - leftDy * leftDy) * 0.45;

  float calmLeft = 0.52 + 0.48 * smoothstep(-16.0, 2.5, p.x);
  float layerScale = mix(1.0, 0.72, clamp(layer * 0.5, 0.0, 1.0));
  return ((w1 + w2 + w3 + w4) * calmLeft + rise * 0.55 + crest + leftSwell) * layerScale;
}

void main() {
  vUv = uv;
  vec3 pos = position;
  float eps = 0.35;
  float h = liquidityField(pos.xy, uTime, uLayer);
  float hx = liquidityField(pos.xy + vec2(eps, 0.0), uTime, uLayer);
  float hy = liquidityField(pos.xy + vec2(0.0, eps), uTime, uLayer);

  // Subtle parallax breathing tilt
  pos.z += h + uPointer.y * 0.25 * (1.0 - vUv.y);
  vElev = h;
  vec2 grad = vec2(hx - h, hy - h) / eps;
  vSlope = length(grad);
  vRidge = clamp(smoothstep(-0.6, 2.2, h), 0.0, 1.0);

  vec4 wp = modelMatrix * vec4(pos, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const WAVE_SURFACE_FRAG = /* glsl */ `
uniform float uTime;
uniform float uLayer;
uniform float uOpacity;
varying vec3 vWorldPos;
varying vec2 vUv;
varying float vElev;
varying float vSlope;
varying float vRidge;

void main() {
  // Smooth organic bathymetric iso-contour lines (zero square grid lines!)
  float slopeWidth = clamp(vSlope * 0.045, 0.012, 0.055);
  float elevCoord = vElev * 2.55 - uTime * 0.08 * (uLayer + 1.0);
  float isoDist = abs(fract(elevCoord) - 0.5);
  float contour = smoothstep(0.47 - slopeWidth, 0.496, isoDist);

  // Delicate secondary harmonic flow contours drifting smoothly across the entire width
  float streamCoord = (vUv.y * 30.0 + sin(vWorldPos.x * 0.14 + uTime * 0.22) * 0.85) + uTime * 0.16;
  float streamDist = abs(fract(streamCoord) - 0.5);
  float streamLine = smoothstep(0.455, 0.495, streamDist);

  // Sweeping liquidity impulse wave gliding from left to right across crests
  float sweepPhase = sin(vWorldPos.x * 0.16 - uTime * 0.62 + vElev * 1.1) * 0.5 + 0.5;
  float s2 = sweepPhase * sweepPhase;
  float sweep = s2 * s2 * s2;

  vec3 deepNavy = vec3(0.018, 0.044, 0.125);
  vec3 electric = vec3(0.14, 0.47, 1.0);
  vec3 iceBlue = vec3(0.64, 0.88, 1.0);
  vec3 violet = vec3(0.44, 0.25, 0.88);

  // Smooth surface body tint + Fresnel rim sheen
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float ndotv = clamp(abs(dot(viewDir, normalize(vec3(0.0, 1.0, 0.18)))), 0.0, 1.0);
  float fBase = 1.0 - ndotv;
  float fresnel = fBase * fBase * sqrt(max(fBase, 0.0));

  vec3 body = mix(deepNavy, violet, (1.0 - vRidge) * 0.30);
  body = mix(body, electric, vRidge * 0.34);

  vec3 col = body * 0.55;
  col += mix(electric, iceBlue, vRidge) * contour * (0.48 + 0.58 * vRidge);
  col += mix(violet, electric, 0.38 + 0.45 * vRidge) * streamLine * (0.20 + 0.24 * vRidge);
  col += iceBlue * sweep * (0.24 + 0.32 * vRidge + 0.22 * vSlope);
  col += mix(electric, iceBlue, 0.6) * fresnel * 0.28;

  // Seamless fade ONLY on front/back depth edge — NEVER clipped horizontally inside the viewport
  float edgeY = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.76, 1.0, vUv.y));
  float distFade = exp(-max(0.0, -vWorldPos.z - 6.0) * 0.048);

  // Gentle calm directly under left-upper headline while keeping flowing structure alive full width
  float leftCalm = smoothstep(-14.0, 2.5, vWorldPos.x) * 0.52 + 0.48;

  float energy = clamp(contour * 0.78 + streamLine * 0.34 + sweep * 0.45 + vRidge * 0.20 + fresnel * 0.26, 0.0, 1.0);
  float alpha = energy * edgeY * distFade * leftCalm * uOpacity;

  gl_FragColor = vec4(col, alpha);
}
`;

const RIBBON_VERT = /* glsl */ `
uniform float uTime;
uniform float uShift;
uniform float uAmp;
varying vec2 vUv;
varying float vDepthFade;

void main() {
  vUv = uv;
  vec3 pos = position;
  float wave = sin(pos.x * 0.19 + uTime * 0.36 + uShift) * uAmp
             + cos(pos.x * 0.11 - uTime * 0.24 + uShift * 1.4) * (uAmp * 0.55);
  pos.y += wave;
  pos.z += cos(pos.x * 0.14 + uTime * 0.22 + uShift) * (uAmp * 0.45);
  vec4 wp = modelMatrix * vec4(pos, 1.0);
  vDepthFade = exp(-max(0.0, -wp.z - 5.0) * 0.042);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const RIBBON_FRAG = /* glsl */ `
uniform float uTime;
uniform float uSpeed;
uniform float uOffset;
uniform float uOpacity;
uniform float uGlowMode;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec2 vUv;
varying float vDepthFade;

void main() {
  // Smooth Gaussian profile across the ribbon width for silky glowing light filaments (zero flat edges)
  float across = (vUv.y - 0.5) * 2.0;
  float soft = exp(-across * across * mix(3.2, 7.5, uGlowMode));
  float core = exp(-across * across * 26.0);

  // Continuous travelling order-flow light pulses
  float head1 = fract(uTime * uSpeed + uOffset);
  float d1 = fract(head1 - vUv.x + 1.0);
  float pulse1 = exp(-d1 * 11.0) * smoothstep(0.0, 0.025, d1);

  float head2 = fract(uTime * (uSpeed * 0.72) + uOffset + 0.48);
  float d2 = fract(head2 - vUv.x + 1.0);
  float pulse2 = exp(-d2 * 16.0) * smoothstep(0.0, 0.025, d2) * 0.58;

  // Seamless end taper far outside viewport
  float endFade = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));

  vec3 baseCol = mix(uColorA, uColorB, smoothstep(0.05, 0.92, vUv.x));
  vec3 iceHighlight = vec3(0.82, 0.95, 1.0);
  vec3 col = baseCol * (soft * 0.85 + core * 0.65);
  col += iceHighlight * (pulse1 * (soft * 0.95 + core * 1.15) + pulse2 * (soft * 0.65 + core * 0.8));

  float alpha = (soft * 0.34 + core * 0.42 + pulse1 * 0.82 + pulse2 * 0.52) * endFade * vDepthFade * uOpacity;
  gl_FragColor = vec4(col, alpha);
}
`;

const VEIL_VERT = /* glsl */ `
uniform float uTime;
uniform float uShift;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 pos = position;
  pos.y += sin(pos.x * 0.14 + uTime * 0.25 + uShift) * 0.65;
  pos.z += cos(pos.x * 0.10 - uTime * 0.18 + uShift) * 0.45;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const VEIL_FRAG = /* glsl */ `
uniform float uTime;
uniform float uShift;
uniform float uOpacity;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec2 vUv;

void main() {
  // Pure Gaussian translucent aurora veil — zero hard geometric edges
  float y = (vUv.y - 0.5) * 2.0;
  float band = exp(-y * y * 4.5);
  float shimmer = 0.72 + 0.28 * sin(vUv.x * 8.0 - uTime * 0.52 + uShift);
  float endFade = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));
  vec3 col = mix(uColorA, uColorB, vUv.x * 0.85 + 0.15 * sin(uTime * 0.2 + uShift));
  float alpha = band * shimmer * endFade * uOpacity;
  gl_FragColor = vec4(col, alpha);
}
`;

/* -------------------------------------------------------------------------- */
/*  Geometry Builders (Wide Edge-to-Edge Ribbons & Veils — Zero Boxes)        */
/* -------------------------------------------------------------------------- */

function buildCurvedRibbon(
  points: THREE.Vector3[],
  width: number,
  segments = 160,
  normalTilt = 0,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal", 0.5);
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices: number[] = [];

  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3(0, Math.cos(normalTilt), Math.sin(normalTilt)).normalize();
  const fallbackUp = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPoint(t);
    curve.getTangent(t, tangent).normalize();

    side.crossVectors(tangent, up);
    if (side.lengthSq() < 0.001) {
      side.crossVectors(tangent, fallbackUp);
    }
    side.normalize();

    // Gentle organic width taper near outer extremities
    const profile = 0.65 + 0.35 * Math.sin(t * Math.PI);
    const half = width * 0.5 * profile;

    const v0 = i * 2;
    positions[v0 * 3] = p.x - side.x * half;
    positions[v0 * 3 + 1] = p.y - side.y * half;
    positions[v0 * 3 + 2] = p.z - side.z * half;
    uvs[v0 * 2] = t;
    uvs[v0 * 2 + 1] = 0;

    const v1 = i * 2 + 1;
    positions[v1 * 3] = p.x + side.x * half;
    positions[v1 * 3 + 1] = p.y + side.y * half;
    positions[v1 * 3 + 2] = p.z + side.z * half;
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
    renderer.setClearColor(0x04070e, 1);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    /* ---- 1. Full-Bleed Volumetric Backdrop Pass ---- */
    const backdropScene = new THREE.Scene();
    const backdropCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const backdropGeo = track(new THREE.PlaneGeometry(2, 2));
    const backdropMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uAspect: { value: 1.6 },
          uPointer: { value: new THREE.Vector2(0, 0) },
        },
        vertexShader: BACKDROP_VERT,
        fragmentShader: BACKDROP_FRAG,
        depthWrite: false,
        depthTest: false,
      }),
    );
    backdropScene.add(new THREE.Mesh(backdropGeo, backdropMat));

    /* ---- 2. Main 3D Perspective Scene ---- */
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04070e, 0.032);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
    const baseCamPos = new THREE.Vector3(0.0, 3.0, 13.5);
    const baseLookAt = new THREE.Vector3(1.2, 0.25, -4.0);

    const world = new THREE.Group();
    scene.add(world);

    /* ---- 3. Seamless Edge-to-Edge 3D Liquidity Topography Layers ---- */
    const segX = small ? 96 : 156;
    const segY = small ? 48 : 80;
    const waveMats: THREE.ShaderMaterial[] = [];

    const waveLayerConfigs = [
      { width: 68, height: 24, y: -2.25, z: -4.2, rotX: -Math.PI / 2 + 0.09, layer: 0.0, opacity: 0.88 },
      { width: 72, height: 26, y: -3.15, z: -7.6, rotX: -Math.PI / 2 + 0.13, layer: 1.0, opacity: 0.52 },
      { width: 76, height: 26, y: -1.4, z: -12.0, rotX: -Math.PI / 2 + 0.22, layer: 2.0, opacity: 0.34 },
    ];

    for (const cfg of waveLayerConfigs) {
      const geo = track(
        new THREE.PlaneGeometry(
          cfg.width,
          cfg.height,
          Math.round(segX * (cfg.layer === 0 ? 1 : 0.72)),
          Math.round(segY * (cfg.layer === 0 ? 1 : 0.72)),
        ),
      );
      const mat = track(
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uLayer: { value: cfg.layer },
            uOpacity: { value: cfg.opacity },
            uPointer: { value: new THREE.Vector2(0, 0) },
          },
          vertexShader: WAVE_SURFACE_VERT,
          fragmentShader: WAVE_SURFACE_FRAG,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        }),
      );
      waveMats.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = cfg.rotX;
      mesh.position.set(0, cfg.y, cfg.z);
      world.add(mesh);
    }

    /* ---- 4. Soft Translucent Volumetric Aurora Veils (No Hard Edges) ---- */
    const veilMats: THREE.ShaderMaterial[] = [];
    const veilConfigs = [
      {
        pts: [
          new THREE.Vector3(-26, -2.2, -7.2),
          new THREE.Vector3(-9, -0.7, -4.6),
          new THREE.Vector3(3, 1.35, -3.4),
          new THREE.Vector3(14, 2.55, -5.2),
          new THREE.Vector3(28, 3.3, -8.5),
        ],
        width: 3.4,
        shift: 0.0,
        opacity: 0.22,
        a: 0x1655f2,
        b: 0x7ac7ff,
      },
      {
        pts: [
          new THREE.Vector3(-28, -2.8, -9.8),
          new THREE.Vector3(-10, -1.6, -7.0),
          new THREE.Vector3(4, 0.35, -5.8),
          new THREE.Vector3(16, 1.45, -7.8),
          new THREE.Vector3(30, 2.1, -11.0),
        ],
        width: 4.2,
        shift: 2.1,
        opacity: 0.16,
        a: 0x5c34c9,
        b: 0x2b7aff,
      },
    ];

    for (const vc of veilConfigs) {
      const vGeo = track(buildCurvedRibbon(vc.pts, vc.width, small ? 80 : 128, 1.1));
      const vMat = track(
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uShift: { value: vc.shift },
            uOpacity: { value: vc.opacity },
            uColorA: { value: new THREE.Color(vc.a) },
            uColorB: { value: new THREE.Color(vc.b) },
          },
          vertexShader: VEIL_VERT,
          fragmentShader: VEIL_FRAG,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        }),
      );
      veilMats.push(vMat);
      world.add(new THREE.Mesh(vGeo, vMat));
    }

    /* ---- 5. Sweeping 3D Market-Structure Trajectories (Zero Boxes / Zero Squares) ---- */
    const ribbonMats: THREE.ShaderMaterial[] = [];

    const addStructureRibbon = (
      pts: THREE.Vector3[],
      opts: {
        width: number;
        speed: number;
        offset: number;
        shift: number;
        amp: number;
        opacity: number;
        glowMode?: number;
        colorA: number;
        colorB: number;
        segments?: number;
        tilt?: number;
      },
    ) => {
      const rGeo = track(buildCurvedRibbon(pts, opts.width, opts.segments ?? (small ? 96 : 168), opts.tilt ?? 1.25));
      const rMat = track(
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uSpeed: { value: opts.speed },
            uOffset: { value: opts.offset },
            uShift: { value: opts.shift },
            uAmp: { value: opts.amp },
            uOpacity: { value: opts.opacity },
            uGlowMode: { value: opts.glowMode ?? 0.5 },
            uColorA: { value: new THREE.Color(opts.colorA) },
            uColorB: { value: new THREE.Color(opts.colorB) },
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
    };

    // Primary ascending institutional market-structure impulse trajectory (BOS wave)
    addStructureRibbon(
      [
        new THREE.Vector3(-25, -2.55, -2.8),
        new THREE.Vector3(-12, -1.75, -1.4),
        new THREE.Vector3(-4.5, -0.85, -0.4),
        new THREE.Vector3(0.4, -1.35, -0.9),
        new THREE.Vector3(4.2, 0.72, -1.3),
        new THREE.Vector3(8.5, 0.18, -2.1),
        new THREE.Vector3(13.6, 2.05, -3.4),
        new THREE.Vector3(24.0, 2.85, -5.6),
      ],
      {
        width: 0.34,
        speed: 0.11,
        offset: 0.08,
        shift: 0.2,
        amp: 0.22,
        opacity: 0.92,
        glowMode: 0.65,
        colorA: 0x1d68ff,
        colorB: 0x9cd6ff,
        tilt: 1.48,
      },
    );

    // Secondary higher-timeframe structural support / liquidity sweep curve
    addStructureRibbon(
      [
        new THREE.Vector3(-26, -3.1, -3.8),
        new THREE.Vector3(-11, -2.4, -2.2),
        new THREE.Vector3(-3.2, -1.9, -1.2),
        new THREE.Vector3(2.8, -0.65, -1.8),
        new THREE.Vector3(9.8, 0.48, -2.8),
        new THREE.Vector3(16.4, 1.35, -4.4),
        new THREE.Vector3(26.0, 1.95, -6.8),
      ],
      {
        width: 0.26,
        speed: 0.085,
        offset: 0.44,
        shift: 1.7,
        amp: 0.18,
        opacity: 0.76,
        glowMode: 0.5,
        colorA: 0x6b45f0,
        colorB: 0x4ca1ff,
        tilt: 1.38,
      },
    );

    // High-order equilibrium curve curving softly through the upper mid-right horizon
    addStructureRibbon(
      [
        new THREE.Vector3(-24, -1.45, -5.6),
        new THREE.Vector3(-8, -0.35, -3.5),
        new THREE.Vector3(1.5, 1.15, -2.8),
        new THREE.Vector3(6.8, 1.92, -3.6),
        new THREE.Vector3(14.5, 2.72, -5.0),
        new THREE.Vector3(26, 3.45, -7.8),
      ],
      {
        width: 0.20,
        speed: 0.095,
        offset: 0.72,
        shift: 3.1,
        amp: 0.20,
        opacity: 0.62,
        glowMode: 0.7,
        colorA: 0x3b82f6,
        colorB: 0xbde4ff,
        tilt: 1.42,
      },
    );

    // Wide sweeping liquidity sweep arcs rising cleanly from lower depths
    addStructureRibbon(
      [
        new THREE.Vector3(-20, -3.2, -1.8),
        new THREE.Vector3(-7.5, -1.9, -0.5),
        new THREE.Vector3(1.8, -0.1, -0.2),
        new THREE.Vector3(9.4, 1.6, -1.8),
        new THREE.Vector3(20.5, 2.95, -4.5),
      ],
      {
        width: 0.14,
        speed: 0.14,
        offset: 0.26,
        shift: 0.85,
        amp: 0.15,
        opacity: 0.72,
        glowMode: 0.85,
        colorA: 0x2575ff,
        colorB: 0xd0eeff,
        tilt: 1.5,
      },
    );

    addStructureRibbon(
      [
        new THREE.Vector3(-22, -2.1, -6.4),
        new THREE.Vector3(-6, -1.2, -4.2),
        new THREE.Vector3(3.5, 0.25, -3.8),
        new THREE.Vector3(12, 1.75, -5.6),
        new THREE.Vector3(24, 2.45, -8.8),
      ],
      {
        width: 0.18,
        speed: 0.075,
        offset: 0.61,
        shift: 2.5,
        amp: 0.24,
        opacity: 0.56,
        glowMode: 0.6,
        colorA: 0x7c5cff,
        colorB: 0x62b4ff,
        tilt: 1.35,
      },
    );

    // Delicate ambient full-width market-data flow filaments at layered Z depths
    const filamentCount = small ? 10 : 16;
    for (let i = 0; i < filamentCount; i++) {
      const f = i / Math.max(1, filamentCount - 1);
      const baseY = THREE.MathUtils.lerp(-2.9, 3.1, f);
      const baseZ = THREE.MathUtils.lerp(-2.0, -11.5, (i * 0.37) % 1);
      const waveAmp = 0.28 + ((i * 0.53) % 1) * 0.72;
      const ph = i * 0.94;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 6; s++) {
        const u = s / 6;
        const x = THREE.MathUtils.lerp(-27, 29, u);
        const y = baseY + Math.sin(u * Math.PI * 2.1 + ph) * waveAmp + (u - 0.35) * (0.65 + (i % 3) * 0.35);
        const z = baseZ + Math.cos(u * Math.PI * 1.5 - ph) * 1.2;
        pts.push(new THREE.Vector3(x, y, z));
      }

      addStructureRibbon(pts, {
        width: 0.06 + (i % 3) * 0.032,
        speed: 0.042 + ((i * 0.29) % 1) * 0.075,
        offset: (i * 0.43) % 1,
        shift: i * 0.7,
        amp: 0.14 + (i % 3) * 0.06,
        opacity: i % 3 === 0 ? 0.46 : 0.26,
        glowMode: 0.85,
        colorA: i % 4 === 0 ? 0x6f4aff : 0x1a63ff,
        colorB: i % 3 === 0 ? 0xaad8ff : 0x4ca1ff,
        segments: small ? 64 : 104,
        tilt: 1.4,
      });
    }

    /* ---- Responsive Framing ---- */
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const aspect = w / h;

      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      backdropMat.uniforms.uAspect.value = aspect;

      if (aspect < 0.78) {
        camera.fov = 50;
        baseCamPos.set(0.4, 2.75, 16.5);
        baseLookAt.set(0.8, 0.2, -4.0);
      } else if (aspect < 1.15) {
        camera.fov = 45;
        baseCamPos.set(0.2, 2.9, 14.8);
        baseLookAt.set(1.0, 0.2, -4.0);
      } else {
        camera.fov = 42;
        baseCamPos.set(0.0, 3.0, 13.5);
        baseLookAt.set(1.2, 0.25, -4.0);
      }

      camera.position.copy(baseCamPos);
      camera.lookAt(baseLookAt);
      camera.updateProjectionMatrix();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    /* ---- Smooth Mouse Parallax ---- */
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

    /* ---- Render Loop ---- */
    renderer.autoClear = false;

    const renderFrame = (t: number) => {
      backdropMat.uniforms.uTime.value = t;
      backdropMat.uniforms.uPointer.value.set(pointerSmooth.x, pointerSmooth.y);

      for (let i = 0; i < waveMats.length; i++) {
        waveMats[i].uniforms.uTime.value = t;
        waveMats[i].uniforms.uPointer.value.set(pointerSmooth.x, pointerSmooth.y);
      }
      for (let i = 0; i < veilMats.length; i++) {
        veilMats[i].uniforms.uTime.value = t;
      }
      for (let i = 0; i < ribbonMats.length; i++) {
        ribbonMats[i].uniforms.uTime.value = t;
      }

      const driftX = reduced ? 0 : Math.sin(t * 0.16) * 0.35;
      const driftY = reduced ? 0 : Math.cos(t * 0.13) * 0.18;
      camera.position.set(
        baseCamPos.x + driftX + pointerSmooth.x * 0.75,
        baseCamPos.y + driftY + pointerSmooth.y * 0.36,
        baseCamPos.z,
      );
      camera.lookAt(
        baseLookAt.x + pointerSmooth.x * 0.32,
        baseLookAt.y + pointerSmooth.y * 0.15,
        baseLookAt.z,
      );

      renderer.clear();
      renderer.render(backdropScene, backdropCam);
      renderer.render(scene, camera);
    };

    renderFrame(2.0);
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
    const start = performance.now() - 2000;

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
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-background ${className ?? ""}`}
    >
      {/* Seamless CSS atmospheric fallback if WebGL is unavailable */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_70%_44%,rgba(28,104,255,0.28),transparent_68%),radial-gradient(ellipse_68%_55%_at_86%_22%,rgba(104,54,218,0.20),transparent_66%),radial-gradient(ellipse_60%_50%_at_28%_78%,rgba(30,90,210,0.16),transparent_68%),linear-gradient(180deg,#020612_0%,#050d22_56%,#04070e_100%)]" />

      {/* Full-width seamless 3D liquidity & market-structure visualization */}
      <canvas ref={canvasRef} className="relative block size-full" />

      {/* Gentle edge-less contrast veil preserving crisp headline readability while letting 3D currents breathe */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_58%_68%_at_16%_38%,rgba(3,6,14,0.68)_0%,rgba(3,6,14,0.32)_52%,transparent_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,5,12,0.44)_0%,transparent_22%,transparent_76%,var(--background)_100%)]" />
    </div>
  );
}
