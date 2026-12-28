import BlurReveal from "@/components/kit/BlurReveal";
import StarButton from "@/components/kit/StarButton";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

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

function TradingChartBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute right-[-10%] top-[10%] h-[34rem] w-[34rem] rounded-full bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] blur-[120px]" />
      <div className="absolute bottom-[6%] right-[12%] h-[26rem] w-[26rem] rounded-full bg-[color-mix(in_srgb,var(--accent-secondary)_18%,transparent)] blur-[120px]" />

      <SectionCandleBackdrop variant="hero" />

      <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--background)_42%,transparent)_0%,transparent_35%,color-mix(in_srgb,var(--background)_70%,transparent)_100%)]" />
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
            <BlurReveal delay={introDelay} className="glass-pill inline-flex w-fit items-center gap-2.5 px-4 py-2">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent),0_0_18px_var(--accent)]" />
              <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-foreground">
                {eyebrow}
              </p>
            </BlurReveal>
          )}
          <BlurReveal
            as="h1"
            words={title}
            delay={introDelay + 0.08}
            className="max-w-[14ch] text-balance text-[length:var(--text-display)] font-light drop-shadow-[0_4px_24px_rgba(4,7,14,0.45)]"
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
          <div className="kit-card flex flex-col gap-5 overflow-hidden rounded-[1.75rem] p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between xl:px-6 xl:py-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.55)_35%,color-mix(in_srgb,var(--accent)_70%,white)_55%,transparent)] opacity-75"
            />
            {tags.length > 0 && (
              <BlurReveal
                delay={introDelay + 0.3}
                className="flex flex-wrap items-center gap-2 font-mono text-[length:var(--text-label)] text-foreground/85"
              >
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md"
                  >
                    <span aria-hidden="true" className="size-1 rounded-full bg-accent shadow-[0_0_6px_var(--accent)]" />
                    <span className="whitespace-nowrap uppercase">{tag}</span>
                  </span>
                ))}
              </BlurReveal>
            )}
            <BlurReveal
              delay={introDelay + 0.4}
              className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center"
            >
              {secondaryButton && (
                <a href={secondaryButton.href} className="btn-secondary w-full px-6 sm:w-auto">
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
