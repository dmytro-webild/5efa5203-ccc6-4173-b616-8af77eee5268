"use client";

type WordConfig = {
  text: string;
  top: string;
  left: string;
  size: string;
  opacity: number;
  duration: string;
  delay: string;
  direction: "r" | "l";
  tone: "down" | "up" | "glow";
  mono?: boolean;
  hideMobile?: boolean;
};

const FLOATING_WORDS: WordConfig[] = [
  { text: "LIQUIDITY", top: "9%", left: "6%", size: "clamp(1.25rem, 2.5vw, 2.5rem)", opacity: 0.14, duration: "68s", delay: "-12s", direction: "r", tone: "down" },
  { text: "VOLATILITY", top: "17%", left: "58%", size: "clamp(1.05rem, 2vw, 2rem)", opacity: 0.13, duration: "74s", delay: "-34s", direction: "l", tone: "up" },
  { text: "ORDER FLOW", top: "27%", left: "24%", size: "clamp(1.35rem, 2.9vw, 2.9rem)", opacity: 0.11, duration: "82s", delay: "-21s", direction: "r", tone: "glow" },
  { text: "MOMENTUM", top: "36%", left: "68%", size: "clamp(0.95rem, 1.55vw, 1.55rem)", opacity: 0.16, duration: "62s", delay: "-46s", direction: "l", tone: "down" },
  { text: "FAIR VALUE GAP", top: "45%", left: "10%", size: "clamp(0.8rem, 1.05vw, 1.05rem)", opacity: 0.16, duration: "70s", delay: "-18s", direction: "r", tone: "up", mono: true },
  { text: "MARKET STRUCTURE", top: "54%", left: "48%", size: "clamp(1.3rem, 2.7vw, 2.7rem)", opacity: 0.11, duration: "88s", delay: "-52s", direction: "l", tone: "glow", hideMobile: true },
  { text: "DISPLACEMENT", top: "63%", left: "18%", size: "clamp(0.85rem, 1.25vw, 1.25rem)", opacity: 0.15, duration: "66s", delay: "-8s", direction: "r", tone: "down", mono: true },
  { text: "ORDER BLOCK", top: "71%", left: "64%", size: "clamp(1.1rem, 2.1vw, 2.1rem)", opacity: 0.13, duration: "76s", delay: "-29s", direction: "l", tone: "up" },
  { text: "PRICE ACTION", top: "80%", left: "34%", size: "clamp(1.2rem, 2.3vw, 2.35rem)", opacity: 0.12, duration: "79s", delay: "-41s", direction: "r", tone: "glow" },
  { text: "INDUCEMENT", top: "89%", left: "8%", size: "clamp(0.8rem, 1.05vw, 1.05rem)", opacity: 0.16, duration: "64s", delay: "-15s", direction: "r", tone: "down", mono: true },

  // Secondary whisper-soft parallax band
  { text: "FRACTAL MODEL", top: "13%", left: "38%", size: "clamp(0.75rem, 0.95vw, 0.95rem)", opacity: 0.13, duration: "92s", delay: "-57s", direction: "l", tone: "glow", mono: true, hideMobile: true },
  { text: "BREAK OF STRUCTURE", top: "23%", left: "78%", size: "clamp(0.75rem, 0.95vw, 0.95rem)", opacity: 0.12, duration: "86s", delay: "-19s", direction: "l", tone: "up", mono: true, hideMobile: true },
  { text: "IMBALANCE", top: "32%", left: "4%", size: "clamp(0.8rem, 1.15vw, 1.15rem)", opacity: 0.14, duration: "72s", delay: "-61s", direction: "r", tone: "up", mono: true, hideMobile: true },
  { text: "EQUILIBRIUM", top: "41%", left: "42%", size: "clamp(1.05rem, 1.75vw, 1.75rem)", opacity: 0.1, duration: "84s", delay: "-27s", direction: "r", tone: "down", hideMobile: true },
  { text: "REPRICING", top: "50%", left: "76%", size: "clamp(0.8rem, 1.1vw, 1.1rem)", opacity: 0.14, duration: "69s", delay: "-38s", direction: "l", tone: "down", mono: true, hideMobile: true },
  { text: "CONFLUENCE", top: "59%", left: "58%", size: "clamp(0.75rem, 1vw, 1rem)", opacity: 0.13, duration: "78s", delay: "-11s", direction: "r", tone: "glow", mono: true, hideMobile: true },
  { text: "ACCUMULATION", top: "67%", left: "36%", size: "clamp(1.05rem, 1.85vw, 1.85rem)", opacity: 0.1, duration: "90s", delay: "-49s", direction: "l", tone: "down", hideMobile: true },
  { text: "SESSION OPEN", top: "76%", left: "74%", size: "clamp(0.75rem, 0.95vw, 0.95rem)", opacity: 0.14, duration: "65s", delay: "-24s", direction: "r", tone: "up", mono: true, hideMobile: true },
  { text: "DRAWDOWN", top: "85%", left: "56%", size: "clamp(0.8rem, 1.15vw, 1.15rem)", opacity: 0.13, duration: "73s", delay: "-55s", direction: "l", tone: "glow", mono: true, hideMobile: true },
  { text: "DISCOUNT ZONE", top: "93%", left: "26%", size: "clamp(0.75rem, 0.95vw, 0.95rem)", opacity: 0.12, duration: "81s", delay: "-31s", direction: "r", tone: "down", mono: true, hideMobile: true },
];

const TONE_COLOR: Record<WordConfig["tone"], string> = {
  down: "var(--candle-down-bright)",
  up: "var(--candle-up-bright)",
  glow: "var(--candle-glow)",
};

/**
 * Ambient deep-space layer of drifting financial terminology.
 * Placed at -z-[9], above ParticleDriftStage's base fill (-z-10)
 * and behind CandlestickLightShow's galaxy nebula & charts (-z-[8]).
 */
export default function FloatingFinanceWords({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-[9] overflow-hidden select-none ${className ?? ""}`}
    >
      {FLOATING_WORDS.map((word) => (
        <span
          key={`${word.text}-${word.top}`}
          className={`floating-finance-word ${word.direction === "r" ? "floating-finance-word-r" : "floating-finance-word-l"} ${word.mono ? "font-mono tracking-[0.22em]" : "font-light tracking-[0.18em]"} ${word.hideMobile ? "hidden sm:block" : "block"}`}
          style={{
            top: word.top,
            left: word.left,
            fontSize: word.size,
            color: TONE_COLOR[word.tone],
            fontFamily: word.mono ? "var(--font-label)" : "var(--font-heading)",
            opacity: word.opacity,
            animationDuration: word.duration,
            animationDelay: word.delay,
            textShadow: `0 0 28px color-mix(in srgb, ${TONE_COLOR[word.tone]} 45%, transparent)`,
          }}
        >
          {word.text}
        </span>
      ))}
    </div>
  );
}
