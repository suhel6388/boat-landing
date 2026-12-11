import Navbar from "@/components/Navbar";
import HeadphoneScrollCanvas from "@/components/HeadphoneScrollCanvas";
import AboutProductSection from "@/components/AboutProductSection";
import FeaturesSection from "@/components/FeaturesSection";
import SpecsSection from "@/components/SpecsSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-[#050505] text-white/90">
      <Navbar />
      <HeadphoneScrollCanvas />
      <AboutProductSection />
      <FeaturesSection />
      <SpecsSection />
      <Footer />
    </main>
  );
}
