"use client";

import { useEffect, useRef } from "react";

export type CandleShowVariant =
  | "hero"
  | "spotlight"
  | "beams"
  | "staircase"
  | "aura"
  | "pulse"
  | "dual"
  | "wave"
  | "horizon"
  | "converge";

type RGB = { r: number; g: number; b: number };

type ThemePalette = {
  up: RGB;
  upBright: RGB;
  down: RGB;
  downBright: RGB;
  glow: RGB;
  nebulaBlue: RGB;
  nebulaViolet: RGB;
  nebulaIndigo: RGB;
};

type CandlePoint = {
  open: number;
  close: number;
  high: number;
  low: number;
  vol: number;
  impulse: number;
};

type Star = {
  nx: number;
  ny: number;
  r: number;
  alpha: number;
  speed: number;
  phase: number;
  depth: number;
  hue: 0 | 1 | 2;
  cross: boolean;
};

const DEFAULT_PALETTE: ThemePalette = {
  up: { r: 168, g: 85, b: 247 },
  upBright: { r: 216, g: 180, b: 254 },
  down: { r: 125, g: 211, b: 252 },
  downBright: { r: 224, g: 242, b: 254 },
  glow: { r: 248, g: 250, b: 252 },
  nebulaBlue: { r: 30, g: 63, b: 158 },
  nebulaViolet: { r: 109, g: 40, b: 217 },
  nebulaIndigo: { r: 49, g: 46, b: 129 },
};

function parseColor(raw: string, fallback: RGB): RGB {
  const s = raw.trim();
  if (!s) return fallback;
  if (s.startsWith("#")) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
      };
    }
    if (hex.length >= 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
      };
    }
  }
  const m = s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (m) {
    return {
      r: Math.round(Number(m[1])),
      g: Math.round(Number(m[2])),
      b: Math.round(Number(m[3])),
    };
  }
  return fallback;
}

