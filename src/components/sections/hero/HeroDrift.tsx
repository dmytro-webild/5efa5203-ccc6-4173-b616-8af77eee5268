import { motion, useReducedMotion } from "motion/react";
import BlurReveal from "@/components/kit/BlurReveal";
import StarButton from "@/components/kit/StarButton";

type HeroDriftProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  tags?: string[];
  primaryButton?: { text: string; href: string };
  secondaryButton?: { text: string; href: string };
  introDelay?: number;
  className?: string;
};

type Candle = { x: number; open: number; close: number; high: number; low: number; vol: number };

const CANDLES: Candle[] = [
  { x: 40, open: 345, close: 320, high: 356, low: 312, vol: 22 },
  { x: 76, open: 320, close: 332, high: 340, low: 308, vol: 18 },
  { x: 112, open: 332, close: 298, high: 338, low: 290, vol: 29 },
  { x: 148, open: 298, close: 310, high: 316, low: 288, vol: 20 },
  { x: 184, open: 310, close: 282, high: 318, low: 274, vol: 34 },
  { x: 220, open: 282, close: 296, high: 305, low: 276, vol: 21 },
  { x: 256, open: 296, close: 268, high: 300, low: 260, vol: 38 },
  { x: 292, open: 268, close: 284, high: 292, low: 262, vol: 25 },
  { x: 328, open: 284, close: 306, high: 314, low: 278, vol: 30 },
  { x: 364, open: 306, close: 275, high: 312, low: 268, vol: 42 },
  { x: 400, open: 275, close: 244, high: 282, low: 236, vol: 48 },
  { x: 436, open: 244, close: 258, high: 266, low: 238, vol: 27 },
  { x: 472, open: 258, close: 226, high: 262, low: 218, vol: 44 },
  { x: 508, open: 226, close: 236, high: 244, low: 216, vol: 26 },
  { x: 544, open: 236, close: 204, high: 242, low: 196, vol: 52 },
  { x: 580, open: 204, close: 218, high: 228, low: 198, vol: 29 },
  { x: 616, open: 218, close: 186, high: 224, low: 178, vol: 49 },
  { x: 652, open: 186, close: 198, high: 208, low: 178, vol: 31 },
  { x: 688, open: 198, close: 214, high: 224, low: 192, vol: 35 },
  { x: 724, open: 214, close: 182, high: 222, low: 174, vol: 58 },
  { x: 760, open: 182, close: 152, high: 190, low: 144, vol: 66 },
  { x: 796, open: 152, close: 164, high: 172, low: 146, vol: 34 },
  { x: 832, open: 164, close: 136, high: 170, low: 126, vol: 55 },
  { x: 868, open: 136, close: 148, high: 156, low: 130, vol: 30 },
  { x: 904, open: 148, close: 118, high: 154, low: 108, vol: 60 },
  { x: 940, open: 118, close: 128, high: 136, low: 110, vol: 28 },
  { x: 976, open: 128, close: 96, high: 134, low: 88, vol: 62 },
  { x: 1012, open: 96, close: 108, high: 116, low: 88, vol: 32 },
  { x: 1048, open: 108, close: 82, high: 112, low: 74, vol: 50 },
  { x: 1084, open: 82, close: 92, high: 102, low: 74, vol: 26 },
  { x: 1120, open: 92, close: 64, high: 98, low: 56, vol: 68 },
];

const EMA_FAST =
  "M40,334 C120,312 184,296 256,282 C328,268 380,282 436,252 C508,214 570,204 652,190 C710,180 760,152 832,140 C904,128 976,102 1048,88 C1084,82 1105,74 1120,66";
const EMA_SLOW =
  "M40,352 C148,334 220,314 328,298 C400,288 472,268 544,242 C616,216 688,204 760,182 C832,160 904,142 976,122 C1048,104 1088,96 1120,90";
const EMA_AREA = `${EMA_FAST} L1120,420 L40,420 Z`;

