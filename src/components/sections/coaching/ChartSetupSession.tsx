import { useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BellRing,
  Check,
  ChevronDown,
  Clock,
  Crosshair,
  Layers,
  LayoutTemplate,
  MessageSquare,
  Monitor,
  SlidersHorizontal,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import DepthTiltCard from "@/components/library/effects/DepthTiltCard";
import { useSiteForm } from "@/components/kit/submitForm";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type SetupModuleId = "structure" | "liquidity" | "arrays" | "sessions";

type SetupModule = {
  id: SetupModuleId;
  label: string;
  title: string;
  icon: typeof Layers;
  summary: string;
  items: string[];
  caption: string;
};

const SETUP_MODULES: SetupModule[] = [
  {
    id: "structure",
    label: "Structure",
    title: "Top-Down Market Structure",
    icon: Layers,
    summary:
      "Configure linked higher- and lower-timeframe layouts with clean swing markers so directional bias stays objective at a glance.",
    items: [
      "HTF-to-LTF timeframe grid & tab sync",
      "BOS / CHoCH drawing presets & colors",
      "Decluttered chart theme & scale settings",
    ],
    caption: "Workspace Layer 01 · Objective structural alignment across timeframes",
  },
  {
    id: "liquidity",
    label: "Liquidity",
    title: "Liquidity & Key Levels",
    icon: Crosshair,
    summary:
      "Set up reusable templates for buy-side and sell-side liquidity pools, equal highs and lows, and daily or weekly reference opens.",
    items: [
      "BSL / SSL pool ray & label presets",
      "Previous day / week high & low markers",
      "Equal highs / lows watchlist formatting",
    ],
    caption: "Workspace Layer 02 · Clear visual mapping of resting order clusters",
  },
  {
    id: "arrays",
    label: "ICT Arrays",
    title: "Order Flow & PD Arrays",
    icon: SlidersHorizontal,
    summary:
      "Build custom Fibonacci retracement rules and zone boxes for order blocks, fair value gaps, and premium versus discount pricing.",
    items: [
      "Custom 0.5 equilibrium & OTE Fib tool",
      "Fair value gap & order block zone presets",
      "Color-coded mitigation & invalidation tags",
    ],
    caption: "Workspace Layer 03 · Repeatable institutional zone templates",
  },
  {
    id: "sessions",
    label: "Sessions",
    title: "Session Windows & Alerts",
    icon: Clock,
    summary:
      "Map Asian range bounds, London manipulation windows, and New York expansion hours with disciplined price alerts so you stop over-charting.",
    items: [
      "Asian, London & NY session box overlay",
      "Key open & macro window time markers",
      "Clean alert criteria at structural levels",
    ],
    caption: "Workspace Layer 04 · Time-based focus for high-clarity execution windows",
  },
];

const DELIVERABLES = [
  {
    icon: LayoutTemplate,
    title: "Saved Chart Template",
    description: "A clean multi-timeframe layout customized to your charting platform.",
  },
  {
    icon: SlidersHorizontal,
    title: "Custom Tool Presets",
    description: "Ready-to-use Fibs, zone boxes, liquidity rays, and session markers.",
  },
  {
    icon: BellRing,
    title: "Focused Alert Rules",
    description: "Structured alert placement around key levels instead of screen watching.",
  },
  {
    icon: MessageSquare,
    title: "Live Q&A Guidance",
    description: "Walk through workflow questions directly on your own charts.",
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Submit Your Request",
    description: "Share your charting platform, experience level, and preferred setup focus.",
  },
  {
    num: "02",
    title: "Confirm Pricing & Scheduling",
    description: "Receive pricing and scheduling details for your private session at your email address.",
  },
  {
    num: "03",
    title: "Configure Live Together",
    description: "Build, save, and organize your complete chart workspace during the walkthrough.",
  },
];

type CandleDef = { x: number; open: number; close: number; high: number; low: number };

const PREVIEW_CANDLES: CandleDef[] = [
  { x: 26, open: 142, close: 132, high: 126, low: 148 },
  { x: 46, open: 132, close: 124, high: 118, low: 138 },
  { x: 66, open: 124, close: 134, high: 120, low: 140 },
  { x: 86, open: 134, close: 126, high: 120, low: 139 },
  { x: 106, open: 126, close: 112, high: 106, low: 130 },
  { x: 126, open: 112, close: 96, high: 90, low: 116 },
  { x: 146, open: 96, close: 108, high: 92, low: 114 },
  { x: 166, open: 108, close: 122, high: 104, low: 128 },
  { x: 186, open: 122, close: 140, high: 118, low: 146 },
  { x: 206, open: 140, close: 148, high: 135, low: 158 },
  { x: 226, open: 148, close: 128, high: 122, low: 154 },
  { x: 246, open: 128, close: 104, high: 98, low: 132 },
  { x: 266, open: 104, close: 84, high: 78, low: 108 },
  { x: 286, open: 84, close: 66, high: 60, low: 88 },
  { x: 306, open: 66, close: 74, high: 62, low: 80 },
  { x: 326, open: 74, close: 58, high: 52, low: 78 },
  { x: 346, open: 58, close: 44, high: 38, low: 62 },
  { x: 366, open: 44, close: 52, high: 40, low: 58 },
  { x: 386, open: 52, close: 36, high: 30, low: 56 },
];

function ChartSchematic({ activeId }: { activeId: SetupModuleId }) {
  return (
    <svg
      viewBox="0 0 430 190"
      aria-hidden="true"
      className="h-auto w-full select-none"
    >
      <defs>
        <linearGradient id="setup-fvg-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="setup-ob-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="setup-session-ny" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="setup-session-ldn" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {[36, 72, 108, 144, 174].map((y) => (
        <line
          key={`grid-h-${y}`}
          x1="12"
          y1={y}
          x2="404"
          y2={y}
          stroke="var(--foreground)"
          strokeOpacity="0.07"
          strokeDasharray="3 5"
        />
      ))}

      {activeId === "sessions" && (
        <g>
          <rect x="16" y="102" width="120" height="62" rx="6" fill="var(--foreground)" fillOpacity="0.06" stroke="var(--foreground)" strokeOpacity="0.22" strokeDasharray="3 3" />
          <text x="24" y="116" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-label)">ASIAN RANGE</text>

          <rect x="144" y="18" width="96" height="156" rx="6" fill="url(#setup-session-ldn)" stroke="var(--accent-secondary)" strokeOpacity="0.38" />
          <text x="152" y="32" fill="var(--candle-up-bright)" fontSize="8" fontFamily="var(--font-label)">LONDON</text>

          <rect x="248" y="18" width="150" height="156" rx="6" fill="url(#setup-session-ny)" stroke="var(--accent)" strokeOpacity="0.45" />
          <text x="256" y="32" fill="var(--candle-down-bright)" fontSize="8" fontFamily="var(--font-label)">NY EXPANSION</text>
        </g>
      )}

      {activeId === "arrays" && (
        <g>
          <rect x="180" y="138" width="218" height="22" rx="3" fill="url(#setup-ob-grad)" stroke="var(--accent-secondary)" strokeOpacity="0.5" />
          <text x="352" y="152" fill="var(--candle-up-bright)" fontSize="7.5" fontFamily="var(--font-label)">+OB</text>

          <rect x="242" y="88" width="156" height="24" rx="3" fill="url(#setup-fvg-grad)" stroke="var(--accent)" strokeOpacity="0.55" />
          <text x="352" y="103" fill="var(--candle-down-bright)" fontSize="7.5" fontFamily="var(--font-label)">FVG</text>

          <line x1="206" y1="94" x2="398" y2="94" stroke="var(--foreground)" strokeOpacity="0.45" strokeDasharray="4 4" />
          <text x="210" y="89" fill="var(--foreground)" fontSize="7.5" fontFamily="var(--font-label)">0.5 EQ</text>
        </g>
      )}

      {activeId === "liquidity" && (
        <g>
          <line x1="126" y1="88" x2="398" y2="88" stroke="var(--candle-up-bright)" strokeWidth="1.2" strokeDasharray="4 3" strokeOpacity="0.85" />
          <rect x="342" y="76" width="54" height="14" rx="7" fill="var(--background)" fillOpacity="0.82" stroke="var(--candle-up-bright)" strokeOpacity="0.6" />
          <text x="369" y="85.5" textAnchor="middle" fill="var(--candle-up-bright)" fontSize="7.5" fontFamily="var(--font-label)">BSL</text>

          <line x1="14" y1="158" x2="398" y2="158" stroke="var(--candle-down-bright)" strokeWidth="1.2" strokeDasharray="4 3" strokeOpacity="0.85" />
          <rect x="342" y="146" width="54" height="14" rx="7" fill="var(--background)" fillOpacity="0.82" stroke="var(--candle-down-bright)" strokeOpacity="0.6" />
          <text x="369" y="155.5" textAnchor="middle" fill="var(--candle-down-bright)" fontSize="7.5" fontFamily="var(--font-label)">SSL</text>

          <circle cx="206" cy="158" r="7" fill="none" stroke="var(--candle-down-bright)" strokeWidth="1.2" />
          <text x="206" y="173" textAnchor="middle" fill="var(--candle-down-bright)" fontSize="7.5" fontFamily="var(--font-label)">SWEEP</text>
        </g>
      )}

      {activeId === "structure" && (
        <g>
          <polyline
            points="26,142 126,90 206,158 286,60 326,78 386,30"
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.55"
            strokeWidth="1.25"
            strokeDasharray="3 3"
          />
          <line x1="126" y1="90" x2="262" y2="90" stroke="var(--candle-down-bright)" strokeWidth="1.2" />
          <text x="196" y="84" textAnchor="middle" fill="var(--candle-down-bright)" fontSize="7.5" fontFamily="var(--font-label)">CHoCH</text>

          <line x1="286" y1="60" x2="352" y2="60" stroke="var(--candle-up-bright)" strokeWidth="1.2" />
          <text x="320" y="54" textAnchor="middle" fill="var(--candle-up-bright)" fontSize="7.5" fontFamily="var(--font-label)">BOS</text>

          <circle cx="126" cy="90" r="3.5" fill="var(--accent)" />
          <circle cx="206" cy="158" r="3.5" fill="var(--accent-secondary)" />
          <circle cx="286" cy="60" r="3.5" fill="var(--accent)" />
          <circle cx="386" cy="30" r="3.5" fill="var(--candle-up-bright)" />
        </g>
      )}

      {PREVIEW_CANDLES.map((candle) => {
        const bullish = candle.close < candle.open;
        const top = Math.min(candle.open, candle.close);
        const height = Math.max(4, Math.abs(candle.close - candle.open));
        const fill = bullish ? "var(--candle-up)" : "var(--candle-down)";
        const stroke = bullish ? "var(--candle-up-bright)" : "var(--candle-down-bright)";
        return (
          <g key={`candle-${candle.x}`}>
            <line
              x1={candle.x}
              y1={candle.high}
              x2={candle.x}
              y2={candle.low}
              stroke={stroke}
              strokeWidth="1.2"
              strokeOpacity="0.88"
            />
            <rect
              x={candle.x - 4.5}
              y={top}
              width="9"
              height={height}
              rx="1.5"
              fill={fill}
              fillOpacity={bullish ? 0.92 : 0.78}
              stroke={stroke}
              strokeWidth="0.6"
              strokeOpacity="0.7"
            />
          </g>
        );
      })}

      <g fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-label)" opacity="0.75">
        <text x="410" y="39">H4</text>
        <text x="410" y="75">H1</text>
        <text x="410" y="111">M15</text>
        <text x="410" y="147">M5</text>
      </g>
    </svg>
  );
}