function rgba(c: RGB, a: number): string {
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${Math.max(0, Math.min(1, a))})`;
}

function readPalette(el: HTMLElement): ThemePalette {
  const cs = getComputedStyle(el);
  return {
    up: parseColor(cs.getPropertyValue("--candle-up"), DEFAULT_PALETTE.up),
    upBright: parseColor(cs.getPropertyValue("--candle-up-bright"), DEFAULT_PALETTE.upBright),
    down: parseColor(cs.getPropertyValue("--candle-down"), DEFAULT_PALETTE.down),
    downBright: parseColor(cs.getPropertyValue("--candle-down-bright"), DEFAULT_PALETTE.downBright),
    glow: parseColor(cs.getPropertyValue("--candle-glow"), DEFAULT_PALETTE.glow),
    nebulaBlue: parseColor(cs.getPropertyValue("--aurora-1"), DEFAULT_PALETTE.nebulaBlue),
    nebulaViolet: parseColor(cs.getPropertyValue("--aurora-2"), DEFAULT_PALETTE.nebulaViolet),
    nebulaIndigo: parseColor(cs.getPropertyValue("--aurora-3"), DEFAULT_PALETTE.nebulaIndigo),
  };
}

/** Smooth deterministic hash in [-1, 1] */
function noise1(x: number): number {
  const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}

function hash01(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function generateStars(count: number, seedOffset = 0): Star[] {
  const out: Star[] = [];
  for (let i = 0; i < count; i++) {
    const b = i * 7.31 + seedOffset;
    const h1 = hash01(b + 1.1);
    const h2 = hash01(b + 2.3);
    const h3 = hash01(b + 3.7);
    const h4 = hash01(b + 5.9);
    const h5 = hash01(b + 8.3);
    // Concentrate a share of stars gently along a diagonal Milky Way band
    const inBand = h3 > 0.42;
    const nx = h1;
    const bandY = 0.8 - nx * 0.62 + (hash01(b + 11.4) + hash01(b + 13.7) - 1) * 0.32;
    const ny = inBand ? ((bandY % 1) + 1) % 1 : h2;
    const isBright = h4 > 0.91;
    const isCross = h4 > 0.972;
    const hueRoll = hash01(b + 17.3);
    const hue: 0 | 1 | 2 = hueRoll < 0.48 ? 0 : hueRoll < 0.78 ? 1 : 2;
    out.push({
      nx,
      ny,
      r: isCross ? 1.8 + h5 * 0.9 : isBright ? 1.15 + h5 * 0.65 : 0.45 + h5 * 0.75,
      alpha: isCross ? 0.92 : isBright ? 0.62 + h5 * 0.28 : 0.24 + h5 * 0.46,
      speed: 0.9 + hash01(b + 19.1) * 2.4,
      phase: hash01(b + 23.7) * Math.PI * 2,
      depth: 0.2 + hash01(b + 29.3) * 0.8,
      hue,
      cross: isCross,
    });
  }
  return out;
}

function drawStarfield(
  ctx: CanvasRenderingContext2D,
  stars: Star[],
  w: number,
  h: number,
  t: number,
  scrollY: number,
  palette: ThemePalette,
  intensity = 1,
) {
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const x = s.nx * w;
    const rawY = s.ny * h - scrollY * 0.08 * s.depth;
    const y = ((rawY % h) + h) % h;
    const twinkle = 0.6 + 0.4 * Math.sin(t * s.speed + s.phase);
    const a = s.alpha * twinkle * intensity;
    if (a <= 0.02) continue;

    const col = s.hue === 0 ? palette.glow : s.hue === 1 ? palette.downBright : palette.upBright;

    if (s.cross) {
      const glowR = s.r * 7;
      const g = ctx.createRadialGradient(x, y, 0, x, y, glowR);
      g.addColorStop(0, rgba(palette.glow, a * 0.7));
      g.addColorStop(0.28, rgba(col, a * 0.34));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = rgba(col, a * 0.62);
      ctx.lineWidth = 0.85;
      const len = s.r * 4.4;
      ctx.beginPath();
      ctx.moveTo(x - len, y);
      ctx.lineTo(x + len, y);
      ctx.moveTo(x, y - len * 0.82);
      ctx.lineTo(x, y + len * 0.82);
      ctx.stroke();
    }

    ctx.fillStyle = rgba(col, a);
    ctx.beginPath();
    ctx.arc(x, y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Faint sweeping diagonal galactic Milky Way band & nebula clouds */
function drawGalacticNebula(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  scrollNorm: number,
  palette: ThemePalette,
) {
  ctx.save();
  // Diagonal Milky Way luminous band
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-0.38 + Math.sin(t * 0.04) * 0.025);
  const bandH = h * 0.62;
  const band = ctx.createLinearGradient(0, -bandH * 0.5, 0, bandH * 0.5);
  band.addColorStop(0, rgba(palette.nebulaIndigo, 0));
  band.addColorStop(0.32, rgba(palette.nebulaBlue, 0.13));
  band.addColorStop(0.5, rgba(palette.nebulaViolet, 0.16));
  band.addColorStop(0.7, rgba(palette.nebulaBlue, 0.09));
  band.addColorStop(1, rgba(palette.nebulaIndigo, 0));
  ctx.fillStyle = band;
  ctx.fillRect(-w, -bandH * 0.5, w * 2, bandH);
  ctx.restore();

  // Soft drifting nebula pockets that refract through Liquid Glass cards
  const clouds: Array<{ x: number; y: number; r: number; col: RGB; a: number }> = [
    {
      x: w * (0.2 + Math.sin(t * 0.13 + scrollNorm * 2.1) * 0.1),
      y: h * (0.28 + Math.cos(t * 0.11 + scrollNorm * 1.6) * 0.1),
      r: w * 0.44,
      col: palette.nebulaViolet,
      a: 0.16,
    },
    {
      x: w * (0.78 + Math.cos(t * 0.12 - scrollNorm * 1.9) * 0.1),
      y: h * (0.58 + Math.sin(t * 0.14 + scrollNorm * 1.7) * 0.1),
      r: w * 0.48,
      col: palette.nebulaBlue,
      a: 0.16,
    },
    {
      x: w * (0.5 + Math.sin(t * 0.09 + 1.4) * 0.16),
      y: h * (0.76 + Math.cos(t * 0.1 + 0.8) * 0.08),
      r: w * 0.42,
      col: palette.nebulaIndigo,
      a: 0.18,
    },
    {
      x: w * (0.82 - Math.sin(t * 0.08 + scrollNorm * 1.3) * 0.08),
      y: h * (0.22 + Math.cos(t * 0.09) * 0.08),
      r: w * 0.34,
      col: palette.up,
      a: 0.11,
    },
  ];

  for (const c of clouds) {
    const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
    g.addColorStop(0, rgba(c.col, c.a));
    g.addColorStop(0.55, rgba(c.col, c.a * 0.35));
    g.addColorStop(1, rgba(c.col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
}

/** Faint celestial constellation trend lines connecting swing highs/lows like star charts */
function drawConstellationChart(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  scrollNorm: number,
  palette: ThemePalette,
) {
  const nodes = [
    { x: 0.04, y: 0.72 },
    { x: 0.16, y: 0.58 },
    { x: 0.25, y: 0.64 },
    { x: 0.39, y: 0.46 },
    { x: 0.51, y: 0.52 },
    { x: 0.66, y: 0.31 },
    { x: 0.77, y: 0.38 },
    { x: 0.91, y: 0.22 },
    { x: 0.99, y: 0.27 },
  ].map((p, idx) => ({
    x: p.x * w,
    y: p.y * h + Math.sin(t * 0.35 + idx * 1.2 + scrollNorm * 3.0) * 10 - Math.sin(scrollNorm * 1.5) * 20,
  }));

  ctx.save();
  ctx.setLineDash([4, 9]);
  const lineGrad = ctx.createLinearGradient(0, 0, w, 0);
  lineGrad.addColorStop(0, rgba(palette.downBright, 0));
  lineGrad.addColorStop(0.25, rgba(palette.downBright, 0.2));
  lineGrad.addColorStop(0.6, rgba(palette.upBright, 0.22));
  lineGrad.addColorStop(0.88, rgba(palette.downBright, 0.18));
  lineGrad.addColorStop(1, rgba(palette.downBright, 0));
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(nodes[0].x, nodes[0].y);
  for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 1; i < nodes.length - 1; i++) {
    const n = nodes[i];
    const pulse = 0.65 + 0.35 * Math.sin(t * 1.9 + i * 1.4);
    const col = i % 2 === 0 ? palette.downBright : palette.upBright;
    const halo = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 16);
    halo.addColorStop(0, rgba(palette.glow, 0.48 * pulse));
    halo.addColorStop(0.4, rgba(col, 0.2 * pulse));
    halo.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(n.x, n.y, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = rgba(palette.glow, 0.72 * pulse);
    ctx.beginPath();
    ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Multi-harmonic organic market price wave that visibly rallies up AND drops down */
function priceAt(u: number, t: number, seed: number, trend = 0, screenIdx = 0): number {
  const s = seed * 3.17;
  const wave1 = Math.sin(u * 0.42 + t * 0.55 + s) * 0.34;
  const wave2 = Math.sin(u * 0.91 - t * 0.38 + s * 1.3) * 0.22;
  const wave3 = Math.cos(u * 1.65 + t * 0.72 - s * 0.7) * 0.14;
  const wave4 = Math.sin(u * 2.85 - t * 1.05 + s * 2.1) * 0.08;
  const clampedIdx = Math.max(-24, Math.min(24, screenIdx));
  const trendBias = trend * (clampedIdx * 0.032);
  return wave1 + wave2 + wave3 + wave4 + trendBias;
}

function sampleCandle(
  i: number,
  screenIdx: number,
  t: number,
  scrollPhase: number,
  seed: number,
  trend: number,
  volatility = 1,
): CandlePoint {
  const u = i + scrollPhase;
  const baseIdx = Math.floor(u);
  const prev = priceAt(i - 0.55, t, seed, trend, screenIdx - 0.55);
  const next = priceAt(i + 0.55, t, seed, trend, screenIdx + 0.55);
  const jitter = Math.sin(t * (1.8 + Math.abs(noise1(baseIdx + seed)) * 1.6) + baseIdx * 1.7 + seed) * 0.11 * volatility;
  const open = prev + (next - prev) * 0.08;
  const close = next + jitter;
  const bodyMin = Math.min(open, close);
  const bodyMax = Math.max(open, close);
  const bodySize = bodyMax - bodyMin;
  const wickUp = (0.04 + Math.abs(Math.sin(baseIdx * 2.3 + t * 0.9 + seed)) * 0.13) * volatility;
  const wickDown = (0.04 + Math.abs(Math.cos(baseIdx * 1.9 - t * 0.8 + seed * 1.4)) * 0.13) * volatility;
  const high = bodyMax + wickUp;
  const low = bodyMin - wickDown;
  const vol = Math.min(1, 0.22 + bodySize * 3.1 + Math.abs(noise1(baseIdx * 3.1 + seed)) * 0.28);
  const impulse = Math.max(0, Math.min(1, (bodySize - 0.06) / 0.22));
  return { open, close, high, low, vol, impulse };
}

type StreamOptions = {
  centerY: number;
  ampY: number;
  spacing: number;
  bodyWidth: number;
  startX: number;
  endX: number;
  time: number;
  scrollRate: number;
  seed: number;
  trend: number;
  volatility?: number;
  opacity: number;
  beamStrength: number;
  drawEma?: boolean;
  drawVolume?: boolean;
  volumeBaseY?: number;
  volumeMaxH?: number;
  drawLiquidityLine?: boolean;
  drawLiveBeacon?: boolean;
  mirrorY?: number | null;
  angleRad?: number;
  palette: ThemePalette;
};

function drawCandleStream(ctx: CanvasRenderingContext2D, opts: StreamOptions) {
  const {
    centerY,
    ampY,
    spacing,
    bodyWidth,
    startX,
    endX,
    time,
    scrollRate,
    seed,
    trend,
    volatility = 1,
    opacity,
    beamStrength,
    drawEma = true,
    drawVolume = false,
    volumeBaseY,
    volumeMaxH = 60,
    drawLiquidityLine = false,
    drawLiveBeacon = false,
    mirrorY = null,
    angleRad = 0,
    palette,
  } = opts;

  const spanW = endX - startX;
  const count = Math.ceil(spanW / spacing) + 4;
  const shift = ((time * scrollRate) % spacing + spacing) % spacing;
  const scrollIndex = (time * scrollRate) / spacing;

  ctx.save();
  if (angleRad !== 0) {
    const cx = (startX + endX) * 0.5;
    ctx.translate(cx, centerY);
    ctx.rotate(angleRad);
    ctx.translate(-cx, -centerY);
  }

  const fastPts: { x: number; y: number }[] = [];
  const slowPts: { x: number; y: number }[] = [];

  let minHighY = Infinity;
  let maxLowY = -Infinity;
  let lastCandleX = 0;
  let lastCandleY = centerY;
  let lastCandleBull = true;

  const midX = (startX + endX) * 0.5;

  for (let n = -2; n <= count; n++) {
    const worldIdx = n + Math.floor(scrollIndex);
    const x = startX + n * spacing - shift;
    const screenIdx = (x - midX) / spacing;
    const c = sampleCandle(worldIdx, screenIdx, time * 0.9, 0, seed, trend, volatility);

    const openY = centerY - c.open * ampY;
    const closeY = centerY - c.close * ampY;
    const highY = centerY - c.high * ampY;
    const lowY = centerY - c.low * ampY;

    const bullish = closeY < openY;
    const mainCol = bullish ? palette.up : palette.down;
    const brightCol = bullish ? palette.upBright : palette.downBright;

    const bodyTop = Math.min(openY, closeY);
    const bodyH = Math.max(3, Math.abs(closeY - openY));

    if (highY < minHighY) minHighY = highY;
    if (lowY > maxLowY) maxLowY = lowY;

    const rel = (x - startX) / Math.max(1, spanW);
    const edgeFade = Math.min(1, rel * 6) * Math.min(1, (1 - rel) * 6);
    const a = opacity * Math.max(0, edgeFade);
    if (a <= 0.005) continue;

    // Soft vertical volumetric light beam shooting UP on bullish & DOWN on bearish
    const beamAlpha = a * beamStrength * (0.35 + c.impulse * 0.95);
    if (beamAlpha > 0.01) {
      const beamH = (70 + c.vol * 165) * (0.75 + c.impulse * 0.7);
      const beamW = bodyWidth * (1.8 + c.impulse * 1.4);
      const bx = x - beamW * 0.5;
      if (bullish) {
        const grad = ctx.createLinearGradient(x, bodyTop + bodyH, x, bodyTop - beamH);
        grad.addColorStop(0, rgba(mainCol, beamAlpha * 0.42));
        grad.addColorStop(0.45, rgba(brightCol, beamAlpha * 0.16));
        grad.addColorStop(1, rgba(brightCol, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(bx, bodyTop - beamH, beamW, beamH + bodyH);
      } else {
        const grad = ctx.createLinearGradient(x, bodyTop, x, bodyTop + bodyH + beamH);
        grad.addColorStop(0, rgba(mainCol, beamAlpha * 0.42));
        grad.addColorStop(0.45, rgba(brightCol, beamAlpha * 0.16));
        grad.addColorStop(1, rgba(brightCol, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(bx, bodyTop, beamW, beamH + bodyH);
      }
    }

    if (mirrorY !== null) {
      const mTop = mirrorY + (mirrorY - (bodyTop + bodyH));
      const mHigh = mirrorY + (mirrorY - lowY);
      const mLow = mirrorY + (mirrorY - highY);
      ctx.strokeStyle = rgba(brightCol, a * 0.25);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, mHigh);
      ctx.lineTo(x, mLow);
      ctx.stroke();
      ctx.fillStyle = rgba(mainCol, a * 0.18);
      ctx.fillRect(x - bodyWidth * 0.5, mTop, bodyWidth, bodyH);
    }

    if (drawVolume && volumeBaseY !== undefined) {
      const vh = c.vol * volumeMaxH;
      const vGrad = ctx.createLinearGradient(x, volumeBaseY, x, volumeBaseY - vh);
      vGrad.addColorStop(0, rgba(mainCol, a * 0.04));
      vGrad.addColorStop(1, rgba(brightCol, a * 0.3));
      ctx.fillStyle = vGrad;
      ctx.fillRect(x - bodyWidth * 0.42, volumeBaseY - vh, bodyWidth * 0.84, vh);
    }

    ctx.strokeStyle = rgba(brightCol, a * (0.58 + c.impulse * 0.35));
    ctx.lineWidth = Math.max(1, bodyWidth * 0.12);
    ctx.beginPath();
    ctx.moveTo(x, highY);
    ctx.lineTo(x, lowY);
    ctx.stroke();

    if (c.impulse > 0.25) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = rgba(brightCol, a * c.impulse * 0.24);
      ctx.fillRect(x - bodyWidth * 0.9, bodyTop - 3, bodyWidth * 1.8, bodyH + 6);
      ctx.restore();
    }

    const bodyGrad = bullish
      ? ctx.createLinearGradient(x, bodyTop + bodyH, x, bodyTop)
      : ctx.createLinearGradient(x, bodyTop, x, bodyTop + bodyH);
    bodyGrad.addColorStop(0, rgba(mainCol, a * (bullish ? 0.3 : 0.26)));
    bodyGrad.addColorStop(1, rgba(brightCol, a * (bullish ? 0.8 : 0.72)));
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x - bodyWidth * 0.5, bodyTop, bodyWidth, bodyH);

    ctx.strokeStyle = rgba(bullish ? palette.upBright : palette.downBright, a * (0.76 + c.impulse * 0.24));
    ctx.lineWidth = 0.9;
    ctx.strokeRect(x - bodyWidth * 0.5, bodyTop, bodyWidth, bodyH);

    ctx.fillStyle = rgba(palette.glow, a * (0.52 + c.impulse * 0.42));
    ctx.fillRect(x - bodyWidth * 0.5, bullish ? bodyTop : bodyTop + bodyH - 1.5, bodyWidth, 1.5);

    fastPts.push({ x, y: closeY });
    const slowVal = priceAt(worldIdx - 1.8, time * 0.88, seed, trend, screenIdx - 1.8) * 0.85;
    slowPts.push({ x, y: centerY - slowVal * ampY });

    if (drawLiveBeacon && rel > 0.78 && rel < 0.93) {
      lastCandleX = x;
      lastCandleY = closeY;
      lastCandleBull = bullish;
    }
  }

  if (drawLiquidityLine && Number.isFinite(minHighY)) {
    const sweepY = minHighY + (maxLowY - minHighY) * 0.22;
    const sweepGrad = ctx.createLinearGradient(startX, sweepY, endX, sweepY);
    sweepGrad.addColorStop(0, rgba(palette.upBright, 0));
    sweepGrad.addColorStop(0.25, rgba(palette.upBright, opacity * 0.34));
    sweepGrad.addColorStop(0.75, rgba(palette.downBright, opacity * 0.36));
    sweepGrad.addColorStop(1, rgba(palette.downBright, 0));
    ctx.save();
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = sweepGrad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(startX, sweepY);
    ctx.lineTo(endX, sweepY);
    ctx.stroke();
    ctx.restore();
  }

  if (drawEma && fastPts.length > 2) {
    const drawCurve = (pts: { x: number; y: number }[], colorA: RGB, colorB: RGB, width: number, alpha: number) => {
      const grad = ctx.createLinearGradient(startX, 0, endX, 0);
      grad.addColorStop(0, rgba(colorA, 0));
      grad.addColorStop(0.18, rgba(colorA, alpha));
      grad.addColorStop(0.55, rgba(colorB, alpha));
      grad.addColorStop(0.85, rgba(colorA, alpha));
      grad.addColorStop(1, rgba(colorA, 0));

      ctx.strokeStyle = grad;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) * 0.5;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      ctx.stroke();
    };

    drawCurve(slowPts, palette.down, palette.up, 1.35, opacity * 0.44);
    drawCurve(fastPts, palette.upBright, palette.downBright, 2.15, opacity * 0.8);

    const pulseNorm = (time * 0.16 + seed * 0.31) % 1;
    const pIdx = Math.min(fastPts.length - 1, Math.max(0, Math.floor(pulseNorm * (fastPts.length - 1))));
    const pp = fastPts[pIdx];
    const pGrad = ctx.createRadialGradient(pp.x, pp.y, 0, pp.x, pp.y, 46);
    pGrad.addColorStop(0, rgba(palette.glow, opacity * 0.92));
    pGrad.addColorStop(0.3, rgba(palette.upBright, opacity * 0.45));
    pGrad.addColorStop(1, rgba(palette.up, 0));
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(pp.x, pp.y, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (drawLiveBeacon && lastCandleX > 0) {
    const col = lastCandleBull ? palette.upBright : palette.downBright;
    const pulse = (Math.sin(time * 3.1) + 1) * 0.5;
    const ringR = 10 + pulse * 18;
    const halo = ctx.createRadialGradient(lastCandleX, lastCandleY, 0, lastCandleX, lastCandleY, 54);
    halo.addColorStop(0, rgba(palette.glow, opacity * 0.88));
    halo.addColorStop(0.28, rgba(col, opacity * 0.42));
    halo.addColorStop(1, rgba(col, 0));
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lastCandleX, lastCandleY, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = rgba(col, opacity * (0.75 - pulse * 0.55));
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(lastCandleX, lastCandleY, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = rgba(palette.glow, opacity * 0.95);
    ctx.beginPath();
    ctx.arc(lastCandleX, lastCandleY, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** Faint institutional chart grid lines */
function drawSubtleGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: ThemePalette,
  alpha: number,
  scrollOffset = 0,
) {
  const rowCount = 5;
  ctx.save();
  ctx.setLineDash([2, 8]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.glow, alpha);
  for (let i = 1; i < rowCount; i++) {
    const y = (h / rowCount) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const colStep = Math.max(96, Math.round(w / 8));
  const xShift = ((scrollOffset % colStep) + colStep) % colStep;
  ctx.strokeStyle = rgba(palette.glow, alpha * 0.55);
  for (let x = -xShift; x < w + colStep; x += colStep) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Full-page fixed galaxy + integrated financial charts backdrop.
 * Blends twinkling deep-space stars, sweeping Milky Way nebula clouds,
 * constellation trend lines, and multi-depth glowing candlestick streams
 * behind every Liquid Glass panel.
 */
export function CandlestickLightShow({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = !matchMedia("(min-width: 880px)").matches;
    const stars = generateStars(small ? 130 : 240, 11.4);
    let palette = readPalette(canvas);

    const observer = new MutationObserver(() => {
      palette = readPalette(canvas);
    });
    observer.observe(document.documentElement, { attributes: true });

    let w = innerWidth;
    let h = innerHeight;
    const resize = () => {
      w = innerWidth;
      h = innerHeight;
      const dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener("resize", resize);

    let raf = 0;
    const start = performance.now();

    const draw = (t: number) => {
      const scrollY = window.scrollY || 0;
      const scrollNorm = scrollY * 0.00045;
      ctx.clearRect(0, 0, w, h);

      // 1. Galactic Milky Way band & drifting deep-space nebula clouds
      drawGalacticNebula(ctx, w, h, t, scrollNorm, palette);

      // 2. Crisp multi-depth twinkling starfield with scroll parallax
      drawStarfield(ctx, stars, w, h, t, scrollY, palette, 1);

      // 3. Faint celestial constellation trend line weaving through stars
      drawConstellationChart(ctx, w, h, t, scrollNorm, palette);

      // 4. Faint coordinate grid lines anchored gently across viewport
      drawSubtleGrid(ctx, w, h, palette, 0.032, scrollY * 0.06 + t * 5);

      // 5. Upper distant opposing candlestick tape (slower, wider parallax)
      drawCandleStream(ctx, {
        centerY: h * 0.24 - Math.sin(scrollNorm * 2.4) * 34,
        ampY: h * 0.11,
        spacing: small ? 30 : 38,
        bodyWidth: small ? 9 : 12,
        startX: -40,
        endX: w + 40,
        time: t,
        scrollRate: -14,
        seed: 2.3,
        trend: 0,
        volatility: 0.9,
        opacity: 0.24,
        beamStrength: 1.0,
        drawEma: true,
        palette,
      });

      // 6. Lower mid-ground prominent candlestick light show integrated with live beacon
      drawCandleStream(ctx, {
        centerY: h * 0.64 + Math.sin(scrollNorm * 3.1) * 30,
        ampY: h * 0.16,
        spacing: small ? 28 : 34,
        bodyWidth: small ? 10 : 13,
        startX: -40,
        endX: w + 40,
        time: t,
        scrollRate: 22,
        seed: 7.4,
        trend: 0,
        volatility: 1.05,
        opacity: 0.36,
        beamStrength: 1.25,
        drawEma: true,
        drawLiquidityLine: true,
        drawLiveBeacon: true,
        palette,
      });

      // 7. Deep subtle background candlestick & volume horizon
      drawCandleStream(ctx, {
        centerY: h * 0.86,
        ampY: h * 0.09,
        spacing: small ? 22 : 26,
        bodyWidth: small ? 6 : 8,
        startX: -40,
        endX: w + 40,
        time: t,
        scrollRate: 10,
        seed: 12.1,
        trend: 0,
        volatility: 0.85,
        opacity: 0.18,
        beamStrength: 0.72,
        drawEma: false,
        drawVolume: true,
        volumeBaseY: h * 0.99,
        volumeMaxH: h * 0.09,
        palette,
      });
    };

    if (reduced) {
      draw(2.4);
      return () => {
        removeEventListener("resize", resize);
        observer.disconnect();
      };
    }

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      draw(t);
      raf = requestAnimationFrame(tick);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      removeEventListener("resize", resize);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-[8] overflow-hidden ${className ?? ""}`}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}

