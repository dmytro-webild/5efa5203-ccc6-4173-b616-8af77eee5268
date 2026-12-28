"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createRenderer, releaseRenderer } from "@/components/kit/webgl";
import { useWebildHold } from "@/components/kit/webildReady";

type KairosHeroEnvironmentProps = {
  className?: string;
};

/* -------------------------------------------------------------------------- */
/*  GLSL Shaders — Deep-Space Spiral Galaxy & Integrated Financial Charts     */
/*  Strict WebGL1/2 safe math: zero pow() with negative bases                 */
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
    p = rot * p * 2.05 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}

float starLayer(vec2 uv, float scale, float density, float t) {
  vec2 gv = fract(uv * scale) - 0.5;
  vec2 id = floor(uv * scale);
  float n = hash21(id);
  if (n < density) return 0.0;
  vec2 offset = (vec2(fract(n * 17.3), fract(n * 31.7)) - 0.5) * 0.62;
  float d = length(gv - offset);
  float twinkle = 0.62 + 0.38 * sin(t * (1.2 + fract(n * 9.1) * 2.8) + n * 42.0);
  float size = 0.012 + fract(n * 53.1) * 0.024;
  float core = smoothstep(size, 0.0, d);
  float halo = exp(-d * 18.0) * 0.25 * step(0.955, n);
  return (core + halo) * twinkle;
}

void main() {
  vec2 uv = vUv;
  float t = uTime * 0.055;
  float asp = max(uAspect, 0.78);
  vec2 p = vec2((uv.x - 0.5) * asp, uv.y - 0.5) + uPointer * 0.022;

  // Domain-warped cosmic nebula dust filling deep space seamlessly
  vec2 q = vec2(
    fbm(p * 1.5 + vec2(t * 0.6, -t * 0.3)),
    fbm(p * 1.5 + vec2(4.8 - t * 0.4, 2.1 + t * 0.28))
  );
  float nebulaA = fbm(p * 1.85 + q * 1.6 + vec2(t * 0.25, -t * 0.16));
  float nebulaB = fbm(p * 3.2 - q * 1.2 + vec2(-t * 0.35, t * 0.18));
  float dust = smoothstep(0.38, 0.86, nebulaA) * 0.68 + smoothstep(0.46, 0.90, nebulaB) * 0.32;

  // Diagonal Milky Way galactic band sweeping from lower-left through upper-right
  vec2 bandP = p - vec2(0.08 * asp, 0.04);
  float ang = -0.34;
  float cA = cos(ang), sA = sin(ang);
  vec2 rotP = vec2(bandP.x * cA - bandP.y * sA, bandP.x * sA + bandP.y * cA);
  float bandMask = exp(-rotP.y * rotP.y * 5.2);
  float darkRift = smoothstep(0.42, 0.76, fbm(rotP * vec2(2.1, 4.4) + vec2(t * 0.2, 1.3)));

  // Exact site background base blended with cosmic indigo / violet / sapphire
  vec3 siteBg = vec3(0.0157, 0.0275, 0.0549); // #04070e
  vec3 deepVoid = vec3(0.008, 0.012, 0.036);
  vec3 indigoNeb = vec3(0.11, 0.14, 0.44);
  vec3 electricBlue = vec3(0.15, 0.48, 0.98);
  vec3 violetNeb = vec3(0.43, 0.18, 0.84);
  vec3 magentaWisp = vec3(0.62, 0.28, 0.92);
  vec3 starIce = vec3(0.76, 0.90, 1.0);

  vec3 col = mix(deepVoid, indigoNeb * 0.48, smoothstep(0.0, 0.9, bandMask) * 0.72 + dust * 0.28);

  // Primary luminous galactic core glow centered behind the rising spiral & chart
  vec2 corePos = vec2(0.65 + sin(uTime * 0.08) * 0.018, 0.48 + cos(uTime * 0.07) * 0.015);
  vec2 dCore = (uv - corePos) * vec2(asp * 0.78, 1.38);
  float coreGlow = exp(-dot(dCore, dCore) * 3.8);
  float coreOuter = exp(-dot(dCore, dCore) * 1.35);

  // Secondary violet nebula pocket upper-right & lower-left balance
  vec2 vRight = (uv - vec2(0.79, 0.68)) * vec2(asp * 0.56, 1.18);
  float violetGlowR = exp(-dot(vRight, vRight) * 2.1);
  vec2 vLeft = (uv - vec2(0.22, 0.22)) * vec2(asp * 0.58, 1.35);
  float violetGlowL = exp(-dot(vLeft, vLeft) * 2.4);

  col += violetNeb * (bandMask * (0.16 + dust * 0.28) + violetGlowR * 0.24 + violetGlowL * 0.13);
  col += electricBlue * (coreOuter * 0.28 + bandMask * dust * 0.24);
  col += magentaWisp * smoothstep(0.48, 0.92, nebulaB) * (coreOuter * 0.18 + violetGlowR * 0.16);
  col += starIce * coreGlow * 0.34;
  col *= 1.0 - darkRift * bandMask * 0.26;

  // Crisp multi-layer deep-space stars
  vec2 starUv = p * 0.85;
  float stars1 = starLayer(starUv, 24.0, 0.86, uTime);
  float stars2 = starLayer(starUv + vec2(3.7, 1.9), 44.0, 0.90, uTime * 1.15);
  float stars3 = starLayer(starUv + vec2(7.1, 4.3), 72.0, 0.93, uTime * 0.85);
  col += mix(starIce, vec3(0.86, 0.78, 1.0), 0.35) * stars1 * 0.95;
  col += starIce * stars2 * 0.72;
  col += vec3(0.75, 0.84, 1.0) * stars3 * 0.55;

  // Faint diagonal institutional chart coordinate crosshair haze over the cosmos
  float gx = abs(fract(uv.x * (asp * 5.0)) - 0.5);
  float gy = abs(fract(uv.y * 5.0) - 0.5);
  float gridLine = (smoothstep(0.494, 0.5, gx) + smoothstep(0.494, 0.5, gy));
  col += mix(electricBlue, starIce, 0.45) * gridLine * 0.035 * (0.35 + coreOuter * 0.65);

  // Soft calm contrast zone behind left headline typography
  vec2 textZone = (uv - vec2(0.18, 0.62)) * vec2(0.92, 1.12);
  float calm = 1.0 - 0.54 * exp(-dot(textZone, textZone) * 2.25);
  col *= mix(0.62, 1.0, calm);

  // Gentle top vignette for navbar clarity
  col *= 1.0 - smoothstep(0.70, 1.02, uv.y) * 0.24;

  // Seamless dissolve into exact site --background (#04070e)
  float bottomBlend = smoothstep(0.0, 0.24, uv.y);
  col = mix(siteBg, col, bottomBlend);

  gl_FragColor = vec4(col, 1.0);
}
`;

const GALAXY_VERT = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime;
uniform float uPR;
varying vec3 vColor;
varying float vAlpha;

void main() {
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float dist = max(-mv.z, 2.0);
  float twinkle = 0.68 + 0.32 * sin(uTime * 1.85 + aPhase);
  gl_PointSize = clamp(aSize * uPR * (17.0 / dist) * twinkle, 1.2, 18.0);
  vAlpha = (0.58 + 0.42 * twinkle) * smoothstep(2.0, 5.5, dist);
}
`;

