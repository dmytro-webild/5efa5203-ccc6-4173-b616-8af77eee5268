import { Fragment } from "react";
import { Check, Minus } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type CellValue = boolean | string;

type ComparisonRow = {
  feature: string;
  standard: CellValue;
  elite: CellValue;
  premium: CellValue;
};

type ComparisonGroup = {
  category: string;
  rows: ComparisonRow[];
};

type ComparisonTableProps = {
  tag?: string;
  title?: string;
  description?: string;
  groups?: ComparisonGroup[];
  checkoutHref?: string;
  ariaLabel?: string;
  className?: string;
};

const DEFAULT_GROUPS: ComparisonGroup[] = [
  {
    category: "Core Curriculum",
    rows: [
      { feature: "Beginner Trading Curriculum", standard: true, elite: true, premium: true },
      { feature: "Market Structure Fundamentals", standard: true, elite: true, premium: true },
      { feature: "Liquidity Concepts", standard: true, elite: true, premium: true },
      { feature: "Price Action Education", standard: true, elite: true, premium: true },
      { feature: "Risk Management Fundamentals", standard: true, elite: true, premium: true },
      { feature: "Beginner Learning Roadmap", standard: true, elite: true, premium: true },
    ],
  },
  {
    category: "Advanced Methodology",
    rows: [
      { feature: "Advanced ICT Methodology", standard: false, elite: true, premium: true },
      { feature: "Fractal Trading Model", standard: false, elite: true, premium: true },
      { feature: "Advanced Liquidity Concepts", standard: false, elite: true, premium: true },
      { feature: "Trading Setup Breakdown Education", standard: false, elite: true, premium: true },
      { feature: "Structured Skill Development", standard: false, elite: true, premium: true },
    ],
  },
  {
    category: "Flagship Library & Resources",
    rows: [
      { feature: "Advanced Educational Resources", standard: false, elite: true, premium: true },
      { feature: "Advanced Trading Education Library", standard: false, elite: false, premium: true },
      { feature: "Trading Session Timing Breakdowns", standard: false, elite: false, premium: true },
      { feature: "Recorded Video Lessons", standard: false, elite: false, premium: true },
      { feature: "Downloadable Educational Resources", standard: false, elite: false, premium: true },
      { feature: "Advanced Strategy Breakdown Education", standard: false, elite: false, premium: true },
      { feature: "Comprehensive Trading Development Roadmap", standard: false, elite: false, premium: true },
    ],
  },
  {
    category: "Community & Support",
    rows: [
      { feature: "Weekly Educational Announcements", standard: true, elite: true, premium: true },
      { feature: "Community Discord Access", standard: true, elite: true, premium: true },
      { feature: "Private Discord Support", standard: false, elite: true, premium: true },
      { feature: "Priority Premium Discord Access", standard: false, elite: false, premium: true },
    ],
  },
  {
    category: "Billing Overview",
    rows: [
      { feature: "Billing Cycle", standard: "Monthly", elite: "Quarterly", premium: "Quarterly" },
      { feature: "Total Charge per Cycle", standard: "$80 / mo", elite: "$400 / qtr", premium: "$1,000 / qtr" },
    ],
  },
];

function Cell({ value, highlight }: { value: CellValue; highlight?: boolean }) {
  if (typeof value === "string") {
    return (
      <span className={cn("font-mono text-[length:var(--text-label)] tabular-nums", highlight ? "text-foreground" : "text-muted-foreground")}>
        {value}
      </span>
    );
  }
  if (value) {
    return (
      <span
        className={cn(
          "glass-orb inline-flex size-6 items-center justify-center rounded-full",
          highlight
            ? "bg-[color-mix(in_srgb,var(--accent-secondary)_32%,transparent)] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_14px_-4px_var(--accent-secondary)]"
            : "bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.34)]",
        )}
      >
        <Check className="size-3.5" strokeWidth={2.2} aria-label="Included" />
      </span>
    );
  }
  return <Minus className="mx-auto size-4 text-muted-foreground/40" aria-label="Not included" />;
}

