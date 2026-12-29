import { Clock, FileText, Layers, LineChart, PlayCircle } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import DepthTiltCard from "@/components/library/effects/DepthTiltCard";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type LibraryCategory =
  | "Video Lessons"
  | "Chart Breakdowns"
  | "Educational PDFs"
  | "Market Structure"
  | "Session Analysis";

type EducationalLibraryProps = {
  tag?: string;
  title?: string;
  description?: string;
  ariaLabel?: string;
  className?: string;
};

const TIER_SUMMARIES = [
  {
    tier: "Standard",
    price: "$150/month",
    summary:
      "Covers the Beginner Trading Curriculum, Market Structure Fundamentals, Liquidity Concepts, Price Action Education, Risk Management Fundamentals, the Beginner Learning Roadmap, weekly educational announcements, and community Discord access.",
    accent: "text-accent",
  },
  {
    tier: "Elite",
    price: "$400/quarter",
    summary:
      "Includes everything in Standard and adds Advanced ICT Methodology, the Fractal Trading Model, Advanced Liquidity Concepts, Trading Setup Breakdown Education, Advanced Educational Resources, Structured Skill Development, and private Discord support.",
    accent: "text-accent-secondary",
  },
];

const CATEGORIES: { name: LibraryCategory; icon: typeof PlayCircle; accent: string; note: string }[] = [
  {
    name: "Video Lessons",
    icon: PlayCircle,
    accent: "text-accent",
    note: "Category organized for recorded lesson material as academy uploads are published.",
  },
  {
    name: "Chart Breakdowns",
    icon: LineChart,
    accent: "text-accent-secondary",
    note: "Category organized for annotated chart walkthroughs tied to the curriculum framework.",
  },
  {
    name: "Educational PDFs",
    icon: FileText,
    accent: "text-accent",
    note: "Category organized for written reference documents and study sheets as they are released.",
  },
  {
    name: "Market Structure",
    icon: Layers,
    accent: "text-accent-secondary",
    note: "Core curriculum area covering swing points, structural shifts, and timeframe alignment.",
  },
  {
    name: "Session Analysis",
    icon: Clock,
    accent: "text-accent",
    note: "Curriculum area focused on how trading sessions frame liquidity and price delivery.",
  },
];

const EducationalLibrary = ({
  tag = "Educational Library",
  title = "What Standard and Elite Unlock",
  description = "A clear overview of how curriculum access is organized between Standard and Elite across five study categories. Individual lessons, videos, and PDFs are shared inside the member area only as they are published.",
  ariaLabel,
  className,
}: EducationalLibraryProps) => (
  <section aria-label={ariaLabel ?? title} className={cn("relative py-[var(--section-space)] text-foreground", className)}>
    <SectionCandleBackdrop variant="pulse" />
    <div className="kit-card relative z-10 mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.5rem,3vw,2.75rem)] overflow-hidden p-[1.5rem] lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_28%,var(--accent-secondary)_52%,var(--accent)_76%,transparent)] opacity-95" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] blur-[96px]" />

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
          <BlurReveal as="p" delay={0.12} className="max-w-[32rem] text-balance text-[length:var(--text-body)] leading-[1.55] text-muted-foreground lg:text-right">
            {description}
          </BlurReveal>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {TIER_SUMMARIES.map((item, idx) => (
          <DepthTiltCard key={item.tier} maxTilt={3.5} className="h-full w-full min-w-0">
            <BlurReveal delay={idx * 0.08} className="h-full">
              <article className="glass-subcard glass-subcard-hover flex h-full flex-col gap-4 rounded-[1.375rem] p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[length:var(--text-h3)] font-light">{item.tier}</h3>
                  <span className={cn("glass-pill whitespace-nowrap px-3 py-1 font-mono text-[length:var(--text-label)] tabular-nums", item.accent)}>
                    {item.price}
                  </span>
                </div>
                <p className="text-balance text-[length:var(--text-small)] leading-[1.6] text-muted-foreground">
                  {item.summary}
                </p>
              </article>
            </BlurReveal>
          </DepthTiltCard>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {CATEGORIES.map((category, index) => {
          const Icon = category.icon;
          return (
            <DepthTiltCard key={category.name} maxTilt={4} className="h-full w-full min-w-0">
              <BlurReveal delay={(index % 5) * 0.05} className="h-full">
                <article className="glass-subcard glass-subcard-hover flex h-full flex-col gap-4 rounded-[1.375rem] p-5">
                  <div className={cn("glass-orb flex size-10 items-center justify-center", category.accent)}>
                    <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-balance text-[length:var(--text-body)] font-medium leading-[1.3]">
                      {category.name}
                    </h3>
                    <p className="text-balance text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
                      {category.note}
                    </p>
                  </div>
                </article>
              </BlurReveal>
            </DepthTiltCard>
          );
        })}
      </div>
    </div>
  </section>
);

export default EducationalLibrary;
