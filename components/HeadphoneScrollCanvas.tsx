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
 * Smoothly maps a value `p` inside [start, end] with a fade-in and fade-out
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

/**
 * Piecewise smoothstep time-remapping for Apple-style slow-motion disassembly:
 * - 0.00 -> 0.12 : Assembled hero hold (frames 0 -> 12)
 * - 0.12 -> 0.44 : Slow-motion 3D disassembly (frames 12 -> 42)
 * - 0.44 -> 0.68 : Peak exploded internal tech showcase (frames 42 -> 62)
 * - 0.68 -> 0.88 : Graceful reassembly (frames 62 -> 86)
 * - 0.88 -> 1.00 : Final hero lock (frames 86 -> 95)
 */
function mapScrollToFrame(p: number): number {
  const clamped = Math.max(0, Math.min(1, p));

  const segments: [number, number, number, number][] = [
    [0.0, 0.12, 0, 12],
    [0.12, 0.44, 12, 42],
    [0.44, 0.68, 42, 62],
    [0.68, 0.88, 62, 86],
    [0.88, 1.0, 86, FRAME_COUNT - 1],
  ];

  for (const [s0, s1, f0, f1] of segments) {
    if (clamped <= s1) {
      const localT = (clamped - s0) / Math.max(s1 - s0, 0.0001);
      // Smoothstep easing inside each phase for weighted, cinema-grade motion
      const eased = localT * localT * (3 - 2 * localT);
      // Blend 65% linear + 35% eased so scrubbing stays responsive yet velvety
      const t = localT * 0.65 + eased * 0.35;
      return f0 + t * (f1 - f0);
    }
  }

  return FRAME_COUNT - 1;
}

