"use client";

import { useRef, useState } from "react";
import useMenuDialog from "@/components/kit/useMenuDialog";

type NavbarDriftProps = {
  brand?: string;
  logoSrc?: string;
  navItems?: { name: string; href: string }[];
  primaryButton?: { text: string; href: string };
  className?: string;
};

export default function NavbarDrift({
  brand = "Drift",
  logoSrc,
  navItems = [
    { name: "Home", href: "#home" },
    { name: "Engine", href: "#engine" },
    { name: "Work", href: "#work" },
    { name: "About", href: "#about" },
  ],
  primaryButton = { text: "Contact", href: "#contact" },
  className,
}: NavbarDriftProps) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  useMenuDialog(open, panelRef, () => setOpen(false));

  return (
    <header className={`fixed left-1/2 top-4 z-50 w-[min(70rem,100%-2*var(--gutter))] -translate-x-1/2 ${className ?? ""}`}>
      <div
        ref={panelRef}
        className={`glass-nav text-foreground transition-[border-radius] duration-300 ${open ? "rounded-[1.75rem]" : "rounded-full"}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_28%,color-mix(in_srgb,var(--accent)_80%,white)_50%,rgba(255,255,255,0.78)_72%,transparent)] opacity-95"
        />
        <div className="flex h-[3.5rem] items-center justify-between gap-4 px-2.5 pl-4">
          <a href="#home" className="flex items-center gap-2.5 text-[length:var(--text-body)]">
            {logoSrc ? (
              <img src={logoSrc} alt={brand} loading="eager" decoding="async" className="h-[1.5rem] w-auto max-w-[9rem] object-contain" />
            ) : (
              <>
                <span className="glass-orb flex size-8 items-center justify-center text-accent">
                  <svg viewBox="0 0 18 18" aria-hidden="true" className="size-[16px]">
                    <g fill="currentColor">
                      <circle cx="9" cy="2.2" r="1.3" />
                      <circle cx="15.8" cy="9" r="1.3" />
                      <circle cx="9" cy="15.8" r="1.3" />
                      <circle cx="2.2" cy="9" r="1.3" />
                      <circle cx="13.8" cy="4.2" r=".9" />
                      <circle cx="13.8" cy="13.8" r=".9" />
                      <circle cx="4.2" cy="13.8" r=".9" />
                      <circle cx="4.2" cy="4.2" r=".9" />
                      <circle cx="9" cy="9" r="1.6" />
                    </g>
                  </svg>
                </span>
                <p className="whitespace-nowrap font-medium tracking-[-0.01em]">{brand}</p>
              </>
            )}
          </a>
          <nav aria-label="Main" className="hidden items-center gap-1 min-[64rem]:flex">
            {navItems.map((item) => (
              <a
                key={item.href + item.name}
                href={item.href}
                className="whitespace-nowrap rounded-full px-3.5 py-2 font-mono text-[length:var(--text-label)] uppercase tracking-[0.04em] text-muted-foreground transition-[background-color,color,box-shadow] duration-300 hover:bg-white/[0.15] hover:text-foreground hover:shadow-[inset_0_1.25px_0_rgba(255,255,255,0.48),inset_0_-1px_0_rgba(124,185,255,0.28),0_6px_18px_-6px_color-mix(in_srgb,var(--accent)_48%,transparent)] focus-visible:bg-white/[0.15] focus-visible:text-foreground focus-visible:shadow-[inset_0_1.25px_0_rgba(255,255,255,0.48),inset_0_-1px_0_rgba(124,185,255,0.28),0_6px_18px_-6px_color-mix(in_srgb,var(--accent)_48%,transparent)] focus-visible:outline-none"
              >
                {item.name}
              </a>
            ))}
          </nav>
          <div className="flex h-full items-center gap-2 py-1.5">
            <a href={primaryButton.href} className="btn-primary hidden h-full min-h-0 gap-2 px-5 text-[length:var(--text-small)] lg:flex">
              <p>{primaryButton.text}</p>
              <p aria-hidden="true">·</p>
            </a>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="glass-orb relative flex aspect-square h-full cursor-pointer items-center justify-center text-foreground transition-transform duration-300 hover:scale-105 min-[64rem]:hidden"
            >
              <div aria-hidden="true" className={`absolute h-px w-3.5 bg-current transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <div aria-hidden="true" className={`absolute h-px w-3.5 bg-current transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </div>
        <div
          className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out)] min-[64rem]:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
          inert={!open}
        >
          <div className="overflow-hidden">
            <nav aria-label="Mobile" className="flex flex-col border-t border-white/18 px-5 pb-5 pt-2">
              {navItems.map((item) => (
                <a
                  key={item.href + item.name}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="border-b border-white/15 py-3.5 text-[length:var(--text-h3)] font-light tracking-[-0.03em] transition-colors hover:text-accent"
                >
                  {item.name}
                </a>
              ))}
              <a href={primaryButton.href} onClick={() => setOpen(false)} className="btn-primary mt-4 w-full lg:hidden">
                <p className="btn-label">{primaryButton.text}</p>
              </a>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
