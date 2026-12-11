export default function AboutProductSection() {
  const highlights = [
    {
      metric: "8‑Mic",
      label: "Multi-Directional Array",
      detail: "Real-time environmental sampling across 4,000+ acoustic profiles per second.",
    },
    {
      metric: "50 hrs",
      label: "Continuous Playback",
      detail: "38 hours with full adaptive ANC active, plus 3-hour rapid USB-C boost in 3 minutes.",
    },
    {
      metric: "250 g",
      label: "Featherweight Chassis",
      detail: "Precision-balanced headband geometry distributes clamping force evenly.",
    },
  ];

  return (
    <section
      id="about"
      className="relative overflow-hidden border-t border-white/[0.07] bg-[#050505] py-24 sm:py-32"
    >
      <div className="hero-ambient pointer-events-none absolute inset-0 opacity-70" />

      <div className="relative mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
          {/* Left: Editorial Narrative */}
          <div className="lg:col-span-6">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#00D6FF] uppercase">
              About WH‑1000XM6
            </p>
            <h2 className="heading-gradient mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
              Crafted for pure focus. Engineered to disappear.
            </h2>
            <p className="mt-6 text-base leading-relaxed text-white/65">
              Every millimeter of the WH‑1000XM6 is shaped around one obsession: removing the
              boundary between you and your sound. From the matte acoustic-damped outer shell to
              the custom 40mm carbon-fiber drivers, each layer works in concert to silence the
              outside world.
            </p>
            <p className="mt-4 text-base leading-relaxed text-white/60">
              Designed for long-haul flights, deep studio sessions, and quiet daily rituals, the
              WH‑1000XM6 pairs flagship acoustic authority with effortless all-day comfort.
            </p>
          </div>

          {/* Right: Precision Telemetry Cards */}
          <div className="grid gap-4 lg:col-span-6">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="group rounded-2xl border border-white/[0.07] bg-[#0A0A0C]/80 p-6 backdrop-blur-sm transition-colors duration-300 hover:border-[#00D6FF]/30"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="heading-gradient text-2xl font-semibold tracking-tight sm:text-3xl">
                    {item.metric}
                  </span>
                  <span className="text-xs font-medium tracking-[0.14em] text-[#00D6FF]/85 uppercase">
                    {item.label}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-white/55">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
