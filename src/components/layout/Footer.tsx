import { ArrowUp, Shield } from 'lucide-react';
import type { Language } from '../../types';

interface FooterProps {
  language: Language;
}

export function Footer({ language }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="py-12 bg-[#F8FAFC] border-t border-slate-200 text-slate-600 text-xs">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-md bg-teal-700 text-white flex items-center justify-center font-bold text-xs">
                L
              </div>
              <span className="font-extrabold text-base text-slate-900 tracking-tight">
                Lentera<span className="text-teal-700">.</span>
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                PROTOTIPE ASISTIF AI
              </span>
            </div>
            <p className="text-slate-600 text-xs max-w-md leading-relaxed">
              {language === 'id'
                ? 'Prototipe kacamata pintar navigasi spasial dan asisten suara AI untuk kemandirian penyandang disabilitas netra.'
                : 'AI-powered smart glasses navigation and spatial voice assistant prototype for visually impaired mobility.'}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={scrollToTop}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 transition-all font-semibold text-xs cursor-pointer shadow-xs"
            >
              <span>{language === 'id' ? 'Kembali ke Atas' : 'Back to Top'}</span>
              <ArrowUp className="w-3.5 h-3.5 text-teal-700" />
            </button>
          </div>
        </div>

        {/* Accessibility & Copyright Footer */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-medium text-slate-500">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-teal-700 shrink-0" />
            <span>
              {language === 'id'
                ? 'Aksesibilitas Teruji: Kontras Tinggi WCAG AA • Desain Bersih Bebas Polusi Visual • Dukungan Suara Indonesia'
                : 'Accessibility Tested: WCAG AA High Contrast • Human-Centered Clean Design • Indonesian Voice Synthesis'}
            </span>
          </div>

          <div>
            © 2026 Lentera Project. Hak cipta dilindungi undang-undang.
          </div>
        </div>
      </div>
    </footer>
  );
}
