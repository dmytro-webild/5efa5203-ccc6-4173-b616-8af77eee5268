import { AlertTriangle, BookOpenCheck, Scale } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";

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
    <div className="kit-card relative mx-auto flex w-[var(--container)] flex-col gap-6 overflow-hidden border-[color-mix(in_srgb,var(--accent-secondary)_30%,var(--border))] p-[1.375rem] lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,var(--accent-secondary),var(--accent),transparent)] opacity-70" />

      <div className="flex flex-col gap-2">
        <BlurReveal as="p" className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent-secondary">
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
              className="flex flex-col gap-3 border border-border bg-[color-mix(in_srgb,var(--background)_75%,transparent)] p-5"
            >
              <div className="flex items-center gap-2.5">
                <Icon className="size-4 shrink-0 text-accent" strokeWidth={1.7} aria-hidden="true" />
                <h3 className="text-[length:var(--text-body)] font-medium">{item.title}</h3>
              </div>
              <p className="text-[length:var(--text-small)] leading-[1.55] text-muted-foreground">
                {item.body}
              </p>
            </BlurReveal>
          );
        })}
      </div>

      <p className="border-t border-border pt-4 font-mono text-[length:var(--text-label)] leading-[1.55] text-muted-foreground">
        Before engaging in live market trading, carefully consider your financial objectives, level of experience, and risk tolerance. Never risk capital you cannot afford to lose, and consult a licensed financial professional where appropriate.
      </p>
    </div>
  </section>
);

export default RiskDisclosure;
