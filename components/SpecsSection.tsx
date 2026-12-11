"use client";

import { useState } from "react";

const SPEC_GROUPS = [
  {
    category: "Acoustic & Drivers",
    items: [
      { label: "Driver Unit", value: "Custom 40mm Carbon-Fiber Dynamic" },
      { label: "Frequency Response", value: "4 Hz – 40,000 Hz (JEITA)" },
      { label: "Audio Upscaling", value: "DSEE Extreme™ AI Real-Time" },
      { label: "Codecs", value: "LDAC, AAC, SBC, LC3" },
    ],
  },
  {
    category: "Noise Cancelling",
    items: [
      { label: "Microphones", value: "8-Mic Multi-Directional Array" },
      { label: "Processor", value: "Dual Integrated ANC + V2 Audio" },
      { label: "Adaptation", value: "Auto NC Optimizer (Real-Time)" },
      { label: "Ambient Mode", value: "20-Level Voice-Focused Pass-Through" },
    ],
  },
  {
    category: "Power & Connectivity",
    items: [
      { label: "Battery Life", value: "Up to 38 hrs (ANC On) / 50 hrs (Off)" },
      { label: "Quick Charge", value: "3 min charge = 3 hrs playback" },
      { label: "Wireless", value: "Bluetooth 5.4 Multipoint" },
      { label: "Weight", value: "Approx. 250g Matte Finish" },
    ],
  },
];

export default function SpecsSection() {
  const [reserved, setReserved] = useState(false);

  return (
    <div className="relative bg-[#0A0A0C] text-white/90">
      {/* Subtle top hairline separator */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Technical Specifications */}
      <section id="specs" className="mx-auto max-w-6xl px-6 py-24 sm:px-8 sm:py-32">
        <div className="mb-14 max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#00D6FF] uppercase">
            Technical Specifications
          </p>
          <h2 className="heading-gradient mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
            Every detail, measured.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/60">
            Engineered from the inside out for effortless isolation, studio-grade resolution, and all-day ergonomics.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SPEC_GROUPS.map((group) => (
            <div
              key={group.category}
              className="rounded-2xl border border-white/[0.07] bg-[#050505]/70 p-7 backdrop-blur-sm transition-colors duration-300 hover:border-white/[0.14]"
            >
              <h3 className="text-xs font-semibold tracking-[0.16em] text-[#00D6FF]/90 uppercase">
                {group.category}
              </h3>
              <dl className="mt-6 space-y-5">
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    className="border-b border-white/[0.06] pb-4 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-xs text-white/45">{item.label}</dt>
                    <dd className="mt-1 text-sm font-medium text-white/90">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* Buy / Flagship Pre-order Section */}
      <section id="buy" className="relative overflow-hidden border-t border-white/[0.07] bg-[#050505]">
        <div className="hero-ambient pointer-events-none absolute inset-0" />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-6 py-24 text-center sm:px-8 sm:py-32">
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1 text-[11px] font-medium tracking-[0.2em] text-white/70 uppercase">
            Matte Black Flagship Edition
          </span>
          <h2 className="heading-gradient mt-5 text-4xl font-semibold tracking-[-0.035em] sm:text-6xl">
            Sony WH‑1000XM6
          </h2>
          <p className="mt-4 max-w-lg text-base text-white/60">
            Includes precision-molded carrying case, USB-C braided audio cable, and flight adapter.
          </p>

          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
            <button
              type="button"
              onClick={() => setReserved(true)}
              className="group relative inline-flex items-center justify-center rounded-full p-[1px] shadow-[0_0_32px_rgba(0,80,255,0.35)] transition-all duration-300 hover:shadow-[0_0_44px_rgba(0,214,255,0.45)]"
              style={{
                background: "linear-gradient(135deg, #0050FF 0%, #00D6FF 100%)",
              }}
            >
              <span className="rounded-full bg-[#050815]/95 px-8 py-3.5 text-sm font-semibold tracking-tight text-white transition-colors duration-300 group-hover:bg-[#0050FF]/25">
                {reserved ? "Reservation Confirmed — Matte Black" : "Pre-order WH‑1000XM6 — $449"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="rounded-full border border-white/12 px-6 py-3.5 text-sm font-medium text-white/70 transition-colors hover:border-white/25 hover:text-white"
            >
              Replay sequence
            </button>
          </div>

          <p className="mt-6 text-xs text-white/40">
            Free express shipping &amp; 30-day acoustic trial.
          </p>
        </div>
      </section>

      {/* Minimalist Footer */}
      <footer className="border-t border-white/[0.06] bg-[#050505] py-8 text-center text-xs text-white/35">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 sm:flex-row sm:px-8">
          <span>WH‑1000XM6 Flagship Wireless Noise Cancelling Headphones</span>
          <span>Engineered for silence.</span>
        </div>
      </footer>
    </div>
  );
}
