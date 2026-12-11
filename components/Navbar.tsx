"use client";

import { useEffect, useState } from "react";

interface NavItem {
  label: string;
  target: string;
  scrollFraction?: number;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Overview", target: "scrollytelling", scrollFraction: 0.0 },
  { label: "About", target: "about" },
  { label: "Technology", target: "scrollytelling", scrollFraction: 0.27 },
  { label: "Noise Cancelling", target: "scrollytelling", scrollFraction: 0.52 },
  { label: "Specs", target: "specs" },
  { label: "Buy", target: "buy" },
];

export default function Navbar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (item: NavItem) => {
    const el = document.getElementById(item.target);
    if (!el) return;

    if (item.target === "scrollytelling" && typeof item.scrollFraction === "number") {
      const rect = el.getBoundingClientRect();
      const top = window.scrollY + rect.top;
      const scrollable = Math.max(el.offsetHeight - window.innerHeight, 0);
      window.scrollTo({
        top: top + scrollable * item.scrollFraction,
        behavior: "smooth",
      });
      return;
    }

    el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out ${
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-1 opacity-0"
      }`}
    >
      <nav
        aria-label="Primary"
        className="border-b border-white/[0.08] bg-[rgba(5,5,5,0.75)] backdrop-blur-xl"
      >
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-5 sm:px-8">
          {/* Left: Product title */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-sm font-medium tracking-tight text-white/95 transition-opacity hover:opacity-80"
          >
            WH‑1000XM6
          </button>

          {/* Center: Minimalist links */}
          <ul className="hidden items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className="group relative py-1 text-xs font-normal tracking-wide text-white/60 transition-colors duration-200 hover:text-white/95"
                >
                  {item.label}
                  <span className="absolute inset-x-0 -bottom-px h-px scale-x-0 bg-gradient-to-r from-[#0050FF] to-[#00D6FF] transition-transform duration-300 ease-out group-hover:scale-x-100" />
                </button>
              </li>
            ))}
          </ul>

          {/* Right: Gradient-bordered CTA */}
          <button
            type="button"
            onClick={() => handleNavClick({ label: "Buy", target: "buy" })}
            className="group relative inline-flex items-center justify-center rounded-full p-[1px] transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,214,255,0.28)]"
            style={{
              background: "linear-gradient(135deg, #0050FF 0%, #00D6FF 100%)",
            }}
          >
            <span className="rounded-full bg-[#050505]/90 px-3.5 py-1.5 text-xs font-medium tracking-tight text-white transition-colors duration-300 group-hover:bg-[#050815]/90">
              Experience WH‑1000XM6
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
}