/**
 * Curated section-level animated candlestick & cosmic stardust light show
 * glowing behind and around individual Liquid Glass sections.
 */
export function SectionCandleBackdrop({
  variant = "wave",
  className,
}: {
  variant?: CandleShowVariant;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = !matchMedia("(min-width: 880px)").matches;
    const localStars = generateStars(small ? 36 : 64, variant.length * 13.7 + 4.2);
    let palette = readPalette(canvas);

    const observer = new MutationObserver(() => {
      palette = readPalette(canvas);
    });
    observer.observe(document.documentElement, { attributes: true });

    let w = 1;
    let h = 1;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // Gentle ambient stardust drifting inside every section's chart zone
      drawStarfield(ctx, localStars, w, h, t, 0, palette, 0.72);

      if (variant === "hero") {
        const b1 = ctx.createRadialGradient(w * 0.72, h * 0.36, 0, w * 0.72, h * 0.36, Math.max(w, h) * 0.42);
        b1.addColorStop(0, rgba(palette.up, 0.24));
        b1.addColorStop(1, rgba(palette.up, 0));
        ctx.fillStyle = b1;
        ctx.fillRect(0, 0, w, h);

        const b2 = ctx.createRadialGradient(w * 0.56, h * 0.72, 0, w * 0.56, h * 0.72, Math.max(w, h) * 0.34);
        b2.addColorStop(0, rgba(palette.down, 0.22));
        b2.addColorStop(1, rgba(palette.down, 0));
        ctx.fillStyle = b2;
        ctx.fillRect(0, 0, w, h);

        drawSubtleGrid(ctx, w, h, palette, 0.06, t * 14);

        drawCandleStream(ctx, {
          centerY: h * 0.44,
          ampY: h * 0.14,
          spacing: small ? 22 : 28,
          bodyWidth: small ? 7 : 9,
          startX: -20,
          endX: w + 20,
          time: t,
          scrollRate: -16,
          seed: 4.9,
          trend: 0,
          volatility: 0.9,
          opacity: 0.24,
          beamStrength: 0.9,
          drawEma: false,
          palette,
        });

        drawCandleStream(ctx, {
          centerY: h * 0.52,
          ampY: h * 0.24,
          spacing: small ? 26 : 34,
          bodyWidth: small ? 10 : 14,
          startX: -20,
          endX: w + 20,
          time: t,
          scrollRate: 26,
          seed: 1.2,
          trend: 0,
          volatility: 1.15,
          opacity: 0.78,
          beamStrength: 1.35,
          drawEma: true,
          drawVolume: true,
          volumeBaseY: h * 0.92,
          volumeMaxH: h * 0.14,
          drawLiquidityLine: true,
          drawLiveBeacon: true,
          palette,
        });
        return;
      }

      if (variant === "spotlight") {
        const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.48);
        g.addColorStop(0, rgba(palette.up, 0.2));
        g.addColorStop(0.55, rgba(palette.down, 0.14));
        g.addColorStop(1, rgba(palette.down, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        drawSubtleGrid(ctx, w, h, palette, 0.045, t * 18);

        drawCandleStream(ctx, {
          centerY: h * 0.5,
          ampY: h * 0.24,
          spacing: small ? 24 : 34,
          bodyWidth: small ? 10 : 14,
          startX: -20,
          endX: w + 20,
          time: t,
          scrollRate: 28,
          seed: 3.7,
          trend: 0,
          volatility: 1.15,
          opacity: 0.62,
          beamStrength: 1.45,
          drawEma: true,
          drawLiquidityLine: true,
          drawLiveBeacon: true,
          palette,
        });
        return;
      }

      if (variant === "beams") {
        drawCandleStream(ctx, {
          centerY: h * 0.34,
          ampY: h * 0.14,
          spacing: small ? 28 : 36,
          bodyWidth: small ? 9 : 13,
          startX: -40,
          endX: w + 40,
          time: t,
          scrollRate: 24,
          seed: 5.5,
          trend: 0,
          volatility: 1.1,
          opacity: 0.52,
          beamStrength: 1.5,
          drawEma: true,
          angleRad: -0.09,
          palette,
        });
        drawCandleStream(ctx, {
          centerY: h * 0.72,
          ampY: h * 0.14,
          spacing: small ? 28 : 36,
          bodyWidth: small ? 9 : 13,
          startX: -40,
          endX: w + 40,
          time: t,
          scrollRate: -20,
          seed: 8.8,
          trend: 0,
          volatility: 1.05,
          opacity: 0.48,
          beamStrength: 1.45,
          drawEma: true,
          angleRad: 0.08,
          palette,
        });
        return;
      }

      if (variant === "staircase") {
        drawSubtleGrid(ctx, w, h, palette, 0.04, t * 10);
        drawCandleStream(ctx, {
          centerY: h * 0.52,
          ampY: h * 0.21,
          spacing: small ? 26 : 34,
          bodyWidth: small ? 9 : 12,
          startX: -20,
          endX: w + 20,
          time: t,
          scrollRate: 24,
          seed: 6.2,
          trend: 0.06,
          volatility: 1.1,
          opacity: 0.56,
          beamStrength: 1.35,
          drawEma: true,
          drawVolume: true,
          volumeBaseY: h * 0.94,
          volumeMaxH: h * 0.12,
          palette,
        });
        return;
      }

      if (variant === "aura") {
        const lGlow = ctx.createRadialGradient(w * 0.2, h * 0.45, 0, w * 0.2, h * 0.45, w * 0.36);
        lGlow.addColorStop(0, rgba(palette.up, 0.24));
        lGlow.addColorStop(1, rgba(palette.up, 0));
        ctx.fillStyle = lGlow;
        ctx.fillRect(0, 0, w, h);

        const rGlow = ctx.createRadialGradient(w * 0.82, h * 0.55, 0, w * 0.82, h * 0.55, w * 0.38);
        rGlow.addColorStop(0, rgba(palette.down, 0.22));
        rGlow.addColorStop(1, rgba(palette.down, 0));
        ctx.fillStyle = rGlow;
        ctx.fillRect(0, 0, w, h);

        drawCandleStream(ctx, {
          centerY: h * 0.48,
          ampY: h * 0.22,
          spacing: small ? 26 : 34,
          bodyWidth: small ? 10 : 14,
          startX: -20,
          endX: w + 20,
          time: t,
          scrollRate: 30,
          seed: 9.1,
          trend: 0,
          volatility: 1.2,
          opacity: 0.58,
          beamStrength: 1.55,
          drawEma: true,
          drawLiquidityLine: true,
          drawLiveBeacon: true,
          palette,
        });
        return;
      }

      if (variant === "pulse") {
        drawCandleStream(ctx, {
          centerY: h * 0.52,
          ampY: h * 0.19,
          spacing: small ? 22 : 28,
          bodyWidth: small ? 8 : 11,
          startX: -20,
          endX: w + 20,
          time: t,
          scrollRate: -22,
          seed: 11.4,
          trend: 0,
          volatility: 1.15,
          opacity: 0.5,
          beamStrength: 1.3,
          drawEma: true,
          drawVolume: true,
          volumeBaseY: h * 0.9,
          volumeMaxH: h * 0.13,
          palette,
        });
        return;
      }

      if (variant === "dual") {
        drawCandleStream(ctx, {
          centerY: h * 0.32,
          ampY: h * 0.13,
          spacing: small ? 24 : 30,
          bodyWidth: small ? 8 : 11,
          startX: -20,
          endX: w + 20,
          time: t,
          scrollRate: 26,
          seed: 14.2,
          trend: 0,
          volatility: 1.08,
          opacity: 0.48,
          beamStrength: 1.35,
          drawEma: true,
          palette,
        });
        drawCandleStream(ctx, {
          centerY: h * 0.72,
          ampY: h * 0.13,
          spacing: small ? 24 : 30,
          bodyWidth: small ? 8 : 11,
          startX: -20,
          endX: w + 20,
          time: t,
          scrollRate: -24,
          seed: 19.7,
          trend: 0,
          volatility: 1.08,
          opacity: 0.46,
          beamStrength: 1.35,
          drawEma: true,
          palette,
        });
        return;
      }

      if (variant === "horizon") {
        const hg = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.5 - h * 0.32);
        hg.addColorStop(0, rgba(palette.up, 0.2));
        hg.addColorStop(1, rgba(palette.up, 0));
        ctx.fillStyle = hg;
        ctx.fillRect(0, 0, w, h * 0.5);

        const hg2 = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.5 + h * 0.32);
        hg2.addColorStop(0, rgba(palette.down, 0.18));
        hg2.addColorStop(1, rgba(palette.down, 0));
        ctx.fillStyle = hg2;
        ctx.fillRect(0, h * 0.5, w, h * 0.5);

        drawCandleStream(ctx, {
          centerY: h * 0.44,
          ampY: h * 0.16,
          spacing: small ? 24 : 32,
          bodyWidth: small ? 9 : 12,
          startX: -20,
          endX: w + 20,
          time: t,
          scrollRate: 20,
          seed: 21.3,
          trend: 0,
          volatility: 1.12,
          opacity: 0.5,
          beamStrength: 1.3,
          drawEma: true,
          mirrorY: h * 0.52,
          palette,
        });
        return;
      }

      if (variant === "converge") {
        const cg = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.34);
        cg.addColorStop(0, rgba(palette.upBright, 0.24));
        cg.addColorStop(0.5, rgba(palette.down, 0.14));
        cg.addColorStop(1, rgba(palette.down, 0));
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, w, h);

        drawCandleStream(ctx, {
          centerY: h * 0.5,
          ampY: h * 0.2,
          spacing: small ? 24 : 32,
          bodyWidth: small ? 9 : 13,
          startX: -20,
          endX: w * 0.54,
          time: t,
          scrollRate: 26,
          seed: 24.5,
          trend: 0,
          volatility: 1.15,
          opacity: 0.54,
          beamStrength: 1.4,
          drawEma: true,
          palette,
        });
        drawCandleStream(ctx, {
          centerY: h * 0.5,
          ampY: h * 0.2,
          spacing: small ? 24 : 32,
          bodyWidth: small ? 9 : 13,
          startX: w * 0.46,
          endX: w + 20,
          time: t,
          scrollRate: -26,
          seed: 27.1,
          trend: 0,
          volatility: 1.15,
          opacity: 0.54,
          beamStrength: 1.4,
          drawEma: true,
          palette,
        });
        return;
      }

      drawCandleStream(ctx, {
        centerY: h * 0.52,
        ampY: h * 0.2,
        spacing: small ? 24 : 32,
        bodyWidth: small ? 9 : 12,
        startX: -20,
        endX: w + 20,
        time: t,
        scrollRate: 22,
        seed: 16.8,
        trend: 0,
        volatility: 1.08,
        opacity: 0.48,
        beamStrength: 1.25,
        drawEma: true,
        drawLiquidityLine: true,
        palette,
      });
    };

    if (reduced) {
      draw(2.4);
      return () => {
        ro.disconnect();
        observer.disconnect();
      };
    }

    let inView = false;
    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (!inView || document.hidden) {
        raf = 0;
        return;
      }
      draw((now - start) / 1000);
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
      { rootMargin: "160px 0px" },
    );
    io.observe(wrap);

    const onVisibility = () => {
      if (!document.hidden) ensureLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    draw(0.4);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [variant]);

  const posClass = variant === "hero" ? "inset-0" : "inset-x-0 -inset-y-12";
  const maskClass =
    variant === "hero"
      ? "[mask-image:radial-gradient(ellipse_95%_88%_at_60%_46%,#000_32%,transparent_98%)]"
      : "[mask-image:linear-gradient(180deg,transparent_0%,#000_18%,#000_82%,transparent_100%)]";

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none absolute z-0 overflow-hidden ${posClass} ${maskClass} ${className ?? ""}`}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