type ChartSetupSessionProps = {
  tag?: string;
  title?: string;
  description?: string;
  ariaLabel?: string;
  className?: string;
};

const ChartSetupSession = ({
  tag = "Private Session",
  title = "1-on-1 Chart Setup Session",
  description = "Skip the clutter and build an institutional-grade chart workspace directly with us. In a private live walkthrough, we configure your layouts, drawing templates, session windows, and alerts to match the KAIROS framework. Booked separately from Standard and Elite memberships.",
  ariaLabel,
  className,
}: ChartSetupSessionProps) => {
  const [activeId, setActiveId] = useState<SetupModuleId>("structure");
  const [validationError, setValidationError] = useState("");
  const reduce = useReducedMotion();
  const form = useSiteForm();

  const activeModule = SETUP_MODULES.find((mod) => mod.id === activeId) ?? SETUP_MODULES[0];
  const ActiveIcon = activeModule.icon;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();

    if (!name) {
      setValidationError("Please enter your name to request a session.");
      event.preventDefault();
      return;
    }
    if (!/.+@.+\..+/.test(email)) {
      setValidationError("Please enter a valid email address so we can follow up.");
      event.preventDefault();
      return;
    }

    setValidationError("");
    form.onSubmit(event);
  };

  return (
    <section
      aria-label={ariaLabel ?? title}
      className={cn("relative py-[var(--section-space)] text-foreground", className)}
    >
      <SectionCandleBackdrop variant="beams" />
      <div className="kit-card relative z-10 mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.75rem,3vw,3rem)] overflow-hidden p-[1.5rem] lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_28%,var(--accent)_52%,var(--accent-secondary)_76%,transparent)] opacity-95"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 size-80 rounded-full bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-8 size-80 rounded-full bg-[color-mix(in_srgb,var(--accent-secondary)_18%,transparent)] blur-[110px]"
        />

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4">
            {tag && (
              <BlurReveal
                as="p"
                className="glass-pill inline-flex w-fit items-center gap-2 px-3.5 py-1.5 font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]"
                />
                {tag}
              </BlurReveal>
            )}
            <BlurReveal
              as="h2"
              words={title}
              delay={0.05}
              className="max-w-[18ch] text-balance text-[length:var(--text-h1)] font-light"
            />
            {description && (
              <BlurReveal
                as="p"
                delay={0.12}
                className="max-w-[38rem] text-balance text-[length:var(--text-body)] leading-[1.58] text-muted-foreground"
              >
                {description}
              </BlurReveal>
            )}
          </div>

          <BlurReveal
            delay={0.16}
            className="flex flex-wrap items-center gap-2 lg:max-w-[20rem] lg:justify-end"
          >
            <span className="glass-pill inline-flex items-center gap-2 px-3.5 py-1.5 font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-foreground/90">
              <Monitor className="size-3.5 text-accent" aria-hidden="true" />
              Live Screen-Share
            </span>
            <span className="glass-pill inline-flex items-center gap-2 px-3.5 py-1.5 font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-foreground/90">
              <LayoutTemplate className="size-3.5 text-accent-secondary" aria-hidden="true" />
              Custom Layout
            </span>
            <span className="glass-pill inline-flex items-center gap-2 px-3.5 py-1.5 font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-foreground/90">
              <MessageSquare className="size-3.5 text-accent" aria-hidden="true" />
              Direct Q&amp;A
            </span>
          </BlurReveal>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-6">
            <div
              role="tablist"
              aria-label="Chart setup layers"
              className="flex flex-wrap gap-2"
            >
              {SETUP_MODULES.map((mod) => {
                const active = mod.id === activeId;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveId(mod.id)}
                    className={cn(
                      "cursor-pointer whitespace-nowrap rounded-full px-4 py-2 font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] transition-all duration-300",
                      active
                        ? "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_82%,white_15%),color-mix(in_srgb,var(--accent-secondary)_82%,white_10%))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_8px_22px_-8px_var(--accent)]"
                        : "glass-pill text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {mod.label}
                  </button>
                );
              })}
            </div>

            <DepthTiltCard maxTilt={3.5} className="flex flex-1 flex-col">
              <div className="glass-subcard flex flex-1 flex-col overflow-hidden rounded-[1.5rem]">
              <div className="flex items-center justify-between border-b border-white/15 bg-white/[0.06] px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]"
                  />
                  <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[0.06em] text-foreground">
                    Chart Workspace Blueprint
                  </p>
                </div>
                <span className="glass-pill px-2.5 py-0.5 font-mono text-[length:var(--text-label)] uppercase text-muted-foreground">
                  {activeModule.label}
                </span>
              </div>

              <div className="relative border-b border-white/10 bg-[radial-gradient(120%_90%_at_50%_0%,color-mix(in_srgb,var(--accent)_14%,transparent),transparent_65%),linear-gradient(180deg,color-mix(in_srgb,var(--deep)_38%,transparent),color-mix(in_srgb,var(--deep)_62%,transparent))] px-3 py-4 sm:px-5">
                <ChartSchematic activeId={activeId} />
              </div>

              <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeModule.id}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-1 flex-col gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="glass-orb flex size-9 shrink-0 items-center justify-center text-accent">
                        <ActiveIcon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      <h3 className="text-[length:var(--text-h3)] font-light leading-[1.15]">
                        {activeModule.title}
                      </h3>
                    </div>

                    <p className="text-balance text-[length:var(--text-small)] leading-[1.55] text-muted-foreground">
                      {activeModule.summary}
                    </p>

                    <ul className="flex flex-col gap-2.5 border-t border-white/10 pt-4">
                      {activeModule.items.map((item) => (
                        <li
                          key={`${activeModule.id}-${item}`}
                          className="flex items-start gap-2.5 text-[length:var(--text-small)] text-foreground"
                        >
                          <span
                            aria-hidden="true"
                            className="glass-orb mt-[0.08em] flex size-5 shrink-0 items-center justify-center text-accent-secondary"
                          >
                            <Check className="size-3" strokeWidth={2.4} />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <p className="mt-auto pt-2 font-mono text-[length:var(--text-label)] text-muted-foreground">
                      {activeModule.caption}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
              </div>
            </DepthTiltCard>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DELIVERABLES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <BlurReveal key={item.title} delay={0.1 + idx * 0.05} className="h-full">
                    <div className="glass-subcard glass-subcard-hover flex h-full flex-col gap-2.5 rounded-[1.25rem] p-4">
                      <span className="glass-orb flex size-9 items-center justify-center text-accent">
                        <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      <h3 className="text-[length:var(--text-body)] font-medium leading-[1.3]">
                        {item.title}
                      </h3>
                      <p className="text-[length:var(--text-small)] leading-[1.45] text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </BlurReveal>
                );
              })}
            </div>

            <BlurReveal
              delay={0.22}
              className="kit-premium-card flex flex-1 flex-col gap-5 overflow-hidden rounded-[1.5rem] p-5 sm:p-6"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.85)_35%,var(--accent)_55%,var(--accent-secondary)_80%,transparent)]"
              />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[length:var(--text-h3)] font-light leading-[1.15]">
                    Request Your Session
                  </h3>
                  <p className="text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
                    Tell us about your platform and focus so we can follow up with pricing and scheduling details.
                  </p>
                </div>
                <span className="glass-pill whitespace-nowrap px-3 py-1 font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-accent">
                  1-on-1 · Separate
                </span>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                {form.honeypot}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    name="name"
                    type="text"
                    placeholder="Full name"
                    aria-label="Full name"
                    autoComplete="name"
                    className="h-11 min-w-0 rounded-full bg-white/[0.08] px-4 text-[length:var(--text-small)] text-foreground placeholder:text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] focus:bg-white/[0.14] focus:shadow-[inset_0_1.25px_0_rgba(255,255,255,0.42)] focus:outline-none"
                  />
                  <input
                    name="email"
                    type="email"
                    placeholder="Email address"
                    aria-label="Email address"
                    autoComplete="email"
                    className="h-11 min-w-0 rounded-full bg-white/[0.08] px-4 text-[length:var(--text-small)] text-foreground placeholder:text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] focus:bg-white/[0.14] focus:shadow-[inset_0_1.25px_0_rgba(255,255,255,0.42)] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="relative">
                    <select
                      name="platform"
                      aria-label="Charting platform"
                      defaultValue="TradingView"
                      className="h-11 w-full min-w-0 cursor-pointer appearance-none rounded-full bg-white/[0.08] pl-4 pr-10 text-[length:var(--text-small)] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] focus:bg-white/[0.14] focus:shadow-[inset_0_1.25px_0_rgba(255,255,255,0.42)] focus:outline-none"
                    >
                      <option value="TradingView" className="bg-background text-foreground">
                        Platform: TradingView
                      </option>
                      <option value="MetaTrader 4/5" className="bg-background text-foreground">
                        Platform: MetaTrader 4 / 5
                      </option>
                      <option value="NinjaTrader" className="bg-background text-foreground">
                        Platform: NinjaTrader
                      </option>
                      <option value="Other Platform" className="bg-background text-foreground">
                        Platform: Other
                      </option>
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                  </div>

                  <div className="relative">
                    <select
                      name="experience"
                      aria-label="Experience level"
                      defaultValue="Intermediate"
                      className="h-11 w-full min-w-0 cursor-pointer appearance-none rounded-full bg-white/[0.08] pl-4 pr-10 text-[length:var(--text-small)] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] focus:bg-white/[0.14] focus:shadow-[inset_0_1.25px_0_rgba(255,255,255,0.42)] focus:outline-none"
                    >
                      <option value="Beginner" className="bg-background text-foreground">
                        Level: Beginner
                      </option>
                      <option value="Intermediate" className="bg-background text-foreground">
                        Level: Intermediate
                      </option>
                      <option value="Advanced" className="bg-background text-foreground">
                        Level: Advanced
                      </option>
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                  </div>
                </div>

                <textarea
                  name="focus"
                  rows={2}
                  placeholder="Optional: markets you study, session hours, or layout goals"
                  aria-label="Session focus notes"
                  className="min-w-0 resize-none rounded-2xl bg-white/[0.08] px-4 py-3 text-[length:var(--text-small)] text-foreground placeholder:text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] focus:bg-white/[0.14] focus:shadow-[inset_0_1.25px_0_rgba(255,255,255,0.42)] focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={form.sending || form.sent}
                  className="btn-gradient mt-1 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full px-6 text-[length:var(--text-small)] font-medium disabled:opacity-65"
                >
                  {form.sending
                    ? "Sending Request..."
                    : form.sent
                      ? "Request Sent"
                      : "Ask about pricing"}
                </button>

                <p
                  role="status"
                  className="min-h-5 text-center font-mono text-[length:var(--text-label)] text-accent"
                >
                  {validationError
                    ? validationError
                    : form.sent
                      ? "Received. We will follow up by email with pricing and scheduling details."
                      : form.failed
                        ? "Could not send right now. Please try again."
                        : ""}
                </p>
              </form>

              <p className="mt-auto border-t border-white/10 pt-3 font-mono text-[length:var(--text-label)] leading-[1.45] text-muted-foreground">
                Booked separately from memberships. Educational chart configuration only — not personalized financial or trading advice.
              </p>
            </BlurReveal>
          </div>
        </div>

        <ol className="glass-subcard grid grid-cols-1 gap-4 rounded-[1.5rem] p-5 md:grid-cols-3 md:gap-6 md:p-6">
          {PROCESS_STEPS.map((step) => (
            <li key={step.num} className="flex items-start gap-3.5">
              <span className="glass-orb flex size-9 shrink-0 items-center justify-center font-mono text-[length:var(--text-label)] tabular-nums text-accent">
                {step.num}
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-[length:var(--text-body)] font-medium leading-[1.3]">
                  {step.title}
                </p>
                <p className="text-[length:var(--text-small)] leading-[1.45] text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default ChartSetupSession;