const ComparisonTable = ({
  tag = "Tier Comparison",
  title = "Compare Memberships Side by Side",
  description = "Review every curriculum pillar, resource tier, and Discord access level across Standard, Elite, and Premium.",
  groups = DEFAULT_GROUPS,
  checkoutHref = "https://whop.com/checkout/kairos",
  ariaLabel,
  className,
}: ComparisonTableProps) => (
  <section aria-label={ariaLabel ?? title} className={cn("relative py-[var(--section-space)] text-foreground", className)}>
    <SectionCandleBackdrop variant="wave" />
    <div className="kit-card relative z-10 mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.5rem,3vw,2.75rem)] overflow-hidden p-[1.5rem] lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_30%,var(--accent)_52%,var(--accent-secondary)_75%,transparent)] opacity-95" />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-4">
          {tag && (
            <BlurReveal as="p" className="glass-pill inline-flex w-fit px-3.5 py-1.5 font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
              {tag}
            </BlurReveal>
          )}
          <BlurReveal as="h2" words={title} delay={0.05} className="max-w-[20ch] text-balance text-[length:var(--text-h1)] font-light" />
        </div>
        {description && (
          <BlurReveal as="p" delay={0.12} className="max-w-[28rem] text-balance text-[length:var(--text-body)] leading-[1.55] text-muted-foreground lg:text-right">
            {description}
          </BlurReveal>
        )}
      </div>

      <div className="glass-subcard overflow-hidden rounded-[1.375rem]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/15 bg-white/[0.06]">
              <th scope="col" className="w-[40%] p-5 font-mono text-[length:var(--text-label)] font-normal uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                Included Feature
              </th>
              <th scope="col" className="w-[20%] p-5 text-center align-bottom">
                <p className="text-[length:var(--text-h3)] font-light">Standard</p>
                <p className="mt-1 font-mono text-[length:var(--text-label)] text-muted-foreground tabular-nums">$80/month</p>
              </th>
              <th scope="col" className="w-[20%] p-5 text-center align-bottom">
                <p className="text-[length:var(--text-h3)] font-light">Elite</p>
                <p className="mt-1 font-mono text-[length:var(--text-label)] text-muted-foreground tabular-nums">$400/quarter</p>
              </th>
              <th scope="col" className="relative w-[20%] border-x border-white/22 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(255,255,255,0.22),transparent_60%),linear-gradient(180deg,color-mix(in_srgb,var(--accent)_34%,transparent),color-mix(in_srgb,var(--accent-secondary)_22%,transparent))] p-5 text-center align-bottom">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-[linear-gradient(90deg,var(--accent),rgba(255,255,255,0.95),var(--accent-secondary))]" />
                <p className="glass-pill mb-1.5 inline-flex px-2.5 py-0.5 font-mono text-[length:var(--text-label)] uppercase tracking-[0.06em] text-white">Flagship</p>
                <p className="text-[length:var(--text-h3)] font-light">Premium</p>
                <p className="mt-1 font-mono text-[length:var(--text-label)] text-foreground tabular-nums">$1,000/quarter</p>
              </th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <Fragment key={group.category}>
                <tr className="border-b border-white/[0.08] bg-white/[0.035]">
                  <th
                    colSpan={4}
                    scope="colgroup"
                    className="px-5 py-3 font-mono text-[length:var(--text-label)] font-medium uppercase tracking-[0.06em] text-accent"
                  >
                    {group.category}
                  </th>
                </tr>
                {group.rows.map((row) => (
                  <tr
                    key={`${group.category}-${row.feature}`}
                    className="border-b border-white/[0.06] transition-colors hover:bg-white/[0.04]"
                  >
                    <th scope="row" className="px-5 py-3.5 text-[length:var(--text-small)] font-normal text-foreground">
                      {row.feature}
                    </th>
                    <td className="px-5 py-3.5 text-center">
                      <Cell value={row.standard} />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <Cell value={row.elite} />
                    </td>
                    <td className="border-x border-white/10 bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] px-5 py-3.5 text-center">
                      <Cell value={row.premium} highlight />
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-white/[0.03]">
              <td className="p-5 font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-muted-foreground">
                Managed securely via Whop
              </td>
              <td className="p-4 text-center">
                <a href={checkoutHref} className="btn-secondary min-h-10 w-full px-4 text-[length:var(--text-small)]">
                  Standard
                </a>
              </td>
              <td className="p-4 text-center">
                <a href={checkoutHref} className="btn-secondary min-h-10 w-full px-4 text-[length:var(--text-small)]">
                  Elite
                </a>
              </td>
              <td className="border-x border-white/10 bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] p-4 text-center">
                <a href={checkoutHref} className="btn-gradient inline-flex min-h-10 w-full items-center justify-center rounded-full px-4 text-[length:var(--text-small)] font-medium">
                  Premium
                </a>
              </td>
            </tr>
          </tfoot>
        </table>
        </div>
      </div>
    </div>
  </section>
);

export default ComparisonTable;