const GALAXY_FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float core = smoothstep(0.5, 0.0, d);
  float glow = core * core;
  float hot = exp(-d * d * 24.0);
  vec3 col = mix(vColor, vec3(1.0), hot * 0.52);
  gl_FragColor = vec4(col * (glow + hot * 0.65), (glow * 0.85 + hot * 0.45) * vAlpha);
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
  float wave = sin(pos.x * 0.19 + uTime * 0.34 + uShift) * uAmp
             + cos(pos.x * 0.11 - uTime * 0.22 + uShift * 1.4) * (uAmp * 0.5);
  pos.y += wave;
  pos.z += cos(pos.x * 0.14 + uTime * 0.2 + uShift) * (uAmp * 0.38);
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
  float across = (vUv.y - 0.5) * 2.0;
  float soft = exp(-across * across * mix(3.2, 7.5, uGlowMode));
  float core = exp(-across * across * 26.0);

  float head1 = fract(uTime * uSpeed + uOffset);
  float d1 = fract(head1 - vUv.x + 1.0);
  float pulse1 = exp(-d1 * 11.0) * smoothstep(0.0, 0.025, d1);

  float head2 = fract(uTime * (uSpeed * 0.72) + uOffset + 0.48);
  float d2 = fract(head2 - vUv.x + 1.0);
  float pulse2 = exp(-d2 * 16.0) * smoothstep(0.0, 0.025, d2) * 0.58;

  float endFade = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));

  vec3 baseCol = mix(uColorA, uColorB, smoothstep(0.05, 0.92, vUv.x));
  vec3 iceHighlight = vec3(0.86, 0.96, 1.0);
  vec3 col = baseCol * (soft * 0.85 + core * 0.65);
  col += iceHighlight * (pulse1 * (soft * 0.95 + core * 1.15) + pulse2 * (soft * 0.65 + core * 0.8));

  float alpha = (soft * 0.34 + core * 0.42 + pulse1 * 0.82 + pulse2 * 0.52) * endFade * vDepthFade * uOpacity;
  gl_FragColor = vec4(col, alpha);
}
`;

/* -------------------------------------------------------------------------- */
/*  Geometry Builders                                                         */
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

function gauss() {
  return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
}

function buildSpiralGalaxyGeometry(count: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const coreCol = new THREE.Color(0xeef6ff);
  const iceCol = new THREE.Color(0x88ccff);
  const blueCol = new THREE.Color(0x3b82f6);
  const violetCol = new THREE.Color(0x9b5cf6);
  const magentaCol = new THREE.Color(0xc084fc);
  const tempCol = new THREE.Color();

  const arms = 4;
  const maxR = 10.5;

  for (let i = 0; i < count; i++) {
    const pick = Math.random();
    let x = 0;
    let y = 0;
    let z = 0;
    let normR = 0;

    if (pick < 0.17) {
      // Dense glowing galactic bulge core
      const r = Math.pow(Math.random(), 2.2) * 2.2;
      const th = Math.random() * Math.PI * 2;
      x = Math.cos(th) * r;
      z = Math.sin(th) * r;
      y = gauss() * 0.42 * (1 - r / 3.2);
      normR = r / maxR;
      sizes[i] = 1.6 + Math.random() * 2.8;
    } else if (pick < 0.88) {
      // Sweeping 4-arm logarithmic spiral
      const arm = i % arms;
      const r = 0.55 + Math.pow(Math.random(), 0.88) * (maxR - 0.55);
      const twist = r * 0.62;
      const scatter = 0.18 + (r / maxR) * 0.52;
      const angle = (arm / arms) * Math.PI * 2 + twist + gauss() * scatter;
      x = Math.cos(angle) * r;
      z = Math.sin(angle) * r;
      y = gauss() * (0.28 + (1 - r / maxR) * 0.25);
      normR = r / maxR;
      sizes[i] = Math.random() > 0.94 ? 2.4 + Math.random() * 2.2 : 0.85 + Math.random() * 1.9;
    } else {
      // Wide cosmic halo dust
      const r = 3.0 + Math.random() * 9.5;
      const th = Math.random() * Math.PI * 2;
      x = Math.cos(th) * r;
      z = Math.sin(th) * r;
      y = gauss() * 2.3;
      normR = Math.min(1, r / maxR);
      sizes[i] = 0.65 + Math.random() * 1.4;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    if (normR < 0.18) {
      tempCol.copy(coreCol).lerp(iceCol, normR / 0.18);
    } else if (normR < 0.48) {
      tempCol.copy(iceCol).lerp(blueCol, (normR - 0.18) / 0.3);
    } else if (normR < 0.78) {
      tempCol.copy(blueCol).lerp(violetCol, (normR - 0.48) / 0.3);
    } else {
      tempCol.copy(violetCol).lerp(magentaCol, (normR - 0.78) / 0.22);
    }
    colors[i * 3] = tempCol.r;
    colors[i * 3 + 1] = tempCol.g;
    colors[i * 3 + 2] = tempCol.b;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  return geo;
}

function buildDeepStarShell(count: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const white = new THREE.Color(0xf8fafc);
  const cyan = new THREE.Color(0xbae6fd);
  const purple = new THREE.Color(0xd8b4fe);
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 52;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 28;
    positions[i * 3 + 2] = -4 - Math.random() * 26;

    const r = Math.random();
    if (r < 0.52) tmp.copy(white);
    else if (r < 0.8) tmp.copy(cyan);
    else tmp.copy(purple);

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
    sizes[i] = Math.random() > 0.93 ? 2.2 + Math.random() * 1.6 : 0.75 + Math.random() * 1.25;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  return geo;
}

type CandleNode = {
  body: THREE.Mesh;
  wick: THREE.Mesh;
  vol: THREE.Mesh;
  x: number;
  baseOpen: number;
  baseClose: number;
  bullish: boolean;
  phase: number;
  wickUp: number;
  wickDown: number;
  volH: number;
};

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

    /* ---- 1. Full-Bleed Deep-Space Galactic Nebula Backdrop Pass ---- */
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
    scene.fog = new THREE.FogExp2(0x04070e, 0.028);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
    const baseCamPos = new THREE.Vector3(0.0, 2.2, 14.0);
    const baseLookAt = new THREE.Vector3(1.4, 0.25, -4.0);

    const world = new THREE.Group();
    scene.add(world);

    /* ---- 3. 3D Deep-Space Ambient Star Shell ---- */
    const starShellGeo = track(buildDeepStarShell(small ? 480 : 960));
    const starShellMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPR: { value: dpr },
        },
        vertexShader: GALAXY_VERT,
        fragmentShader: GALAXY_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const starShell = new THREE.Points(starShellGeo, starShellMat);
    world.add(starShell);

    /* ---- 3b. Floating Financial Terminology Behind Galaxy & Charts ---- */
    const wordsGroup = new THREE.Group();
    wordsGroup.renderOrder = -1;
    world.add(wordsGroup);

    type HeroWordDef = {
      text: string;
      x: number;
      y: number;
      z: number;
      height: number;
      speed: number;
      ampX: number;
      ampY: number;
      phase: number;
      opacity: number;
      color: string;
      mono?: boolean;
      hideSmall?: boolean;
    };

    const HERO_WORD_DEFS: HeroWordDef[] = [
      { text: "LIQUIDITY", x: 5.8, y: 4.8, z: -12.4, height: 1.55, speed: 0.14, ampX: 2.2, ampY: 0.35, phase: 0.4, opacity: 0.34, color: "#bae6fd" },
      { text: "VOLATILITY", x: 11.4, y: -3.2, z: -14.2, height: 1.25, speed: 0.11, ampX: -2.0, ampY: 0.3, phase: 1.9, opacity: 0.32, color: "#d8b4fe" },
      { text: "ORDER FLOW", x: 1.6, y: -4.8, z: -11.8, height: 1.45, speed: 0.12, ampX: 2.4, ampY: 0.28, phase: 3.1, opacity: 0.3, color: "#e6ecff" },
      { text: "MOMENTUM", x: -4.2, y: 6.4, z: -15.6, height: 1.05, speed: 0.13, ampX: 2.0, ampY: -0.25, phase: 2.4, opacity: 0.28, color: "#93c5fd", mono: true },
      { text: "MARKET STRUCTURE", x: 8.6, y: 0.9, z: -17.0, height: 1.35, speed: 0.09, ampX: -2.6, ampY: 0.22, phase: 0.9, opacity: 0.28, color: "#e6ecff", hideSmall: true },
      { text: "FAIR VALUE GAP", x: -6.8, y: -3.9, z: -14.8, height: 0.92, speed: 0.1, ampX: 1.9, ampY: 0.25, phase: 4.2, opacity: 0.3, color: "#d8b4fe", mono: true },
      { text: "DISPLACEMENT", x: 14.2, y: 5.9, z: -16.2, height: 0.96, speed: 0.1, ampX: -1.8, ampY: -0.22, phase: 5.0, opacity: 0.26, color: "#bae6fd", mono: true, hideSmall: true },
      { text: "ORDER BLOCK", x: -1.8, y: 1.9, z: -18.5, height: 1.15, speed: 0.08, ampX: 1.7, ampY: 0.24, phase: 2.7, opacity: 0.24, color: "#c4b5fd", hideSmall: true },
      { text: "FRACTAL MODEL", x: 4.2, y: -6.9, z: -15.4, height: 0.88, speed: 0.12, ampX: -2.1, ampY: 0.2, phase: 1.3, opacity: 0.26, color: "#93c5fd", mono: true, hideSmall: true },
      { text: "PRICE ACTION", x: 12.6, y: 2.8, z: -13.5, height: 1.08, speed: 0.11, ampX: -1.6, ampY: 0.28, phase: 3.8, opacity: 0.26, color: "#e6ecff", hideSmall: true },
      { text: "IMBALANCE", x: -9.8, y: -0.6, z: -16.8, height: 0.86, speed: 0.095, ampX: 1.6, ampY: -0.2, phase: 5.5, opacity: 0.24, color: "#bae6fd", mono: true, hideSmall: true },
    ];

    const resolveCanvasFont = (mono?: boolean): string => {
      const cs = getComputedStyle(document.documentElement);
      const cssFont = cs.getPropertyValue(mono ? "--font-label" : "--font-heading").trim();
      const bodyFont = cs.getPropertyValue("--font-body").trim();
      const fallback = mono
        ? `ui-monospace, Menlo, monospace`
        : `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`;

      if (!cssFont) {
        return mono ? `"Geist Mono", ${fallback}` : bodyFont || fallback;
      }

      const families = cssFont.split(",").map((f) => f.trim()).filter(Boolean);
      if (document.fonts && families.length > 0) {
        const primary = families[0].replace(/^["']|["']$/g, "");
        const isLoaded = Array.from(document.fonts).some(
          (face) =>
            face.family.replace(/^["']|["']$/g, "").toLowerCase() === primary.toLowerCase() &&
            face.status === "loaded",
        );
        if (!isLoaded) {
          return mono ? `${cssFont}, ${fallback}` : bodyFont || fallback;
        }
      }

      return cssFont;
    };

    const drawWordCanvas = (canvasEl: HTMLCanvasElement, def: HeroWordDef) => {
      const ctx2d = canvasEl.getContext("2d");
      if (!ctx2d) return 4;
      const fontPx = 68;
      const trackPx = Math.round(fontPx * (def.mono ? 0.24 : 0.2));
      const fontFamily = resolveCanvasFont(def.mono);
      const fontStr = `${def.mono ? 400 : 300} ${fontPx}px ${fontFamily}`;

      ctx2d.font = fontStr;
      let totalW = 0;
      for (let i = 0; i < def.text.length; i++) {
        totalW += ctx2d.measureText(def.text[i]).width + (i < def.text.length - 1 ? trackPx : 0);
      }
      const padX = 56;
      const padY = 44;
      const cw = Math.max(128, Math.ceil(totalW + padX * 2));
      const ch = fontPx + padY * 2;
      if (canvasEl.width !== cw || canvasEl.height !== ch) {
        canvasEl.width = cw;
        canvasEl.height = ch;
      } else {
        ctx2d.clearRect(0, 0, cw, ch);
      }

      ctx2d.font = fontStr;
      ctx2d.textBaseline = "middle";
      ctx2d.textAlign = "left";
      ctx2d.fillStyle = def.color;
      ctx2d.shadowColor = def.color;
      ctx2d.shadowBlur = 22;

      let cursorX = (cw - totalW) * 0.5;
      const midY = ch * 0.5;
      for (let i = 0; i < def.text.length; i++) {
        const chStr = def.text[i];
        ctx2d.fillText(chStr, cursorX, midY);
        cursorX += ctx2d.measureText(chStr).width + trackPx;
      }
      return cw / ch;
    };

    const unitPlaneGeo = track(new THREE.PlaneGeometry(1, 1));
    let lastTime = 2.0;

    const wordNodes: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      canvas: HTMLCanvasElement;
      tex: THREE.CanvasTexture;
      def: HeroWordDef;
    }> = [];

    for (const def of HERO_WORD_DEFS) {
      if (small && def.hideSmall) continue;
      const wordCanvas = document.createElement("canvas");
      const aspectRatio = drawWordCanvas(wordCanvas, def);
      const tex = track(new THREE.CanvasTexture(wordCanvas));
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      const wMat = track(
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: def.opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
        }),
      );
      const mesh = new THREE.Mesh(unitPlaneGeo, wMat);
      mesh.position.set(def.x, def.y, def.z);
      mesh.scale.set(def.height * aspectRatio, def.height, 1);
      mesh.renderOrder = -1;
      wordsGroup.add(mesh);
      wordNodes.push({ mesh, mat: wMat, canvas: wordCanvas, tex, def });
    }

    let disposed = false;
    if (document.fonts && typeof document.fonts.ready?.then === "function") {
      document.fonts.ready.then(() => {
        if (disposed) return;
        for (const node of wordNodes) {
          const aspectRatio = drawWordCanvas(node.canvas, node.def);
          node.mesh.scale.set(node.def.height * aspectRatio, node.def.height, 1);
          node.tex.needsUpdate = true;
        }
        renderFrame(lastTime);
      });
    }

    /* ---- 4. Grand Tilted Spiral Galaxy Core & Orbital Chart Rings ---- */
    const galaxyGroup = new THREE.Group();
    galaxyGroup.renderOrder = 2;
    galaxyGroup.position.set(3.2, 0.45, -4.8);
    galaxyGroup.rotation.set(0.42, -0.15, -0.26);
    world.add(galaxyGroup);

    const galaxyGeo = track(buildSpiralGalaxyGeometry(small ? 1800 : 3600));
    const galaxyMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPR: { value: dpr },
        },
        vertexShader: GALAXY_VERT,
        fragmentShader: GALAXY_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const galaxyPoints = new THREE.Points(galaxyGeo, galaxyMat);
    galaxyGroup.add(galaxyPoints);

    // Subtle concentric celestial orbital rings around the galaxy core (chart harmonics)
    const ringDefs = [
      { r: 2.8, tube: 0.018, color: 0x93c5fd, opacity: 0.34 },
      { r: 4.9, tube: 0.016, color: 0xa855f7, opacity: 0.28 },
      { r: 7.4, tube: 0.014, color: 0x60a5fa, opacity: 0.22 },
      { r: 9.8, tube: 0.012, color: 0xc084fc, opacity: 0.16 },
    ];
    for (const rd of ringDefs) {
      const rGeo = track(new THREE.TorusGeometry(rd.r, rd.tube, 8, 140));
      const rMat = track(
        new THREE.MeshBasicMaterial({
          color: rd.color,
          transparent: true,
          opacity: rd.opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.rotation.x = Math.PI / 2;
      galaxyGroup.add(ring);
    }

    /* ---- 5. Integrated 3D Glowing Candlestick Chart Formation ---- */
    const chartGroup = new THREE.Group();
    chartGroup.renderOrder = 3;
    chartGroup.position.set(0.4, -0.35, -1.6);
    world.add(chartGroup);

    const candleCount = small ? 28 : 42;
    const bullBodyMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xc084fc,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const bearBodyMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.56,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const bullWickMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe9d5ff,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const bearWickMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.64,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const volMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );

    const candles: CandleNode[] = [];
    const trendPoints: THREE.Vector3[] = [];
    let runningPrice = -2.1;

    for (let i = 0; i < candleCount; i++) {
      const u = i / Math.max(1, candleCount - 1);
      const x = THREE.MathUtils.lerp(-11.2, 12.8, u);
      const waveBias = Math.sin(u * Math.PI * 3.4 - 0.5) * 0.42 + Math.cos(u * Math.PI * 1.9) * 0.2;
      const stepDelta = (u > 0.14 ? 0.13 : 0.06) + waveBias * 0.48 + Math.sin(i * 2.13) * 0.24;
      const open = runningPrice;
      const close = open + stepDelta;
      runningPrice = close * 0.96 + (-1.9 + u * 4.4) * 0.04;

      const bullish = close >= open;
      const bodyCenter = (open + close) * 0.5;
      const bodyH = Math.max(0.14, Math.abs(close - open));
      const wickUp = 0.14 + Math.abs(Math.sin(i * 3.7)) * 0.42;
      const wickDown = 0.14 + Math.abs(Math.cos(i * 2.9)) * 0.42;
      const high = Math.max(open, close) + wickUp;
      const low = Math.min(open, close) - wickDown;
      const wickH = high - low;
      const wickCenter = (high + low) * 0.5;
      const z = Math.sin(u * Math.PI) * 1.15 - 0.9 + Math.cos(i * 0.5) * 0.18;

      const body = new THREE.Mesh(unitPlaneGeo, bullish ? bullBodyMat : bearBodyMat);
      body.position.set(x, bodyCenter, z);
      body.scale.set(small ? 0.28 : 0.24, bodyH, 1);
      chartGroup.add(body);

      const wick = new THREE.Mesh(unitPlaneGeo, bullish ? bullWickMat : bearWickMat);
      wick.position.set(x, wickCenter, z - 0.01);
      wick.scale.set(0.032, wickH, 1);
      chartGroup.add(wick);

      const volH = 0.35 + Math.min(1.85, bodyH * 2.2 + Math.abs(Math.sin(i * 1.7)) * 0.65);
      const vol = new THREE.Mesh(unitPlaneGeo, volMat);
      vol.position.set(x, -3.45 + volH * 0.5, z - 0.6);
      vol.scale.set(small ? 0.2 : 0.17, volH, 1);
      chartGroup.add(vol);

      candles.push({
        body,
        wick,
        vol,
        x,
        baseOpen: open,
        baseClose: close,
        bullish,
        phase: i * 0.42,
        wickUp,
        wickDown,
        volH,
      });

      if (i % 4 === 0 || i === candleCount - 1) {
        trendPoints.push(new THREE.Vector3(x, close + (bullish ? 0.12 : -0.12), z + 0.08));
      }
    }

    // Glowing constellation market-structure trendline connecting key swing pivots
    const trendGeo = track(new THREE.BufferGeometry().setFromPoints(trendPoints));
    const trendMat = track(
      new THREE.LineBasicMaterial({
        color: 0xd8b4fe,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
      }),
    );
    const trendLine = new THREE.Line(trendGeo, trendMat);
    chartGroup.add(trendLine);

    // Luminous star-nodes at each constellation swing pivot
    const pivotPositions = new Float32Array(trendPoints.length * 3);
    const pivotColors = new Float32Array(trendPoints.length * 3);
    const pivotSizes = new Float32Array(trendPoints.length);
    const pivotPhases = new Float32Array(trendPoints.length);
    trendPoints.forEach((pt, idx) => {
      pivotPositions[idx * 3] = pt.x;
      pivotPositions[idx * 3 + 1] = pt.y;
      pivotPositions[idx * 3 + 2] = pt.z;
      const isLast = idx === trendPoints.length - 1;
      const c = isLast ? new THREE.Color(0xffffff) : idx % 2 === 0 ? new THREE.Color(0x7dd3fc) : new THREE.Color(0xd8b4fe);
      pivotColors[idx * 3] = c.r;
      pivotColors[idx * 3 + 1] = c.g;
      pivotColors[idx * 3 + 2] = c.b;
      pivotSizes[idx] = isLast ? 7.5 : 4.2;
      pivotPhases[idx] = idx * 1.1;
    });
    const pivotGeo = track(new THREE.BufferGeometry());
    pivotGeo.setAttribute("position", new THREE.BufferAttribute(pivotPositions, 3));
    pivotGeo.setAttribute("aColor", new THREE.BufferAttribute(pivotColors, 3));
    pivotGeo.setAttribute("aSize", new THREE.BufferAttribute(pivotSizes, 1));
    pivotGeo.setAttribute("aPhase", new THREE.BufferAttribute(pivotPhases, 1));
    const pivotStars = new THREE.Points(pivotGeo, galaxyMat);
    chartGroup.add(pivotStars);

    /* ---- 6. Sweeping Cosmic Chart Trajectory Ribbons (Weaving Through Galaxy) ---- */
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
      const rGeo = track(buildCurvedRibbon(pts, opts.width, opts.segments ?? (small ? 88 : 160), opts.tilt ?? 1.3));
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

    // Primary ascending EMA trajectory weaving straight across the galaxy core
    addStructureRibbon(
      [
        new THREE.Vector3(-24, -2.55, -2.4),
        new THREE.Vector3(-11, -1.75, -1.2),
        new THREE.Vector3(-4.0, -0.75, -0.5),
        new THREE.Vector3(0.8, -1.15, -1.0),
        new THREE.Vector3(4.6, 0.85, -1.5),
        new THREE.Vector3(9.0, 0.45, -2.3),
        new THREE.Vector3(14.0, 2.15, -3.5),
        new THREE.Vector3(24.0, 2.95, -5.6),
      ],
      {
        width: 0.34,
        speed: 0.11,
        offset: 0.1,
        shift: 0.2,
        amp: 0.18,
        opacity: 0.9,
        glowMode: 0.65,
        colorA: 0x3b82f6,
        colorB: 0xe9d5ff,
        tilt: 1.48,
      },
    );

    // Secondary violet higher-timeframe structural curve
    addStructureRibbon(
      [
        new THREE.Vector3(-26, -3.0, -3.8),
        new THREE.Vector3(-11, -2.25, -2.2),
        new THREE.Vector3(-2.6, -1.65, -1.4),
        new THREE.Vector3(3.2, -0.35, -1.9),
        new THREE.Vector3(10.0, 0.72, -2.8),
        new THREE.Vector3(16.8, 1.55, -4.4),
        new THREE.Vector3(26.0, 2.15, -6.8),
      ],
      {
        width: 0.26,
        speed: 0.085,
        offset: 0.46,
        shift: 1.7,
        amp: 0.16,
        opacity: 0.78,
        glowMode: 0.5,
        colorA: 0x9333ea,
        colorB: 0x7dd3fc,
        tilt: 1.38,
      },
    );

    // Upper ice-blue liquidity horizon arc
    addStructureRibbon(
      [
        new THREE.Vector3(-24, -1.1, -5.8),
        new THREE.Vector3(-8, -0.1, -3.6),
        new THREE.Vector3(2.0, 1.35, -2.8),
        new THREE.Vector3(7.4, 2.05, -3.6),
        new THREE.Vector3(15.0, 2.95, -5.2),
        new THREE.Vector3(26, 3.6, -7.8),
      ],
      {
        width: 0.18,
        speed: 0.095,
        offset: 0.74,
        shift: 3.1,
        amp: 0.18,
        opacity: 0.62,
        glowMode: 0.72,
        colorA: 0x38bdf8,
        colorB: 0xd8b4fe,
        tilt: 1.42,
      },
    );

    // Subtle cosmic dust ribbons drifting in deep Z
    for (let i = 0; i < (small ? 5 : 8); i++) {
      const f = i / 7;
      const baseY = THREE.MathUtils.lerp(-2.8, 3.0, f);
      const baseZ = THREE.MathUtils.lerp(-2.4, -11.0, (i * 0.37) % 1);
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 5; s++) {
        const u = s / 5;
        pts.push(
          new THREE.Vector3(
            THREE.MathUtils.lerp(-27, 29, u),
            baseY + Math.sin(u * Math.PI * 2 + i) * 0.45 + (u - 0.35) * 0.9,
            baseZ + Math.cos(u * Math.PI * 1.4 - i) * 1.1,
          ),
        );
      }
      addStructureRibbon(pts, {
        width: 0.075,
        speed: 0.048 + (i % 3) * 0.02,
        offset: (i * 0.37) % 1,
        shift: i * 0.9,
        amp: 0.14,
        opacity: 0.32,
        glowMode: 0.85,
        colorA: i % 2 === 0 ? 0x7c3aed : 0x2563eb,
        colorB: i % 2 === 0 ? 0x93c5fd : 0xc084fc,
        segments: small ? 56 : 96,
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
        baseCamPos.set(0.2, 2.1, 17.5);
        baseLookAt.set(0.6, 0.2, -4.0);
        galaxyGroup.position.set(1.2, 0.75, -5.2);
        galaxyGroup.scale.setScalar(0.84);
      } else if (aspect < 1.15) {
        camera.fov = 45;
        baseCamPos.set(0.1, 2.15, 15.2);
        baseLookAt.set(1.0, 0.2, -4.0);
        galaxyGroup.position.set(2.3, 0.55, -4.8);
        galaxyGroup.scale.setScalar(0.92);
      } else {
        camera.fov = 42;
        baseCamPos.set(0.0, 2.2, 14.0);
        baseLookAt.set(1.4, 0.25, -4.0);
        galaxyGroup.position.set(3.2, 0.45, -4.8);
        galaxyGroup.scale.setScalar(1.0);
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

      starShellMat.uniforms.uTime.value = t * 0.8;
      galaxyMat.uniforms.uTime.value = t;
      galaxyPoints.rotation.y = t * 0.055;
      starShell.rotation.y = t * 0.008;

      for (let i = 0; i < ribbonMats.length; i++) {
        ribbonMats[i].uniforms.uTime.value = t;
      }

      // Gentle live breathing on the 3D candlestick chart integrated into the galaxy
      const breatheScale = reduced ? 0 : 1;
      for (let i = 0; i < candles.length; i++) {
        const c = candles[i];
        const lift = Math.sin(t * 0.9 + c.phase) * 0.14 * breatheScale;
        const delta = Math.sin(t * 1.45 + c.phase * 1.3) * 0.11 * breatheScale;
        const open = c.baseOpen + lift;
        const close = c.baseClose + lift + delta;
        const bodyH = Math.max(0.12, Math.abs(close - open));
        const high = Math.max(open, close) + c.wickUp;
        const low = Math.min(open, close) - c.wickDown;
        c.body.position.y = (open + close) * 0.5;
        c.body.scale.y = bodyH;
        c.wick.position.y = (high + low) * 0.5;
        c.wick.scale.y = high - low;
        const vPulse = 0.85 + 0.15 * Math.sin(t * 1.3 + c.phase);
        const vH = c.volH * vPulse;
        c.vol.scale.y = vH;
        c.vol.position.y = -3.45 + vH * 0.5;
      }

      const driftX = reduced ? 0 : Math.sin(t * 0.15) * 0.34;
      const driftY = reduced ? 0 : Math.cos(t * 0.12) * 0.16;
      camera.position.set(
        baseCamPos.x + driftX + pointerSmooth.x * 0.7,
        baseCamPos.y + driftY + pointerSmooth.y * 0.34,
        baseCamPos.z,
      );
      camera.lookAt(
        baseLookAt.x + pointerSmooth.x * 0.28,
        baseLookAt.y + pointerSmooth.y * 0.14,
        baseLookAt.z,
      );

      // Gentle opacity pulse on constellation trend line
      trendMat.opacity = 0.5 + 0.14 * Math.sin(t * 0.9);

      // Slow deep-space drift for floating financial terminology behind galaxy & charts
      lastTime = t;
      for (let i = 0; i < wordNodes.length; i++) {
        const node = wordNodes[i];
        const d = node.def;
        node.mesh.position.x = d.x + Math.sin(t * d.speed + d.phase) * d.ampX * breatheScale;
        node.mesh.position.y = d.y + Math.cos(t * d.speed * 0.72 + d.phase) * d.ampY * breatheScale;
        node.mat.opacity = d.opacity * (0.86 + 0.14 * Math.sin(t * 0.45 + d.phase));
      }

      renderer.clear();
      renderer.render(backdropScene, backdropCam);
      renderer.render(scene, camera);
    };

    renderFrame(2.0);
    ready();

    if (reduced) {
      return () => {
        disposed = true;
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
      disposed = true;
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
      {/* Seamless CSS deep-space galaxy fallback if WebGL is unavailable */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_66%_48%,rgba(147,51,234,0.34),transparent_65%),radial-gradient(ellipse_85%_68%_at_62%_50%,rgba(47,124,255,0.28),transparent_70%),radial-gradient(ellipse_62%_48%_at_22%_24%,rgba(79,70,229,0.22),transparent_66%),linear-gradient(180deg,#02030b_0%,#06081a_52%,#04070e_100%)]" />

      {/* Full-width 3D spiral galaxy integrated with financial charts */}
      <canvas ref={canvasRef} className="relative block size-full" />

      {/* Soft edge-less contrast veil preserving crisp headline readability while galaxy & charts breathe */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_56%_68%_at_16%_38%,rgba(3,5,14,0.66)_0%,rgba(3,5,14,0.28)_54%,transparent_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,3,11,0.44)_0%,transparent_22%,transparent_76%,var(--background)_100%)]" />
    </div>
  );
}
