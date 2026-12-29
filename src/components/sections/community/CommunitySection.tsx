import { Hash, Lock, MessageSquare, ShieldCheck, Sparkles, Users } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import DepthTiltCard from "@/components/library/effects/DepthTiltCard";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type CommunityChannel = {
  name: string;
  tier: "Standard" | "Elite";
  note: string;
  locked?: boolean;
};

type CommunitySectionProps = {
  tag?: string;
  title?: string;
  description?: string;
  joinHref?: string;
  joinText?: string;
  secondaryHref?: string;
  secondaryText?: string;
  ariaLabel?: string;
  className?: string;
};

const CHANNELS: CommunityChannel[] = [
  { name: "announcements", tier: "Standard", note: "Weekly educational notices & curriculum updates" },
  { name: "market-structure", tier: "Standard", note: "Core structure study & charting Q&A" },
  { name: "beginner-roadmap", tier: "Standard", note: "Guided onboarding for foundational members" },
  { name: "ict-breakdowns", tier: "Elite", note: "Order flow, displacement & fractal discussions", locked: true },
  { name: "private-support", tier: "Elite", note: "Focused peer & educator clarification threads", locked: true },
];

const HIGHLIGHTS = [
  {
    icon: MessageSquare,
    title: "Structured Channel Design",
    description: "Cleanly segmented rooms keep announcements, fundamentals, and advanced model study free from noise.",
  },
  {
    icon: Users,
    title: "Tiered Member Support",
    description: "Standard opens community channels and Elite unlocks private support.",
  },
  {
    icon: ShieldCheck,
    title: "Simple Whop Access Flow",
    description: "Roles sync automatically when you enroll with your individual email through Whop — no API keys required.",
  },
];

const CommunitySection = ({
  tag = "Discord Community",
  title = "Learn Inside the KAIROS Discord",
  description = "Education extends beyond recorded modules. Connect inside a focused, role-gated Discord environment organized around deliberate market study, weekly announcements, and structured member support.",
  joinHref = "https://discord.gg/rvduA74mp",
  joinText = "Join KAIROS Community",
  secondaryHref = "#pricing",
  secondaryText = "Compare Membership Access",
  ariaLabel,
  className,
}: CommunitySectionProps) => {
  const isExternalJoin = /^https?:\/\//.test(joinHref);
  return (
  <section aria-label={ariaLabel ?? title} className={cn("relative py-[var(--section-space)] text-foreground", className)}>
    <SectionCandleBackdrop variant="dual" />
    <div className="kit-card relative z-10 mx-auto grid w-[var(--container)] grid-cols-1 gap-8 overflow-hidden p-[1.5rem] lg:grid-cols-12 lg:gap-10 lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_28%,var(--accent)_52%,var(--accent-secondary)_76%,transparent)] opacity-95" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full bg-[color-mix(in_srgb,var(--accent-secondary)_20%,transparent)] blur-[110px]" />

      <div className="flex flex-col gap-6 lg:col-span-7">
        <div className="flex flex-col gap-4">
          {tag && (
            <BlurReveal as="p" className="glass-pill inline-flex w-fit px-3.5 py-1.5 font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
              {tag}
            </BlurReveal>
          )}
          <BlurReveal as="h2" words={title} delay={0.05} className="max-w-[18ch] text-balance text-[length:var(--text-h1)] font-light" />
          {description && (
            <BlurReveal as="p" delay={0.12} className="max-w-[36rem] text-balance text-[length:var(--text-body)] leading-[1.58] text-muted-foreground">
              {description}
            </BlurReveal>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <BlurReveal
                key={item.title}
                delay={0.15 + idx * 0.06}
                className="h-full"
              >
                <div className="glass-subcard glass-subcard-hover flex h-full flex-col gap-3 rounded-[1.25rem] p-4">
                  <span className="glass-orb flex size-9 items-center justify-center text-accent">
                    <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <h3 className="text-[length:var(--text-body)] font-medium leading-[1.3]">{item.title}</h3>
                  <p className="text-[length:var(--text-small)] leading-[1.45] text-muted-foreground">{item.description}</p>
                </div>
              </BlurReveal>
            );
          })}
        </div>

        <BlurReveal delay={0.25} className="flex flex-col gap-2.5 pt-2 sm:flex-row">
          <a
            href={joinHref}
            target={isExternalJoin ? "_blank" : undefined}
            rel={isExternalJoin ? "noopener noreferrer" : undefined}
            className="btn-gradient inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-7 text-[length:var(--text-small)] font-medium"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0 fill-current">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
            </svg>
            <span>{joinText}</span>
          </a>
          <a href={secondaryHref} className="btn-secondary min-h-12 px-6 text-[length:var(--text-small)]">
            {secondaryText}
          </a>
        </BlurReveal>
      </div>

      <DepthTiltCard maxTilt={3.5} className="h-full lg:col-span-5">
        <BlurReveal
          delay={0.18}
          className="glass-subcard flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-[radial-gradient(120%_70%_at_14%_0%,rgba(255,255,255,0.22),transparent_55%),linear-gradient(155deg,rgba(255,255,255,0.14),rgba(8,15,34,0.30)_52%,color-mix(in_srgb,var(--accent-secondary)_26%,transparent))]"
        >
          <div className="flex items-center justify-between border-b border-white/15 bg-white/[0.07] px-5 py-3.5 shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
              <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[0.06em] text-foreground">
                KAIROS Server Preview
              </p>
            </div>
            <span className="glass-pill inline-flex items-center gap-1 px-2.5 py-0.5 font-mono text-[length:var(--text-label)] text-muted-foreground">
              <Sparkles className="size-3 text-accent-secondary" aria-hidden="true" />
              Role-Gated
            </span>
          </div>

          <ul className="flex flex-col divide-y divide-white/[0.08]">
            {CHANNELS.map((channel) => (
              <li key={channel.name} className="flex items-start justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.045]">
                <div className="flex min-w-0 items-start gap-2.5">
                  {channel.locked ? (
                    <Lock className="mt-0.5 size-3.5 shrink-0 text-accent-secondary" aria-hidden="true" />
                  ) : (
                    <Hash className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="font-mono text-[length:var(--text-small)] text-foreground">{channel.name}</p>
                    <p className="mt-0.5 text-[length:var(--text-label)] text-muted-foreground">{channel.note}</p>
                  </div>
                </div>
                <span
                  className={cn(
                    "glass-pill shrink-0 whitespace-nowrap px-2.5 py-0.5 font-mono text-[length:var(--text-label)] uppercase",
                    channel.tier === "Elite" ? "text-accent" : "text-muted-foreground",
                  )}
                >
                  {channel.tier}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-auto border-t border-white/10 bg-white/[0.025] px-5 py-3.5">
            <p className="font-mono text-[length:var(--text-label)] text-muted-foreground">
              Representative channel structure. Access unlocks immediately after Whop verification.
            </p>
          </div>
        </BlurReveal>
      </DepthTiltCard>
    </div>
  </section>
  );
};

export default CommunitySection;
