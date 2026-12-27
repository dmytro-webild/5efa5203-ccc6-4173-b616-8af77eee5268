import { ArrowRight } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";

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
    <div className="kit-card relative mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.75rem,3vw,3.25rem)] overflow-hidden p-[1.375rem] lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,var(--accent),var(--accent-secondary)_55%,transparent)] opacity-80" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-0 size-72 rounded-full bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] blur-[90px]" />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-4">
          {tag && (
            <BlurReveal as="p" className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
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
          className="pointer-events-none absolute left-0 right-0 top-[1.65rem] hidden h-px bg-[linear-gradient(90deg,var(--accent),var(--accent-secondary),color-mix(in_srgb,var(--accent)_65%,var(--accent-secondary)))] opacity-45 lg:block"
        />

        <ol className="relative grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5 lg:gap-2.5">
          {stages.map((stage, index) => {
            const isLast = index === stages.length - 1;
            const nodeGradient =
              index < 2
                ? "border-accent/60 bg-accent/15 text-accent"
                : index < 4
                  ? "border-[color-mix(in_srgb,var(--accent)_40%,var(--accent-secondary)_60%)] bg-[color-mix(in_srgb,var(--accent-secondary)_14%,transparent)] text-foreground"
                  : "border-accent-secondary/70 bg-accent-secondary/20 text-foreground shadow-[0_0_16px_-2px_var(--accent-secondary)]";
            return (
              <BlurReveal
                key={stage.title}
                as="li"
                delay={index * 0.08}
                className="group relative flex h-full flex-col gap-4 border border-border bg-[color-mix(in_srgb,var(--background)_72%,transparent)] p-5 transition-colors duration-300 hover:border-[color-mix(in_srgb,var(--accent)_50%,var(--border))] lg:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={cn("relative z-10 flex size-8 items-center justify-center border font-mono text-[length:var(--text-label)] tabular-nums", nodeGradient)}>
                    {pad(index + 1)}
                  </div>
                  {!isLast ? (
                    <ArrowRight className="hidden size-3.5 text-muted-foreground/60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-accent lg:block" aria-hidden="true" />
                  ) : (
                    <span className="font-mono text-[length:var(--text-label)] uppercase tracking-[0.06em] text-accent-secondary">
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
                  <p className="mt-auto border-t border-border pt-3 font-mono text-[length:var(--text-label)] text-foreground/90">
                    {stage.outcome}
                  </p>
                )}
              </BlurReveal>
            );
          })}
        </ol>
      </div>
    </div>
  </section>
);

export default LearningPathway;