function TradingChartBackdrop() {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:radial-gradient(ellipse_92%_84%_at_65%_42%,#000_25%,transparent_95%)]"
    >
      <div className="absolute right-[-10%] top-[10%] h-[34rem] w-[34rem] rounded-full bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] blur-[120px]" />
      <div className="absolute bottom-[6%] right-[12%] h-[26rem] w-[26rem] rounded-full bg-[color-mix(in_srgb,var(--accent-secondary)_16%,transparent)] blur-[120px]" />

      <svg
        viewBox="0 0 1160 440"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute inset-0 size-full opacity-[0.42] lg:opacity-[0.55]"
      >
        <defs>
          <linearGradient id="kairos-ema-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="65%" stopColor="var(--accent-secondary)" stopOpacity="0.06" />
            <stop offset="100%" stopColor="var(--background)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="kairos-line-fast" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
            <stop offset="55%" stopColor="var(--accent)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="kairos-line-slow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.15" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {[80, 145, 210, 275, 340, 405].map((y) => (
          <line
            key={`h-${y}`}
            x1="0"
            y1={y}
            x2="1160"
            y2={y}
            stroke="var(--border)"
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
        ))}
        {[160, 320, 480, 640, 800, 960, 1120].map((x) => (
          <line
            key={`v-${x}`}
            x1={x}
            y1="0"
            x2={x}
            y2="440"
            stroke="var(--border)"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
        ))}

        <rect
          x="668"
          y="168"
          width="460"
          height="26"
          fill="var(--accent)"
          fillOpacity="0.06"
          stroke="var(--accent)"
          strokeOpacity="0.22"
          strokeDasharray="4 4"
        />

        <line
          x1="440"
          y1="126"
          x2="1140"
          y2="126"
          stroke="var(--accent-secondary)"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="6 6"
        />

        <path d={EMA_AREA} fill="url(#kairos-ema-fill)" />

        {CANDLES.map((c) => {
          const bullish = c.close < c.open;
          const top = Math.min(c.open, c.close);
          const height = Math.max(4, Math.abs(c.open - c.close));
          const stroke = bullish ? "var(--accent)" : "var(--accent-secondary)";
          const fillOpacity = bullish ? 0.38 : 0.22;
          return (
            <g key={c.x}>
              <rect
                x={c.x - 5}
                y={420 - c.vol}
                width="10"
                height={c.vol}
                fill={stroke}
                fillOpacity="0.14"
              />
              <line
                x1={c.x}
                y1={c.low}
                x2={c.x}
                y2={c.high}
                stroke={stroke}
                strokeOpacity="0.48"
                strokeWidth="1.2"
              />
              <rect
                x={c.x - 7}
                y={top}
                width="14"
                height={height}
                fill={stroke}
                fillOpacity={fillOpacity}
                stroke={stroke}
                strokeOpacity="0.72"
                strokeWidth="0.8"
              />
            </g>
          );
        })}

        <motion.path
          d={EMA_SLOW}
          fill="none"
          stroke="url(#kairos-line-slow)"
          strokeWidth="1.5"
          initial={reduce ? false : { pathLength: 0.2, opacity: 0.2 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        />

        <motion.path
          d={EMA_FAST}
          fill="none"
          stroke="url(#kairos-line-fast)"
          strokeWidth="2.2"
          initial={reduce ? false : { pathLength: 0.15, opacity: 0.3 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        />

        <circle cx="1120" cy="64" r="4" fill="var(--foreground)" />
        <motion.circle
          cx="1120"
          cy="64"
          r="12"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.4"
          animate={reduce ? undefined : { r: [8, 22, 8], opacity: [0.85, 0, 0.85] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>

      <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--background)_45%,transparent)_0%,transparent_35%,color-mix(in_srgb,var(--background)_72%,transparent)_100%)]" />
    </div>
  );
}

export default function HeroDrift({
  eyebrow = "Institutional Trading Education Ecosystem",
  title = "Master the Markets. Understand the Movement.",
  description = "A structured trading education ecosystem focused on market structure, liquidity, ICT methodology, and advanced trading concepts.",
  tags = ["Market Structure", "Liquidity Concepts", "ICT Methodology", "Fractal Models"],
  primaryButton = { text: "Explore Memberships", href: "#pricing" },
  secondaryButton = { text: "Discover Our Methodology", href: "#methodology" },
  introDelay = 0,
  className,
}: HeroDriftProps) {
  return (
    <section
      aria-label="Introduction"
      data-drift="hero"
      className={`relative min-h-svh overflow-x-clip ${className ?? ""}`}
    >
      <TradingChartBackdrop />
      <div className="relative z-10 mx-auto flex min-h-svh w-[var(--container)] flex-col pb-8 pt-24 lg:pb-10 lg:pt-[14svh]">
        <div className="flex flex-col gap-5 pt-4 lg:gap-6 lg:pt-6">
          {eyebrow && (
            <BlurReveal delay={introDelay} className="inline-flex w-fit items-center gap-2.5 border border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] bg-[color-mix(in_srgb,var(--background)_75%,transparent)] px-3.5 py-1.5 backdrop-blur-md">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
              <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-foreground">
                {eyebrow}
              </p>
            </BlurReveal>
          )}
          <BlurReveal
            as="h1"
            words={title}
            delay={introDelay + 0.08}
            className="max-w-[14ch] text-balance text-[length:var(--text-display)] font-light"
          />
          {description && (
            <BlurReveal
              as="p"
              delay={introDelay + 0.2}
              className="max-w-[36rem] text-balance text-[length:var(--text-body)] leading-[1.55] text-muted-foreground"
            >
              {description}
            </BlurReveal>
          )}
        </div>

        <div className="flex-1 min-h-12" />

        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -left-[50vw] -right-[50vw] top-0 h-px bg-[linear-gradient(90deg,transparent_0%,var(--border)_18%,color-mix(in_srgb,var(--accent)_55%,transparent)_45%,color-mix(in_srgb,var(--accent-secondary)_45%,transparent)_65%,var(--border)_82%,transparent_100%)]"
          />
          <div className="flex flex-col gap-6 pt-6 lg:flex-row lg:items-end lg:justify-between lg:pt-7">
            {tags.length > 0 && (
              <BlurReveal
                delay={introDelay + 0.3}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[length:var(--text-label)] text-muted-foreground lg:text-[length:var(--text-small)]"
              >
                {tags.map((tag, i) => (
                  <div key={tag} className="flex items-center gap-4">
                    {i > 0 && (
                      <div
                        aria-hidden="true"
                        className="hidden size-1 rounded-full bg-accent lg:block"
                      />
                    )}
                    <p className="whitespace-nowrap uppercase">{tag}</p>
                  </div>
                ))}
              </BlurReveal>
            )}
            <BlurReveal
              delay={introDelay + 0.4}
              className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center"
            >
              {secondaryButton && (
                <a href={secondaryButton.href} className="btn-secondary w-full sm:w-auto">
                  <p className="btn-label">{secondaryButton.text}</p>
                </a>
              )}
              <StarButton
                text={primaryButton.text}
                href={primaryButton.href}
                className="w-full sm:w-auto"
              />
            </BlurReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
