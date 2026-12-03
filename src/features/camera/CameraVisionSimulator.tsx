import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  CameraOff,
  Mic,
  Volume2,
  VolumeX,
  Search,
  RotateCcw,
  Sparkles,
  Layers,
} from 'lucide-react';
import { speechService } from '../../services/speechService';
import { visionService, type DetectedObject } from '../../services/visionService';
import { AssistiveTools, type AssistiveMode } from './AssistiveTools';

export function CameraVisionSimulator() {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [searchTarget, setSearchTarget] = useState('kursi');
  const [inputVal, setInputVal] = useState('');
  const [detectedObjects, setDetectedObjects] = useState<DetectedObject[]>([]);
  const [guidanceMessage, setGuidanceMessage] = useState<string>(
    'Tekan tombol bicara untuk menyebutkan objek yang dicari, atau pilih salah satu objek di bawah.'
  );
  const [modelLoading, setModelLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isSampleMode, setIsSampleMode] = useState(false);
  const [assistiveMode, setAssistiveMode] = useState<AssistiveMode>('navigation');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastAnnounceTimeRef = useRef<number>(0);
  const cameraStartLockRef = useRef(false);
  const mountedRef = useRef(false);
  const assistiveModeRef = useRef<AssistiveMode>(assistiveMode);
  const assistiveCommandHandlerRef = useRef<((transcript: string) => void) | null>(null);

  useEffect(() => { assistiveModeRef.current = assistiveMode; }, [assistiveMode]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }
    };
  }, []);

  // Exact 6 high-contrast objects for a balanced 3x2 grid (no orphaned chips!)
  const quickObjects = ['Kursi', 'Botol', 'Pintu', 'Tangga', 'Ponsel', 'Orang'];

  // Initialize COCO-SSD Model on Mount
  useEffect(() => {
    let mounted = true;
    visionService.loadModel().then(() => {
      if (mounted) setModelLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Draw Realistic Sample Room on Canvas for instant fallback testing
  const drawSampleScene = useCallback(() => {
    const canvas = sampleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Room background
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, h * 0.58, w, h * 0.42);

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.58);
    ctx.lineTo(w, h * 0.58);
    ctx.stroke();

    // Chair on left
    ctx.fillStyle = '#334155';
    ctx.fillRect(w * 0.14, h * 0.44, w * 0.18, h * 0.44);
    ctx.fillStyle = '#475569';
    ctx.fillRect(w * 0.16, h * 0.46, w * 0.14, h * 0.18);

    // Table in center
    ctx.fillStyle = '#64748B';
    ctx.fillRect(w * 0.38, h * 0.52, w * 0.34, h * 0.34);

    // Bottle on table
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(w * 0.48, h * 0.4, w * 0.05, h * 0.18);
    ctx.fillStyle = '#14B8A6';
    ctx.fillRect(w * 0.49, h * 0.36, w * 0.03, h * 0.04);

    // Person on right
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.3, w * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(w * 0.76, h * 0.38, w * 0.12, h * 0.48);
  }, []);

  useEffect(() => {
    if (isSampleMode) {
      drawSampleScene();
    }
  }, [isSampleMode, drawSampleScene]);

  // Start Camera
  const startCamera = async () => {
    if (cameraStartLockRef.current || cameraStarting || cameraActive) return;
    cameraStartLockRef.current = true;
    setCameraStarting(true);
    setCameraError('');
    speechService.playEarcon('ping');
    let stream: MediaStream | null = null;
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser ini tidak menyediakan akses kamera. Buka situs melalui HTTPS atau localhost.');
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
      } catch (firstError) {
        const name = firstError instanceof DOMException ? firstError.name : '';
        if (!['OverconstrainedError', 'NotFoundError'].includes(name)) throw firstError;
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        stream = null;
        return;
      }

      const video = videoRef.current;
      if (!video || !stream) throw new Error('Tampilan kamera belum siap. Muat ulang halaman dan coba lagi.');
      streamRef.current = stream;
      video.srcObject = stream;
      await new Promise<void>((resolve, reject) => {
        if (video.readyState >= HTMLMediaElement.HAVE_METADATA) { resolve(); return; }
        const timeout = window.setTimeout(() => reject(new Error('Kamera terlalu lama dibuka. Periksa apakah kamera sedang dipakai aplikasi lain.')), 10000);
        video.onloadedmetadata = () => { window.clearTimeout(timeout); resolve(); };
        video.onerror = () => { window.clearTimeout(timeout); reject(new Error('Video kamera tidak dapat dimuat.')); };
      });
      await video.play();
      if (!video.videoWidth || !video.videoHeight) throw new Error('Kamera terbuka tetapi belum mengirim gambar. Coba tutup aplikasi lain yang memakai kamera.');
      setCameraActive(true);
      setIsSampleMode(false);
      setCameraError('');
      const msg = 'Kamera aktif. Arahkan ke objek di depan Anda.';
      setGuidanceMessage(msg);
      if (soundEnabled) void speechService.speak(msg);
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
        videoRef.current.onloadedmetadata = null;
      }
      streamRef.current = null;
      if (mountedRef.current) {
        setCameraActive(false);
        setIsSampleMode(false);
        setDetectedObjects([]);
      }
      canvasRef.current?.getContext('2d')?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      const name = error instanceof DOMException ? error.name : '';
      let message = error instanceof Error ? error.message : 'Kamera gagal dibuka. Periksa izin kamera dan coba lagi.';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') message = 'Izin kamera ditolak. Izinkan kamera untuk situs ini di pengaturan browser, lalu coba lagi.';
      else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') message = 'Kamera tidak ditemukan. Sambungkan atau pilih kamera yang berfungsi, lalu coba lagi.';
      else if (name === 'NotReadableError' || name === 'TrackStartError') message = 'Kamera sedang dipakai aplikasi lain atau tidak dapat dibaca. Tutup aplikasi tersebut lalu coba lagi.';
      else if (name === 'SecurityError') message = 'Browser memblokir kamera. Buka situs menggunakan HTTPS dan izinkan akses kamera.';
      if (mountedRef.current) {
        setCameraError(message);
        setGuidanceMessage(message);
        if (soundEnabled) void speechService.speak(message);
      }
    } finally {
      cameraStartLockRef.current = false;
      if (mountedRef.current) setCameraStarting(false);
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
      videoRef.current.onloadedmetadata = null;
    }
    setCameraActive(false);
    setCameraError('');
    setIsSampleMode(false);
    setDetectedObjects([]);
    canvasRef.current?.getContext('2d')?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  // Voice Search Input
  const handleVoiceSearch = () => {
    speechService.playEarcon('ping');
    setIsListening(true);
    setGuidanceMessage('Mendengarkan... Silakan sebutkan objek yang dicari.');

    let rec: ReturnType<typeof speechService.createRecognition>;
    rec = speechService.createRecognition(
      (transcript: string) => {
        rec?.stop();
        setIsListening(false);
        setInputVal(transcript);
        const query = transcript.toLowerCase();
        const feature = query.match(/hitung uang|kenali uang|cek uang|tambah uang|scan uang|pindai uang|cek rambu|rambu lalu lintas|ada rambu apa|baca rambu|baca tulisan|baca teks|bacakan ini|baca dokumen|scan tulisan|pindai tulisan/);
        if (feature) {
          assistiveCommandHandlerRef.current?.(feature[0]);
        } else if (assistiveModeRef.current !== 'navigation') {
          assistiveCommandHandlerRef.current?.(transcript);
        } else executeSearch(transcript);
      },
      (listening: boolean) => setIsListening(listening),
      () => {
        setIsListening(false);
        setGuidanceMessage('Suara tidak tertangkap. Silakan tekan tombol dan bicara lagi.');
      }
    );

    if (rec) {
      rec.start();
    }
  };

  useEffect(() => {
    const route = (event: Event) => {
      const requested = (event as CustomEvent<AssistiveMode>).detail;
      if (requested === 'money' || requested === 'sign' || requested === 'text' || requested === 'navigation') {
        if (requested === 'navigation') {
          assistiveModeRef.current = requested;
          setAssistiveMode(requested);
        } else {
          const phrase = requested === 'money' ? 'hitung uang' : requested === 'sign' ? 'cek rambu' : 'baca tulisan';
          assistiveCommandHandlerRef.current?.(phrase);
        }
      }
    };
    window.addEventListener('lentera-mode', route);
    return () => window.removeEventListener('lentera-mode', route);
  }, []);

  // Execute Search Target
  const executeSearch = (query: string) => {
    const { indonesianTarget } = visionService.parseSearchTarget(query);
    setSearchTarget(indonesianTarget);
    const msg = `Mencari ${indonesianTarget}. Mengarahkan sensor visual kacamata...`;
    setGuidanceMessage(msg);
    if (soundEnabled) speechService.speak(msg);
  };

  // Repeat Audio Guidance
  const handleRepeatGuidance = () => {
    if (soundEnabled) {
      speechService.playEarcon('found');
      speechService.speak(guidanceMessage);
    }
  };

  // Toggle Sound Mute
  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    speechService.setSoundEnabled(next);
  };

  // Real-Time Detection Loop
  useEffect(() => {
    let isCancelled = false;

    const runLoop = async () => {
      let source: HTMLVideoElement | HTMLCanvasElement | null = null;

      if (cameraActive && videoRef.current && videoRef.current.readyState >= 2) {
        source = videoRef.current;
      } else if (isSampleMode && sampleCanvasRef.current) {
        source = sampleCanvasRef.current;
      }

      if (source && !modelLoading) {
        let objects: DetectedObject[] = [];

        if (isSampleMode) {
          const w = 640;
          const h = 480;
          objects = [
            {
              id: 'sample-chair',
              class: 'chair',
              labelId: 'kursi',
              score: 94,
              bbox: [w * 0.14, h * 0.44, w * 0.18, h * 0.44],
              spatialPosition: 'kiri',
              estimatedDistanceMeters: 1.5,
              guidanceText: 'Kursi terdeteksi di sebelah kiri Anda, sekitar 1,5 meter di depan.',
              isTargetMatch: searchTarget.toLowerCase().includes('kursi'),
            },
            {
              id: 'sample-bottle',
              class: 'bottle',
              labelId: 'botol',
              score: 96,
              bbox: [w * 0.48, h * 0.4, w * 0.05, h * 0.18],
              spatialPosition: 'tengah',
              estimatedDistanceMeters: 1.2,
              guidanceText: 'Botol tepat lurus di depan Anda, sekitar 1,2 meter.',
              isTargetMatch: searchTarget.toLowerCase().includes('botol'),
            },
            {
              id: 'sample-person',
              class: 'person',
              labelId: 'orang',
              score: 91,
              bbox: [w * 0.76, h * 0.3, w * 0.12, h * 0.56],
              spatialPosition: 'kanan',
              estimatedDistanceMeters: 2.0,
              guidanceText: 'Seseorang terdeteksi di sebelah kanan Anda, sekitar 2 meter.',
              isTargetMatch: searchTarget.toLowerCase().includes('orang'),
            },
          ];
        } else {
          objects = await visionService.detect(source, searchTarget);
        }

        if (!isCancelled) {
          setDetectedObjects(objects);

          // Render clean modern bounding boxes
          const overlay = canvasRef.current;
          if (overlay) {
            const frameWidth = source instanceof HTMLVideoElement ? source.videoWidth : source.width;
            const frameHeight = source instanceof HTMLVideoElement ? source.videoHeight : source.height;
            if (frameWidth && overlay.width !== frameWidth) overlay.width = frameWidth;
            if (frameHeight && overlay.height !== frameHeight) overlay.height = frameHeight;
            const ctx = overlay.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, overlay.width, overlay.height);

              const targetMatch = objects.find((o) => o.isTargetMatch);

              objects.forEach((obj) => {
                const [x, y, w, h] = obj.bbox;
                const isTarget = obj.isTargetMatch;

                // Modern smooth rounded borders
                ctx.lineWidth = isTarget ? 3.5 : 2;
                ctx.strokeStyle = isTarget ? '#0F766E' : '#94A3B8';
                ctx.strokeRect(x, y, w, h);

                if (isTarget) {
                  ctx.fillStyle = 'rgba(15, 118, 110, 0.16)';
                  ctx.fillRect(x, y, w, h);
                }

                // Clean modern tag (No terminal monospace)
                const label = `${obj.labelId.toUpperCase()} • ${obj.spatialPosition.toUpperCase()} • ${obj.estimatedDistanceMeters}m`;
                ctx.font = 'bold 12px "Plus Jakarta Sans", system-ui, sans-serif';
                const textWidth = ctx.measureText(label).width;

                ctx.fillStyle = isTarget ? '#0F766E' : '#334155';
                ctx.fillRect(x, y > 24 ? y - 24 : y, textWidth + 14, 22);

                ctx.fillStyle = '#FFFFFF';
                ctx.fillText(label, x + 7, y > 24 ? y - 8 : y + 15);
              });

              // Voice announcement for target
              if (targetMatch && soundEnabled && assistiveMode === 'navigation') {
                const now = Date.now();
                if (now - lastAnnounceTimeRef.current > 5000) {
                  lastAnnounceTimeRef.current = now;
                  setGuidanceMessage(targetMatch.guidanceText);
                  speechService.playEarcon('found');
                  speechService.speak(targetMatch.guidanceText);
                }
              }
            }
          }
        }
      }

      if (!isCancelled) {
        animationFrameRef.current = window.setTimeout(runLoop, 600);
      }
    };

    runLoop();

    return () => {
      isCancelled = true;
      if (animationFrameRef.current) clearTimeout(animationFrameRef.current);
    };
  }, [cameraActive, isSampleMode, searchTarget, modelLoading, soundEnabled, assistiveMode]);

  return (
    <div id="simulator" className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm space-y-8">
      
      {/* 1. Header: Clean Title & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-teal-800 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-teal-700" />
            <span>Mode Prototipe Interaktif</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Simulasi Kacamata & Live Kamera
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            Arahkan kamera ke lingkungan sekitar untuk memindai rintangan dan dengarkan panduan arah suara AI secara real-time.
          </p>
        </div>

        {/* Master Sound & Camera Control */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Matikan Suara Audio' : 'Aktifkan Suara Audio'}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            title={soundEnabled ? 'Suara Audio Aktif' : 'Suara Audio Diredam'}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5 text-teal-700" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
          </button>

          {cameraActive || isSampleMode ? (
            <button
              type="button"
              onClick={stopCamera}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-2 cursor-pointer transition-all border border-slate-200"
            >
              <CameraOff className="w-4 h-4 text-slate-700" />
              <span>Matikan Kamera</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startCamera}
              disabled={cameraStarting}
              className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-sm disabled:opacity-60"
            >
              <Camera className="w-4 h-4 text-white" />
              <span>{cameraStarting ? 'Membuka Kamera…' : 'Nyalakan Kamera'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Main Two-Column Cockpit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* KOLOM KIRI: Tampilan Kamera & Visual Deteksi */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative w-full aspect-[4/3] bg-slate-950 rounded-2xl overflow-hidden border border-slate-300 shadow-sm flex items-center justify-center">
            
            {/* Live Video */}
            <video
              ref={videoRef}
              className={`absolute inset-0 w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
              playsInline
              autoPlay
              muted
            />

            {/* Fallback Sample Canvas */}
            <canvas
              ref={sampleCanvasRef}
              width={640}
              height={480}
              className={`absolute inset-0 w-full h-full object-cover ${isSampleMode ? 'block' : 'hidden'}`}
            />

            {/* Detection Bounding Boxes Overlay */}
            <canvas
              ref={canvasRef}
              width={640}
              height={480}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10"
            />

            {/* Clean Live Status Tag */}
            {(cameraActive || isSampleMode) && (
              <div className="absolute top-4 left-4 z-20 pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-md text-slate-900 text-xs font-bold border border-slate-200 shadow-xs">
                <span className={`w-2 h-2 rounded-full ${cameraActive ? 'bg-red-500 animate-ping' : 'bg-teal-600'}`} />
                <span>{cameraActive ? 'Kamera Aktif' : 'Simulasi Ruangan'}</span>
              </div>
            )}

            {/* Inactive Standby Viewport */}
            {!cameraActive && !isSampleMode && (
              <div className="text-center p-8 space-y-4 text-white z-10 max-w-sm">
                <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto text-slate-300">
                  <Camera className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-white">Kamera Belum Aktif</h4>
                  <p role={cameraError ? 'alert' : undefined} className={`text-xs mt-1 leading-relaxed ${cameraError ? 'text-amber-200' : 'text-slate-300'}`}>
                    {cameraError || 'Nyalakan kamera laptop atau ponsel Anda untuk menguji deteksi rintangan, atau gunakan mode simulasi ruangan.'}
                  </p>
                </div>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={startCamera}
                    disabled={cameraStarting}
                    className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-600 text-white font-bold text-xs shadow-sm transition-all cursor-pointer disabled:opacity-60"
                  >
                    {cameraStarting ? 'Membuka…' : 'Buka Kamera'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSampleMode(true);
                      setCameraError('');
                      drawSampleScene();
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-600 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Coba Simulasi</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* KOLOM KANAN: Panel Interaksi Suara & Panduan AI yang Terarah */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* LANGKAH 1 — Perintah Pencarian Objek */}
          <div className="space-y-4">
            <div>
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider block mb-1">
                Langkah 1 — Perintah Pencarian
              </span>
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`w-full py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all cursor-pointer shadow-sm ${
                  isListening
                    ? 'bg-red-600 text-white ring-4 ring-red-200 animate-pulse font-bold'
                    : 'bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm'
                }`}
              >
                <Mic className="w-5 h-5 text-white" />
                <span>{isListening ? 'Mendengarkan... Silakan Bicara' : assistiveMode === 'navigation' ? 'Tekan & Bicara (misal: "Cari Kursi")' : 'Tekan & Bicara untuk perintah mode ini'}</span>
              </button>
            </div>

            {/* Pilihan Cepat Objek Umum dalam Grid 3x2 Rapi (Tanpa Chip Terpotong) */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-800 block">
                Pilih Cepat Objek:
              </span>
              <div className="grid grid-cols-3 gap-2">
                {quickObjects.map((objName) => {
                  const isSelected = searchTarget.toLowerCase() === objName.toLowerCase();
                  return (
                    <button
                      key={objName}
                      type="button"
                      onClick={() => executeSearch(objName)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border text-center ${
                        isSelected
                          ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-teal-600 hover:bg-white'
                      }`}
                    >
                      {objName}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input Teks Cadangan */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (inputVal.trim()) executeSearch(inputVal);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder="Atau ketik nama objek di sini..."
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 font-medium focus:outline-none focus:border-teal-700 focus:bg-white transition-all"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Cari
              </button>
            </form>
          </div>

          {/* LANGKAH 2 — Panduan Arah Suara (AI Voice Assistant) */}
          <div className="p-5 rounded-2xl bg-teal-50/70 border border-teal-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-teal-200/60">
              <div className="flex items-center gap-2 font-bold text-teal-900">
                <Volume2 className="w-4 h-4 text-teal-700" />
                <span>Langkah 2 — Panduan Arah Suara</span>
              </div>
              <button
                type="button"
                onClick={handleRepeatGuidance}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-teal-100 text-teal-800 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold border border-teal-200"
                title="Dengarkan Ulang Panduan Suara"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ulangi Suara</span>
              </button>
            </div>

            <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
              &ldquo;{guidanceMessage}&rdquo;
            </p>
          </div>

          {/* LANGKAH 3 — Ringkasan Objek Terdeteksi */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span>Langkah 3 — Objek Terdeteksi ({detectedObjects.length})</span>
              <span className="text-teal-800">Target: {searchTarget.toUpperCase()}</span>
            </div>

            <div className="space-y-2 max-h-[160px] overflow-y-auto">
              {detectedObjects.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center font-medium">
                  Belum ada objek terdeteksi di dalam bingkai kamera.
                </div>
              ) : (
                detectedObjects.map((obj) => (
                  <div
                    key={obj.id}
                    className={`p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                      obj.isTargetMatch
                        ? 'bg-teal-50 border-teal-500 text-teal-950 font-bold shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${obj.isTargetMatch ? 'bg-teal-600' : 'bg-slate-400'}`} />
                      <span className="capitalize">{obj.labelId}</span>
                      {obj.isTargetMatch && (
                        <span className="px-2 py-0.5 rounded bg-teal-700 text-white text-[10px] uppercase font-bold">
                          Target
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-600">
                      Posisi: <strong className="text-slate-900">{obj.spatialPosition}</strong> • <strong className="text-slate-900">{obj.estimatedDistanceMeters}m</strong>
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <AssistiveTools
            videoRef={videoRef}
            cameraOn={cameraActive}
            detectedObjects={detectedObjects}
            mode={assistiveMode}
            onModeChange={(nextMode) => {
              assistiveModeRef.current = nextMode;
              setAssistiveMode(nextMode);
            }}
            commandHandlerRef={assistiveCommandHandlerRef}
          />

        </div>

      </div>

    </div>
  );
}
