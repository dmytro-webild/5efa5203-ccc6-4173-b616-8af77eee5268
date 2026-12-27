import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const pad = (n: number) => String(n).padStart(2, "0");

type Tier = {
  title: string;
  price?: string;
  period?: string;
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

const PricingGlassTiers = ({
  tag = "Pricing",
  title = "Plans that grow with your data",
  description,
  items = [
    { title: "Starter", price: "$900", period: "per month", description: "One model on one data source.", features: ["One forecast model", "Daily refresh", "Email support"], button: { text: "Start now", href: "#" } },
    { title: "Team", price: "$2,800", period: "per month", description: "Models across your whole stack.", features: ["Up to five models", "Hourly refresh", "Plain-words search"], button: { text: "Start now", href: "#" } },
    { title: "Enterprise", price: "Custom", period: "per year", description: "Private deployment and a team on call.", features: ["Unlimited models", "Runs in your cloud", "Named engineer"], button: { text: "Talk to us", href: "#" } },
  ],
  discord,
  ariaLabel,
  className,
}: PricingGlassTiersProps) => (
  <section data-drift="galaxy" aria-label={ariaLabel ?? title} className={cn("relative py-[var(--section-space)] text-foreground", className)}>
    <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.5rem,3vw,3rem)] border border-border bg-[color-mix(in_srgb,var(--background)_85%,transparent)] p-[1.375rem] backdrop-blur-[14px] lg:p-8">
      <div className="flex flex-col gap-4">
        {tag && (
          <BlurReveal as="p" className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
            {tag}
          </BlurReveal>
        )}
        <BlurReveal as="h2" words={title} delay={0.05} className="max-w-[20ch] text-balance text-[length:var(--text-h1)] font-light" />
        {description && (
          <BlurReveal as="p" delay={0.15} className="max-w-[30rem] text-balance text-[length:var(--text-body)] leading-[1.45] text-muted-foreground">
            {description}
          </BlurReveal>
        )}
      </div>
      <div className="grid grid-cols-1 gap-1.5 md:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
        {items.map((item, index) => (
          <BlurReveal
            key={item.title}
            as="article"
            delay={(index % 4) * 0.1}
            className={cn(
              "flex h-full flex-col gap-6 border p-[1.375rem] lg:p-8",
              item.highlighted
                ? "border-[color-mix(in_srgb,var(--accent)_60%,var(--border))] bg-[color-mix(in_srgb,var(--accent)_6%,transparent)]"
                : "border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)]",
              items.length === 3 && index === 2 && "md:col-span-2 lg:col-span-1",
            )}
          >
            <div className="flex items-baseline justify-between gap-4">
              <div className="flex min-w-0 flex-wrap items-baseline gap-2.5">
                <h3 className="min-w-0 text-[length:var(--text-h3)] font-light [overflow-wrap:anywhere]">{item.title}</h3>
                {item.badge && (
                  <p className="whitespace-nowrap font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
                    {item.badge}
                  </p>
                )}
              </div>
              <p className="shrink-0 whitespace-nowrap font-mono text-[length:var(--text-label)] text-muted-foreground">{`[ ${pad(index + 1)} ]`}</p>
            </div>
            {item.price && (
              <div className="flex flex-col gap-1.5 border-l border-muted-foreground pl-3.5">
                <p className="whitespace-nowrap text-[length:var(--text-h2)] font-light leading-[1] tracking-[-0.035em] tabular-nums">{item.price}</p>
                {item.period && <p className="whitespace-nowrap text-[length:var(--text-small)] text-muted-foreground">{item.period}</p>}
              </div>
            )}
            {item.description && <p className="text-balance text-[length:var(--text-body)] leading-[1.45] text-muted-foreground">{item.description}</p>}
            {item.features && item.features.length > 0 && (
              <ul className="flex flex-col border-t border-border">
                {item.features.map((feature) => (
                  <li key={`${item.title}-${feature}`} className="flex items-start gap-3 border-b border-border py-3 text-[length:var(--text-small)] leading-[1.45]">
                    <svg viewBox="0 0 22 22" aria-hidden="true" className="mt-[0.2em] size-3 shrink-0">
                      <path d="M11 2v18M2 11h18M4.6 4.6l12.8 12.8M17.4 4.6 4.6 17.4" stroke="currentColor" strokeWidth="1.4" fill="none" />
                    </svg>
                    <p className="min-w-0">{feature}</p>
                  </li>
                ))}
              </ul>
            )}
            {item.button && (
              <a href={item.button.href} className="btn-primary mt-auto w-full justify-center">
                {item.button.text}
              </a>
            )}
          </BlurReveal>
        ))}
      </div>
      {discord && (
        <BlurReveal
          delay={0.25}
          className="flex flex-col items-start justify-between gap-5 border border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] p-[1.375rem] lg:flex-row lg:items-center lg:p-8"
        >
          <div className="flex flex-col gap-2">
            {discord.label && (
              <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                {discord.label}
              </p>
            )}
            {discord.description && (
              <p className="max-w-[38rem] text-balance text-[length:var(--text-body)] leading-[1.45] text-foreground">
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

export default PricingGlassTiers;
