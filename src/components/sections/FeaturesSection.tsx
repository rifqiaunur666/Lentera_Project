import { Sparkles } from 'lucide-react';
import { CameraVisionSimulator } from '../../features/camera/CameraVisionSimulator';
import { Glasses3DExplorer } from '../visualization/Glasses3DExplorer';

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-28 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 space-y-16 sm:space-y-20">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-teal-700" />
            <span>Fitur & Pengujian Interaktif</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight leading-tight">
            Eksplorasi Fitur Pintar Kacamata Lentera
          </h2>

          <p className="text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Uji coba langsung kemampuan deteksi objek berbasis kamera dan panduan suara spasial, serta jelajahi arsitektur kacamata 3D secara interaktif.
          </p>
        </div>

        {/* SUB-BAGIAN 1: Simulasi Kacamata & Live Kamera Interaktif (Prototype Mode) */}
        <div className="space-y-4">
          <CameraVisionSimulator />
        </div>

        {/* SUB-BAGIAN 2: Visualisasi 3D Kacamata & Fitur Pendukung (Three.js) */}
        <div className="space-y-4">
          <Glasses3DExplorer />
        </div>

      </div>
    </section>
  );
}
