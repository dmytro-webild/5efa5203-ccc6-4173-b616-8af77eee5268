import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Activity, Brain, Clock, GitBranch, Landmark, Layers, ShieldCheck, ArrowUpRight, type LucideIcon } from "lucide-react";
import BlurReveal from "@/components/kit/BlurReveal";
import DepthTiltCard from "@/components/library/effects/DepthTiltCard";
import Media from "@/components/kit/Media";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const pad = (n: number) => String(n).padStart(2, "0");

export type ServiceIconName = "layers" | "landmark" | "activity" | "fractal" | "clock" | "shield" | "brain";

const ICONS: Record<ServiceIconName, LucideIcon> = {
  layers: Layers,
  landmark: Landmark,
  activity: Activity,
  fractal: GitBranch,
  clock: Clock,
  shield: ShieldCheck,
  brain: Brain,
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
      <SectionCandleBackdrop variant="beams" />
      <div className="relative z-10 mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.5rem,3vw,3rem)]">
        <div className="kit-card relative flex flex-col gap-4 overflow-hidden p-[1.5rem] lg:flex-row lg:items-end lg:justify-between lg:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_25%,var(--accent)_52%,var(--accent-secondary)_78%,transparent)] opacity-95" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] blur-[88px]" />
          <div className="flex flex-col gap-4">
            {tag && (
              <BlurReveal as="p" className="glass-pill inline-flex w-fit px-3.5 py-1.5 font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => {
            const Icon = item.icon ? ICONS[item.icon] : null;
            const isLast = index === items.length - 1;
            const spanMd = isLast && items.length % 2 === 1;
            const spanLg = isLast && items.length % 3 === 1;
            return (
              <DepthTiltCard
                key={item.title}
                maxTilt={spanLg ? 2.5 : 5}
                className={cn(
                  "h-full w-full min-w-0",
                  spanMd && "md:col-span-2",
                  spanLg ? "lg:col-span-3" : "lg:col-span-1",
                )}
              >
                <BlurReveal
                  as="article"
                  blur={false}
                  delay={(index % 3) * 0.08}
                  className={cn(
                    "kit-card kit-card-hover group relative flex h-full flex-col gap-5 overflow-hidden p-[1.5rem] lg:p-8",
                    (spanMd || spanLg) && "md:gap-6 lg:gap-8",
                  )}
                >
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-x-8 top-0 h-px opacity-30 transition-opacity duration-300 group-hover:opacity-100",
                      index % 2 === 0
                        ? "bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.7),var(--accent),transparent)]"
                        : "bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.7),var(--accent-secondary),transparent)]",
                    )}
                  />
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute -right-16 -top-16 size-44 rounded-full opacity-0 blur-[70px] transition-opacity duration-500 group-hover:opacity-100",
                      index % 2 === 0
                        ? "bg-[color-mix(in_srgb,var(--accent)_24%,transparent)]"
                        : "bg-[color-mix(in_srgb,var(--accent-secondary)_24%,transparent)]",
                    )}
                  />
                  <div className="flex items-center justify-between gap-4">
                    <p aria-hidden="true" className="glass-pill whitespace-nowrap px-3 py-1 font-mono text-[length:var(--text-label)] text-muted-foreground">{`[ ${pad(index + 1)} ]`}</p>
                    {Icon && (
                      <div className={cn(
                        "glass-orb flex size-10 items-center justify-center transition-all duration-300 group-hover:scale-105",
                        index % 2 === 0
                          ? "text-accent group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_0_20px_-4px_var(--accent)]"
                          : "text-accent-secondary group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_0_20px_-4px_var(--accent-secondary)]",
                      )}>
                        <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div
                    className={cn(
                      "flex flex-1 flex-col gap-5",
                      spanMd && "md:grid md:grid-cols-12 md:items-stretch md:gap-6",
                      spanLg && "lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-8",
                    )}
                  >
                    {withImages && item.imageSrc && (
                      <div
                        className={cn(
                          "relative isolate aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-image)] bg-[radial-gradient(120%_90%_at_70%_20%,color-mix(in_srgb,var(--accent)_60%,var(--foreground)),color-mix(in_srgb,var(--accent-secondary)_38%,var(--deep))_52%,var(--deep))] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16),0_12px_28px_-14px_rgba(0,2,10,0.75)]",
                          spanMd && "md:col-span-5 md:h-full md:aspect-auto md:min-h-[13rem]",
                          spanLg && "lg:col-span-5 lg:h-full lg:aspect-auto lg:min-h-[15rem]",
                        )}
                      >
                        <Media
                          src={item.imageSrc}
                          alt={item.imageAlt ?? item.title}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 size-full scale-[1.04] object-cover mix-blend-multiply brightness-95 contrast-[1.28] grayscale transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.09]"
                        />
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.20)_0%,transparent_42%,color-mix(in_srgb,var(--accent)_16%,transparent)_100%)]" />
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_42%,color-mix(in_srgb,var(--background)_72%,transparent)_100%)]" />
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.34),inset_0_-1px_0_rgba(139,92,246,0.25)]" />
                      </div>
                    )}

                    <div
                      className={cn(
                        "flex flex-1 flex-col gap-3",
                        spanMd && "md:col-span-7 md:justify-center",
                        spanLg && "lg:col-span-7 lg:justify-center",
                      )}
                    >
                      <h3 className="text-balance text-[length:var(--text-h3)] font-light [overflow-wrap:anywhere]">{item.title}</h3>
                      {item.description && (
                        <p className="text-balance text-[length:var(--text-body)] leading-[1.5] text-muted-foreground">{item.description}</p>
                      )}
                      {item.valueLabel && (
                        <p className={cn(
                          "rounded-xl bg-[linear-gradient(145deg,rgba(255,255,255,0.11),rgba(175,215,255,0.04)_52%,rgba(6,12,28,0.26))] px-3.5 py-2.5 font-mono text-[length:var(--text-label)] leading-[1.45] text-foreground/92 backdrop-blur-lg shadow-[inset_0_1.25px_0_rgba(255,255,255,0.34),inset_2px_0_0_color-mix(in_srgb,var(--accent)_88%,transparent),inset_0_-1px_0_rgba(139,92,246,0.22)]",
                          !(spanMd || spanLg) && "mt-auto",
                        )}>
                          {item.valueLabel}
                        </p>
                      )}
                      {item.href && (spanMd || spanLg) && (
                        <a
                          href={item.href}
                          className="btn-link mt-auto flex w-full items-center justify-between border-t border-white/10 pt-4 text-[length:var(--text-small)] text-muted-foreground hover:text-foreground"
                        >
                          <span>{item.linkText ?? linkText}</span>
                          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  {item.href && !(spanMd || spanLg) && (
                    <a
                      href={item.href}
                      className="btn-link mt-1 flex w-full items-center justify-between border-t border-white/10 pt-4 text-[length:var(--text-small)] text-muted-foreground hover:text-foreground"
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
