import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  CameraOff,
  Mic,
  Volume2,
  VolumeX,
  Search,
  RotateCcw,
  Layers,
} from 'lucide-react';
import { speechService } from '../../services/speechService';
import { visionService, type DetectedObject } from '../../services/visionService';
import { AssistiveTools, type AssistiveMode } from './AssistiveTools';
import { RouteNavigationPanel } from './RouteNavigationPanel';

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
  const [voiceDestination, setVoiceDestination] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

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
  const startCamera = async (overrideFacing?: 'environment' | 'user') => {
    const targetFacing = overrideFacing ?? facingMode;
    if (cameraStartLockRef.current || cameraStarting || (cameraActive && !overrideFacing)) return;
    cameraStartLockRef.current = true;
    setCameraStarting(true);
    setCameraError('');
    speechService.playEarcon('ping');
    let stream: MediaStream | null = null;
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser ini tidak menyediakan akses kamera. Buka situs melalui HTTPS atau localhost.');
      }
      if (overrideFacing && streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: targetFacing }, width: { ideal: 640 }, height: { ideal: 480 } },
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
        const routeMatch = query.match(/(?:pergi ke|rute ke|navigasi ke|antar ke|arahkan ke)\s+(.+)/);
        const feature = query.match(/hitung uang|kenali uang|cek uang|tambah uang|scan uang|pindai uang|cek rambu|rambu lalu lintas|ada rambu apa|baca rambu|baca tulisan|baca teks|bacakan ini|baca dokumen|scan tulisan|pindai tulisan/);
        if (routeMatch?.[1]) {
          setVoiceDestination(routeMatch[1].trim());
        } else if (feature) {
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
    <div id="simulator" className="simulator-ui bg-white border border-[#e5d9c8] rounded-2xl p-5 sm:p-6 lg:p-7 shadow-sm space-y-6">
      
      {/* 1. Header: Clean Title & Controls */}
      <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#ece2d4]">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#80552f]">
            Simulasi Langsung
          </p>
          <h3 className="text-[22px] font-bold text-[#261806] tracking-tight leading-snug">
            Simulasi Kacamata &amp; Live Kamera
          </h3>
          <p className="text-[15px] text-[#6d5940] leading-relaxed max-w-xl">
            Arahkan kamera ke lingkungan sekitar untuk memindai rintangan dan dengarkan panduan arah suara AI secara real-time.
          </p>
        </div>

        {/* Audio control */}
        <div className="flex items-center gap-3 shrink-0 pt-1">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Matikan Suara Audio' : 'Aktifkan Suara Audio'}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            title={soundEnabled ? 'Suara Audio Aktif' : 'Suara Audio Diredam'}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5 text-teal-700" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
          </button>

        </div>
      </div>

      {/* 2. Main Two-Column Cockpit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        
        {/* KOLOM KIRI: Tampilan Kamera & Visual Deteksi */}
        <div className="lg:col-span-7">
          <div className="relative w-full min-h-[300px] sm:min-h-0 sm:aspect-[4/3] bg-[#11151b] rounded-xl overflow-hidden border border-slate-300 flex items-center justify-center">
            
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
              <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white text-slate-900 text-xs font-semibold border border-slate-200">
                  <span className={`w-2 h-2 rounded-full ${cameraActive ? 'bg-red-500' : 'bg-teal-700'}`} />
                  <span>{cameraActive ? (facingMode === 'environment' ? 'Kamera belakang' : 'Kamera depan') : 'Mode simulasi'}</span>
                </div>
                {cameraActive && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = facingMode === 'environment' ? 'user' : 'environment';
                      setFacingMode(next);
                      startCamera(next);
                    }}
                    className="px-3 py-2 rounded-lg bg-white text-slate-800 text-xs font-semibold border border-slate-200"
                    aria-label="Ganti kamera depan atau belakang"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5" />
                      {facingMode === 'environment' ? 'Depan' : 'Belakang'}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-3 py-2 rounded-lg bg-white text-slate-800 text-xs font-semibold border border-slate-200"
                >
                  <span className="inline-flex items-center gap-1.5"><CameraOff className="w-3.5 h-3.5" />Hentikan</span>
                </button>
              </div>
            )}

            {/* Inactive Standby Viewport */}
            {!cameraActive && !isSampleMode && (
              <div className="text-center p-5 sm:p-8 space-y-3 sm:space-y-4 text-white z-10 max-w-sm">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto text-slate-300">
                  <Camera className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <div>
                  <h4 className="font-bold text-base sm:text-lg text-white">Kamera Belum Aktif</h4>
                  <p role={cameraError ? 'alert' : undefined} className={`text-xs mt-1 leading-relaxed ${cameraError ? 'text-amber-200' : 'text-slate-300'}`}>
                    {cameraError || 'Nyalakan kamera laptop atau ponsel Anda untuk menguji deteksi rintangan, atau gunakan mode simulasi ruangan.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1 sm:pt-2">
                  <button
                    type="button"
                    onClick={() => startCamera()}
                    disabled={cameraStarting}
                    className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-600 text-white font-bold text-xs shadow-sm transition-all cursor-pointer disabled:opacity-60"
                  >
                    {cameraStarting ? 'Membuka…' : 'Nyalakan Kamera'}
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
        <div className="lg:col-span-5 space-y-5">
          
          {/* LANGKAH 1 — Perintah Pencarian Objek */}
          <div className="space-y-4">
            <div>
              <div className="mb-2">
                <div>
                  <span className="block text-[15px] font-bold text-[#261806]">Objek tujuan</span>
                  <span className="block text-[13px] text-[#6d5940]">Ucapkan atau pilih objek yang ingin dicari</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`w-full min-h-14 py-4 px-5 rounded-xl flex items-center justify-center gap-3 transition-all cursor-pointer shadow-sm ${
                  isListening
                    ? 'bg-red-600 text-white ring-4 ring-red-200 animate-pulse font-bold text-sm'
                    : 'bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm'
                }`}
              >
                <Mic className="w-5 h-5 shrink-0 text-white" />
                <span>{isListening ? 'Mendengarkan — silakan ucapkan tujuan' : assistiveMode === 'navigation' ? 'Ucapkan tujuan, misalnya “Cari kursi”' : 'Tekan untuk memberikan perintah suara'}</span>
              </button>
            </div>

            {/* Pilihan cepat dan pencarian manual */}
            <div className="space-y-2.5">
              <span className="text-[13px] font-bold text-[#261806] block">
                Pilih objek
              </span>
                  <div className="grid grid-cols-3 gap-2">
                {quickObjects.map((objName) => {
                  const isSelected = searchTarget.toLowerCase() === objName.toLowerCase();
                  return (
                  <button
                      key={objName}
                      type="button"
                      onClick={() => executeSearch(objName)}
                      className={`min-h-10 py-2 px-3 rounded-xl text-[13px] font-bold transition-all cursor-pointer border text-center ${
                        isSelected
                          ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                          : 'bg-[#fcfaf6] text-[#261806] border-[#e5d9c8] hover:border-teal-600 hover:bg-white'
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
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#967954]" />
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  aria-label="Cari objek dengan mengetik nama"
                  placeholder="Ketik nama objek…"
                  className="w-full min-h-11 pl-10 pr-3 py-2.5 rounded-xl bg-[#fcfaf6] border border-[#e5d9c8] text-sm text-[#261806] placeholder:text-[#967954] font-medium focus:outline-none focus:border-teal-700 focus:bg-white transition-all"
                />
              </div>
              <button
                type="submit"
                className="min-h-11 px-4 py-2.5 rounded-xl bg-[#261806] hover:bg-[#4d2c00] text-white text-[13px] font-bold cursor-pointer transition-colors"
              >
                Cari objek
              </button>
            </form>
          </div>

          {/* LANGKAH 2 — Panduan Arah Suara (AI Voice Assistant) */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#fcfaf6] border border-[#e5d9c8] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-teal-200/60">
              <div className="flex items-center gap-2.5 text-[15px] font-bold text-[#4d2c00]">
                <Volume2 className="w-4 h-4 text-[#80552f]" />
                <span>Panduan suara</span>
              </div>
              <button
                type="button"
                onClick={handleRepeatGuidance}
                className="min-h-9 px-3 py-1.5 rounded-lg bg-white hover:bg-teal-100 text-[#4d2c00] transition-colors cursor-pointer flex items-center gap-1.5 text-[13px] font-semibold border border-teal-200"
                title="Dengarkan Ulang Panduan Suara"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ulangi Suara</span>
              </button>
            </div>

            <p aria-live="polite" className="text-[15px] font-semibold text-[#261806] leading-relaxed">
              {guidanceMessage}
            </p>
          </div>

        </div>

        {/* LANGKAH 3 — Ringkasan Objek Terdeteksi */}
        <div className="lg:col-span-12 space-y-3 border-t border-[#ece2d4] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div>
                  <h4 className="text-[15px] font-bold text-[#261806]">Hasil deteksi</h4>
                  <p className="text-[13px] text-[#6d5940]">{detectedObjects.length} objek dalam bingkai</p>
                </div>
              </div>
              <span className="text-[13px] font-medium text-[#6d5940]">Target: <strong className="text-[#261806] capitalize">{searchTarget}</strong></span>
            </div>

            <div className="space-y-2 max-h-[160px] overflow-y-auto">
              {detectedObjects.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-[#fcfaf6] border border-[#e5d9c8] text-[13px] text-[#6d5940] text-center font-medium">
                  Belum ada objek terdeteksi. Arahkan kamera ke lingkungan sekitar.
                </div>
              ) : (
                detectedObjects.map((obj) => (
                  <div
                    key={obj.id}
                    className={`p-3 rounded-xl border text-[13px] flex items-center justify-between transition-all ${
                      obj.isTargetMatch
                        ? 'bg-teal-50 border-teal-500 text-teal-950 font-bold shadow-2xs'
                        : 'bg-white border-[#e5d9c8] text-[#261806] font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${obj.isTargetMatch ? 'bg-teal-600' : 'bg-slate-400'}`} />
                      <span className="capitalize">{obj.labelId}</span>
                      {obj.isTargetMatch && (
                        <span className="px-2 py-0.5 rounded bg-teal-700 text-white text-xs uppercase font-bold">
                          Target
                        </span>
                      )}
                    </div>
                    <span className="text-[13px] text-[#6d5940]">
                      Posisi: <strong className="text-[#261806]">{obj.spatialPosition}</strong> • <strong className="text-[#261806]">{obj.estimatedDistanceMeters}m</strong>
                    </span>
                  </div>
                ))
              )}
            </div>
        </div>

        <div className="lg:col-span-12 border-t border-[#ece2d4] pt-5">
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
          <RouteNavigationPanel
            soundEnabled={soundEnabled}
            voiceDestination={voiceDestination}
            onVoiceDestinationHandled={() => setVoiceDestination(null)}
          />
        </div>

      </div>

    </div>
  );
}
