import React from "react";

type AccentKey = "gold" | "blue" | "forest" | "coral";

const ACCENT_CLASS: Record<AccentKey, string> = {
  gold: "page-hero--gold",
  blue: "page-hero--blue",
  forest: "page-hero--forest",
  coral: "page-hero--coral",
};

export default function PageHero({
  eyebrow,
  title,
  subtitle,
  accent,
}: {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  accent: AccentKey;
}) {
  return (
    <section className={`relative overflow-hidden pt-24 pb-10 page-hero--travel ${ACCENT_CLASS[accent]}`}>

      <div className="absolute inset-0 z-0">
        <div className="page-hero__bg" aria-hidden="true" />
        <div className="page-hero__pattern" aria-hidden="true" />
        <div className="page-hero__glow" aria-hidden="true" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6">
        <p className="text-[10px] uppercase tracking-[0.35em] font-bold page-hero__eyebrow mb-3">
          {eyebrow}
        </p>

        <h1
          className="text-3xl sm:text-4xl font-light tracking-wide text-slate-950"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {title}
        </h1>

        <div className="mt-4 h-[1px] w-14 page-hero__divider" />

        {subtitle ? (
          <p className="mt-5 text-sm text-slate-700 leading-relaxed max-w-2xl">{subtitle}</p>
        ) : null}
      </div>
    </section>
  );
}

