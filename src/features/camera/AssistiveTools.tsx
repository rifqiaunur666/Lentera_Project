import { useCallback, useEffect, useRef, useState, type MutableRefObject, type RefObject } from 'react';
import { ScanLine, Volume2 } from 'lucide-react';
import { speechService } from '../../services/speechService';
import type { DetectedObject } from '../../services/visionService';

export type AssistiveMode = 'navigation' | 'money' | 'sign' | 'text';
type AnalysisMode = Exclude<AssistiveMode, 'navigation'>;
type Result = Record<string, unknown>;
interface AssistiveToolsProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  cameraOn: boolean;
  detectedObjects: DetectedObject[];
  mode: AssistiveMode;
  onModeChange: (mode: AssistiveMode) => void;
  commandHandlerRef: MutableRefObject<((transcript: string) => void) | null>;
}

const modes: { id: AnalysisMode; title: string; phrases: string[] }[] = [
  { id: 'money', title: 'Hitung Uang', phrases: ['hitung uang', 'kenali uang', 'cek uang', 'tambah uang', 'scan uang', 'pindai uang'] },
  { id: 'sign', title: 'Cek Rambu', phrases: ['cek rambu', 'rambu lalu lintas', 'ada rambu apa', 'baca rambu'] },
  { id: 'text', title: 'Baca Tulisan', phrases: ['baca tulisan', 'baca teks', 'bacakan ini', 'baca dokumen', 'scan tulisan', 'pindai tulisan', 'baca'] },
];

