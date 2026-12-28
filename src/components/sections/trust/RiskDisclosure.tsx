import { AlertTriangle, BookOpenCheck, Scale } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type RiskDisclosureProps = {
  tag?: string;
  title?: string;
  ariaLabel?: string;
  className?: string;
};

const PILLARS = [
  {
    icon: AlertTriangle,
    title: "Substantial Financial Risk",
    body: "Trading foreign exchange, futures, equities, options, or digital assets carries substantial risk of loss and is not suitable for every individual. Leverage and market volatility can result in losses exceeding initial expectations.",
  },
  {
    icon: BookOpenCheck,
    title: "Educational Purpose Only",
    body: "All curriculum modules, chart breakdowns, session analyses, PDFs, and Discord discussions provided by KAIROS Trading Academy are strictly for educational and informational purposes and do not constitute personalized financial, investment, legal, or tax advice.",
  },
  {
    icon: Scale,
    title: "No Profit Guarantees",
    body: "Profits are never guaranteed. Past chart examples, educational frameworks, hypothetical scenarios, or historical commentary do not predict or guarantee future performance. Every trading decision remains your sole responsibility.",
  },
];

const RiskDisclosure = ({
  tag = "Trust & Compliance",
  title = "Risk Disclosure",
  ariaLabel,
  className,
}: RiskDisclosureProps) => (
  <section aria-label={ariaLabel ?? title} className={cn("relative py-[clamp(3rem,5vw,5rem)] text-foreground", className)}>
    <SectionCandleBackdrop variant="horizon" />
    <div className="kit-card relative z-10 mx-auto flex w-[var(--container)] flex-col gap-6 overflow-hidden p-[1.5rem] lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_28%,var(--accent-secondary)_54%,var(--accent)_78%,transparent)] opacity-95" />

      <div className="flex flex-col gap-3">
        <BlurReveal as="p" className="glass-pill inline-flex w-fit px-3.5 py-1.5 font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent-secondary">
          {tag}
        </BlurReveal>
        <BlurReveal as="h2" className="text-[length:var(--text-h2)] font-light">
          {title}
        </BlurReveal>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <BlurReveal
              key={item.title}
              delay={idx * 0.06}
              className="glass-subcard flex flex-col gap-3.5 rounded-[1.25rem] p-5"
            >
              <div className="flex items-center gap-3">
                <span className="glass-orb flex size-9 shrink-0 items-center justify-center text-accent">
                  <Icon className="size-4" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <h3 className="text-[length:var(--text-body)] font-medium">{item.title}</h3>
              </div>
              <p className="text-[length:var(--text-small)] leading-[1.55] text-muted-foreground">
                {item.body}
              </p>
            </BlurReveal>
          );
        })}
      </div>

      <p className="border-t border-white/10 pt-4 font-mono text-[length:var(--text-label)] leading-[1.55] text-muted-foreground">
        Before engaging in live market trading, carefully consider your financial objectives, level of experience, and risk tolerance. Never risk capital you cannot afford to lose, and consult a licensed financial professional where appropriate.
      </p>
    </div>
  </section>
);

export default RiskDisclosure;
