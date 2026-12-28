"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { driftCount } from "@/components/kit/driftStats";

type LoaderParticleCountProps = {
  brand?: string;
  label?: string;
  count?: number;
  introDelay?: number;
  onComplete?: () => void;
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function LoaderParticleCount({ brand = "Drift", label = "Particles live", count, introDelay = 1.4, onComplete }: LoaderParticleCountProps) {
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);
  const numRef = useRef<HTMLParagraphElement>(null);
  const finish = useRef(onComplete);

  useEffect(() => {
    finish.current = onComplete;
  });

  useEffect(() => {
    if (reduce) {
      setDone(true);
      finish.current?.();
      return;
    }
    const fmt = (v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v)));
    const run = animate(0, count ?? driftCount(), {
      duration: Math.max(0.4, introDelay - 0.2),
      ease: EASE,
      onUpdate: (v) => {
        if (numRef.current) numRef.current.textContent = fmt(v);
      },
    });
    const t = window.setTimeout(() => {
      setDone(true);
      finish.current?.();
    }, (introDelay + 1) * 1000);
    return () => {
      run.stop();
      window.clearTimeout(t);
    };
  }, [reduce, count, introDelay]);

  if (done) return null;

  return (
    <motion.div
      aria-hidden="true"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 0.9, delay: introDelay, ease: EASE }}
      className="fixed inset-0 z-[200] bg-[radial-gradient(ellipse_75%_55%_at_50%_40%,color-mix(in_srgb,var(--accent)_18%,var(--background)),var(--background)_72%)] text-foreground backdrop-blur-2xl"
    >
      <motion.div
        animate={{ opacity: 0, y: -24 }}
        transition={{ duration: 0.5, delay: introDelay, ease: EASE }}
        className="mx-auto flex h-full w-[var(--container)] flex-col justify-between py-7"
      >
        <div className="flex items-center gap-2.5 text-[length:var(--text-body)]">
          <span className="glass-orb flex size-8 items-center justify-center text-accent">
            <svg viewBox="0 0 18 18" className="size-[16px]">
              <g fill="currentColor">
                <circle cx="9" cy="2.2" r="1.3" />
                <circle cx="15.8" cy="9" r="1.3" />
                <circle cx="9" cy="15.8" r="1.3" />
                <circle cx="2.2" cy="9" r="1.3" />
                <circle cx="9" cy="9" r="1.6" />
              </g>
            </svg>
          </span>
          <p>{brand}</p>
        </div>
        <div className="glass-subcard grid w-fit gap-1.5 rounded-[1.5rem] px-6 py-5">
          <p ref={numRef} className="border-l border-accent pl-3.5 text-[length:var(--text-display)] font-light tabular-nums leading-none tracking-[-0.035em]">
            0
          </p>
          <p className="pl-[15px] font-mono text-[length:var(--text-label)] uppercase tracking-[0.06em] text-muted-foreground">{label}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
