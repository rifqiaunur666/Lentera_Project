import { Target, Users, ShieldCheck, HeartHandshake, Eye } from 'lucide-react';

export function AboutSection() {
  const stats = [
    {
      value: '2,2 Miliar+',
      title: 'Jiwa Mengalami Gangguan Penglihatan',
      subtitle: 'Secara global, setidaknya 2,2 miliar orang hidup dengan gangguan penglihatan jarak dekat maupun jauh.',
      source: 'Sumber: Organisasi Kesehatan Dunia (WHO)',
    },
    {
      value: '81%',
      title: 'Katarak pada Lansia Indonesia',
      subtitle: 'Sebagian besar kasus kebutaan terjadi pada usia produktif lanjut dan membutuhkan pendamping harian.',
      source: 'Sumber: Kemenkes RI & PERDAMI',
    },
    {
      value: '36%',
      title: 'Akses Alat Bantu yang Terpenuhi',
      subtitle: 'Hanya sepertiga penderita kelainan penglihatan yang mendapatkan koreksi dan alat bantu yang tepat.',
      source: 'Sumber: Global Vision Report (WHO)',
    },
  ];

  return (
    <section id="about" className="py-20 sm:py-28 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold tracking-wide">
            <Users className="w-3.5 h-3.5 text-teal-700" />
            <span>Konteks Sosial & Urgensi Aksesibilitas</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight leading-tight">
            Tantangan Nyata di Setiap Langkah Tunanetra
          </h2>

          <p className="text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Bagi penyandang disabilitas netra, ruang publik dan lingkungan rumah menyimpan berbagai rintangan tak terduga—mulai dari undakan tangga curam, penghalang setinggi kepala, hingga kesulitan menemukan barang penting tanpa bantuan orang lain.
          </p>
        </div>

        {/* 3 Clean Scannable Data Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {stats.map((item) => (
            <div
              key={item.value}
              className="p-8 rounded-2xl bg-white border border-slate-200 hover:border-teal-300 transition-all shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="text-4xl sm:text-5xl font-extrabold text-teal-700 tracking-tight mb-3">
                  {item.value}
                </div>
                <h3 className="font-bold text-slate-900 text-base mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>

              <div className="pt-5 border-t border-slate-100 mt-6">
                <span className="text-xs font-semibold text-slate-400">
                  {item.source}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Project Mission & Dedicated Solution Box */}
        <div className="p-8 sm:p-10 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-teal-800 font-bold text-xs uppercase tracking-wider">
                <Target className="w-4 h-4 text-teal-700" />
                <span>Misi Proyek Lentera</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                Mengubah Informasi Visual Menjadi Suara yang Mandiri
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                Kacamata pintar <strong>Lentera</strong> dirancang khusus sebagai alat bantu komplementer cerdas. Perangkat ini memproses dunia visual di depan mata pengguna melalui computer vision real-time dan mengartikannya secara instan lewat instruksi suara Bahasa Indonesia, tanpa menyumbat pendengaran alami pengguna.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto shrink-0 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0" />
                <div>
                  <div className="font-bold text-slate-900">Privasi Terjaga</div>
                  <div className="text-slate-600 text-xs">Komputasi visi lokal</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <HeartHandshake className="w-5 h-5 text-teal-700 shrink-0" />
                <div>
                  <div className="font-bold text-slate-900">Prinsip Co-Design</div>
                  <div className="text-slate-600 text-xs">Bersama komunitas netra</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3 sm:col-span-2">
                <Eye className="w-5 h-5 text-teal-700 shrink-0" />
                <div>
                  <div className="font-bold text-slate-900">Audio Spasial Nyaman</div>
                  <div className="text-slate-600 text-xs">Telinga tetap awas mendengar lingkungan sekitar</div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
