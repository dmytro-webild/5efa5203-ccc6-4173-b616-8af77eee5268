import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type StatementStarPassageProps = {
  label?: string;
  title?: string;
  ariaLabel?: string;
  className?: string;
};

const StatementStarPassage = ({ label = "In transit", title = "Between one shape and the next, everything is in motion", ariaLabel, className }: StatementStarPassageProps) => (
  <section data-drift="stars" aria-label={ariaLabel ?? title} className={cn("relative flex min-h-[72svh] items-end py-[var(--section-space)]", className)}>
    <SectionCandleBackdrop variant="spotlight" />
    <div className="kit-card relative z-10 mx-auto flex w-[var(--container)] flex-col gap-6 overflow-hidden p-[1.5rem] lg:flex-row lg:items-end lg:justify-between lg:p-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_30%,color-mix(in_srgb,var(--accent)_88%,white)_55%,var(--accent-secondary)_75%,transparent)] opacity-95" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-[color-mix(in_srgb,var(--accent-secondary)_22%,transparent)] blur-[88px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-0 size-64 rounded-full bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] blur-[80px]" />
      {label && (
        <div className="glass-pill inline-flex w-fit items-center gap-2.5 px-4 py-2">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-secondary shadow-[0_0_10px_var(--accent-secondary)]" />
          <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-foreground/90">{label}</p>
        </div>
      )}
      <BlurReveal as="h2" delay={0.1} className="max-w-[20ch] text-balance text-[length:var(--text-h2)] font-light lg:text-right">
        {title}
      </BlurReveal>
    </div>
  </section>
);

export default StatementStarPassage;
