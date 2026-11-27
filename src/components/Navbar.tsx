import { useState } from 'react';
import { Volume2, VolumeX, Menu, X, ArrowUpRight, Sparkles } from 'lucide-react';
import { speechService } from '../services/speechService';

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

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all">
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

        {/* Center Nav Links (Exact 4 Items: Home, About, Features, Contact) */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => scrollTo('home')}
            className="hover:text-slate-950 transition-colors cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => scrollTo('about')}
            className="hover:text-slate-950 transition-colors cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => scrollTo('features')}
            className="hover:text-slate-950 transition-colors cursor-pointer"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className="hover:text-slate-950 transition-colors cursor-pointer"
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
            onClick={() => scrollTo('contact')}
            className="block w-full text-left py-2 font-semibold text-slate-800"
          >
            Contact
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
