import Navbar from "@/components/Navbar";
import HeadphoneScrollCanvas from "@/components/HeadphoneScrollCanvas";
import SpecsSection from "@/components/SpecsSection";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-[#050505] text-white/90">
      <Navbar />
      <HeadphoneScrollCanvas />
      <SpecsSection />
    </main>
  );
}
