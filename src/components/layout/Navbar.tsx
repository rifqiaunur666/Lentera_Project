import { useState } from 'react';
import { Volume2, VolumeX, Menu, X, ArrowUpRight, Sparkles, Mic } from 'lucide-react';
import { speechService } from '../../services/speechService';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    speechService.setSoundEnabled(next);
  };

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const routeVoiceCommand = () => {
    const recognition = speechService.createRecognition((transcript) => {
      recognition?.stop();
      const query = transcript.toLowerCase();
      if (/(hitung uang|kenali uang|cek uang|tambah uang)/.test(query)) {
        window.dispatchEvent(new CustomEvent('lentera-mode', { detail: 'money' }));
      } else if (/(cek rambu|rambu lalu lintas|ada rambu apa|baca rambu)/.test(query)) {
        window.dispatchEvent(new CustomEvent('lentera-mode', { detail: 'sign' }));
      } else if (/(baca tulisan|baca teks|bacakan ini|baca dokumen)/.test(query)) {
        window.dispatchEvent(new CustomEvent('lentera-mode', { detail: 'text' }));
      }
      window.setTimeout(() => document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth' }), 50);
    });
    recognition?.start();
  };

  return (
    <header className="sticky top-0 z-50 w-full nav-glass-header transition-all">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2.5 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-lg"
        >
          <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-base shadow-sm">
            L
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">
            Lentera<span className="text-teal-700">.</span>
          </span>
        </button>

        {/* Main navigation: Home, About, Features, Tech, Contact */}
        <nav className="nav-glass-pill hidden md:flex items-center text-sm font-semibold">
          <button
            type="button"
            onClick={() => scrollTo('home')}
            className="nav-glass-link transition-colors cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => scrollTo('about')}
            className="nav-glass-link transition-colors cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => scrollTo('features')}
            className="nav-glass-link transition-colors cursor-pointer"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollTo('tech')}
            className="nav-glass-link transition-colors cursor-pointer"
          >
            Tech
          </button>
          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className="nav-glass-link transition-colors cursor-pointer"
          >
            Contact
          </button>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-3">
          {/* Sound Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Matikan Suara Audio' : 'Aktifkan Suara Audio'}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200"
            title={soundEnabled ? 'Audio Aktif' : 'Audio Diredam'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-teal-700" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          {/* Primary CTA: Coba Simulasi Kacamata */}
          <button
            type="button"
            onClick={() => scrollTo('simulator')}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Coba Simulasi Kacamata</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
          </button>

          <button type="button" onClick={routeVoiceCommand} aria-label="Perintah suara untuk membuka fitur uang, rambu, atau baca tulisan" className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-teal-700 text-teal-900 text-xs font-bold hover:bg-teal-50">
            <Mic className="w-4 h-4" /><span>Perintah fitur</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-3">
          <button
            type="button"
            onClick={() => scrollTo('home')}
            className="block w-full text-left py-2 font-semibold text-slate-800"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => scrollTo('about')}
            className="block w-full text-left py-2 font-semibold text-slate-800"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => scrollTo('features')}
            className="block w-full text-left py-2 font-semibold text-slate-800"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollTo('tech')}
            className="block w-full text-left py-2 font-semibold text-slate-800"
          >
            Tech
          </button>
          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className="block w-full text-left py-2 font-semibold text-slate-800"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => { setMobileMenuOpen(false); routeVoiceCommand(); }}
            className="w-full py-3 rounded-xl border border-teal-700 text-teal-900 font-bold flex items-center justify-center gap-2"
            aria-label="Perintah suara untuk membuka fitur uang, rambu, atau baca tulisan"
          >
            <Mic className="w-4 h-4" /> Perintah fitur suara
          </button>
          <button
            type="button"
            onClick={() => scrollTo('simulator')}
            className="w-full mt-2 py-3 rounded-xl bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Coba Simulasi Kacamata</span>
          </button>
        </div>
      )}
    </header>
  );
}
