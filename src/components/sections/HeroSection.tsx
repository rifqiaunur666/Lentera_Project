import { ArrowRight, Play, Mic, Eye, Compass, Volume2, Sparkles } from 'lucide-react';
import { ROW_1_EYES, ROW_2_EYES, ROW_3_EYES } from '../../data/eyeImages';

export function HeroSection() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const row1Doubled = [...ROW_1_EYES, ...ROW_1_EYES, ...ROW_1_EYES];
  const row2Doubled = [...ROW_2_EYES, ...ROW_2_EYES, ...ROW_2_EYES];
  const row3Doubled = [...ROW_3_EYES, ...ROW_3_EYES, ...ROW_3_EYES];

  const workflowSteps = [
    {
      number: '1',
      title: 'Ucapkan Tujuan / Benda',
      desc: 'Pengguna menyebutkan objek yang ingin dicari melalui perintah suara alami.',
      icon: Mic,
    },
    {
      number: '2',
      title: 'Deteksi Kamera Real-Time (YOLO)',
      desc: 'Kamera pintar memindai lingkungan sekitar dan mengenali rintangan secara instan.',
      icon: Eye,
    },
    {
      number: '3',
      title: 'Analisis Posisi & Jarak',
      desc: 'Sistem menghitung posisi spasial (kiri, tengah, kanan) serta perkiraan jarak aman.',
      icon: Compass,
    },
    {
      number: '4',
      title: 'Panduan Suara AI Assistant',
      desc: 'Asisten suara membimbing langkah pengguna dengan instruksi audio yang jernih.',
      icon: Volume2,
    },
  ];

  return (
    <section id="home" className="relative w-full bg-[#FFFFFF] border-b border-slate-200 overflow-hidden">
      
      {/* 1. PHOTOGRAPHIC EYE BANNER MARQUEE WITH EDITORIAL OVERLAY */}
      <div className="relative w-full overflow-hidden select-none pt-4 pb-8 sm:pt-6 sm:pb-12 bg-white border-b border-slate-100">
        
        {/* Soft Warm Glow */}
        <div
          className="absolute bottom-[20%] left-0 w-[240px] sm:w-[420px] h-[100px] sm:h-[160px] pointer-events-none rounded-full blur-[60px] opacity-60 z-10"
          style={{
            background: 'linear-gradient(90deg, rgba(20, 184, 166, 0.4) 0%, rgba(15, 118, 110, 0.2) 60%, transparent 100%)',
          }}
        />

        {/* 3 Rows of Gliding Eyes with explicit vertical gaps */}
        <div className="relative w-full flex flex-col gap-6 sm:gap-8 lg:gap-10 overflow-hidden marquee-container bg-white">
          
          {/* Row 1: Left */}
          <div className="relative w-full h-[120px] sm:h-[170px] lg:h-[220px] overflow-hidden">
            <div className="animate-marquee-left flex items-center h-full">
              {row1Doubled.map((eye, idx) => (
                <div
                  key={`r1-${idx}`}
                  className="relative h-full w-[240px] sm:w-[360px] lg:w-[460px] shrink-0 overflow-hidden group cursor-pointer"
                >
                  <img
                    src={eye.src}
                    alt={eye.alt}
                    className="w-full h-full object-cover object-center filter saturate-[0.96] brightness-[0.98] group-hover:scale-105 transition-all duration-700"
                    loading="eager"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Row 2: Right */}
          <div className="relative w-full h-[120px] sm:h-[170px] lg:h-[220px] overflow-hidden">
            <div className="animate-marquee-right flex items-center h-full">
              {row2Doubled.map((eye, idx) => (
                <div
                  key={`r2-${idx}`}
                  className="relative h-full w-[240px] sm:w-[360px] lg:w-[460px] shrink-0 overflow-hidden group cursor-pointer"
                >
                  <img
                    src={eye.src}
                    alt={eye.alt}
                    className="w-full h-full object-cover object-center filter saturate-[0.96] brightness-[0.98] group-hover:scale-105 transition-all duration-700"
                    loading="eager"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Row 3: Left */}
          <div className="relative w-full h-[120px] sm:h-[170px] lg:h-[220px] overflow-hidden">
            <div className="animate-marquee-left-fast flex items-center h-full">
              {row3Doubled.map((eye, idx) => (
                <div
                  key={`r3-${idx}`}
                  className="relative h-full w-[240px] sm:w-[360px] lg:w-[460px] shrink-0 overflow-hidden group cursor-pointer"
                >
                  <img
                    src={eye.src}
                    alt={eye.alt}
                    className="w-full h-full object-cover object-center filter saturate-[0.96] brightness-[0.98] group-hover:scale-105 transition-all duration-700"
                    loading="eager"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Overlaid Editorial Typography */}
          <div className="absolute top-[33.3%] -translate-y-1/2 left-0 right-0 pointer-events-none z-20 max-w-7xl mx-auto px-6 sm:px-10 lg:px-14">
            <h2 className="text-[36px] sm:text-[68px] md:text-[92px] lg:text-[116px] xl:text-[132px] font-extrabold leading-none tracking-tight text-slate-900/90 select-none">
              A New Perspective
            </h2>
          </div>

          <div className="absolute top-[66.6%] -translate-y-1/2 left-0 right-0 pointer-events-none z-20 max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 flex justify-end">
            <h2 className="text-[36px] sm:text-[68px] md:text-[92px] lg:text-[116px] xl:text-[132px] font-extrabold leading-none tracking-tight text-slate-900/90 select-none text-right">
              A Better Life
            </h2>
          </div>
        </div>
      </div>

      {/* 2. PROJECT HERO INTRODUCTION & WORKFLOW OVERVIEW */}
      <div className="pt-16 pb-20 sm:pt-20 sm:pb-28 max-w-6xl mx-auto px-6 sm:px-8">
        
        {/* Headline & Description */}
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />
            <span>Prototipe Asistif Navigasi Mandiri</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.18] text-balance">
            Kacamata Pintar Lentera untuk Kemandirian Mobilitas Tunanetra
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal">
            Membantu penyandang disabilitas netra mengenali rintangan di depan dan menemukan barang harian secara mandiri melalui visi komputer real-time dan asisten suara spasial.
          </p>

          {/* Action CTAs */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => scrollTo('simulator')}
              className="px-6 py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-sm hover:shadow-md transition-all flex items-center gap-2.5 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Coba Simulasi Kacamata</span>
            </button>

            <button
              type="button"
              onClick={() => scrollTo('about')}
              className="px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-all flex items-center gap-2 cursor-pointer border border-slate-200"
            >
              <span>Pelajari Konteks & Data</span>
              <ArrowRight className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>

        {/* 4-Step Sequential Prototype Workflow (Step 1 -> Step 2 -> Step 3 -> Step 4) */}
        <div className="mt-20 sm:mt-24">
          <div className="text-center mb-10 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-teal-800 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-teal-700" />
              <span>ALUR KERJA PROTOTIPE</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Empat Langkah Sederhana Menuju Mobilitas Aman
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {workflowSteps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.number}
                  className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200 hover:border-teal-400 hover:bg-white transition-all group flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="w-8 h-8 rounded-xl bg-teal-700 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                        {s.number}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 group-hover:text-teal-700 group-hover:border-teal-200 transition-colors shadow-2xs">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    <h3 className="font-bold text-base text-slate-950 mb-2">
                      {s.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {s.desc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200 mt-6 flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-teal-700 transition-colors">
                    <span>Langkah {s.number} dari 4</span>
                    <ArrowRight className="w-4 h-4 text-teal-700 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
