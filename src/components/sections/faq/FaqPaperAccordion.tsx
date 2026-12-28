import { useId, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type Item = { title: string; description: string };

type FaqPaperAccordionProps = {
  title?: string;
  items?: Item[];
  ariaLabel?: string;
  className?: string;
};

const DEFAULT_ITEMS: Item[] = [
  { title: "What exactly is this?", description: "A particle layer for websites. One cloud of points takes a new shape for each section and answers the pointer as people move across it." },
  { title: "Does it run on older phones?", description: "Yes. Phones draw fewer particles at a lower pixel ratio, and the scene pauses when the tab is hidden." },
  { title: "Is it accessible?", description: "All the content is ordinary text. With reduced motion turned on, the shapes still change but nothing drifts or swirls." },
  { title: "Can it take my own shape?", description: "Any 3D model in the library can become the cloud: the page samples points across its surface when it loads." },
];

const STAR = "M11 2v18M2 11h18M4.6 4.6l12.8 12.8M17.4 4.6 4.6 17.4";

const FaqPaperAccordion = ({ title = "Questions people ask", items = DEFAULT_ITEMS, ariaLabel, className }: FaqPaperAccordionProps) => {
  const [open, setOpen] = useState(0);
  const id = useId();

  return (
    <section aria-label={ariaLabel ?? title} className={cn("relative py-[var(--section-space)]", className)}>
      <SectionCandleBackdrop variant="horizon" />
      <div className="kit-card relative z-10 mx-auto flex w-[var(--container)] flex-col items-center overflow-hidden p-[1.5rem] lg:p-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_30%,var(--accent)_52%,var(--accent-secondary)_75%,transparent)] opacity-95" />
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 -top-24 h-56 w-[28rem] -translate-x-1/2 rounded-full bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] blur-[96px]" />
        <div className="glass-orb mb-5 flex size-10 items-center justify-center text-accent">
          <svg viewBox="0 0 22 22" aria-hidden="true" className="size-4">
            <path d={STAR} stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </div>
        <BlurReveal as="h2" className="max-w-[18ch] text-balance text-center text-[length:var(--text-h2)] font-light">
          {title}
        </BlurReveal>
        <ul className="mt-[clamp(1.75rem,3vw,3rem)] flex w-full max-w-[48rem] flex-col gap-3">
          {items.map((item, i) => {
            const expanded = open === i;
            return (
              <li
                key={item.title}
                className={cn(
                  "glass-subcard overflow-hidden rounded-2xl transition-all duration-300",
                  expanded && "bg-[radial-gradient(120%_75%_at_14%_0%,rgba(255,255,255,0.24),transparent_54%),linear-gradient(145deg,rgba(255,255,255,0.16),color-mix(in_srgb,var(--accent)_18%,transparent)_48%,rgba(8,14,32,0.28))] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.56),inset_0_-1.25px_0_rgba(139,92,246,0.38),0_16px_42px_-16px_rgba(0,2,12,0.82),0_0_32px_-10px_color-mix(in_srgb,var(--accent)_56%,transparent)]",
                )}
              >
                <button
                  type="button"
                  id={`${id}-q${i}`}
                  aria-expanded={expanded}
                  aria-controls={`${id}-a${i}`}
                  onClick={() => setOpen(expanded ? -1 : i)}
                  className="flex w-full cursor-pointer items-center justify-between gap-5 px-5 py-4 text-left text-[length:var(--text-label)] uppercase tracking-[0.03em] transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground sm:px-6 sm:py-5"
                >
                  <p className="text-balance">{item.title}</p>
                  <div aria-hidden="true" className="glass-orb relative flex size-7 flex-none items-center justify-center text-accent">
                    <div className="absolute h-px w-3 bg-current" />
                    <div className={cn("absolute h-px w-3 bg-current transition-transform duration-[400ms] ease-[var(--ease-out)]", expanded ? "rotate-0" : "rotate-90")} />
                  </div>
                </button>
                <div
                  id={`${id}-a${i}`}
                  role="region"
                  aria-labelledby={`${id}-q${i}`}
                  className={cn("grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out)]", expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
                >
                  <p className={cn("max-w-[44rem] overflow-hidden px-5 text-[length:var(--text-small)] leading-[1.6] text-muted-foreground sm:px-6", expanded && "pb-5")}>{item.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default FaqPaperAccordion;
