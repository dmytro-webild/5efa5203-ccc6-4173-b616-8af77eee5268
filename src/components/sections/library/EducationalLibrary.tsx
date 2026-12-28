import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BookOpen, Clock, FileText, Layers, LineChart, PlayCircle, X } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type LibraryCategory =
  | "Video Lessons"
  | "Chart Breakdowns"
  | "Educational PDFs"
  | "Market Structure"
  | "Session Analysis";

export type LibraryItem = {
  id: string;
  category: LibraryCategory;
  title: string;
  summary: string;
  tier: "Standard" | "Elite" | "Premium";
  format: string;
  topics: string[];
  previewNote: string;
};

type EducationalLibraryProps = {
  tag?: string;
  title?: string;
  description?: string;
  items?: LibraryItem[];
  ariaLabel?: string;
  className?: string;
};

const CATEGORIES: ("All" | LibraryCategory)[] = [
  "All",
  "Video Lessons",
  "Chart Breakdowns",
  "Educational PDFs",
  "Market Structure",
  "Session Analysis",
];

const CATEGORY_META: Record<LibraryCategory, { icon: typeof PlayCircle; accent: string }> = {
  "Video Lessons": { icon: PlayCircle, accent: "text-accent" },
  "Chart Breakdowns": { icon: LineChart, accent: "text-accent-secondary" },
  "Educational PDFs": { icon: FileText, accent: "text-accent" },
  "Market Structure": { icon: Layers, accent: "text-accent-secondary" },
  "Session Analysis": { icon: Clock, accent: "text-accent" },
};

const DEFAULT_ITEMS: LibraryItem[] = [
  {
    id: "vid-liquidity",
    category: "Video Lessons",
    title: "Institutional Liquidity & Displacement",
    summary: "Recorded lesson slot introducing how buy-side and sell-side liquidity pools frame market narrative.",
    tier: "Premium",
    format: "Recorded Video Placeholder",
    topics: ["Liquidity sweep mechanics", "Displacement validation", "Higher-timeframe framing"],
    previewNote: "Sample curriculum placeholder. Full recorded video lessons unlock inside your member dashboard.",
  },
  {
    id: "chart-ny",
    category: "Chart Breakdowns",
    title: "NY Session Structure Case Study",
    summary: "Annotated chart review placeholder walking through pre-session range mapping and post-open execution logic.",
    tier: "Elite",
    format: "Annotated Chart Placeholder",
    topics: ["Pre-market bias checklist", "Sweep and shift confirmation", "Invalidation placement"],
    previewNote: "Sample curriculum placeholder. Full annotated chart breakdowns are published for enrolled members.",
  },
  {
    id: "pdf-risk",
    category: "Educational PDFs",
    title: "Risk Sizing & Capital Preservation Guide",
    summary: "Downloadable workbook placeholder covering fixed-percentage sizing, drawdown limits, and R-multiple tracking.",
    tier: "Standard",
    format: "Downloadable PDF Placeholder",
    topics: ["Position sizing tables", "Daily drawdown rules", "Trade journal template"],
    previewNote: "Sample curriculum placeholder. Downloadable guides and worksheets are delivered inside the academy.",
  },
  {
    id: "ms-atlas",
    category: "Market Structure",
    title: "BOS vs. CHoCH Visual Atlas",
    summary: "Reference example set distinguishing continuation breaks from true structural shifts across timeframes.",
    tier: "Standard",
    format: "Visual Reference Placeholder",
    topics: ["External vs. internal swings", "Protected highs and lows", "Multi-timeframe alignment"],
    previewNote: "Sample curriculum placeholder. Visual structure examples expand inside the core curriculum.",
  },
  {
    id: "sess-london",
    category: "Session Analysis",
    title: "Asian Range to London Expansion",
    summary: "Timing breakdown placeholder analyzing session liquidity builds, manipulation windows, and expansion phases.",
    tier: "Premium",
    format: "Session Guide Placeholder",
    topics: ["Asian session range bounds", "London killzone timing", "New York continuation vs. reversal"],
    previewNote: "Sample curriculum placeholder. Complete session timing breakdowns are included in Premium.",
  },
  {
    id: "vid-fractal",
    category: "Video Lessons",
    title: "Fractal Alignment Blueprint",
    summary: "Recorded walkthrough placeholder demonstrating how identical structural patterns nest across nested timeframes.",
    tier: "Elite",
    format: "Recorded Video Placeholder",
    topics: ["Top-down fractal mapping", "Entry model symmetry", "Noise filtering rules"],
    previewNote: "Sample curriculum placeholder. Full lesson video becomes available upon member enrollment.",
  },
];