export function AssistiveTools({ videoRef, cameraOn, detectedObjects, mode, onModeChange, commandHandlerRef }: AssistiveToolsProps) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('Pilih mode fitur atau gunakan tombol bicara di atas. Semua mode memakai kamera yang sama.');
  const [result, setResult] = useState<Result | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [paused, setPaused] = useState(false);
  const busyRef = useRef(busy);
  const modeRef = useRef(mode);
  const objectsRef = useRef(detectedObjects);
  const historyRef = useRef(history);
  const pausedRef = useRef(paused);
  const stabilityRef = useRef<{ label: string; since: number; lastCapture: number } | null>(null);

  useEffect(() => { busyRef.current = busy; }, [busy]);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { objectsRef.current = detectedObjects; }, [detectedObjects]);
  useEffect(() => { historyRef.current = history; }, [history]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  const say = useCallback(async (message: string) => {
    setStatus(message);
    await speechService.speak(message);
  }, []);

  const captureAndAnalyze = useCallback(async () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || busyRef.current || modeRef.current === 'navigation') {
      if (modeRef.current !== 'navigation') await say('Kamera belum siap. Nyalakan kamera utama lalu coba lagi.');
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setStatus('Mengambil gambar dari kamera utama dan menganalisis.');
    speechService.playEarcon('found');
    if ('vibrate' in navigator) navigator.vibrate?.(100);
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    try {
      const center = objectsRef.current.find((item) => item.spatialPosition === 'tengah');
      if (!center && modeRef.current !== 'sign') await say('Arahkan objek ke tengah kamera untuk hasil yang lebih jelas.');
      const response = await fetch('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: modeRef.current, image: canvas.toDataURL('image/jpeg', 0.88) }) });
      const data = await response.json() as Result & { error?: string };
      if (!response.ok) throw new Error(data.error || `Analisis tidak tersedia (HTTP ${response.status}).`);
      setResult(data);
      if (modeRef.current === 'money') {
        if (data.perlu_foto_ulang) await say(String(data.alasan_ulang || 'Gambar belum jelas. Silakan ambil ulang.'));
        else if (data.terdeteksi && Number(data.subtotal_foto) > 0) {
          const subtotal = Number(data.subtotal_foto);
          const total = [...historyRef.current, subtotal].reduce((sum, amount) => sum + amount, 0);
          setHistory((previous) => [...previous, subtotal]);
          setPaused(true);
          await say(`${String(data.kalimat_tts || 'Uang terdeteksi.')} Total saat ini ${total.toLocaleString('id-ID')} rupiah. Tunjukkan uang berikutnya atau katakan selesai.`);
        } else await say(String(data.kalimat_tts || 'Uang belum terdeteksi. Silakan coba arahkan kembali.'));
      } else if (modeRef.current === 'sign') await say(String(data.kalimat_tts || 'Rambu tidak terdeteksi dengan jelas.'));
      else await say(String(data.ringkasan || data.teks_lengkap || 'Tulisan tidak terdeteksi.'));
    } catch (error) {
      await say(error instanceof Error && error.message ? `${error.message} Silakan coba lagi.` : 'Maaf, gambar kurang jelas atau koneksi terganggu. Silakan arahkan kembali.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [say, videoRef]);

  const handleCommand = useCallback(async (transcript: string) => {
    const command = transcript.toLowerCase();
    const chosen = modes.find((item) => item.phrases.some((phrase) => command.includes(phrase)));
    if (chosen) {
      // Terapkan mode langsung sebelum menangkap frame agar perintah suara
      // tidak berhenti hanya pada perpindahan tab/mode.
      modeRef.current = chosen.id;
      onModeChange(chosen.id);
      setResult(null);
      setPaused(false);
      pausedRef.current = false;
      await captureAndAnalyze();
      return;
    }
    if (command.includes('total berapa') || command.includes('jumlahkan')) { await say(`Total saat ini ${historyRef.current.reduce((a, b) => a + b, 0).toLocaleString('id-ID')} rupiah.`); return; }
    if (command.includes('hapus terakhir')) {
      const last = historyRef.current.at(-1) || 0;
      const next = historyRef.current.slice(0, -1);
      historyRef.current = next;
      setHistory(next);
      setPaused(false);
      await say(last ? `Pemindaian terakhir sebesar ${last.toLocaleString('id-ID')} rupiah dihapus. Total sekarang ${next.reduce((a, b) => a + b, 0).toLocaleString('id-ID')} rupiah.` : 'Belum ada uang yang dapat dihapus.');
      return;
    }
    if (command.includes('reset hitungan') || command.includes('ulang dari nol')) { historyRef.current = []; setHistory([]); setPaused(false); await say('Hitungan direset ke nol rupiah.'); return; }
    if (command.includes('lanjutkan') && result) { await say(String(result.teks_lengkap || 'Tidak ada bacaan untuk dilanjutkan.')); return; }
    if (command.includes('lanjut') || command.includes('tambah lagi')) { setPaused(false); pausedRef.current = false; await say('Silakan tunjukkan uang berikutnya.'); return; }
    if (command.includes('ulangi') && result) { await say(String(result.teks_lengkap || result.kalimat_tts || result.ringkasan || 'Belum ada hasil untuk diulangi.')); return; }
    if (command.includes('baca lengkap') && result) { await say(String(result.teks_lengkap || 'Teks lengkap tidak tersedia.')); return; }
    if (command.includes('berhenti') || command.includes('stop')) { speechService.stopAll(); setStatus('Pembacaan dihentikan.'); return; }
    if (command.includes('jeda')) { speechService.stopAll(); setStatus('Pembacaan dijeda.'); return; }
    if (command.includes('ringkas') && result) { await say(String(result.ringkasan || 'Ringkasan tidak tersedia.')); return; }
    if (command.includes('selesai')) { await say('Sesi pemindaian selesai.'); return; }
    if (command.includes('pindai') || command.includes('scan') || command.includes('foto') || command.includes('ambil gambar') || command.includes('baca sekarang') || command.includes('hitung ini') || command.trim() === 'baca') { setPaused(false); pausedRef.current = false; await captureAndAnalyze(); return; }
    await say('Perintah belum dikenali. Katakan pindai atau sebutkan nama fitur.');
  }, [captureAndAnalyze, onModeChange, result, say]);

  useEffect(() => {
    commandHandlerRef.current = (transcript) => { void handleCommand(transcript); };
    return () => { commandHandlerRef.current = null; };
  }, [commandHandlerRef, handleCommand]);

  useEffect(() => {
    // Hitung Uang hanya dipindai saat tombol 'Pindai sekarang' ditekan.
    if (!cameraOn || mode === 'navigation' || mode === 'money' || paused) { stabilityRef.current = null; return; }
    const timer = window.setInterval(() => {
      if (busyRef.current) return;
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;
      const candidate = objectsRef.current.find((item) => {
        if (modeRef.current === 'sign') return /traffic light|stop sign/i.test(item.class) && item.spatialPosition === 'tengah';
        const [x, y, w, h] = item.bbox;
        const width = video.videoWidth || 640;
        const height = video.videoHeight || 480;
        return item.spatialPosition === 'tengah' && x > width * 0.08 && y > height * 0.08 && x + w < width * 0.92 && y + h < height * 0.92 && w / width > 0.12 && w / width < 0.82;
      });
      if (!candidate) { stabilityRef.current = null; return; }
      const previous = stabilityRef.current;
      if (!previous || previous.label !== candidate.class) {
        stabilityRef.current = { label: candidate.class, since: Date.now(), lastCapture: previous?.lastCapture ?? 0 };
        return;
      }
      if (Date.now() - previous.since >= 1200 && Date.now() - previous.lastCapture > 7000) {
        stabilityRef.current = { ...previous, since: Date.now(), lastCapture: Date.now() };
        void captureAndAnalyze();
      }
    }, 300);
    return () => window.clearInterval(timer);
  }, [cameraOn, captureAndAnalyze, mode, paused, videoRef]);

  const repeat = () => { void say(String(result?.teks_lengkap || result?.kalimat_tts || result?.ringkasan || status)); };
  const activeMode = modes.find((item) => item.id === mode);

  return <div className="simulator-tools space-y-4" aria-label="Mode analisis tambahan">
    <div className="space-y-1.5">
      <h4 className="text-[15px] font-bold text-[#261806]">Mode analisis lainnya</h4>
      <p className="text-[13px] leading-relaxed text-[#6d5940]">Pilih fungsi yang ingin digunakan dengan kamera yang sama.</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2" role="group" aria-label="Pilih mode kamera">
        <button type="button" aria-pressed={mode === 'navigation'} onClick={() => onModeChange('navigation')} className={`min-h-11 rounded-xl border px-3 text-sm font-bold ${mode === 'navigation' ? 'bg-teal-700 text-white border-teal-700' : 'bg-[#fcfaf6] text-[#261806] border-[#e5d9c8]'}`}>Deteksi objek</button>
        {modes.map((item) => <button key={item.id} type="button" aria-pressed={mode === item.id} onClick={() => { onModeChange(item.id); setResult(null); setPaused(false); pausedRef.current = false; setStatus(`${item.title} dipilih. Kamera yang sama akan digunakan.`); }} className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-300 ${mode === item.id ? 'bg-teal-700 text-white border-teal-700' : 'bg-[#fcfaf6] text-[#261806] border-[#e5d9c8]'}`}>{item.title}</button>)}
      </div>
    </div>
    {mode !== 'navigation' && <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200 space-y-3">
      <div className="flex items-center justify-between gap-2"><strong className="text-sm text-teal-950">{activeMode?.title}</strong><button type="button" onClick={repeat} aria-label="Ulangi status atau hasil dengan suara" className="p-2 rounded-lg border border-teal-200 bg-white text-teal-800"><Volume2 className="w-4 h-4"/></button></div>
      <p role="status" aria-live="assertive" className="text-sm text-slate-900">{status}</p>
      <div className="flex flex-wrap gap-2"><button type="button" onClick={() => void captureAndAnalyze()} disabled={!cameraOn || busy || (mode === 'money' && paused)} className="min-h-12 px-4 rounded-xl bg-teal-800 text-white font-bold inline-flex items-center gap-2 disabled:opacity-50"><ScanLine/>{busy ? 'Menganalisis…' : paused ? 'Katakan lanjut' : 'Pindai sekarang'}</button>
        {mode === 'money' && <><button type="button" onClick={() => void handleCommand('total berapa')} className="min-h-12 px-3 rounded-xl bg-white border border-teal-200 text-teal-900 font-semibold">Total: {history.reduce((a, b) => a + b, 0).toLocaleString('id-ID')} rupiah</button><button type="button" onClick={() => void handleCommand('hapus terakhir')} className="min-h-12 px-3 rounded-xl bg-white border border-teal-200 text-teal-900 font-semibold">Hapus terakhir</button><button type="button" onClick={() => void handleCommand('reset hitungan')} className="min-h-12 px-3 rounded-xl bg-white border border-teal-200 text-teal-900 font-semibold">Reset</button><button type="button" onClick={() => { setPaused(false); pausedRef.current = false; }} className="min-h-12 px-3 rounded-xl bg-white border border-teal-200 text-teal-900 font-semibold">Lanjut / tambah lagi</button></>}
      </div>
      {result && <div className="p-4 rounded-xl bg-white border border-teal-100 space-y-3" aria-live="polite">
        <strong className="text-sm text-slate-950">Hasil pemindaian</strong>
        {mode === 'money' && <>
          <ul className="space-y-2">{(Array.isArray(result.daftar_uang) ? result.daftar_uang : []).map((item, index) => {
            const money = item as { nominal?: number; jumlah?: number; jenis?: string };
            return <li key={`${money.nominal}-${index}`} className="flex justify-between gap-3 text-sm text-slate-800"><span>{money.jumlah || 1} {money.jenis || 'uang'} × Rp{Number(money.nominal || 0).toLocaleString('id-ID')}</span><strong>Rp{(Number(money.nominal || 0) * Number(money.jumlah || 1)).toLocaleString('id-ID')}</strong></li>;
          })}</ul>
          <div className="border-t border-slate-200 pt-3 flex justify-between font-bold text-slate-950"><span>Subtotal foto</span><span>Rp{Number(result.subtotal_foto || 0).toLocaleString('id-ID')}</span></div>
        </>}
        {mode === 'sign' && <div className="space-y-2 text-sm text-slate-800"><p><strong>{String(result.nama_rambu || 'Tidak ada rambu teridentifikasi')}</strong>{result.kategori ? ` · ${String(result.kategori).replaceAll('_', ' ')}` : ''}</p><p>Posisi: {String(result.posisi || 'tidak diketahui')}</p><p className="font-semibold">{String(result.saran_keselamatan_tunanetra || '')}</p></div>}
        {mode === 'text' && <div className="space-y-2 text-sm text-slate-800"><p className="font-semibold">{String(result.jenis_objek || 'Tulisan')}</p><p className="leading-relaxed">{String(result.ringkasan || 'Tidak ada ringkasan.')}</p>{Boolean(result.peringatan_keterbacaan) && <p className="text-amber-800">{String(result.peringatan_keterbacaan)}</p>}<details><summary className="cursor-pointer font-bold text-teal-900">Lihat teks lengkap</summary><p className="mt-2 whitespace-pre-wrap leading-relaxed">{String(result.teks_lengkap || '')}</p></details></div>}
      </div>}
    </div>}
  </div>;
}
