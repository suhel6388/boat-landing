const FEATURES = [
  {
    index: "01",
    title: "Dual-Chip Acoustic Engine",
    description:
      "Dedicated V2 integrated audio processor paired with an adaptive noise-cancelling core analyzes ambient pressure and cabin acoustics in real time.",
  },
  {
    index: "02",
    title: "DSEE Extreme™ AI Upscaling",
    description:
      "Restores high-frequency harmonics lost in compressed streams, revealing spatial depth, vocal breath, and studio-master texture.",
  },
  {
    index: "03",
    title: "Seamless Multipoint & Spatial",
    description:
      "Switch effortlessly between laptop, tablet, and phone via Bluetooth 5.4 while head-tracked spatial audio anchors sound around you.",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative border-t border-white/[0.07] bg-[#0A0A0C] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#00D6FF] uppercase">
              Core Innovations
            </p>
            <h2 className="heading-gradient mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Intelligence inside every layer.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-white/55">
            Three signature breakthroughs working silently beneath the matte-black exterior.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.index}
              className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#050505]/75 p-7 transition-all duration-300 hover:border-white/[0.16]"
            >
              <div>
                <span className="text-[11px] font-medium tracking-[0.2em] text-[#00D6FF]/85">
                  {feature.index}
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight text-white/95">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/60">
                  {feature.description}
                </p>
              </div>
              <div className="mt-8 h-px w-full bg-gradient-to-r from-[#0050FF]/50 via-[#00D6FF]/30 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
