import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Activity, Clock, GitBranch, Landmark, Layers, ShieldCheck, ArrowUpRight, type LucideIcon } from "lucide-react";
import BlurReveal from "@/components/kit/BlurReveal";
import DepthTiltCard from "@/components/library/effects/DepthTiltCard";
import Media from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const pad = (n: number) => String(n).padStart(2, "0");

export type ServiceIconName = "layers" | "landmark" | "activity" | "fractal" | "clock" | "shield";

const ICONS: Record<ServiceIconName, LucideIcon> = {
  layers: Layers,
  landmark: Landmark,
  activity: Activity,
  fractal: GitBranch,
  clock: Clock,
  shield: ShieldCheck,
};

type Service = {
  title: string;
  description?: string;
  valueLabel?: string;
  icon?: ServiceIconName;
  imageSrc?: string;
  imageAlt?: string;
  href?: string;
  linkText?: string;
};

type ServicesTiltCardsProps = {
  tag?: string;
  title?: string;
  description?: string;
  items?: Service[];
  linkText?: string;
  ariaLabel?: string;
  className?: string;
};

const ServicesTiltCards = ({
  tag = "Our Methodology",
  title = "Institutional Pillars",
  description,
  items = [],
  linkText = "Explore curriculum",
  ariaLabel,
  className,
}: ServicesTiltCardsProps) => {
  const withImages = items.some((item) => item.imageSrc);

  return (
    <section aria-label={ariaLabel ?? title} className={cn("relative py-[var(--section-space)] text-foreground", className)}>
      <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.5rem,3vw,3rem)]">
        <div className="kit-card relative flex flex-col gap-4 overflow-hidden p-[1.375rem] lg:flex-row lg:items-end lg:justify-between lg:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,var(--accent),var(--accent-secondary)_50%,transparent)] opacity-75" />
          <div className="flex flex-col gap-4">
            {tag && (
              <BlurReveal as="p" className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
                {tag}
              </BlurReveal>
            )}
            <BlurReveal as="h2" words={title} delay={0.05} className="max-w-[20ch] text-balance text-[length:var(--text-h1)] font-light" />
          </div>
          {description && (
            <BlurReveal as="p" delay={0.15} className="max-w-[28rem] text-balance text-[length:var(--text-body)] leading-[1.55] text-muted-foreground lg:text-right">
              {description}
            </BlurReveal>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => {
            const Icon = item.icon ? ICONS[item.icon] : null;
            return (
              <DepthTiltCard key={item.title} maxTilt={5} className="h-full">
                <BlurReveal
                  as="article"
                  delay={(index % 3) * 0.08}
                  className="kit-card kit-card-hover group relative flex h-full flex-col gap-5 overflow-hidden p-[1.375rem] lg:p-8"
                >
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-100",
                      index % 2 === 0
                        ? "bg-[linear-gradient(90deg,transparent,var(--accent),transparent)]"
                        : "bg-[linear-gradient(90deg,transparent,var(--accent-secondary),transparent)]",
                    )}
                  />
                  <div className="flex items-center justify-between gap-4">
                    <p aria-hidden="true" className="whitespace-nowrap font-mono text-[length:var(--text-label)] text-muted-foreground">{`[ ${pad(index + 1)} ]`}</p>
                    {Icon && (
                      <div className={cn(
                        "flex size-9 items-center justify-center border border-border bg-[color-mix(in_srgb,var(--background)_70%,transparent)] transition-colors duration-300",
                        index % 2 === 0
                          ? "text-accent group-hover:border-[color-mix(in_srgb,var(--accent)_60%,var(--border))]"
                          : "text-accent-secondary group-hover:border-[color-mix(in_srgb,var(--accent-secondary)_60%,var(--border))]",
                      )}>
                        <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  {withImages && item.imageSrc && (
                    <div className="relative isolate aspect-[16/10] w-full overflow-hidden border border-border bg-[radial-gradient(120%_90%_at_70%_20%,color-mix(in_srgb,var(--accent)_60%,var(--foreground)),color-mix(in_srgb,var(--accent-secondary)_38%,var(--deep))_52%,var(--deep))]">
                      <Media
                        src={item.imageSrc}
                        alt={item.imageAlt ?? item.title}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 size-full scale-[1.04] object-cover mix-blend-multiply brightness-95 contrast-[1.28] grayscale transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.09]"
                      />
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,color-mix(in_srgb,var(--background)_72%,transparent)_100%)]" />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col gap-3">
                    <h3 className="text-balance text-[length:var(--text-h3)] font-light [overflow-wrap:anywhere]">{item.title}</h3>
                    {item.description && (
                      <p className="text-balance text-[length:var(--text-body)] leading-[1.5] text-muted-foreground">{item.description}</p>
                    )}
                    {item.valueLabel && (
                      <p className="mt-auto border-l border-[color-mix(in_srgb,var(--accent)_65%,transparent)] pl-3 pt-0.5 font-mono text-[length:var(--text-label)] leading-[1.45] text-foreground/90">
                        {item.valueLabel}
                      </p>
                    )}
                  </div>

                  {item.href && (
                    <a
                      href={item.href}
                      className="btn-link mt-1 flex w-full items-center justify-between border-t border-border pt-4 text-[length:var(--text-small)] text-muted-foreground hover:text-foreground"
                    >
                      <span>{item.linkText ?? linkText}</span>
                      <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                    </a>
                  )}
                </BlurReveal>
              </DepthTiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesTiltCards;
