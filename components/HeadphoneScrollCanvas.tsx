"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 96;

function getFramePath(index: number): string {
  const padded = String(index + 1).padStart(4, "0");
  return `/frames/frame_${padded}.jpg`;
}

/**
 * Smoothly maps a value `p` inside [inStart, inEnd] with a fade-in and fade-out
 * envelope, returning an opacity in [0, 1].
 */
function beatEnvelope(
  p: number,
  start: number,
  fadeInEnd: number,
  fadeOutStart: number,
  end: number,
  clampStart = false,
  clampEnd = false
): number {
  if (clampStart && p <= fadeInEnd) return 1;
  if (clampEnd && p >= fadeOutStart) return 1;
  if (p <= start || p >= end) return 0;
  if (p < fadeInEnd) {
    return (p - start) / Math.max(fadeInEnd - start, 0.0001);
  }
  if (p > fadeOutStart) {
    return (end - p) / Math.max(end - fadeOutStart, 0.0001);
  }
  return 1;
}

export default function HeadphoneScrollCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: FRAME_COUNT }, () => null)
  );
  const currentFrameRef = useRef<number>(0);
  const [progress, setProgress] = useState<number>(0);
  const [loadedCount, setLoadedCount] = useState<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let isMounted = true;
    let rafId: number | null = null;

    const drawFrame = (frameIndex: number) => {
      const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(frameIndex)));
      const img = imagesRef.current[clamped];

      // Fall back to nearest loaded frame if user scrubs ahead of preload
      let renderImg = img;
      if (!renderImg || !renderImg.complete || renderImg.naturalWidth === 0) {
        for (let offset = 1; offset < FRAME_COUNT; offset++) {
          const prev = imagesRef.current[clamped - offset];
          if (prev && prev.complete && prev.naturalWidth > 0) {
            renderImg = prev;
            break;
          }
          const next = imagesRef.current[clamped + offset];
          if (next && next.complete && next.naturalWidth > 0) {
            renderImg = next;
            break;
          }
        }
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, width, height);

      if (!renderImg || !renderImg.complete || renderImg.naturalWidth === 0) {
        return;
      }

      const imgAspect = renderImg.naturalWidth / renderImg.naturalHeight;
      const viewAspect = width / height;

      let drawWidth: number;
      let drawHeight: number;

      if (viewAspect > imgAspect) {
        // Wider viewport: fit by height or slight fill
        drawHeight = height;
        drawWidth = height * imgAspect;
      } else {
        // Taller viewport (mobile/portrait): fit width with breathing room
        drawWidth = width;
        drawHeight = width / imgAspect;
      }

      const dx = (width - drawWidth) / 2;
      const dy = (height - drawHeight) / 2;

      ctx.drawImage(renderImg, dx, dy, drawWidth, drawHeight);
    };

    const scheduleDraw = (frameIndex: number) => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => drawFrame(frameIndex));
    };

    // Preload all 96 frames, prioritizing frame 0 first
    let loaded = 0;
    const loadFrame = (index: number) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = getFramePath(index);
      img.onload = () => {
        if (!isMounted) return;
        imagesRef.current[index] = img;
        loaded += 1;
        setLoadedCount(loaded);
        if (index === 0 || Math.round(currentFrameRef.current) === index) {
          scheduleDraw(currentFrameRef.current);
        }
      };
    };

    loadFrame(0);
    for (let i = 1; i < FRAME_COUNT; i++) {
      loadFrame(i);
    }

    // Initialize Lenis smooth scroll synced with GSAP ScrollTrigger
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.35,
      onUpdate: (self) => {
        const p = self.progress;
        setProgress(p);
        const targetFrame = p * (FRAME_COUNT - 1);
        currentFrameRef.current = targetFrame;
        scheduleDraw(targetFrame);
      },
    });

    const handleResize = () => {
      scheduleDraw(currentFrameRef.current);
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      isMounted = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      trigger.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // Compute beat opacities
  const heroOpacity = beatEnvelope(progress, 0.0, 0.02, 0.11, 0.17, true, false);
  const engineeringOpacity = beatEnvelope(progress, 0.16, 0.22, 0.35, 0.42);
  const ancOpacity = beatEnvelope(progress, 0.41, 0.47, 0.60, 0.67);
  const soundOpacity = beatEnvelope(progress, 0.66, 0.72, 0.80, 0.86);
  const ctaOpacity = beatEnvelope(progress, 0.85, 0.90, 0.98, 1.0, false, true);

  const preloadPercent = Math.round((loadedCount / FRAME_COUNT) * 100);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="scrollytelling"
      ref={containerRef}
      className="relative h-[460vh] w-full bg-[#050505]"
    >
      {/* Sticky Full-Viewport Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050505]">
        {/* Subtle radial ambient glow behind the product */}
        <div className="hero-ambient pointer-events-none absolute inset-0 z-0" />

        {/* Subtle architectural grid */}
        <div className="subtle-grid pointer-events-none absolute inset-0 z-0 opacity-45" />

        {/* HTML5 Canvas for 96-frame image sequence */}
        <canvas
          ref={canvasRef}
          className="relative z-10 block h-full w-full"
          aria-label="Sony WH-1000XM6 exploded engineering sequence"
        />

        {/* Seamless radial vignette so frame edges dissolve into #050505 */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              "radial-gradient(ellipse 76% 76% at 50% 50%, rgba(5,5,5,0) 54%, rgba(5,5,5,0.82) 86%, #050505 100%)",
          }}
        />

        {/* Top-to-bottom subtle edge fade for navbar & text legibility */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              "linear-gradient(180deg, rgba(5,5,5,0.55) 0%, rgba(5,5,5,0) 18%, rgba(5,5,5,0) 80%, rgba(5,5,5,0.75) 100%)",
          }}
        />

        {/* BEAT 1: HERO / INTRO (0–15%) */}
        <div
          className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-between px-6 pt-20 pb-12 text-center transition-transform duration-300 ease-out"
          style={{
            opacity: heroOpacity,
            transform: `translateY(${(1 - heroOpacity) * -14}px)`,
          }}
        >
          <div className="mt-4 flex max-w-3xl flex-col items-center">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1 text-[11px] font-medium tracking-[0.22em] text-[#00D6FF]/90 uppercase backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D6FF] shadow-[0_0_8px_#00D6FF]" />
              Flagship Wireless Noise Cancelling
            </span>
            <h1 className="heading-gradient text-4xl font-semibold tracking-[-0.035em] sm:text-6xl md:text-7xl">
              Sony WH‑1000XM6
            </h1>
            <p className="mt-3 text-lg font-medium tracking-tight text-white/90 sm:text-2xl">
              Silence, perfected.
            </p>
          </div>

          <div className="flex flex-col items-center gap-4">
            <p className="max-w-md text-sm leading-relaxed text-white/60 sm:text-base">
              Flagship wireless noise cancelling, re‑engineered for a world that never stops.
            </p>
            <div className="flex flex-col items-center gap-2 pt-1">
              <span className="text-[10px] font-medium tracking-[0.25em] text-white/40 uppercase">
                Scroll to disassemble
              </span>
              <div className="h-7 w-px bg-gradient-to-b from-[#00D6FF]/70 to-transparent" />
            </div>
          </div>
        </div>

        {/* BEAT 2: ENGINEERING REVEAL (15–40%) — Left Aligned */}
        <div
          className="pointer-events-none absolute inset-0 z-30 flex items-center px-6 sm:px-12 lg:px-20"
          style={{
            opacity: engineeringOpacity,
            transform: `translateX(${(1 - engineeringOpacity) * -28}px)`,
          }}
        >
          <div className="max-w-md rounded-2xl border border-white/[0.06] bg-[#050505]/55 p-6 backdrop-blur-md sm:p-8">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#00D6FF] uppercase">
              01 / Acoustic Architecture
            </p>
            <h2 className="heading-gradient mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-4xl">
              Precision-engineered for silence.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/60 sm:text-base">
              Custom drivers, sealed acoustic chambers, and optimized airflow deliver studio-grade clarity.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/60 sm:text-base">
              Every component is tuned for balance, power, and comfort—hour after hour.
            </p>
          </div>
        </div>

        {/* BEAT 3: NOISE CANCELLING & MICROPHONES (40–65%) — Right Aligned */}
        <div
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-end px-6 sm:px-12 lg:px-20"
          style={{
            opacity: ancOpacity,
            transform: `translateX(${(1 - ancOpacity) * 28}px)`,
          }}
        >
          <div className="max-w-md rounded-2xl border border-white/[0.06] bg-[#050505]/55 p-6 backdrop-blur-md sm:p-8">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#00D6FF] uppercase">
              02 / Adaptive Intelligence
            </p>
            <h2 className="heading-gradient mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-4xl">
              Adaptive noise cancelling, redefined.
            </h2>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-white/60 sm:text-base">
              <li className="flex items-start gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D6FF] shadow-[0_0_8px_#00D6FF]" />
                <span>Multi-microphone array listens in every direction.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0050FF] shadow-[0_0_8px_#0050FF]" />
                <span>Real-time noise analysis adapts to your environment.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D6FF] shadow-[0_0_8px_#00D6FF]" />
                <span>Your music stays pure—planes, trains, and crowds fade away.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* BEAT 4: SOUND & UPSCALING (65–85%) — Left Aligned */}
        <div
          className="pointer-events-none absolute inset-0 z-30 flex items-center px-6 sm:px-12 lg:px-20"
          style={{
            opacity: soundOpacity,
            transform: `translateX(${(1 - soundOpacity) * -28}px)`,
          }}
        >
          <div className="max-w-md rounded-2xl border border-white/[0.06] bg-[#050505]/55 p-6 backdrop-blur-md sm:p-8">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#00D6FF] uppercase">
              03 / High-Resolution Audio
            </p>
            <h2 className="heading-gradient mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-4xl">
              Immersive, lifelike sound.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/60 sm:text-base">
              High-performance drivers unlock detail, depth, and texture in every track.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/60 sm:text-base">
              AI-enhanced upscaling restores clarity to compressed audio, so every note feels alive.
            </p>
          </div>
        </div>

        {/* BEAT 5: REASSEMBLY & CTA (85–100%) — Centered */}
        <div
          className={`absolute inset-0 z-30 flex flex-col items-center justify-end px-6 pb-14 text-center sm:pb-16 ${
            ctaOpacity > 0.25 ? "pointer-events-auto" : "pointer-events-none"
          }`}
          style={{
            opacity: ctaOpacity,
            transform: `translateY(${(1 - ctaOpacity) * 18}px)`,
          }}
        >
          <div className="max-w-2xl">
            <h2 className="heading-gradient text-3xl font-semibold tracking-[-0.035em] sm:text-5xl md:text-6xl">
              Hear everything. Feel nothing else.
            </h2>
            <p className="mt-3 text-base font-normal text-white/75 sm:text-lg">
              WH‑1000XM6. Designed for focus, crafted for comfort.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection("buy")}
                className="group relative inline-flex items-center justify-center rounded-full p-[1px] shadow-[0_0_28px_rgba(0,80,255,0.35)] transition-all duration-300 hover:shadow-[0_0_36px_rgba(0,214,255,0.45)]"
                style={{
                  background: "linear-gradient(135deg, #0050FF 0%, #00D6FF 100%)",
                }}
              >
                <span className="rounded-full bg-[#050815]/90 px-7 py-3 text-sm font-semibold tracking-tight text-white drop-shadow-sm transition-colors duration-300 group-hover:bg-[#0050FF]/25">
                  Experience WH‑1000XM6
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("specs")}
                className="rounded-full border border-white/15 bg-white/[0.03] px-6 py-3 text-sm font-medium text-white/80 backdrop-blur-md transition-all duration-300 hover:border-white/30 hover:text-white"
              >
                See full specs
              </button>
            </div>

            <p className="mt-5 text-xs tracking-wide text-white/45">
              Engineered for airports, offices, and everything in between.
            </p>
          </div>
        </div>

        {/* Minimalist Scroll Progress Hairline & Frame Preload Indicator */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-[2px] bg-white/[0.05]">
          <div
            className="h-full bg-gradient-to-r from-[#0050FF] to-[#00D6FF] transition-[width] duration-75"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>

        {preloadPercent < 100 && (
          <div className="pointer-events-none absolute right-5 bottom-4 z-40 rounded-full border border-white/10 bg-[#050505]/70 px-2.5 py-1 text-[10px] font-medium tracking-widest text-white/45 backdrop-blur-md">
            CALIBRATING {preloadPercent}%
          </div>
        )}
      </div>
    </section>
  );
}
