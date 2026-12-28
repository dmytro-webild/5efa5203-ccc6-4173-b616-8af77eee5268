import type { DriftBuild, DriftMotion, DriftSet } from "@/components/kit/driftShapes";
import wordsPoints from "@/components/kit/kairosWordsPoints.json";

const rnd = Math.random;
const TAU = Math.PI * 2;
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

const fill = (count: number, at: (i: number) => [number, number, number]) => {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) out.set(at(i), i * 3);
  return out;
};

const WORD_CLOUD_SCALE = 2.65;

/** Generated silhouette word-cloud particle shape (6000 xyz points cycled to count) */
const floatingWordsSilhouette: DriftBuild = (count) => {
  const src = wordsPoints.positions;
  const total = Math.floor(src.length / 3);
  const out = new Float32Array(count * 3);
  if (total <= 0) return out;
  for (let i = 0; i < count; i++) {
    const s = (i % total) * 3;
    out[i * 3] = src[s] * WORD_CLOUD_SCALE;
    out[i * 3 + 1] = src[s + 1] * WORD_CLOUD_SCALE;
    out[i * 3 + 2] = src[s + 2] * WORD_CLOUD_SCALE;
  }
  return out;
};

/** Multi-arm sweeping spiral galaxy with bright galactic core and orbital chart rings */
const spiralGalaxy: DriftBuild = (n) =>
  fill(n, (i) => {
    const pick = rnd();
    if (pick < 0.16) {
      // Luminous flattened galactic bulge
      const r = Math.pow(rnd(), 1.9) * 0.95;
      const th = rnd() * TAU;
      const y = gauss() * 0.24 * (1 - r * 0.55);
      return [Math.cos(th) * r, y, Math.sin(th) * r];
    }
    if (pick < 0.28) {
      // Delicate concentric orbital chart rings
      const ringR = pick < 0.22 ? 1.85 : 3.25;
      const r = ringR + gauss() * 0.06;
      const a = rnd() * TAU;
      return [Math.cos(a) * r, gauss() * 0.03, Math.sin(a) * r];
    }
    if (pick < 0.9) {
      // 4 logarithmic spiral arms (2 primary bright, 2 secondary dusty)
      const armCount = i % 2 === 0 ? 2 : 4;
      const arm = i % armCount;
      const r = 0.25 + Math.pow(rnd(), 0.85) * 4.15;
      const twist = r * 1.38;
      const scatter = 0.14 + r * 0.085;
      const angle = (arm / armCount) * TAU + twist + gauss() * scatter;
      const y = gauss() * (0.14 + (1 - Math.min(r / 4.4, 1)) * 0.18);
      return [Math.cos(angle) * r, y, Math.sin(angle) * r];
    }
    // Scattered distant halo stars around the galaxy plane
    const r = 2.4 + rnd() * 3.8;
    const th = rnd() * TAU;
    return [Math.cos(th) * r, gauss() * 1.45, Math.sin(th) * r];
  });

/** Diagonal Milky Way nebula band + deep-space spherical starfield */
const cosmicMilkyWay: DriftBuild = (n) =>
  fill(n, () => {
    const pick = rnd();
    if (pick < 0.58) {
      // Sweeping diagonal galactic dust band
      const u = gauss() * 7.8;
      const bandSpread = 0.95 + Math.abs(Math.sin(u * 0.26)) * 1.05;
      const y = u * 0.22 + Math.sin(u * 0.31) * 0.55 + gauss() * bandSpread;
      const z = gauss() * 2.9 - 3.6;
      return [u, y, z];
    }
    // Deep-space star shell
    const d = 4.2 + Math.pow(rnd(), 0.62) * 10.5;
    const th = rnd() * TAU;
    const ph = Math.acos(2 * rnd() - 1);
    return [
      d * Math.sin(ph) * Math.cos(th),
      d * Math.sin(ph) * Math.sin(th) * 0.68,
      d * Math.cos(ph) - 3.2,
    ];
  });

/** Tilted planetary ring system with rising celestial price-arc trajectory */
const orbitalChartRing: DriftBuild = (n) =>
  fill(n, () => {
    const pick = rnd();
    if (pick < 0.28) {
      // Dense luminous core sphere
      const r = Math.pow(rnd(), 0.45) * 0.85;
      const th = rnd() * TAU;
      const ph = Math.acos(2 * rnd() - 1);
      return [
        r * Math.sin(ph) * Math.cos(th),
        r * Math.cos(ph),
        r * Math.sin(ph) * Math.sin(th),
      ];
    }
    if (pick < 0.82) {
      // Wide Saturnian dust rings tilted cleanly
      const r = 1.45 + Math.pow(rnd(), 0.78) * 2.15;
      const gap = r > 2.25 && r < 2.4 ? r + 0.18 : r;
      const a = rnd() * TAU;
      const x = Math.cos(a) * gap;
      const z = Math.sin(a) * gap;
      const y = gauss() * 0.04;
      // Tilt around X & Z
      return [x * 0.94 - y * 0.34, y * 0.9 + x * 0.22 + z * 0.32, z * 0.92];
    }
    // Ascending market-structure arc sweeping through the ring plane
    const t = rnd() * 2 - 1;
    const x = t * 4.4;
    const y = t * 0.95 + Math.sin(t * 4.6) * 0.48 + gauss() * 0.05;
    const z = Math.cos(t * 2.4) * 1.1 + gauss() * 0.08;
    return [x, y, z];
  });

const wordsMotion: DriftMotion = wordsPoints.motion === "static" ? "static" : "drift";

export const KAIROS_DRIFT_SET: DriftSet = {
  id: "kairos-galaxy-charts",
  label: "KAIROS floating word silhouette, spiral galaxy & orbital market charts",
  heroRing: 0,
  motion: wordsMotion,
  hero: floatingWordsSilhouette,
  galaxy: spiralGalaxy,
  stars: cosmicMilkyWay,
  model: orbitalChartRing,
  close: floatingWordsSilhouette,
};
