import { useState, type FormEvent } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import { useSiteForm } from "@/components/kit/submitForm";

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
      <div className="kit-card relative mx-auto flex w-[var(--container)] flex-col items-center gap-6 overflow-hidden p-[1.375rem] text-center lg:gap-8 lg:p-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--accent)_35%,var(--accent-secondary)_65%,transparent)] opacity-85" />
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-48 w-96 -translate-x-1/2 rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] blur-[90px]" />
        {tag && (
          <BlurReveal as="p" className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent">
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
        <BlurReveal as="form" delay={0.1} onSubmit={submit} className="flex w-full max-w-[38rem] flex-col border border-border bg-[color-mix(in_srgb,var(--background)_75%,transparent)] lg:flex-row">
          {form.honeypot}
          <input name="name" placeholder={namePlaceholder} aria-label={namePlaceholder} autoComplete="name" className="h-[3.25rem] min-w-0 shrink-0 lg:flex-1 border-b border-border bg-transparent px-[1.125rem] text-[length:var(--text-body)] placeholder:text-muted-foreground focus:bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)] focus:outline-none lg:border-r lg:border-b-0" />
          <input name="email" type="email" placeholder={emailPlaceholder} aria-label={emailPlaceholder} autoComplete="email" className="h-[3.25rem] min-w-0 shrink-0 lg:flex-1 border-b border-border bg-transparent px-[1.125rem] text-[length:var(--text-body)] placeholder:text-muted-foreground focus:bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)] focus:outline-none lg:border-r lg:border-b-0" />
          <button type="submit" disabled={form.sent || form.sending} className="btn-gradient min-h-[3.25rem] cursor-pointer px-7 text-[length:var(--text-small)] font-medium whitespace-nowrap disabled:opacity-60">
            {form.sending ? sendingText : buttonText}
          </button>
        </BlurReveal>
        <p role="status" className="min-h-5 text-[length:var(--text-small)] text-accent">{invalid ? errorText : form.sent ? successText : form.failed ? sendErrorText : ""}</p>
      </div>
    </section>
  );
};

export default ContactInlineField;
