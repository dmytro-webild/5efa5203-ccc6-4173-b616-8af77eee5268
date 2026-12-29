type FooterDriftProps = {
  brand?: string;
  logoSrc?: string;
  note?: string;
  disclaimer?: string;
  columns?: { title: string; links: { text: string; href: string }[] }[];
  copyright?: string;
  className?: string;
};

export default function FooterDrift({
  brand = "Drift",
  logoSrc,
  note = "A particle layer that reads your visitors and answers in motion.",
  disclaimer,
  columns = [
    { title: "Engine", links: [{ text: "Overview", href: "#" }, { text: "Shapes", href: "#" }, { text: "Pointer field", href: "#" }, { text: "Performance", href: "#" }] },
    { title: "Studio", links: [{ text: "Work", href: "#" }, { text: "Team", href: "#" }, { text: "Journal", href: "#" }] },
    { title: "Connect", links: [{ text: "Instagram", href: "#" }, { text: "LinkedIn", href: "#" }, { text: "Dribbble", href: "#" }] },
  ],
  copyright = "© 2026 Drift Studio",
  className,
}: FooterDriftProps) {
  return (
    <footer aria-label="Footer" className={`relative pb-[var(--gutter)] ${className ?? ""}`}>
      <div className="kit-card relative mx-auto grid w-[var(--container)] grid-cols-2 gap-8 overflow-hidden p-[1.5rem] lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_30%,var(--accent)_52%,var(--accent-secondary)_76%,transparent)] opacity-95" />
        <div className="col-span-2 grid content-start gap-[1.125rem] lg:col-span-1">
          <a href="#home" className="flex items-center gap-2.5 text-[length:var(--text-body)]">
            {logoSrc ? (
              <img src={logoSrc} alt={brand} loading="lazy" decoding="async" className="h-[2rem] w-auto max-w-[14rem] object-contain" />
            ) : (
              <>
                <span className="glass-orb flex size-8 items-center justify-center text-accent">
                  <svg viewBox="0 0 18 18" aria-hidden="true" className="size-[16px]">
                    <g fill="currentColor">
                      <circle cx="9" cy="2.2" r="1.3" />
                      <circle cx="15.8" cy="9" r="1.3" />
                      <circle cx="9" cy="15.8" r="1.3" />
                      <circle cx="2.2" cy="9" r="1.3" />
                      <circle cx="9" cy="9" r="1.6" />
                    </g>
                  </svg>
                </span>
                <p className="font-medium tracking-[-0.01em]">{brand}</p>
              </>
            )}
          </a>
          {note && <p className="max-w-[21rem] text-balance text-[length:var(--text-label)] uppercase leading-[1.45] tracking-[0.02em] text-muted-foreground">{note}</p>}
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="mb-[1.125rem] font-mono text-[length:var(--text-label)] font-normal uppercase leading-[1.35] tracking-[0.06em] text-accent">{col.title}</h3>
            <ul className="grid gap-2.5 text-[length:var(--text-small)] text-muted-foreground">
              {col.links.map((link) => {
                const isExternal = /^https?:\/\//.test(link.href);
                return (
                  <li key={link.text}>
                    <a
                      href={link.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="transition-colors duration-300 hover:text-foreground"
                    >
                      {link.text}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {(disclaimer || copyright) && (
          <div className="col-span-2 flex flex-col gap-3 border-t border-white/10 pt-6 lg:col-span-4">
            {disclaimer && (
              <p className="max-w-[60rem] text-[length:var(--text-label)] leading-[1.5] text-muted-foreground/85">
                {disclaimer}
              </p>
            )}
            {copyright && (
              <p className="font-mono text-[length:var(--text-label)] text-muted-foreground">
                {copyright}
              </p>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