export default function HeadphoneScrollCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: FRAME_COUNT }, () => null)
  );
  const targetFrameRef = useRef<number>(0);
  const renderedFrameRef = useRef<number>(0);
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

    const getAvailableImage = (index: number): HTMLImageElement | null => {
      const direct = imagesRef.current[index];
      if (direct && direct.complete && direct.naturalWidth > 0) {
        return direct;
      }
      for (let offset = 1; offset < FRAME_COUNT; offset++) {
        const prev = imagesRef.current[index - offset];
        if (prev && prev.complete && prev.naturalWidth > 0) return prev;
        const next = imagesRef.current[index + offset];
        if (next && next.complete && next.naturalWidth > 0) return next;
      }
      return null;
    };

    const drawBlendedFrame = (frameValue: number) => {
      const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, frameValue));
      const baseIndex = Math.floor(clamped);
      const nextIndex = Math.min(FRAME_COUNT - 1, baseIndex + 1);
      const blend = clamped - baseIndex;

      const baseImg = getAvailableImage(baseIndex);
      const nextImg = nextIndex !== baseIndex ? getAvailableImage(nextIndex) : null;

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
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, width, height);

      if (!baseImg) return;

      // Subtle Apple-style lens push-in during exploded internal tech showcase
      const normalized = clamped / (FRAME_COUNT - 1);
      const explosionBell = Math.sin(normalized * Math.PI);
      const zoom = 1 + explosionBell * 0.055;

      const imgAspect = baseImg.naturalWidth / baseImg.naturalHeight;
      const viewAspect = width / height;

      let drawWidth: number;
      let drawHeight: number;

      if (viewAspect > imgAspect) {
        drawHeight = height * zoom;
        drawWidth = drawHeight * imgAspect;
      } else {
        drawWidth = width * zoom;
        drawHeight = drawWidth / imgAspect;
      }

      const dx = (width - drawWidth) / 2;
      const dy = (height - drawHeight) / 2;

      // Base frame
      ctx.globalAlpha = 1;
      ctx.drawImage(baseImg, dx, dy, drawWidth, drawHeight);

      // Sub-frame optical cross-fade for silky slow-motion between discrete frames
      if (nextImg && nextImg !== baseImg && blend > 0.005) {
        ctx.globalAlpha = blend;
        ctx.drawImage(nextImg, dx, dy, drawWidth, drawHeight);
        ctx.globalAlpha = 1;
      }
    };

    // Continuous smooth damping loop for sub-frame slow-motion interpolation
    const animateCanvas = () => {
      if (!isMounted) return;
      const diff = targetFrameRef.current - renderedFrameRef.current;
      if (Math.abs(diff) > 0.002) {
        renderedFrameRef.current += diff * 0.14;
        drawBlendedFrame(renderedFrameRef.current);
      }
      rafId = requestAnimationFrame(animateCanvas);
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
        if (index === 0) {
          drawBlendedFrame(renderedFrameRef.current);
        }
      };
    };

    loadFrame(0);
    for (let i = 1; i < FRAME_COUNT; i++) {
      loadFrame(i);
    }

    // Weighted, ultra-smooth Lenis scroll synced with GSAP ScrollTrigger
    const lenis = new Lenis({
      lerp: 0.055,
      smoothWheel: true,
      wheelMultiplier: 0.85,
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
      scrub: 0.65,
      onUpdate: (self) => {
        const p = self.progress;
        setProgress(p);
        targetFrameRef.current = mapScrollToFrame(p);
      },
    });

    rafId = requestAnimationFrame(animateCanvas);

    const handleResize = () => {
      drawBlendedFrame(renderedFrameRef.current);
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

  // Compute beat opacities aligned with slow-motion disassembly phases
  const heroOpacity = beatEnvelope(progress, 0.0, 0.02, 0.10, 0.16, true, false);
  const engineeringOpacity = beatEnvelope(progress, 0.15, 0.22, 0.37, 0.44);
  const ancOpacity = beatEnvelope(progress, 0.43, 0.49, 0.61, 0.68);
  const soundOpacity = beatEnvelope(progress, 0.67, 0.72, 0.81, 0.87);
  const ctaOpacity = beatEnvelope(progress, 0.86, 0.91, 0.98, 1.0, false, true);

  const preloadPercent = Math.round((loadedCount / FRAME_COUNT) * 100);

  const stageLabel =
    progress < 0.14
      ? "STAGE 01 · ASSEMBLED HERO"
      : progress < 0.44
        ? "STAGE 02 · SLOW-MOTION DISASSEMBLY"
        : progress < 0.68
          ? "STAGE 03 · EXPLODED ARCHITECTURE"
          : progress < 0.88
            ? "STAGE 04 · PRECISION REASSEMBLY"
            : "STAGE 05 · FLAGSHIP READY";

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="scrollytelling"
      ref={containerRef}
      className="relative h-[620vh] w-full bg-[#050505]"
    >
      {/* Sticky Full-Viewport Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050505]">
        {/* Subtle radial ambient glow behind the product */}
        <div className="hero-ambient pointer-events-none absolute inset-0 z-0" />

        {/* Subtle architectural grid */}
        <div className="subtle-grid pointer-events-none absolute inset-0 z-0 opacity-45" />

        {/* HTML5 Canvas for 96-frame sub-frame blended image sequence */}
        <canvas
          ref={canvasRef}
          className="relative z-10 block h-full w-full"
          aria-label="Sony WH-1000XM6 slow-motion exploded engineering sequence"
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

        {/* BEAT 1: MINIMAL HERO CHROME (0–12%) — Unobstructed product architecture */}
        <div
          className={`absolute inset-0 z-30 transition-opacity duration-300 ${
            heroOpacity > 0.15 ? "pointer-events-auto" : "pointer-events-none"
          }`}
          style={{ opacity: heroOpacity }}
        >
          {/* Top-Left: Elegant Minimal Logo */}
          <div className="absolute top-6 left-6 flex items-center gap-2.5 sm:top-8 sm:left-10">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D6FF] shadow-[0_0_8px_#00D6FF]" />
            </span>
            <span className="text-xs font-medium tracking-[0.2em] text-white/90 uppercase">
              WH‑1000XM6
            </span>
          </div>

          {/* Top-Right: Minimal Navigation Bar */}
          <nav
            aria-label="Hero Navigation"
            className="absolute top-6 right-6 flex items-center gap-5 sm:top-8 sm:right-10 sm:gap-7"
          >
            <button
              type="button"
              onClick={() => scrollToSection("specs")}
              className="text-xs font-normal tracking-wide text-white/60 transition-colors duration-200 hover:text-white"
            >
              Specs
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("buy")}
              className="rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium tracking-tight text-white/90 backdrop-blur-md transition-all duration-200 hover:border-[#00D6FF]/50 hover:text-white"
            >
              Pre-order
            </button>
          </nav>

          {/* Bottom-Center: Small Animated Scroll Indicator */}
          <div className="pointer-events-none absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2.5">
            <span className="text-[10px] font-medium tracking-[0.28em] text-white/45 uppercase">
              Scroll
            </span>
            <div className="relative h-8 w-px overflow-hidden bg-white/15">
              <div className="h-3.5 w-full animate-[bounce_2s_ease-in-out_infinite] bg-gradient-to-b from-transparent via-[#00D6FF] to-transparent" />
            </div>
          </div>
        </div>

        {/* BEAT 2: SLOW-MOTION DISASSEMBLY / ENGINEERING REVEAL (15–44%) — Left Aligned */}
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

        {/* BEAT 3: EXPLODED VIEW / NOISE CANCELLING & MICROPHONES (43–68%) — Right Aligned */}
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

        {/* BEAT 4: SOUND & UPSCALING (67–87%) — Left Aligned */}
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

        {/* BEAT 5: REASSEMBLY & CTA (86–100%) — Centered */}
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

        {/* Discreet Stage Telemetry Pill */}
        <div className="pointer-events-none absolute bottom-4 left-5 z-40 hidden items-center gap-2 rounded-full border border-white/[0.08] bg-[#050505]/70 px-3 py-1 text-[10px] font-medium tracking-[0.18em] text-white/45 backdrop-blur-md sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00D6FF]/80" />
          {stageLabel}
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
