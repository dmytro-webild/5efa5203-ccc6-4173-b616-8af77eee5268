import { ArrowRight } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const pad = (n: number) => String(n).padStart(2, "0");

export type PathwayStage = {
  title: string;
  phase?: string;
  description: string;
  outcome?: string;
};

type LearningPathwayProps = {
  tag?: string;
  title?: string;
  description?: string;
  stages?: PathwayStage[];
  ariaLabel?: string;
  className?: string;
};

const DEFAULT_STAGES: PathwayStage[] = [
  {
    title: "Foundation",
    phase: "Stage 01",
    description: "Core market terminology, chart literacy, order types, and disciplined risk-management habits from day one.",
    outcome: "Clear execution basics",
  },
  {
    title: "Market Understanding",
    phase: "Stage 02",
    description: "Multi-timeframe market structure, liquidity pools, session profiles, and clean price-delivery interpretation.",
    outcome: "Structured directional bias",
  },
  {
    title: "Advanced Methodology",
    phase: "Stage 03",
    description: "Institutional trading concepts (ICT), displacement, fair value gaps, and repeatable fractal alignment.",
    outcome: "Institutional narrative fluency",
  },
  {
    title: "Strategy Development",
    phase: "Stage 04",
    description: "Rule-based setup construction, backtesting protocols, structured journaling, and invalidation discipline.",
    outcome: "Documented trading playbook",
  },
  {
    title: "Continued Education",
    phase: "Stage 05",
    description: "Ongoing session timing breakdowns, weekly educational briefings, evolving case studies, and Discord refinement.",
    outcome: "Sustained analytical sharpness",
  },
];

const LearningPathway = ({
  tag = "Learning Pathway",
  title = "Five Stages to Structured Mastery",
  description = "Progress deliberately from market fundamentals through institutional frameworks and continuous refinement.",
  stages = DEFAULT_STAGES,
  ariaLabel,
  className,
}: LearningPathwayProps) => (
  <section aria-label={ariaLabel ?? title} className={cn("relative py-[var(--section-space)] text-foreground", className)}>
    <SectionCandleBackdrop variant="staircase" />
    <div className="kit-card relative z-10 mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.75rem,3vw,3.25rem)] overflow-hidden p-[1.5rem] lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_25%,var(--accent)_52%,var(--accent-secondary)_78%,transparent)] opacity-95" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-0 size-80 rounded-full bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] blur-[96px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-0 size-72 rounded-full bg-[color-mix(in_srgb,var(--accent-secondary)_14%,transparent)] blur-[96px]" />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-4">
          {tag && (
            <BlurReveal as="p" className="glass-pill inline-flex w-fit px-3.5 py-1.5 font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
              {tag}
            </BlurReveal>
          )}
          <BlurReveal as="h2" words={title} delay={0.05} className="max-w-[20ch] text-balance text-[length:var(--text-h1)] font-light" />
        </div>
        {description && (
          <BlurReveal as="p" delay={0.12} className="max-w-[28rem] text-balance text-[length:var(--text-body)] leading-[1.55] text-muted-foreground lg:text-right">
            {description}
          </BlurReveal>
        )}
      </div>

      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-4 right-4 top-[1.85rem] hidden h-px bg-[linear-gradient(90deg,var(--accent),var(--accent-secondary),color-mix(in_srgb,var(--accent)_65%,var(--accent-secondary)))] opacity-55 lg:block"
        />

        <ol className="relative grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-5 lg:gap-3">
          {stages.map((stage, index) => {
            const isLast = index === stages.length - 1;
            const nodeGradient =
              index < 2
                ? "text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_0_18px_-4px_color-mix(in_srgb,var(--accent)_65%,transparent)]"
                : index < 4
                  ? "text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_0_18px_-4px_color-mix(in_srgb,var(--accent-secondary)_55%,transparent)]"
                  : "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_45%,transparent),color-mix(in_srgb,var(--accent-secondary)_50%,transparent))] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_0_22px_-2px_var(--accent-secondary)]";
            return (
              <BlurReveal
                key={stage.title}
                as="li"
                delay={index * 0.08}
                className="h-full"
              >
                <div className="glass-subcard glass-subcard-hover group relative flex h-full flex-col gap-4 overflow-hidden p-5 lg:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className={cn("glass-orb relative z-10 flex size-9 items-center justify-center font-mono text-[length:var(--text-label)] tabular-nums", nodeGradient)}>
                    {pad(index + 1)}
                  </div>
                  {!isLast ? (
                    <ArrowRight className="hidden size-3.5 text-muted-foreground/65 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-accent lg:block" aria-hidden="true" />
                  ) : (
                    <span className="rounded-full bg-[color-mix(in_srgb,var(--accent-secondary)_18%,transparent)] px-2.5 py-0.5 font-mono text-[length:var(--text-label)] uppercase tracking-[0.06em] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.24)]">
                      Ongoing
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  {stage.phase && (
                    <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                      {stage.phase}
                    </p>
                  )}
                  <h3 className="text-balance text-[length:var(--text-h3)] font-light leading-[1.15] [overflow-wrap:anywhere]">
                    {stage.title}
                  </h3>
                  <p className="text-balance text-[length:var(--text-small)] leading-[1.55] text-muted-foreground">
                    {stage.description}
                  </p>
                </div>

                {stage.outcome && (
                  <p className="mt-auto border-t border-white/10 pt-3 font-mono text-[length:var(--text-label)] text-foreground/90">
                    {stage.outcome}
                  </p>
                )}
                </div>
              </BlurReveal>
            );
          })}
        </ol>
      </div>
    </div>
  </section>
);

export default LearningPathway;
