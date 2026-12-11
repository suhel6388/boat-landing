import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sony WH‑1000XM6 — Silence, Perfected.",
  description:
    "Flagship wireless noise cancelling, re‑engineered for a world that never stops. Experience precision acoustics, adaptive multi-microphone ANC, and lifelike sound.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark h-full antialiased`}>
      <body className="min-h-full bg-[#050505] font-sans text-white/90 selection:bg-[#0050FF]/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
