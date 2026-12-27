import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type StatementStarPassageProps = {
  label?: string;
  title?: string;
  ariaLabel?: string;
  className?: string;
};

const StatementStarPassage = ({ label = "In transit", title = "Between one shape and the next, everything is in motion", ariaLabel, className }: StatementStarPassageProps) => (
  <section data-drift="stars" aria-label={ariaLabel ?? title} className={cn("relative flex min-h-[72svh] items-end py-[var(--section-space)]", className)}>
    <div className="kit-card relative mx-auto flex w-[var(--container)] flex-col gap-5 overflow-hidden p-[1.375rem] lg:flex-row lg:items-end lg:justify-between lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--accent)_30%,var(--accent-secondary)_70%,transparent)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-[color-mix(in_srgb,var(--accent-secondary)_14%,transparent)] blur-[80px]" />
      {label && (
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-secondary shadow-[0_0_8px_var(--accent-secondary)]" />
          <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">{label}</p>
        </div>
      )}
      <BlurReveal as="h2" delay={0.1} className="max-w-[20ch] text-balance text-[length:var(--text-h2)] font-light lg:text-right">
        {title}
      </BlurReveal>
    </div>
  </section>
);

export default StatementStarPassage;
