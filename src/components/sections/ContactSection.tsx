import { useState } from 'react';
import { Mail, Send, CheckCircle2, HeartHandshake, MapPin } from 'lucide-react';
import confetti from 'canvas-confetti';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setSubmitted(true);
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
      });
    } catch {}

    setTimeout(() => {
      setName('');
      setEmail('');
      setMessage('');
      setSubmitted(false);
    }, 5000);
  };

  return (
    <section id="contact" className="py-20 sm:py-28 bg-[#FFFFFF] border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold tracking-wide">
            <HeartHandshake className="w-3.5 h-3.5 text-teal-700" />
            <span>Kolaborasi & Masukan Proyek</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight">
            Mari Berkolaborasi untuk Aksesibilitas yang Lebih Baik
          </h2>

          <p className="text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Kami menyambut uji coba bersama komunitas penyandang tunanetra, kemitraan riset akademis, dan masukan dari pemerhati teknologi asistif.
          </p>
        </div>

        {/* Contact Layout: Info Box + Clean Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Contact Channels & Context */}
          <div className="lg:col-span-5 p-8 rounded-2xl bg-slate-50 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h3 className="font-extrabold text-xl text-slate-950 mb-2">
                Terhubung dengan Tim Lentera
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Setiap masukan dari pengguna lapangan dan mitra sangat berharga bagi penyempurnaan akurasi suara dan kenyamanan prototipe kacamata pintar ini.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-3.5 text-slate-800">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-teal-700 shadow-2xs shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-950 text-xs">Email Kontak Riset</div>
                  <div className="text-slate-600 text-xs">inquiry@lentera-project.id</div>
                </div>
              </div>

              <div className="flex items-center gap-3.5 text-slate-800">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-teal-700 shadow-2xs shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-950 text-xs">Laboratorium Inovasi</div>
                  <div className="text-slate-600 text-xs">Kelompok 6 • Proyek Prototipe Asistif AI</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 leading-relaxed">
              💡 <strong>Komitmen Inklusivitas:</strong> Kami merancang prototipe ini dengan prinsip <em>Co-Design</em>, di mana masukan langsung dari penyandang disabilitas netra menjadi kompas utama pengembangan.
            </div>
          </div>

          {/* Right Column: Working Clean Message Form */}
          <div className="lg:col-span-7 p-8 rounded-2xl bg-white border border-slate-200 shadow-sm">
            {submitted ? (
              <div className="py-12 text-center space-y-4 animate-fade-in">
                <div className="w-16 h-16 rounded-full bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-950">Pesan Berhasil Terkirim!</h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-md mx-auto">
                    Terima kasih atas masukan dan ketertarikan Anda. Tim kami akan segera menanggapi korespondensi Anda.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="text-xs font-bold text-slate-800 block">
                      Nama Lengkap
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Masukkan nama Anda"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700 text-slate-900 transition-all font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="text-xs font-bold text-slate-800 block">
                      Alamat Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700 text-slate-900 transition-all font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="text-xs font-bold text-slate-800 block">
                    Pesan / Kebutuhan Uji Coba Demo
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tuliskan pesan, pertanyaan, atau masukan Anda..."
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700 text-slate-900 transition-all font-medium resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Pesan</span>
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
