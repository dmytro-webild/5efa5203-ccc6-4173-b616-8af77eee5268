import { useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Check, Sparkles } from "lucide-react";
import BlurReveal from "@/components/kit/BlurReveal";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const pad = (n: number) => String(n).padStart(2, "0");

export type Tier = {
  title: string;
  price?: string;
  period?: string;
  billingCycle?: "monthly" | "quarterly";
  billingNote?: string;
  monthlyEquivalent?: string;
  description?: string;
  features?: string[];
  badge?: string;
  highlighted?: boolean;
  button?: { text: string; href: string };
};

type DiscordCta = {
  label?: string;
  description?: string;
  buttonText: string;
  href: string;
};

type PricingGlassTiersProps = {
  tag?: string;
  title?: string;
  description?: string;
  items?: Tier[];
  discord?: DiscordCta;
  ariaLabel?: string;
  className?: string;
};

const FILTERS = [
  { id: "all", label: "All Tiers" },
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Quarterly" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

const PricingGlassTiers = ({
  tag = "Membership Plans",
  title = "Select Your Tier",
  description,
  items = [],
  discord,
  ariaLabel,
  className,
}: PricingGlassTiersProps) => {
  const [filter, setFilter] = useState<FilterId>("all");

  const visibleItems = items.filter((item) => {
    if (filter === "all") return true;
    return item.billingCycle === filter;
  });

  return (
    <section
      data-drift="galaxy"
      aria-label={ariaLabel ?? title}
      className={cn("relative py-[var(--section-space)] text-foreground", className)}
    >
      <div className="kit-card relative mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.75rem,3vw,3rem)] overflow-hidden p-[1.375rem] lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--accent)_35%,var(--accent-secondary)_65%,transparent)] opacity-85"
        />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4">
            {tag && (
              <BlurReveal as="p" className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
                {tag}
              </BlurReveal>
            )}
            <BlurReveal as="h2" words={title} delay={0.05} className="max-w-[20ch] text-balance text-[length:var(--text-h1)] font-light" />
            {description && (
              <BlurReveal as="p" delay={0.12} className="max-w-[36rem] text-balance text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
                {description}
              </BlurReveal>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter membership billing cycle"
            className="inline-flex w-fit shrink-0 border border-border bg-[color-mix(in_srgb,var(--background)_80%,transparent)] p-1"
          >
            {FILTERS.map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(opt.id)}
                  className={cn(
                    "cursor-pointer whitespace-nowrap px-3.5 py-2 font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] transition-colors duration-300",
                    active
                      ? "bg-[linear-gradient(90deg,color-mix(in_srgb,var(--accent)_68%,var(--background)),color-mix(in_srgb,var(--accent-secondary)_68%,var(--background)))] text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border border-border bg-[color-mix(in_srgb,var(--background)_65%,transparent)] p-4 sm:grid-cols-2 lg:flex lg:items-center lg:justify-between lg:px-6 lg:py-4">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
            <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-muted-foreground">
              Monthly Billing: <span className="text-foreground">Standard — $199 charged every month</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent-secondary" />
            <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-muted-foreground">
              Quarterly Billing: <span className="text-foreground">Elite $799 / Premium $999 every 3 months</span>
            </p>
          </div>
        </div>

        <div className={cn(
          "grid grid-cols-1 gap-3",
          visibleItems.length === 1
            ? "mx-auto w-full max-w-[30rem]"
            : visibleItems.length === 2
              ? "md:grid-cols-2"
              : "md:grid-cols-2 lg:grid-cols-3",
        )}>
          {visibleItems.map((item, index) => (
            <BlurReveal
              key={item.title}
              as="article"
              delay={(index % 3) * 0.08}
              className={cn(
                "flex h-full flex-col gap-6 p-[1.375rem] lg:p-8",
                item.highlighted
                  ? "kit-premium-card"
                  : "border border-border bg-[color-mix(in_srgb,var(--background)_65%,transparent)] transition-colors duration-300 hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))]",
                visibleItems.length === 3 && index === 2 && "md:col-span-2 lg:col-span-1",
              )}
            >
              {item.highlighted && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[linear-gradient(90deg,var(--accent),var(--accent-secondary))]"
                />
              )}

              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="min-w-0 text-[length:var(--text-h3)] font-light [overflow-wrap:anywhere]">
                      {item.title}
                    </h3>
                    {item.badge && (
                      <span className={cn(
                        "inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em]",
                        item.highlighted
                          ? "bg-[linear-gradient(90deg,color-mix(in_srgb,var(--accent)_68%,var(--background)),color-mix(in_srgb,var(--accent-secondary)_68%,var(--background)))] text-foreground"
                          : "border border-border text-accent",
                      )}>
                        {item.highlighted && <Sparkles className="size-3" aria-hidden="true" />}
                        {item.badge}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-balance text-[length:var(--text-small)] leading-[1.5] text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                </div>
                <p className="shrink-0 whitespace-nowrap font-mono text-[length:var(--text-label)] text-muted-foreground">
                  {`[ ${pad(index + 1)} ]`}
                </p>
              </div>

              {item.price && (
                <div className={cn(
                  "flex flex-col gap-1.5 border-l-2 pl-4",
                  item.highlighted ? "border-accent" : "border-border",
                )}>
                  <div className="flex items-baseline gap-2">
                    <p className="whitespace-nowrap text-[length:var(--text-h2)] font-light leading-[1] tracking-[-0.035em] tabular-nums">
                      {item.price}
                    </p>
                    {item.period && (
                      <p className="whitespace-nowrap font-mono text-[length:var(--text-small)] uppercase text-muted-foreground">
                        {item.period}
                      </p>
                    )}
                  </div>
                  {item.billingNote && (
                    <p className="font-mono text-[length:var(--text-label)] text-foreground/90">
                      {item.billingNote}
                    </p>
                  )}
                  {item.monthlyEquivalent && (
                    <p className="text-[length:var(--text-small)] text-muted-foreground">
                      {item.monthlyEquivalent}
                    </p>
                  )}
                </div>
              )}

              {item.features && item.features.length > 0 && (
                <ul className="flex flex-col border-t border-border">
                  {item.features.map((feature) => (
                    <li
                      key={`${item.title}-${feature}`}
                      className="flex items-start gap-3 border-b border-border/80 py-3 text-[length:var(--text-small)] leading-[1.45]"
                    >
                      <Check
                        className={cn(
                          "mt-[0.18em] size-4 shrink-0",
                          item.highlighted ? "text-accent-secondary" : "text-accent",
                        )}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <p className="min-w-0">{feature}</p>
                    </li>
                  ))}
                </ul>
              )}

              {item.button && (
                <a
                  href={item.button.href}
                  className={cn(
                    "mt-auto flex min-h-12 w-full items-center justify-center gap-2 px-6 font-medium transition-all duration-300",
                    item.highlighted ? "btn-gradient" : "btn-primary",
                  )}
                >
                  {item.button.text}
                </a>
              )}
            </BlurReveal>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[length:var(--text-small)] text-muted-foreground">
            Want a side-by-side breakdown of every curriculum module and Discord benefit?
          </p>
          <a href="#comparison" className="btn-link w-fit font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-accent">
            Compare all tiers
          </a>
        </div>

        {discord && (
          <BlurReveal
            delay={0.2}
            className="relative flex flex-col items-start justify-between gap-5 overflow-hidden border border-[color-mix(in_srgb,var(--accent)_40%,var(--border))] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--accent)_10%,transparent),color-mix(in_srgb,var(--accent-secondary)_10%,transparent))] p-[1.375rem] lg:flex-row lg:items-center lg:p-8"
          >
            <div className="flex flex-col gap-2">
              {discord.label && (
                <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
                  {discord.label}
                </p>
              )}
              {discord.description && (
                <p className="max-w-[40rem] text-balance text-[length:var(--text-body)] leading-[1.5] text-foreground">
                  {discord.description}
                </p>
              )}
            </div>
            <a href={discord.href} className="btn-secondary w-full shrink-0 justify-center lg:w-auto">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0 fill-current">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
              </svg>
              <p className="btn-label">{discord.buttonText}</p>
            </a>
          </BlurReveal>
        )}
      </div>
    </section>
  );
};

export default PricingGlassTiers;
