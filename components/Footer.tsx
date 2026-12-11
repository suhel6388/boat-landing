"use client";

export default function Footer() {
  const scrollToTarget = (id: string, scrollFraction?: number) => {
    const el = document.getElementById(id);
    if (!el) return;

    if (id === "scrollytelling" && typeof scrollFraction === "number") {
      const rect = el.getBoundingClientRect();
      const top = window.scrollY + rect.top;
      const scrollable = Math.max(el.offsetHeight - window.innerHeight, 0);
      window.scrollTo({
        top: top + scrollable * scrollFraction,
        behavior: "smooth",
      });
      return;
    }

    el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="relative border-t border-white/[0.08] bg-[#050505] text-white/75">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-white/[0.03]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00D6FF] shadow-[0_0_8px_#00D6FF]" />
              </span>
              <span className="text-sm font-medium tracking-[0.18em] text-white/95 uppercase">
                Sony WH‑1000XM6
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/50">
              Silence, perfected. Flagship wireless noise-cancelling headphones engineered for
              clarity, comfort, and total focus.
            </p>
            <p className="mt-5 text-[11px] font-medium tracking-[0.18em] text-[#00D6FF]/80 uppercase">
              Matte Black Flagship Edition
            </p>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-white/90 uppercase">
              Explore
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/50">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToTarget("scrollytelling", 0)}
                  className="transition-colors hover:text-white"
                >
                  Overview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToTarget("about")}
                  className="transition-colors hover:text-white"
                >
                  About Product
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToTarget("features")}
                  className="transition-colors hover:text-white"
                >
                  Innovations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToTarget("scrollytelling", 0.52)}
                  className="transition-colors hover:text-white"
                >
                  Noise Cancelling
                </button>
              </li>
            </ul>
          </div>

          {/* Engineering Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-white/90 uppercase">
              Engineering
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/50">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToTarget("scrollytelling", 0.27)}
                  className="transition-colors hover:text-white"
                >
                  Disassembly
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToTarget("specs")}
                  className="transition-colors hover:text-white"
                >
                  Acoustic Drivers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToTarget("specs")}
                  className="transition-colors hover:text-white"
                >
                  Full Specs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToTarget("buy")}
                  className="transition-colors hover:text-white"
                >
                  Pre-order
                </button>
              </li>
            </ul>
          </div>

          {/* Ownership & Actions */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-white/90 uppercase">
              Ownership
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/50">
              <li>30-Day Acoustic Trial</li>
              <li>2-Year Flagship Warranty</li>
              <li>Complimentary Express Shipping</li>
            </ul>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs font-medium text-white/80 transition-colors hover:border-[#00D6FF]/40 hover:text-white"
            >
              Back to top ↑
            </button>
          </div>
        </div>

        {/* Bottom Legal / Copyright Bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/[0.06] pt-8 text-xs text-white/35 sm:flex-row sm:items-center">
          <p>© 2026 Sony WH‑1000XM6 Showcase. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Precision Acoustics</span>
            <span>Adaptive ANC</span>
            <span>Designed for Focus</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
