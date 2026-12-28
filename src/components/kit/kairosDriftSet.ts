import type { DriftBuild, DriftSet } from "@/components/kit/driftShapes";

const rnd = Math.random;
const TAU = Math.PI * 2;
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

const fill = (count: number, at: (i: number) => [number, number, number]) => {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) out.set(at(i), i * 3);
  return out;
};

/** Wide organic flowing liquidity currents spanning far past viewport edges (no square/rectangular bounds) */
const liquidityCurrent: DriftBuild = (n) =>
  fill(n, () => {
    const lane = Math.floor(rnd() * 5);
    const u = gauss() * 6.5;
    const phase = lane * 1.15;
    const baseY = (lane - 2) * 0.72;
    const y = baseY + Math.sin(u * 0.42 + phase) * 0.65 + Math.cos(u * 0.23 - phase) * 0.35 + gauss() * 0.28;
    const z = Math.cos(u * 0.34 + phase) * 1.8 + gauss() * 0.85 - 1.5;
    return [u, y, z];
  });

/** Graceful helical market flow ribbon */
const flowHelix: DriftBuild = (n) =>
  fill(n, () => {
    const y = gauss() * 2.4;
    const a = y * 1.35;
    const r = 1.4 + gauss() * 0.14;
    const side = rnd() < 0.5 ? 0 : Math.PI;
    return [Math.cos(a + side) * r + gauss() * 0.08, y, Math.sin(a + side) * r + gauss() * 0.08];
  });

/** Soft deep-space ambient nebula & curved starfield (no rigid grid) */
const ambientDrift: DriftBuild = (n) =>
  fill(n, () => {
    if (rnd() < 0.42) {
      const d = 4 + Math.pow(rnd(), 0.65) * 10;
      const th = rnd() * TAU;
      const ph = Math.acos(2 * rnd() - 1);
      return [
        d * Math.sin(ph) * Math.cos(th),
        d * Math.sin(ph) * Math.sin(th) * 0.62,
        d * Math.cos(ph) - 3.5,
      ];
    }
    const t = gauss() * 7.5;
    const spread = 1.3 + Math.abs(Math.sin(t * 0.25)) * 1.1;
    return [t, Math.sin(t * 0.3) * 1.1 + gauss() * spread, gauss() * 2.8 - 4.0];
  });

/** Seamless twisted horizon ribbon */
const horizonRibbon: DriftBuild = (n) =>
  fill(n, () => {
    const x = gauss() * 3.4;
    const w = gauss() * 0.9;
    const th = x * 0.62 + 0.35;
    const lift = Math.sin(x * 0.9) * 0.65;
    return [x, lift + Math.cos(th) * w, Math.sin(th) * w + Math.cos(x * 0.7) * 0.45];
  });

export const KAIROS_DRIFT_SET: DriftSet = {
  id: "kairos-liquidity",
  label: "KAIROS seamless liquidity flow",
  heroRing: 0,
  hero: liquidityCurrent,
  galaxy: flowHelix,
  stars: ambientDrift,
  model: horizonRibbon,
  close: ambientDrift,
};
