import { useState, type FormEvent } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import { useSiteForm } from "@/components/kit/submitForm";
import { SectionCandleBackdrop } from "@/components/kit/CandlestickLightShow";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type ContactInlineFieldProps = {
  tag?: string;
  title?: string;
  description?: string;
  namePlaceholder?: string;
  emailPlaceholder?: string;
  buttonText?: string;
  successText?: string;
  errorText?: string;
  sendingText?: string;
  sendErrorText?: string;
  onSubmit?: (data: { name: string; email: string }) => void;
  ariaLabel?: string;
  className?: string;
};

const ContactInlineField = ({
  tag,
  title = "Let's talk.",
  description,
  namePlaceholder = "Name",
  emailPlaceholder = "Email",
  buttonText = "Contact us",
  successText = "Thanks, we will write back within a day.",
  errorText = "Add an email address so we can reply.",
  sendingText = "Sending...",
  sendErrorText = "Not sent, please try again",
  onSubmit,
  ariaLabel,
  className,
}: ContactInlineFieldProps) => {
  const [invalid, setInvalid] = useState(false);
  const form = useSiteForm((fields) => onSubmit?.({ name: (fields.name ?? "").trim(), email: (fields.email ?? "").trim() }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    const ok = /.+@.+\..+/.test(email);
    setInvalid(!ok);
    if (ok) form.onSubmit(event);
    else event.preventDefault();
  };

  return (
    <section data-drift="hero" aria-label={ariaLabel ?? title} className={cn("relative py-[var(--section-space)]", className)}>
      <SectionCandleBackdrop variant="converge" />
      <div className="kit-card relative z-10 mx-auto flex w-[var(--container)] flex-col items-center gap-6 overflow-hidden p-[1.5rem] text-center lg:gap-8 lg:p-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.92)_30%,var(--accent)_52%,var(--accent-secondary)_76%,transparent)] opacity-95" />
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 -top-16 h-60 w-[30rem] -translate-x-1/2 rounded-full bg-[color-mix(in_srgb,var(--accent)_22%,transparent)] blur-[100px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-1/4 size-64 rounded-full bg-[color-mix(in_srgb,var(--accent-secondary)_16%,transparent)] blur-[96px]" />
        {tag && (
          <BlurReveal as="p" className="glass-pill inline-flex w-fit px-3.5 py-1.5 font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
            {tag}
          </BlurReveal>
        )}
        <BlurReveal as="h2" className="max-w-[16ch] text-balance text-[length:var(--text-h1)] font-light">
          {title}
        </BlurReveal>
        {description && (
          <BlurReveal as="p" delay={0.06} className="max-w-[34rem] text-balance text-[length:var(--text-body)] leading-[1.55] text-muted-foreground">
            {description}
          </BlurReveal>
        )}
        <BlurReveal as="form" delay={0.1} onSubmit={submit} className="glass-subcard flex w-full max-w-[40rem] flex-col gap-2 overflow-hidden rounded-[1.5rem] p-2 lg:flex-row lg:items-center lg:gap-1.5 lg:rounded-full">
          {form.honeypot}
          <input name="name" placeholder={namePlaceholder} aria-label={namePlaceholder} autoComplete="name" className="h-[3rem] min-w-0 shrink-0 rounded-full px-5 text-[length:var(--text-body)] placeholder:text-muted-foreground focus:bg-white/[0.14] focus:shadow-[inset_0_1.25px_0_rgba(255,255,255,0.42)] focus:outline-none max-lg:bg-white/[0.06] lg:flex-1" />
          <div aria-hidden="true" className="hidden h-6 w-px bg-white/24 lg:block" />
          <input name="email" type="email" placeholder={emailPlaceholder} aria-label={emailPlaceholder} autoComplete="email" className="h-[3rem] min-w-0 shrink-0 rounded-full px-5 text-[length:var(--text-body)] placeholder:text-muted-foreground focus:bg-white/[0.14] focus:shadow-[inset_0_1.25px_0_rgba(255,255,255,0.42)] focus:outline-none max-lg:bg-white/[0.06] lg:flex-1" />
          <button type="submit" disabled={form.sent || form.sending} className="btn-gradient min-h-[3rem] cursor-pointer rounded-full px-7 text-[length:var(--text-small)] font-medium whitespace-nowrap disabled:opacity-60">
            {form.sending ? sendingText : buttonText}
          </button>
        </BlurReveal>
        <p role="status" className="min-h-5 text-[length:var(--text-small)] text-accent">{invalid ? errorText : form.sent ? successText : form.failed ? sendErrorText : ""}</p>
      </div>
    </section>
  );
};

export default ContactInlineField;