const EducationalLibrary = ({
  tag = "Educational Library",
  title = "Curriculum Resources & Previews",
  description = "A preview of the structured library categories inside KAIROS — organized for deliberate study across video, annotated charts, PDFs, and session briefings.",
  items = DEFAULT_ITEMS,
  ariaLabel,
  className,
}: EducationalLibraryProps) => {
  const [activeCategory, setActiveCategory] = useState<"All" | LibraryCategory>("All");
  const [selected, setSelected] = useState<LibraryItem | null>(null);
  const reduce = useReducedMotion();

  const filtered = activeCategory === "All" ? items : items.filter((item) => item.category === activeCategory);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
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
            <BlurReveal as="p" delay={0.12} className="max-w-[30rem] text-balance text-[length:var(--text-body)] leading-[1.55] text-muted-foreground lg:text-right">
              {description}
            </BlurReveal>
          )}
        </div>

        <div role="tablist" aria-label="Filter library resources" className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  "cursor-pointer whitespace-nowrap rounded-full px-4 py-2 font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] transition-all duration-300",
                  active
                    ? "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_82%,white_15%),color-mix(in_srgb,var(--accent-secondary)_82%,white_10%))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_8px_22px_-8px_var(--accent)]"
                    : "glass-pill text-muted-foreground hover:text-foreground",
                )}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, index) => {
            const meta = CATEGORY_META[item.category];
            const Icon = meta.icon;
            return (
              <BlurReveal
                key={item.id}
                delay={(index % 3) * 0.06}
                className="h-full"
              >
                <article className="glass-subcard glass-subcard-hover group flex h-full flex-col gap-5 overflow-hidden rounded-[1.375rem] p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={cn("glass-orb flex size-10 items-center justify-center", meta.accent)}>
                      <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                    </div>
                    <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-muted-foreground">
                      {item.category}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "glass-pill whitespace-nowrap px-2.5 py-0.5 font-mono text-[length:var(--text-label)] uppercase",
                      item.tier === "Premium"
                        ? "text-accent-secondary"
                        : item.tier === "Elite"
                          ? "text-accent"
                          : "text-muted-foreground",
                    )}
                  >
                    {item.tier}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-2.5">
                  <h3 className="text-balance text-[length:var(--text-h3)] font-light leading-[1.18]">
                    {item.title}
                  </h3>
                  <p className="text-balance text-[length:var(--text-small)] leading-[1.55] text-muted-foreground">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                  <p className="font-mono text-[length:var(--text-label)] text-muted-foreground">
                    {item.format}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="btn-link shrink-0 cursor-pointer font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-foreground hover:text-accent"
                  >
                    Preview
                  </button>
                </div>
                </article>
              </BlurReveal>
            );
          })}
        </div>

        <p className="flex items-center gap-2.5 border-t border-white/10 pt-5 font-mono text-[length:var(--text-label)] text-muted-foreground">
          <BookOpen className="size-4 shrink-0 text-accent" aria-hidden="true" />
          <span>Library entries above represent sample module placeholders ready to be populated with your final academy uploads.</span>
        </p>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="library-preview-title"
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-deep/52 p-4 backdrop-blur-2xl saturate-150"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="kit-premium-card relative my-auto w-full max-w-[34rem] overflow-hidden rounded-[1.75rem]"
            >
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setSelected(null)}
                className="glass-orb absolute right-5 top-5 z-10 flex size-9 cursor-pointer items-center justify-center text-foreground transition-all hover:scale-105 hover:text-accent"
              >
                <X className="size-4" aria-hidden="true" />
              </button>

              <div className="flex max-h-[90svh] flex-col gap-6 overflow-y-auto p-6 sm:p-8">
                <div className="flex flex-col gap-2 pr-10">
                  <p className="glass-pill inline-flex w-fit px-3 py-1 font-mono text-[length:var(--text-label)] uppercase tracking-[0.06em] text-accent">
                    {selected.category} · {selected.tier} Tier
                  </p>
                  <h3 id="library-preview-title" className="text-[length:var(--text-h3)] font-light leading-[1.15]">
                    {selected.title}
                  </h3>
                  <p className="text-[length:var(--text-small)] leading-[1.55] text-muted-foreground">
                    {selected.summary}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 border-y border-white/10 py-5">
                  <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[0.06em] text-muted-foreground">
                    Module Syllabus Outline
                  </p>
                  <ul className="flex flex-col gap-2">
                    {selected.topics.map((topic) => (
                      <li key={topic} className="flex items-center gap-2.5 text-[length:var(--text-small)] text-foreground">
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="font-mono text-[length:var(--text-label)] leading-[1.5] text-muted-foreground">
                  {selected.previewNote}
                </p>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <a href="#pricing" onClick={() => setSelected(null)} className="btn-gradient flex min-h-11 flex-1 items-center justify-center rounded-full px-5 text-[length:var(--text-small)] font-medium">
                    View Membership Plans
                  </a>
                  <button type="button" onClick={() => setSelected(null)} className="btn-secondary min-h-11 px-5 text-[length:var(--text-small)]">
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default EducationalLibrary;
