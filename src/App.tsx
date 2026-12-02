import { useLenis } from './hooks/useLenis';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { FeaturesSection } from './components/sections/FeaturesSection';
import { ContactSection } from './components/sections/ContactSection';

export function App() {
  // Initialize Lenis Smooth Scroll for fluid momentum scrolling
  useLenis();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* 1. STICKY MINIMAL NAVBAR (Home, About, Features, Contact) */}
      <Navbar />

      <main className="flex-1">
        {/* BAGIAN 1: HOME (Figma Animated Gliding Eyes Banner + Hero + 4-Step Sequential Workflow) */}
        <HeroSection />

        {/* BAGIAN 2: ABOUT (Konteks Tunanetra, Data WHO/Kemenkes & Misi Proyek Lentera) */}
        <AboutSection />

        {/* BAGIAN 3: FEATURES (Area 1: 3D Three.js Smart Glasses + Area 2: Live Camera YOLO & AI Voice Simulator) */}
        <FeaturesSection />

        {/* BAGIAN 4: CONTACT (Kolaborasi, Uji Coba Lapangan & Form Pesan) */}
        <ContactSection />
      </main>

      {/* FOOTER ACCESSIBILITY */}
      <Footer language="id" />
    </div>
  );
}

export default App;
