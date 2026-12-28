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
};

type CandlePoint = {
  open: number;
  close: number;
  high: number;
  low: number;
  vol: number;
  impulse: number;
};

const DEFAULT_PALETTE: ThemePalette = {
  up: { r: 47, g: 124, b: 255 },
  upBright: { r: 124, g: 185, b: 255 },
  down: { r: 139, g: 92, b: 246 },
  downBright: { r: 192, g: 142, b: 255 },
  glow: { r: 230, g: 236, b: 255 },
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

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
  };
}

function readPalette(el: HTMLElement): ThemePalette {
  const cs = getComputedStyle(el);
  const up = parseColor(cs.getPropertyValue("--accent"), DEFAULT_PALETTE.up);
  const upBright = parseColor(cs.getPropertyValue("--particle-a"), DEFAULT_PALETTE.upBright);
  const down = parseColor(cs.getPropertyValue("--accent-secondary"), DEFAULT_PALETTE.down);
  const glow = parseColor(cs.getPropertyValue("--foreground"), DEFAULT_PALETTE.glow);
  const downBright = mixRgb(down, glow, 0.38);
  return { up, upBright, down, downBright, glow };
}

/** Smooth deterministic hash in [-1, 1] */
function noise1(x: number): number {
  const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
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
  const scrollIndex = time * scrollRate / spacing;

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

    // Edge fade for silky horizontal entrances/exits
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

    // Optional mirrored reflection for horizon mode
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

    // Volume light pillars
    if (drawVolume && volumeBaseY !== undefined) {
      const vh = c.vol * volumeMaxH;
      const vGrad = ctx.createLinearGradient(x, volumeBaseY, x, volumeBaseY - vh);
      vGrad.addColorStop(0, rgba(mainCol, a * 0.04));
      vGrad.addColorStop(1, rgba(brightCol, a * 0.28));
      ctx.fillStyle = vGrad;
      ctx.fillRect(x - bodyWidth * 0.42, volumeBaseY - vh, bodyWidth * 0.84, vh);
    }

    // Wick line with crisp tip highlight
    ctx.strokeStyle = rgba(brightCol, a * (0.58 + c.impulse * 0.35));
    ctx.lineWidth = Math.max(1, bodyWidth * 0.12);
    ctx.beginPath();
    ctx.moveTo(x, highY);
    ctx.lineTo(x, lowY);
    ctx.stroke();

    // Soft outer halo behind displacement candles
    if (c.impulse > 0.25) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = rgba(brightCol, a * c.impulse * 0.22);
      ctx.fillRect(x - bodyWidth * 0.9, bodyTop - 3, bodyWidth * 1.8, bodyH + 6);
      ctx.restore();
    }

    // Candlestick body (luminous translucent liquid glass fill)
    const bodyGrad = bullish
      ? ctx.createLinearGradient(x, bodyTop + bodyH, x, bodyTop)
      : ctx.createLinearGradient(x, bodyTop, x, bodyTop + bodyH);
    bodyGrad.addColorStop(0, rgba(mainCol, a * (bullish ? 0.26 : 0.22)));
    bodyGrad.addColorStop(1, rgba(brightCol, a * (bullish ? 0.72 : 0.58)));
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x - bodyWidth * 0.5, bodyTop, bodyWidth, bodyH);

    // Specular edge outline
    ctx.strokeStyle = rgba(bullish ? palette.upBright : palette.downBright, a * (0.68 + c.impulse * 0.25));
    ctx.lineWidth = 0.85;
    ctx.strokeRect(x - bodyWidth * 0.5, bodyTop, bodyWidth, bodyH);

    // Bright tip cap on leading edge of candle direction
    ctx.fillStyle = rgba(palette.glow, a * (0.38 + c.impulse * 0.4));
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

  // Optional liquidity threshold sweep line
  if (drawLiquidityLine && Number.isFinite(minHighY)) {
    const sweepY = minHighY + (maxLowY - minHighY) * 0.22;
    const sweepGrad = ctx.createLinearGradient(startX, sweepY, endX, sweepY);
    sweepGrad.addColorStop(0, rgba(palette.upBright, 0));
    sweepGrad.addColorStop(0.25, rgba(palette.upBright, opacity * 0.32));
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

  // Smooth EMA ribbons with traveling pulse glow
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

    drawCurve(slowPts, palette.down, palette.up, 1.35, opacity * 0.42);
    drawCurve(fastPts, palette.upBright, palette.downBright, 2.1, opacity * 0.78);

    // Traveling light pulse riding the fast EMA line
    const pulseNorm = (time * 0.16 + seed * 0.31) % 1;
    const pIdx = Math.min(fastPts.length - 1, Math.max(0, Math.floor(pulseNorm * (fastPts.length - 1))));
    const pp = fastPts[pIdx];
    const pGrad = ctx.createRadialGradient(pp.x, pp.y, 0, pp.x, pp.y, 46);
    pGrad.addColorStop(0, rgba(palette.glow, opacity * 0.9));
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

  // Live pulsing beacon on the current candle
  if (drawLiveBeacon && lastCandleX > 0) {
    const col = lastCandleBull ? palette.upBright : palette.downBright;
    const pulse = (Math.sin(time * 3.1) + 1) * 0.5;
    const ringR = 10 + pulse * 18;
    const halo = ctx.createRadialGradient(lastCandleX, lastCandleY, 0, lastCandleX, lastCandleY, 54);
    halo.addColorStop(0, rgba(palette.glow, opacity * 0.85));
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
 * Full-page fixed ambient backend light show featuring multi-depth
 * animated candlestick streams with rising/falling volumetric light beams.
 * Sits right behind every Liquid Glass panel so light continuously refracts through the site.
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

      // Gentle ambient diagonal light wash shifting on scroll
      const washX1 = w * (0.22 + Math.sin(t * 0.18 + scrollNorm * 2.2) * 0.14);
      const washY1 = h * (0.32 + Math.cos(t * 0.14 + scrollNorm * 1.4) * 0.12);
      const washX2 = w * (0.78 + Math.cos(t * 0.15 - scrollNorm * 2.0) * 0.12);
      const washY2 = h * (0.68 + Math.sin(t * 0.17 + scrollNorm * 1.8) * 0.12);

      const g1 = ctx.createRadialGradient(washX1, washY1, 0, washX1, washY1, w * 0.48);
      g1.addColorStop(0, rgba(palette.up, 0.12));
      g1.addColorStop(1, rgba(palette.up, 0));
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(washX2, washY2, 0, washX2, washY2, w * 0.46);
      g2.addColorStop(0, rgba(palette.down, 0.11));
      g2.addColorStop(1, rgba(palette.down, 0));
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // Upper distant opposing candlestick tape (slower, wider parallax)
      drawCandleStream(ctx, {
        centerY: h * 0.24 - Math.sin(scrollNorm * 2.4) * 36,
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
        opacity: 0.22,
        beamStrength: 0.95,
        drawEma: true,
        palette,
      });

      // Lower mid-ground prominent candlestick light show
      drawCandleStream(ctx, {
        centerY: h * 0.64 + Math.sin(scrollNorm * 3.1) * 32,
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
        opacity: 0.34,
        beamStrength: 1.2,
        drawEma: true,
        drawLiquidityLine: true,
        palette,
      });

      // Deep subtle background candlestick horizon
      drawCandleStream(ctx, {
        centerY: h * 0.85,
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
        opacity: 0.16,
        beamStrength: 0.7,
        drawEma: false,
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
 * Curated section-level animated candlestick light show that glows behind
 * and around individual Liquid Glass sections. Automatically pauses off-screen.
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

      if (variant === "hero") {
        // Radiant hero light blooms behind the chart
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

        // Background opposing minor candle tape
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

        // Foreground flagship hero candlesticks oscillating decisively up & down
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
        g.addColorStop(0, rgba(palette.up, 0.18));
        g.addColorStop(0.55, rgba(palette.down, 0.12));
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
        lGlow.addColorStop(0, rgba(palette.up, 0.22));
        lGlow.addColorStop(1, rgba(palette.up, 0));
        ctx.fillStyle = lGlow;
        ctx.fillRect(0, 0, w, h);

        const rGlow = ctx.createRadialGradient(w * 0.82, h * 0.55, 0, w * 0.82, h * 0.55, w * 0.38);
        rGlow.addColorStop(0, rgba(palette.down, 0.24));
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
        hg.addColorStop(0, rgba(palette.up, 0.18));
        hg.addColorStop(1, rgba(palette.up, 0));
        ctx.fillStyle = hg;
        ctx.fillRect(0, 0, w, h * 0.5);

        const hg2 = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.5 + h * 0.32);
        hg2.addColorStop(0, rgba(palette.down, 0.16));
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

      // Default "wave"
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

    // Paint an immediate frame so content looks rich on initial load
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
