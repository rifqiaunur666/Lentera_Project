// ===== Lentera — Live Camera, Vision Detection, Feature Modes & Audio Sync =====
// Desain: proyek desain (HTML/CSS). Fungsi: proyek React Lentera (COCO-SSD, Gemini untuk uang/rambu/tulisan,
// perintah suara, navigasi rute GPS, audio feedback). Analisis AI memanggil POST /api/analyze.

const ASSISTIVE_DATASHEET = [
  {
    id: 'personal',
    name: 'Kebutuhan Pribadi & Alat Makan',
    iconName: 'Coffee',
    items: [
      {
        englishClass: 'bottle',
        indonesianLabel: 'Botol Minum',
        synonyms: ['botol', 'tumbler', 'air minum', 'tempat minum', 'air mineral', 'botol minum'],
        priority: 'high',
      },
      {
        englishClass: 'cup',
        indonesianLabel: 'Gelas / Cangkir',
        synonyms: ['gelas', 'cangkir', 'mug', 'tempat kopi', 'kopi', 'teh'],
        priority: 'high',
      },
      {
        englishClass: 'spoon',
        indonesianLabel: 'Sendok',
        synonyms: ['sendok', 'sendok makan', 'sendok teh'],
        priority: 'medium',
      },
      {
        englishClass: 'fork',
        indonesianLabel: 'Garpu',
        synonyms: ['garpu', 'garpu makan'],
        priority: 'medium',
      },
      {
        englishClass: 'knife',
        indonesianLabel: 'Pisau',
        synonyms: ['pisau', 'pisau dapur', 'benda tajam'],
        priority: 'safety',
        safetyNotice: 'Hati-hati, benda tajam terdeteksi di depan.',
      },
      {
        englishClass: 'bowl',
        indonesianLabel: 'Mangkuk / Piring',
        synonyms: ['mangkuk', 'mangkok', 'piring', 'wadah makan', 'tempat makan'],
        priority: 'high',
      },
      {
        englishClass: 'cell phone',
        indonesianLabel: 'Ponsel / Handphone',
        synonyms: ['ponsel', 'handphone', 'hp', 'smartphone', 'telepon', 'gawai'],
        priority: 'high',
      },
      {
        englishClass: 'laptop',
        indonesianLabel: 'Laptop / Komputer',
        synonyms: ['laptop', 'komputer', 'notebook', 'pc'],
        priority: 'high',
      },
      {
        englishClass: 'backpack',
        indonesianLabel: 'Tas Ransel',
        synonyms: ['tas ransel', 'tas', 'ransel', 'tas punggung', 'bagpack'],
        priority: 'high',
      },
      {
        englishClass: 'handbag',
        indonesianLabel: 'Tas Tangan / Dompet',
        synonyms: ['tas tangan', 'tas selempang', 'dompet', 'handbag'],
        priority: 'high',
      },
      {
        englishClass: 'book',
        indonesianLabel: 'Buku / Dokumen',
        synonyms: ['buku', 'dokumen', 'kitab', 'kertas', 'majalah'],
        priority: 'medium',
      },
      {
        englishClass: 'clock',
        indonesianLabel: 'Jam / Penunjuk Waktu',
        synonyms: ['jam', 'jam dinding', 'jam meja', 'arloji'],
        priority: 'medium',
      },
      {
        englishClass: 'umbrella',
        indonesianLabel: 'Payung',
        synonyms: ['payung', 'payung hujan'],
        priority: 'medium',
      },
    ],
  },
  {
    id: 'furniture',
    name: 'Furnitur & Jalur Ruangan',
    iconName: 'Armchair',
    items: [
      {
        englishClass: 'chair',
        indonesianLabel: 'Kursi / Tempat Duduk',
        synonyms: ['kursi', 'bangku', 'tempat duduk', 'kursi kerja', 'kursi santai'],
        priority: 'high',
      },
      {
        englishClass: 'dining table',
        indonesianLabel: 'Meja',
        synonyms: ['meja', 'meja makan', 'meja kerja', 'meja belajar', 'meja tamu'],
        priority: 'high',
      },
      {
        englishClass: 'couch',
        indonesianLabel: 'Sofa',
        synonyms: ['sofa', 'kursi panjang', 'dipan ruang tamu'],
        priority: 'high',
      },
      {
        englishClass: 'bed',
        indonesianLabel: 'Kasur / Tempat Tidur',
        synonyms: ['kasur', 'tempat tidur', 'ranjang', 'bed'],
        priority: 'high',
      },
      {
        englishClass: 'door',
        indonesianLabel: 'Pintu / Jalan Keluar',
        synonyms: ['pintu', 'pintu keluar', 'pintu masuk', 'kusen pintu', 'jalan keluar'],
        priority: 'safety',
      },
      {
        englishClass: 'stairs',
        indonesianLabel: 'Tangga / Undakan',
        synonyms: ['tangga', 'undakan', 'anak tangga', 'tangga turun', 'step'],
        priority: 'safety',
        safetyNotice: 'Perhatian, undakan tangga di depan Anda.',
      },
      {
        englishClass: 'toilet',
        indonesianLabel: 'Toilet / Kloset',
        synonyms: ['toilet', 'kloset', 'wc', 'kamar mandi'],
        priority: 'high',
      },
      {
        englishClass: 'sink',
        indonesianLabel: 'Wastafel / Keran',
        synonyms: ['wastafel', 'keran air', 'tempat cuci tangan', 'sink'],
        priority: 'medium',
      },
      {
        englishClass: 'refrigerator',
        indonesianLabel: 'Kulkas / Lemari Es',
        synonyms: ['kulkas', 'lemari es', 'refrigerator'],
        priority: 'medium',
      },
      {
        englishClass: 'potted plant',
        indonesianLabel: 'Tanaman Hias / Pot',
        synonyms: ['tanaman hias', 'pot bunga', 'pot', 'tanaman'],
        priority: 'medium',
      },
    ],
  },
  {
    id: 'people_safety',
    name: 'Manusia & Keselamatan Sosial',
    iconName: 'Users',
    items: [
      {
        englishClass: 'person',
        indonesianLabel: 'Orang / Pejalan Kaki',
        synonyms: ['orang', 'manusia', 'teman', 'seseorang', 'pejalan kaki', 'anak'],
        priority: 'safety',
      },
      {
        englishClass: 'cat',
        indonesianLabel: 'Kucing',
        synonyms: ['kucing', 'hewan'],
        priority: 'medium',
      },
      {
        englishClass: 'dog',
        indonesianLabel: 'Anjing',
        synonyms: ['anjing'],
        priority: 'medium',
      },
    ],
  },
  {
    id: 'outdoor',
    name: 'Mobilitas Luar Ruang & Jalan Raya',
    iconName: 'Compass',
    items: [
      {
        englishClass: 'car',
        indonesianLabel: 'Mobil',
        synonyms: ['mobil', 'kendaraan', 'taksi'],
        priority: 'safety',
        safetyNotice: 'Kendaraan mobil berada di jalur Anda.',
      },
      {
        englishClass: 'motorcycle',
        indonesianLabel: 'Sepeda Motor',
        synonyms: ['motor', 'sepeda motor'],
        priority: 'safety',
      },
      {
        englishClass: 'bicycle',
        indonesianLabel: 'Sepeda',
        synonyms: ['sepeda'],
        priority: 'medium',
      },
      {
        englishClass: 'bus',
        indonesianLabel: 'Bus',
        synonyms: ['bus', 'bis', 'angkot'],
        priority: 'safety',
      },
      {
        englishClass: 'traffic light',
        indonesianLabel: 'Lampu Lalu Lintas',
        synonyms: ['lampu lalu lintas', 'lampu merah', 'traffic light'],
        priority: 'safety',
      },
      {
        englishClass: 'stop sign',
        indonesianLabel: 'Rambu Berhenti',
        synonyms: ['rambu stop', 'rambu berhenti', 'rambu jalan'],
        priority: 'safety',
      },
    ],
  },
];

// Flat dictionary for fast Indonesian translation lookup
const ID_TRANSLATIONS = {};
for (const cat of ASSISTIVE_DATASHEET) {
  for (const item of cat.items) {
    ID_TRANSLATIONS[item.englishClass] = item.indonesianLabel;
  }
}

// Additional COCO class translations
Object.assign(ID_TRANSLATIONS, {
  airplane: 'pesawat',
  train: 'kereta',
  boat: 'perahu',
  bench: 'bangku taman',
  bird: 'burung',
  horse: 'kuda',
  sheep: 'domba',
  cow: 'sapi',
  elephant: 'gajah',
  bear: 'beruang',
  zebra: 'zebra',
  giraffe: 'jerapah',
  suitcase: 'koper',
  frisbee: 'piringan terbang',
  skis: 'alat ski',
  snowboard: 'papan salju',
  'sports ball': 'bola',
  kite: 'layang-layang',
  'baseball bat': 'tongkat bisbol',
  'baseball glove': 'sarung bisbol',
  skateboard: 'papan luncur',
  surfboard: 'papan selancar',
  'tennis racket': 'raket tenis',
  'wine glass': 'gelas berkaki',
  sandwich: 'roti lapis',
  orange: 'jeruk',
  broccoli: 'brokoli',
  carrot: 'wortel',
  'hot dog': 'hotdog',
  pizza: 'pizza',
  donut: 'donat',
  cake: 'kue',
  tv: 'layar televisi',
  keyboard: 'papan ketik',
  mouse: 'mouse komputer',
  remote: 'remote kontrol',
  microwave: 'microwave',
  oven: 'oven',
  toaster: 'pemanggang roti',
  scissors: 'gunting',
  'teddy bear': 'boneka beruang',
  'hair drier': 'pengering rambut',
  toothbrush: 'sikat gigi',
});


const OBJECT_SYNONYMS = ASSISTIVE_DATASHEET.flatMap((category) => category.items);
const LABEL_ID_MAP = ID_TRANSLATIONS;

for (const item of OBJECT_SYNONYMS) {
  LABEL_ID_MAP[item.englishClass] = item.indonesianLabel;
}

const FEATURE_MODES = {
  navigation: {
    id: 'navigation',
    title: 'Deteksi Objek',
    phrases: ['deteksi objek', 'navigasi', 'cari barang', 'cari benda']
  },
  money: {
    id: 'money',
    title: 'Hitung Uang',
    phrases: ['hitung uang', 'kenali uang', 'cek uang', 'tambah uang', 'scan uang', 'pindai uang']
  },
  sign: {
    id: 'sign',
    title: 'Cek Rambu',
    phrases: ['cek rambu', 'rambu lalu lintas', 'ada rambu apa', 'baca rambu']
  },
  text: {
    id: 'text',
    title: 'Baca Tulisan',
    phrases: ['baca tulisan', 'baca teks', 'bacakan ini', 'baca dokumen', 'scan tulisan', 'pindai tulisan']
  }
};

class AudioService {
  constructor() {
    this.synthesis = typeof window !== 'undefined' ? window.speechSynthesis || null : null;
    this.indonesianVoice = null;
    this.soundEnabled = true;
    this.audioCtx = null;
    this.masterGain = null;
    this.activeOscillators = new Set();
    this.listeners = new Set();

    if (this.synthesis) {
      this.loadVoices();
      if (this.synthesis.onvoiceschanged !== undefined) {
        this.synthesis.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.soundEnabled));
  }

  loadVoices() {
    if (!this.synthesis) return;
    const voices = this.synthesis.getVoices();
    this.indonesianVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('id')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
      null;
  }

  getAudioContext() {
    if (typeof window === 'undefined' || !this.soundEnabled) return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = 1;
        this.masterGain.connect(this.audioCtx.destination);
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = Boolean(enabled);
    if (!this.soundEnabled) {
      this.stopAll();
    } else if (this.audioCtx) {
      if (this.masterGain) {
        this.masterGain.gain.setValueAtTime(1, this.audioCtx.currentTime);
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
    }
    this.notify();
  }

  isSoundEnabled() {
    return this.soundEnabled;
  }

  speak(text, options = {}) {
    return new Promise((resolve) => {
      if (!this.soundEnabled || !this.synthesis || !text) {
        resolve();
        return;
      }
      try {
        this.synthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'id-ID';
        utterance.rate = options.rate ?? 1.05;
        utterance.pitch = 1;
        if (this.indonesianVoice) utterance.voice = this.indonesianVoice;
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        this.synthesis.speak(utterance);
      } catch {
        resolve();
      }
    });
  }

  playEarcon(type) {
    if (!this.soundEnabled) return;
    const ctx = this.getAudioContext();
    if (!ctx || !this.masterGain) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(this.masterGain);

      this.activeOscillators.add(osc);
      osc.onended = () => {
        this.activeOscillators.delete(osc);
        osc.disconnect();
        gain.disconnect();
      };

      if (type === 'found') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.12);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.34);
      } else if (type === 'ping') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(329.63, now);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      }
    } catch {
      // Abaikan jika audio diblokir browser
    }
  }

  stopAll() {
    if (this.synthesis) {
      try {
        this.synthesis.cancel();
      } catch {
        // noop
      }
    }
    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // noop
      }
    });
    this.activeOscillators.clear();

    if (this.audioCtx) {
      try {
        if (this.masterGain) {
          this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
        }
        if (this.audioCtx.state === 'running') {
          this.audioCtx.suspend().catch(() => {});
        }
      } catch {
        // noop
      }
    }
  }

  createRecognition({ onResult, onListeningChange, onError }) {
    if (typeof window === 'undefined') return null;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      onError?.('Browser belum mendukung Web Speech Recognition. Gunakan kolom ketik atau tombol objek di bawah.');
      return null;
    }

    const rec = new Recognition();
    rec.lang = 'id-ID';
    rec.continuous = false;
    rec.interimResults = false;

    rec.onstart = () => {
      onListeningChange?.(true);
      this.playEarcon('ping');
    };
    rec.onend = () => {
      onListeningChange?.(false);
    };
    rec.onerror = (event) => {
      onListeningChange?.(false);
      const code = event?.error || '';
      const msg =
        code === 'not-allowed'
          ? 'Izin mikrofon ditolak. Aktifkan izin mikrofon atau ketik target objek.'
          : code === 'no-speech'
            ? 'Suara tidak tertangkap. Silakan tekan tombol dan bicara lagi.'
            : 'Input suara gagal. Gunakan kolom ketik atau tombol objek cepat.';
      onError?.(msg);
    };
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() || '';
      if (transcript) onResult?.(transcript);
    };
    return rec;
  }
}

class VisionService {
  constructor() {
    this.model = null;
    this.loadingPromise = null;
    this.loadFailed = false;
  }

  loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === 'true') {
          resolve();
          return;
        }
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.addEventListener('load', () => {
        script.dataset.loaded = 'true';
        resolve();
      }, { once: true });
      script.addEventListener('error', reject, { once: true });
      document.head.appendChild(script);
    });
  }

  async ensureModel() {
    if (this.model) return this.model;
    if (this.loadFailed) return null;
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = (async () => {
      try {
        if (!window.tf) {
          await this.loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js');
        }
        if (!window.cocoSsd) {
          await this.loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js');
        }
        if (window.cocoSsd) {
          this.model = await window.cocoSsd.load({ base: 'lite_mobilenet_v2' });
          return this.model;
        }
      } catch (err) {
        console.warn('[Lentera Vision] Model deteksi tidak dapat dimuat:', err);
        this.loadFailed = true;
      } finally {
        this.loadingPromise = null;
      }
      return null;
    })();

    return this.loadingPromise;
  }

  parseSearchTarget(rawQuery) {
    if (!rawQuery) return { englishClass: '', indonesianTarget: '' };
    const cleaned = rawQuery
      .toLowerCase()
      .replace(/^(tolong|coba|bantu|mohon|apakah|ada|mana|di mana)\s+/gi, '')
      .replace(/^(cari|carikan|temukan|lihat|deteksi|cek|tunjukkan)\s+/gi, '')
      .replace(/^(saya|aku|ku)\s+/gi, '')
      .replace(/\s+(saya|ku|kita|di depan|di sekitar|dong|deh|lah)$/gi, '')
      .trim();

    for (const entry of OBJECT_SYNONYMS) {
      for (const syn of entry.synonyms) {
        if (cleaned.includes(syn) || rawQuery.toLowerCase().includes(syn)) {
          return {
            englishClass: entry.englishClass,
            indonesianTarget: entry.indonesianLabel
          };
        }
      }
    }

    for (const [eng, idLabel] of Object.entries(LABEL_ID_MAP)) {
      if (cleaned.includes(idLabel.toLowerCase()) || cleaned.includes(eng.toLowerCase())) {
        return { englishClass: eng, indonesianTarget: idLabel };
      }
    }

    return { englishClass: cleaned, indonesianTarget: cleaned };
  }

  buildGuidance(labelId, spatialPosition, distance) {
    if (distance <= 0.8) {
      return `Perhatian! ${labelId.toUpperCase()} sudah sangat dekat di depan Anda, jarak kurang dari satu meter. Berhenti sejenak dan raba perlahan.`;
    }
    if (spatialPosition === 'kiri') {
      return `${labelId.toUpperCase()} terdeteksi di sebelah kiri Anda, jarak sekitar ${distance.toFixed(1)} meter. Silakan geser langkah ke kiri.`;
    }
    if (spatialPosition === 'kanan') {
      return `${labelId.toUpperCase()} terdeteksi di sebelah kanan Anda, jarak sekitar ${distance.toFixed(1)} meter. Silakan serong sedikit ke kanan.`;
    }
    return `${labelId.toUpperCase()} berada tepat lurus di depan Anda, jarak sekitar ${distance.toFixed(1)} meter. Silakan melangkah lurus perlahan.`;
  }

  async detect(sourceEl, targetQuery) {
    const model = await this.ensureModel();
    if (!model || !sourceEl) return [];

    try {
      const predictions = await model.detect(sourceEl, 10, 0.4);
      const frameW = sourceEl instanceof HTMLVideoElement ? sourceEl.videoWidth || 640 : sourceEl.width || 640;
      const frameH = sourceEl instanceof HTMLVideoElement ? sourceEl.videoHeight || 480 : sourceEl.height || 480;
      const parsed = this.parseSearchTarget(targetQuery);

      return [...predictions]
        .sort((a, b) => {
          const aLabel = (LABEL_ID_MAP[a.class.toLowerCase()] || a.class).toLowerCase();
          const bLabel = (LABEL_ID_MAP[b.class.toLowerCase()] || b.class).toLowerCase();
          const aMatch =
            a.class.toLowerCase() === parsed.englishClass ||
            (parsed.indonesianTarget && aLabel.includes(parsed.indonesianTarget.toLowerCase()));
          const bMatch =
            b.class.toLowerCase() === parsed.englishClass ||
            (parsed.indonesianTarget && bLabel.includes(parsed.indonesianTarget.toLowerCase()));
          if (aMatch && !bMatch) return -1;
          if (!aMatch && bMatch) return 1;
          return b.score - a.score;
        })
        .map((pred, idx) => {
          const [x, y, w, h] = pred.bbox;
          const centerX = x + w / 2;
          let spatialPosition = 'tengah';
          if (centerX < frameW * 0.36) spatialPosition = 'kiri';
          else if (centerX > frameW * 0.64) spatialPosition = 'kanan';

          const ratio = h / frameH;
          const distance =
            ratio > 0.68 ? 0.7 :
            ratio > 0.48 ? 1.1 :
            ratio > 0.3 ? 1.6 :
            ratio > 0.16 ? 2.4 : 3.4;

          const eng = pred.class.toLowerCase();
          const labelId = LABEL_ID_MAP[eng] || eng;
          const isTargetMatch =
            Boolean(parsed.englishClass) &&
            (eng === parsed.englishClass ||
              (parsed.indonesianTarget && labelId.toLowerCase().includes(parsed.indonesianTarget.toLowerCase())));

          return {
            id: `obj-${idx}-${eng}`,
            class: eng,
            labelId,
            score: Math.round(pred.score * 100),
            bbox: [x, y, w, h],
            spatialPosition,
            estimatedDistanceMeters: distance,
            guidanceText: this.buildGuidance(labelId, spatialPosition, distance),
            isTargetMatch
          };
        });
    } catch {
      return [];
    }
  }

  getSimulatedDetections(w, h, targetQuery) {
    const parsed = this.parseSearchTarget(targetQuery);
    const items = [
      {
        id: 'sim-chair',
        class: 'chair',
        labelId: 'Kursi',
        score: 94,
        bbox: [w * 0.12, h * 0.44, w * 0.19, h * 0.42],
        spatialPosition: 'kiri',
        estimatedDistanceMeters: 1.5
      },
      {
        id: 'sim-bottle',
        class: 'bottle',
        labelId: 'Botol',
        score: 96,
        bbox: [w * 0.47, h * 0.38, w * 0.08, h * 0.22],
        spatialPosition: 'tengah',
        estimatedDistanceMeters: 1.2
      },
      {
        id: 'sim-person',
        class: 'person',
        labelId: 'Orang',
        score: 92,
        bbox: [w * 0.74, h * 0.28, w * 0.15, h * 0.56],
        spatialPosition: 'kanan',
        estimatedDistanceMeters: 2.0
      }
    ];

    return items.map((item) => {
      const isTargetMatch =
        Boolean(parsed.englishClass) &&
        (item.class === parsed.englishClass ||
          (parsed.indonesianTarget && item.labelId.toLowerCase().includes(parsed.indonesianTarget.toLowerCase())));
      return {
        ...item,
        guidanceText: this.buildGuidance(item.labelId, item.spatialPosition, item.estimatedDistanceMeters),
        isTargetMatch
      };
    });
  }

}

function drawSimulatedRoom(canvas) {
  if (!canvas) return;
  const w = 640;
  const h = 480;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.66);
  skyGrad.addColorStop(0, '#eef7fc');
  skyGrad.addColorStop(1, '#fcfaf6');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.66);

  ctx.fillStyle = '#efe5d6';
  ctx.fillRect(0, h * 0.66, w, h * 0.34);

  // Kursi (kiri)
  ctx.fillStyle = '#8b6a45';
  ctx.fillRect(w * 0.13, h * 0.45, w * 0.17, h * 0.38);
  ctx.fillStyle = '#6f5130';
  ctx.fillRect(w * 0.15, h * 0.48, w * 0.13, h * 0.16);

  // Meja & Botol (tengah)
  ctx.fillStyle = '#b48a57';
  ctx.fillRect(w * 0.37, h * 0.58, w * 0.32, h * 0.06);
  ctx.fillStyle = '#8c673b';
  ctx.fillRect(w * 0.39, h * 0.64, w * 0.04, h * 0.2);
  ctx.fillRect(w * 0.63, h * 0.64, w * 0.04, h * 0.2);

  ctx.fillStyle = '#5da9cb';
  ctx.fillRect(w * 0.485, h * 0.41, w * 0.048, h * 0.17);
  ctx.fillStyle = '#4d2c00';
  ctx.fillRect(w * 0.495, h * 0.38, w * 0.028, h * 0.03);

  // Orang (kanan)
  ctx.fillStyle = '#4d2c00';
  ctx.beginPath();
  ctx.arc(w * 0.815, h * 0.34, w * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d5940';
  ctx.fillRect(w * 0.76, h * 0.41, w * 0.11, h * 0.41);
}

function initCameraAssistant() {
  const demoSection = document.getElementById('demo');
  if (!demoSection) return;

  const videoEl = document.getElementById('camera-video');
  const overlayCanvas = document.getElementById('camera-overlay');
  const simCanvas = document.getElementById('sim-canvas');
  const previewImg = document.getElementById('camera-preview-img');
  const standbyBox = document.getElementById('camera-standby');
  const statusBadge = document.getElementById('camera-status');
  const statusDot = document.getElementById('camera-status-dot');
  const cameraMessage = document.getElementById('camera-message');

  const btnStart = document.getElementById('btn-camera-start');
  const btnSim = document.getElementById('btn-camera-sim');
  const btnToggle = document.getElementById('btn-camera-toggle');
  const btnSwitch = document.getElementById('btn-camera-switch');
  const btnSoundHud = document.getElementById('btn-sound-toggle');
  const btnSoundNav = document.getElementById('nav-speaker-btn');
  const btnMic = document.getElementById('btn-voice-mic');
  const btnRepeat = document.getElementById('btn-repeat-guide');
  const btnRepeatMain = document.getElementById('btn-repeat-guide-main');

  const searchForm = document.getElementById('voice-search-form');
  const searchInput = document.getElementById('voice-search-input');
  const quickTargetBtns = Array.from(document.querySelectorAll('.quick-target-btn'));
  const modeBtns = Array.from(document.querySelectorAll('.mode-btn'));

  const guidanceQuoteEl = document.getElementById('voice-guidance-quote');
  const transcriptEl = document.getElementById('voice-transcript');
  const detectedCountEl = document.getElementById('detected-count');
  const activeTargetLabelEl = document.getElementById('active-target-label');
  const detectedListEl = document.getElementById('detected-list');

  const modePanelEl = document.getElementById('mode-panel');
  const modeTitleEl = document.getElementById('mode-panel-title');
  const modeStatusEl = document.getElementById('mode-status');
  const modeOutputEl = document.getElementById('mode-output');
  const btnModeScan = document.getElementById('btn-mode-scan');
  const btnModeSpeak = document.getElementById('btn-mode-speak');
  const moneyActionsEl = document.getElementById('money-actions');
  const btnMoneyUndo = document.getElementById('btn-money-undo');
  const btnMoneyReset = document.getElementById('btn-money-reset');
  const btnMoneyTotal = document.getElementById('btn-money-total');
  const btnMoneyNext = document.getElementById('btn-money-next');

  const audio = new AudioService();
  const vision = new VisionService();
  window.lenteraAudio = audio;

  const state = {
    cameraOn: false,
    simMode: false,
    isOpening: false,
    isAnalyzing: false,
    facingMode: 'environment',
    videoDevices: [],
    deviceIndex: 0,
    stream: null,
    mode: 'navigation',
    targetQuery: 'kursi',
    detectedObjects: [],
    lastGuidance: 'Tekan tombol bicara untuk menyebutkan objek yang dicari, atau pilih salah satu objek di bawah.',
    modeStatus: 'Pilih mode fitur atau gunakan tombol bicara di atas. Semua mode memakai kamera yang sama.',
    moneyBills: [],
    moneyPaused: false,
    lastResult: null,
    lastModeSpeech: '',
    lastSpokenAt: 0,
    detectTimer: null,
    recognition: null,
    isListening: false,
    modelStatus: 'siaga'
  };

  function syncSoundButtons(enabled) {
    if (btnSoundNav) {
      btnSoundNav.classList.toggle('is-muted', !enabled);
      btnSoundNav.setAttribute('aria-pressed', String(enabled));
      btnSoundNav.setAttribute(
        'aria-label',
        enabled ? 'Suara aktif, klik untuk membisukan' : 'Suara dibisukan, klik untuk mengaktifkan'
      );
      btnSoundNav.title = enabled ? 'Suara Aktif (Klik untuk bisukan)' : 'Suara Bisu (Klik untuk aktifkan)';
    }
    if (btnSoundHud) {
      btnSoundHud.classList.toggle('is-muted', !enabled);
      btnSoundHud.setAttribute('aria-pressed', String(enabled));
      const labelEl = btnSoundHud.querySelector('.sound-label');
      if (labelEl) labelEl.textContent = enabled ? 'Suara Aktif' : 'Suara Bisu';
    }
  }

  audio.subscribe(syncSoundButtons);

  function toggleGlobalSound() {
    const next = !audio.isSoundEnabled();
    audio.setSoundEnabled(next);
    if (next) {
      audio.playEarcon('ping');
      audio.speak('Suara asisten diaktifkan.');
    }
  }

  function clearOverlay() {
    if (!overlayCanvas) return;
    const ctx = overlayCanvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
  }

  function setGuidanceText(text) {
    state.lastGuidance = text;
    if (guidanceQuoteEl) guidanceQuoteEl.textContent = `“${text}”`;
  }

  function renderQuickTargets() {
    const parsed = vision.parseSearchTarget(state.targetQuery);
    const activeName = (parsed.indonesianTarget || state.targetQuery).toLowerCase();

    quickTargetBtns.forEach((btn) => {
      const target = (btn.dataset.target || btn.textContent || '').toLowerCase();
      const isActive = activeName === target;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    if (activeTargetLabelEl) {
      activeTargetLabelEl.textContent = (parsed.indonesianTarget || state.targetQuery).toUpperCase();
    }
  }

  function renderDetectedList(objects) {
    if (detectedCountEl) detectedCountEl.textContent = String(objects.length);
    if (!detectedListEl) return;

    detectedListEl.innerHTML = '';
    if (objects.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'detected-empty';
      empty.textContent = 'Belum ada objek terdeteksi di dalam bingkai kamera.';
      detectedListEl.appendChild(empty);
      return;
    }

    objects.forEach((obj) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `detected-item${obj.isTargetMatch ? ' is-target' : ''}`;
      btn.addEventListener('click', () => setTargetQuery(obj.labelId, { speakPrompt: true }));

      const left = document.createElement('span');
      left.className = 'detected-item__left';

      const dot = document.createElement('span');
      dot.className = 'detected-item__dot';
      dot.setAttribute('aria-hidden', 'true');

      const name = document.createElement('span');
      name.className = 'detected-item__name';
      name.textContent = obj.labelId;

      left.append(dot, name);
      if (obj.isTargetMatch) {
        const badge = document.createElement('span');
        badge.className = 'detected-item__badge';
        badge.textContent = 'Target';
        left.appendChild(badge);
      }

      const meta = document.createElement('span');
      meta.className = 'detected-item__meta';
      meta.innerHTML = `Posisi: <strong>${obj.spatialPosition}</strong> • <strong>${obj.estimatedDistanceMeters}m</strong>`;

      btn.append(left, meta);
      detectedListEl.appendChild(btn);
    });
  }

  function renderModeUI() {
    modeBtns.forEach((btn) => {
      const active = btn.dataset.mode === state.mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (btnMic && !state.isListening) {
      btnMic.textContent =
        state.mode === 'navigation'
          ? 'Tekan & Bicara (misal: "Cari Kursi")'
          : 'Tekan & Bicara untuk perintah mode ini';
    }

    if (!modePanelEl) return;
    if (state.mode === 'navigation') {
      modePanelEl.hidden = true;
      return;
    }

    modePanelEl.hidden = false;
    const modeInfo = FEATURE_MODES[state.mode];
    if (modeTitleEl) modeTitleEl.textContent = modeInfo?.title || '';
    if (modeStatusEl) modeStatusEl.textContent = state.modeStatus;
    if (moneyActionsEl) moneyActionsEl.hidden = state.mode !== 'money';
    if (btnModeScan) {
      const hasFeed = state.cameraOn || state.simMode;
      const waiting = state.mode === 'money' && state.moneyPaused;
      btnModeScan.disabled = !hasFeed || state.isAnalyzing || waiting;
      btnModeScan.textContent = state.isAnalyzing ? 'Menganalisis…' : waiting ? 'Katakan lanjut' : 'Pindai Sekarang';
    }
  }

  function renderMoneyOutput() {
    if (!modeOutputEl) return;
    modeOutputEl.innerHTML = '';

    if (state.moneyBills.length === 0) {
      const hint = document.createElement('p');
      hint.className = 'mode-note';
      hint.textContent = 'Arahkan uang Rupiah ke kamera lalu tekan Pindai Sekarang.';
      modeOutputEl.appendChild(hint);
      return;
    }

    const last = Array.isArray(state.lastResult?.daftar_uang) ? state.lastResult.daftar_uang : [];
    if (last.length) {
      const label = document.createElement('p');
      label.className = 'mode-note';
      label.textContent = 'Rincian pindai terakhir:';
      const detail = document.createElement('ul');
      detail.className = 'money-list';
      last.forEach((item) => {
        const li = document.createElement('li');
        const nominal = Number(item.nominal || 0);
        const count = Number(item.jumlah || 1);
        li.innerHTML = `<span>${count} ${item.jenis || 'uang'} × Rp${nominal.toLocaleString('id-ID')}</span><strong>Rp${(nominal * count).toLocaleString('id-ID')}</strong>`;
        detail.appendChild(li);
      });
      modeOutputEl.append(label, detail);
    }

    const list = document.createElement('ul');
    list.className = 'money-list';
    state.moneyBills.forEach((nominal, idx) => {
      const li = document.createElement('li');
      li.innerHTML = `<span>Pindai #${idx + 1}</span><strong>Rp${nominal.toLocaleString('id-ID')}</strong>`;
      list.appendChild(li);
    });

    const total = state.moneyBills.reduce((sum, n) => sum + n, 0);
    const totalRow = document.createElement('div');
    totalRow.className = 'money-total';
    totalRow.innerHTML = `<span>Total Terhitung</span><strong>Rp${total.toLocaleString('id-ID')}</strong>`;
    modeOutputEl.append(list, totalRow);
  }

  function syncControlsUI() {
    const active = state.cameraOn || state.simMode;

    if (videoEl) videoEl.hidden = !state.cameraOn;
    if (simCanvas) simCanvas.hidden = !state.simMode;
    if (previewImg) previewImg.hidden = active;
    if (standbyBox) standbyBox.hidden = active;

    if (statusDot) {
      statusDot.classList.toggle('is-live', state.cameraOn);
      statusDot.classList.toggle('is-sim', state.simMode);
    }

    if (statusBadge) {
      if (state.isOpening) statusBadge.textContent = 'Membuka Kamera…';
      else if (state.cameraOn) {
        const camLabel = state.facingMode === 'user' ? 'Depan' : 'Belakang';
        statusBadge.textContent = `Kamera Aktif • ${camLabel}`;
      } else if (state.simMode) statusBadge.textContent = 'Mode Simulasi Ruangan';
      else statusBadge.textContent = 'Kamera Siaga';
    }

    if (btnToggle) {
      btnToggle.textContent = state.cameraOn
        ? 'Hentikan Kamera'
        : state.simMode
          ? 'Tutup Simulasi'
          : 'Akses Kamera';
      btnToggle.setAttribute('aria-pressed', String(active));
    }

    if (btnStart) {
      btnStart.disabled = state.isOpening;
      btnStart.textContent = state.isOpening ? 'Membuka…' : 'Buka Kamera';
    }

    if (btnSwitch) {
      btnSwitch.disabled = !state.cameraOn || state.isOpening;
      btnSwitch.textContent = state.facingMode === 'user' ? 'Ke Kamera Belakang' : 'Ke Kamera Depan';
    }

    renderQuickTargets();
    renderModeUI();
    syncSoundButtons(audio.isSoundEnabled());
  }

  function setTargetQuery(rawQuery, { speakPrompt = true, transcriptText = null } = {}) {
    const clean = rawQuery.trim();
    if (!clean) return;
    state.targetQuery = clean;

    const shownPrompt = transcriptText || `Carikan saya ${clean.toLowerCase()}`;
    if (transcriptEl) transcriptEl.textContent = `“${shownPrompt}”`;

    const parsed = vision.parseSearchTarget(clean);
    const targetName = parsed.indonesianTarget || clean;
    const msg = `Mencari ${targetName}. Mengarahkan sensor visual kacamata...`;
    setGuidanceText(msg);
    state.lastSpokenAt = 0;

    renderQuickTargets();
    if (state.mode !== 'navigation') {
      state.mode = 'navigation';
      renderModeUI();
    }

    if (speakPrompt) {
      audio.playEarcon('ping');
      audio.speak(msg);
    }
  }

  function switchFeatureMode(nextMode, { scan = false } = {}) {
    if (!FEATURE_MODES[nextMode]) return;
    state.mode = nextMode;
    state.lastResult = null;
    state.moneyPaused = false;
    if (modeOutputEl && nextMode !== 'money') modeOutputEl.innerHTML = '';

    if (nextMode === 'navigation') {
      state.modeStatus = 'Mode deteksi objek aktif.';
    } else {
      const title = FEATURE_MODES[nextMode].title;
      state.modeStatus = `${title} dipilih. Kamera yang sama akan digunakan untuk memindai.`;
      state.lastModeSpeech = state.modeStatus;
      if (nextMode === 'money') renderMoneyOutput();
      if (!scan) audio.speak(state.modeStatus);
    }
    renderModeUI();
    if (scan && nextMode !== 'navigation') runAdditionalModeScan();
  }

  async function say(message) {
    state.modeStatus = message;
    state.lastModeSpeech = message;
    renderModeUI();
    await audio.speak(message);
  }

  function captureFrameDataUrl(videoSource) {
    const canvas = document.createElement('canvas');
    canvas.width = videoSource.videoWidth || 640;
    canvas.height = videoSource.videoHeight || 480;
    canvas.getContext('2d')?.drawImage(videoSource, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.88);
  }

  // Memanggil mesin Gemini asli (server.mjs -> lib/gemini.mjs) — sama seperti proyek React
  async function requestGemini(mode, image) {
    let response;
    try {
      response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, image })
      });
    } catch {
      throw new Error('Server AI belum terhubung. Jalankan Lentera lewat start.bat atau npm start, bukan membuka file HTML langsung.');
    }
    let data = {};
    try { data = await response.json(); } catch { /* respons bukan JSON */ }
    if (!response.ok) throw new Error(data.error || `Analisis tidak tersedia (HTTP ${response.status}).`);
    return data;
  }

  function addLine(box, text, bold = false) {
    const p = document.createElement('p');
    if (bold) {
      const s = document.createElement('strong');
      s.textContent = text;
      p.appendChild(s);
    } else {
      p.textContent = text;
    }
    box.appendChild(p);
    return p;
  }

  function showResult(build) {
    if (!modeOutputEl) return;
    modeOutputEl.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'mode-result';
    build(box);
    modeOutputEl.appendChild(box);
  }

  function renderSignResult(data) {
    showResult((box) => {
      const head = addLine(box, String(data.nama_rambu || 'Tidak ada rambu teridentifikasi'), true);
      if (data.kategori) head.append(` · ${String(data.kategori).replaceAll('_', ' ')}`);
      addLine(box, `Posisi: ${data.posisi || 'tidak diketahui'}`);
      if (data.saran_keselamatan_tunanetra) addLine(box, String(data.saran_keselamatan_tunanetra));
    });
  }

  function renderTextResult(data) {
    showResult((box) => {
      addLine(box, String(data.jenis_objek || 'Tulisan'), true);
      addLine(box, String(data.ringkasan || 'Tidak ada ringkasan.'));
      if (data.peringatan_keterbacaan) addLine(box, String(data.peringatan_keterbacaan));
      const details = document.createElement('details');
      const sum = document.createElement('summary');
      sum.textContent = 'Lihat teks lengkap';
      const full = document.createElement('p');
      full.style.whiteSpace = 'pre-wrap';
      full.textContent = String(data.teks_lengkap || '');
      details.append(sum, full);
      box.appendChild(details);
    });
  }

  async function runAdditionalModeScan() {
    if (state.isAnalyzing || state.mode === 'navigation') return;
    const mode = state.mode;
    if (mode === 'money' && state.moneyPaused) {
      await say('Katakan lanjut atau tekan Lanjut untuk menambah uang berikutnya.');
      return;
    }

    const sourceEl = state.cameraOn && videoEl && videoEl.readyState >= 2 ? videoEl : null;
    if (!sourceEl) {
      audio.playEarcon('alert');
      await say(
        state.simMode
          ? 'Mode simulasi tidak memakai Gemini. Nyalakan kamera perangkat untuk pemindaian AI yang asli.'
          : 'Kamera belum siap. Nyalakan kamera utama lalu coba lagi.'
      );
      return;
    }

    state.isAnalyzing = true;
    state.modeStatus = 'Mengambil gambar dari kamera utama dan menganalisis.';
    renderModeUI();
    audio.playEarcon('found');
    if ('vibrate' in navigator) navigator.vibrate?.(100);
    const image = captureFrameDataUrl(sourceEl);

    try {
      const centered = state.detectedObjects.some((d) => d.spatialPosition === 'tengah');
      if (!centered && mode !== 'sign') await say('Arahkan objek ke tengah kamera untuk hasil yang lebih jelas.');

      const data = await requestGemini(mode, image);
      state.lastResult = data;

      if (mode === 'money') {
        if (data.perlu_foto_ulang) {
          renderMoneyOutput();
          await say(String(data.alasan_ulang || 'Gambar belum jelas. Silakan ambil ulang.'));
        } else if (data.terdeteksi && Number(data.subtotal_foto) > 0) {
          state.moneyBills.push(Number(data.subtotal_foto));
          state.moneyPaused = true;
          const total = state.moneyBills.reduce((s, v) => s + v, 0);
          renderMoneyOutput();
          await say(`${String(data.kalimat_tts || 'Uang terdeteksi.')} Total saat ini ${total.toLocaleString('id-ID')} rupiah. Tunjukkan uang berikutnya atau katakan selesai.`);
        } else {
          renderMoneyOutput();
          await say(String(data.kalimat_tts || 'Uang belum terdeteksi. Silakan coba arahkan kembali.'));
        }
      } else if (mode === 'sign') {
        renderSignResult(data);
        await say(String(data.kalimat_tts || 'Rambu tidak terdeteksi dengan jelas.'));
      } else {
        renderTextResult(data);
        await say(String(data.ringkasan || data.teks_lengkap || 'Tulisan tidak terdeteksi.'));
      }
    } catch (error) {
      await say(
        error instanceof Error && error.message
          ? `${error.message} Silakan coba lagi.`
          : 'Maaf, gambar kurang jelas atau koneksi terganggu. Silakan arahkan kembali.'
      );
    } finally {
      state.isAnalyzing = false;
      renderModeUI();
    }
  }

  async function refreshVideoDevices() {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      state.videoDevices = devices.filter((d) => d.kind === 'videoinput');
    } catch {
      state.videoDevices = [];
    }
  }

  function stopStream() {
    if (state.detectTimer) {
      clearTimeout(state.detectTimer);
      state.detectTimer = null;
    }
    if (state.stream) {
      state.stream.getTracks().forEach((track) => track.stop());
      state.stream = null;
    }
    if (videoEl) {
      videoEl.pause();
      videoEl.srcObject = null;
      videoEl.onloadedmetadata = null;
      videoEl.onerror = null;
    }
  }

  function stopAllModes({ silent = false } = {}) {
    stopStream();
    state.cameraOn = false;
    state.simMode = false;
    state.detectedObjects = [];
    clearOverlay();
    renderDetectedList([]);
    syncControlsUI();

    if (!silent) {
      setGuidanceText('Kamera dihentikan. Anda dapat membukanya kembali atau memakai Coba Simulasi.');
      if (cameraMessage) {
        cameraMessage.textContent =
          'Nyalakan kamera laptop atau ponsel Anda untuk menguji deteksi rintangan, atau gunakan mode simulasi ruangan.';
        cameraMessage.classList.remove('is-error');
      }
      audio.stopAll();
    }
  }

  async function startCamera() {
    if (state.isOpening) return;
    state.isOpening = true;
    state.simMode = false;
    syncControlsUI();
    audio.playEarcon('ping');

    if (cameraMessage) {
      cameraMessage.textContent = 'Menghubungkan ke kamera perangkat…';
      cameraMessage.classList.remove('is-error');
    }

    stopStream();
    let newStream = null;

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser ini tidak menyediakan akses kamera. Buka situs melalui HTTPS atau localhost.');
      }

      const preferredDevice = state.videoDevices[state.deviceIndex];
      const videoConstraints =
        state.videoDevices.length > 1 && preferredDevice?.deviceId
          ? { deviceId: { exact: preferredDevice.deviceId }, width: { ideal: 640 }, height: { ideal: 480 } }
          : { facingMode: { ideal: state.facingMode }, width: { ideal: 640 }, height: { ideal: 480 } };

      try {
        newStream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
      } catch (err) {
        const name = err instanceof DOMException ? err.name : '';
        if (name !== 'OverconstrainedError' && name !== 'NotFoundError') throw err;
        newStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      if (!videoEl || !newStream) {
        throw new Error('Tampilan kamera belum siap. Muat ulang halaman dan coba lagi.');
      }

      state.stream = newStream;
      videoEl.srcObject = newStream;

      await new Promise((resolve, reject) => {
        if (videoEl.readyState >= HTMLMediaElement.HAVE_METADATA) {
          resolve();
          return;
        }
        const timer = window.setTimeout(() => {
          reject(new Error('Kamera terlalu lama dibuka. Periksa apakah kamera sedang dipakai aplikasi lain.'));
        }, 10000);
        videoEl.onloadedmetadata = () => {
          window.clearTimeout(timer);
          resolve();
        };
        videoEl.onerror = () => {
          window.clearTimeout(timer);
          reject(new Error('Video kamera tidak dapat dimuat.'));
        };
      });

      await videoEl.play();
      if (!videoEl.videoWidth || !videoEl.videoHeight) {
        throw new Error('Kamera terbuka tetapi belum mengirim gambar.');
      }

      await refreshVideoDevices();
      state.cameraOn = true;
      state.isOpening = false;
      syncControlsUI();

      const activeMsg = 'Kamera aktif. Arahkan ke objek di depan Anda.';
      setGuidanceText(activeMsg);
      audio.speak(activeMsg);

      vision.ensureModel().then((loaded) => {
        state.modelStatus = loaded ? 'ai' : 'fallback';
      });
      scheduleDetectionLoop();
    } catch (err) {
      newStream?.getTracks().forEach((t) => t.stop());
      stopStream();
      state.cameraOn = false;
      state.isOpening = false;

      const errName = err instanceof DOMException ? err.name : '';
      let friendly = err instanceof Error ? err.message : 'Kamera gagal dibuka. Periksa izin kamera dan coba lagi.';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        friendly = 'Izin kamera ditolak. Izinkan kamera di pengaturan browser atau gunakan mode Coba Simulasi.';
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        friendly = 'Kamera tidak ditemukan. Sambungkan kamera atau gunakan mode Coba Simulasi.';
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        friendly = 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi tersebut atau gunakan Coba Simulasi.';
      } else if (errName === 'SecurityError') {
        friendly = 'Browser memblokir kamera. Buka situs menggunakan HTTPS atau localhost.';
      }

      if (cameraMessage) {
        cameraMessage.textContent = friendly;
        cameraMessage.classList.add('is-error');
      }
      setGuidanceText(friendly);
      audio.playEarcon('alert');
      audio.speak(friendly);
      syncControlsUI();
    }
  }

  function startSimulation() {
    stopStream();
    state.cameraOn = false;
    state.simMode = true;
    drawSimulatedRoom(simCanvas);
    syncControlsUI();

    const msg = 'Mode simulasi ruangan aktif. Pilih objek di samping atau gunakan perintah suara.';
    setGuidanceText(msg);
    state.lastSpokenAt = 0;
    audio.playEarcon('ping');
    audio.speak(msg);
    scheduleDetectionLoop();
  }

  async function switchCameraFacing() {
    if (!state.cameraOn || state.isOpening) return;
    await refreshVideoDevices();
    state.facingMode = state.facingMode === 'environment' ? 'user' : 'environment';
    if (state.videoDevices.length > 1) {
      state.deviceIndex = (state.deviceIndex + 1) % state.videoDevices.length;
    }
    await startCamera();
  }

  function drawDetections(detections, width, height) {
    if (!overlayCanvas) return;
    if (width && overlayCanvas.width !== width) overlayCanvas.width = width;
    if (height && overlayCanvas.height !== height) overlayCanvas.height = height;

    const ctx = overlayCanvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

    detections.forEach((det) => {
      const [x, y, w, h] = det.bbox;
      const isMatch = det.isTargetMatch;

      ctx.lineWidth = isMatch ? 3.5 : 2;
      ctx.strokeStyle = isMatch ? '#4d2c00' : '#82c3e2';
      ctx.strokeRect(x, y, w, h);

      if (isMatch) {
        ctx.fillStyle = 'rgba(192, 138, 66, 0.16)';
        ctx.fillRect(x, y, w, h);
      }

      const label = `${det.labelId.toUpperCase()} • ${det.spatialPosition.toUpperCase()} • ${det.estimatedDistanceMeters}m`;
      ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
      const textW = ctx.measureText(label).width;
      const tagY = y > 26 ? y - 24 : y + 4;

      ctx.fillStyle = isMatch ? '#4d2c00' : 'rgba(38, 24, 6, 0.78)';
      ctx.fillRect(x, tagY, textW + 14, 22);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, x + 7, tagY + 15);
    });
  }

  function scheduleDetectionLoop() {
    if (state.detectTimer) clearTimeout(state.detectTimer);
    if (!state.cameraOn && !state.simMode) return;

    const runStep = async () => {
      if (!state.cameraOn && !state.simMode) return;

      let detections = [];
      let w = 640;
      let h = 480;

      if (state.cameraOn && videoEl && videoEl.readyState >= 2) {
        w = videoEl.videoWidth || 640;
        h = videoEl.videoHeight || 480;
        detections = await vision.detect(videoEl, state.targetQuery);
      } else if (state.simMode && simCanvas) {
        w = simCanvas.width || 640;
        h = simCanvas.height || 480;
        detections = vision.getSimulatedDetections(w, h, state.targetQuery);
      }

      if (!state.cameraOn && !state.simMode) return;

      state.detectedObjects = detections;
      drawDetections(detections, w, h);
      renderDetectedList(detections);

      const match = detections.find((d) => d.isTargetMatch);
      if (match && state.mode === 'navigation') {
        const now = Date.now();
        if (now - state.lastSpokenAt > 5000) {
          state.lastSpokenAt = now;
          setGuidanceText(match.guidanceText);
          if (audio.isSoundEnabled()) {
            audio.playEarcon(match.estimatedDistanceMeters <= 0.8 ? 'alert' : 'found');
            audio.speak(match.guidanceText);
          }
        }
      }

      state.detectTimer = window.setTimeout(runStep, 600);
    };

    runStep();
  }

  const ROUTE_PATTERN = /^(?:navigasikan saya ke|navigasikan ke|navigasi(?:kan)? saya ke|navigasi(?:kan)? ke|antarkan saya ke|antar(?:kan)? ke|cari rute(?: ke)?|pergi ke|rute(?: ke)?|arahkan(?:lah)? ke|menuju(?: ke)?|tujuan(?: ke)?|ke)\s+(.+)/;

  window.lenteraAssistant = {
    announce(text) {
      if (!text) return;
      setGuidanceText(text);
      audio.speak(text);
    },
  };

  function moneyTotalValue() {
    return state.moneyBills.reduce((s, v) => s + v, 0);
  }

  function resultSpeech() {
    const r = state.lastResult;
    return r ? String(r.teks_lengkap || r.kalimat_tts || r.ringkasan || '') : '';
  }

  function handleVoiceTranscript(transcript) {
    if (transcriptEl) transcriptEl.textContent = `“${transcript}”`;
    const lower = transcript.toLowerCase().trim();

    const routeMatch = lower.match(ROUTE_PATTERN);
    if (routeMatch?.[1]) {
      const dest = routeMatch[1].trim();
      setGuidanceText(`Mencari rute ke ${dest}…`);
      if (!state.cameraOn && !state.simulationOn) {
        startCamera();
      }
      window.lenteraRoute?.go(dest);
      return;
    }

    if (/\b(berhenti|jeda)\b/.test(lower) || (/\bstop\b/.test(lower) && !lower.includes('rambu'))) {
      audio.stopAll();
      state.modeStatus = lower.includes('jeda') ? 'Pembacaan dijeda.' : 'Pembacaan dihentikan.';
      setGuidanceText(state.modeStatus);
      renderModeUI();
      return;
    }

    // Perintah hasil: dicek lebih dulu supaya "baca lengkap" tidak memicu pemindaian baru
    const result = state.lastResult;
    if (state.mode !== 'navigation' && result) {
      if (lower.includes('baca lengkap')) { say(String(result.teks_lengkap || 'Teks lengkap tidak tersedia.')); return; }
      if (lower.includes('lanjutkan')) { say(String(result.teks_lengkap || 'Tidak ada bacaan untuk dilanjutkan.')); return; }
      if (lower.includes('ringkas')) { say(String(result.ringkasan || 'Ringkasan tidak tersedia.')); return; }
    }
    if (lower.includes('ulangi')) {
      audio.playEarcon('found');
      if (state.mode === 'navigation') audio.speak(state.lastGuidance);
      else say(resultSpeech() || state.lastModeSpeech || state.modeStatus || 'Belum ada hasil untuk diulangi.');
      return;
    }

    // Pindah mode lewat suara: langsung pindai seperti alur proyek React
    for (const modeObj of Object.values(FEATURE_MODES)) {
      const hit = modeObj.phrases.some((p) => lower.includes(p)) || (modeObj.id === 'text' && lower === 'baca');
      if (hit) {
        switchFeatureMode(modeObj.id, { scan: modeObj.id !== 'navigation' });
        return;
      }
    }

    if (state.mode === 'navigation') {
      setTargetQuery(transcript, { speakPrompt: true, transcriptText: transcript });
      return;
    }

    if (lower.includes('total berapa') || lower.includes('jumlahkan') || (state.mode === 'money' && lower.includes('total'))) {
      say(`Total saat ini ${moneyTotalValue().toLocaleString('id-ID')} rupiah.`);
    } else if (lower.includes('hapus terakhir')) {
      btnMoneyUndo?.click();
    } else if (lower.includes('reset hitungan') || lower.includes('ulang dari nol') || (state.mode === 'money' && lower.includes('reset'))) {
      btnMoneyReset?.click();
    } else if (lower.includes('lanjut') || lower.includes('tambah lagi')) {
      state.moneyPaused = false;
      say('Silakan tunjukkan uang berikutnya.');
    } else if (lower.includes('selesai')) {
      say('Sesi pemindaian selesai.');
    } else if (/pindai|scan|foto|ambil gambar|baca sekarang|hitung ini/.test(lower)) {
      state.moneyPaused = false;
      runAdditionalModeScan();
    } else {
      say('Perintah belum dikenali. Katakan pindai atau sebutkan nama fitur.');
    }
  }

  function handleMicClick() {
    if (state.isListening && state.recognition) {
      state.recognition.stop();
      return;
    }

    audio.playEarcon('ping');
    setGuidanceText('Mendengarkan... Silakan sebutkan objek yang dicari.');

    const rec = audio.createRecognition({
      onListeningChange: (listening) => {
        state.isListening = listening;
        if (btnMic) {
          btnMic.classList.toggle('is-listening', listening);
          btnMic.textContent = listening
            ? 'Mendengarkan... Silakan Bicara'
            : state.mode === 'navigation'
              ? 'Tekan & Bicara (misal: "Cari Kursi")'
              : 'Tekan & Bicara untuk perintah mode ini';
        }
      },
      onResult: handleVoiceTranscript,
      onError: (errText) => {
        setGuidanceText(errText);
        audio.playEarcon('alert');
      }
    });

    if (rec) {
      state.recognition = rec;
      try {
        rec.start();
      } catch {
        // Abaikan jika start dipanggil berulang
      }
    }
  }

  // Event bindings
  btnStart?.addEventListener('click', startCamera);
  btnSim?.addEventListener('click', startSimulation);
  btnToggle?.addEventListener('click', () => {
    if (state.cameraOn || state.simMode) stopAllModes();
    else startCamera();
  });
  btnSwitch?.addEventListener('click', switchCameraFacing);
  btnSoundHud?.addEventListener('click', toggleGlobalSound);
  btnSoundNav?.addEventListener('click', toggleGlobalSound);
  btnMic?.addEventListener('click', handleMicClick);

  const replayGuidance = () => {
    audio.playEarcon('found');
    audio.speak(state.lastGuidance);
  };
  btnRepeat?.addEventListener('click', replayGuidance);
  btnRepeatMain?.addEventListener('click', replayGuidance);

  quickTargetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target || btn.textContent || '';
      setTargetQuery(target, { speakPrompt: true });
    });
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.mode;
      if (nextMode) switchFeatureMode(nextMode);
    });
  });

  btnModeScan?.addEventListener('click', runAdditionalModeScan);
  btnModeSpeak?.addEventListener('click', () => {
    audio.playEarcon('found');
    audio.speak(state.lastModeSpeech || state.modeStatus);
  });

  btnMoneyUndo?.addEventListener('click', () => {
    const removed = state.moneyBills.pop();
    state.moneyPaused = false;
    const total = state.moneyBills.reduce((s, v) => s + v, 0);
    const msg = removed
      ? `Pemindaian Rp${removed.toLocaleString('id-ID')} dihapus. Total sekarang Rp${total.toLocaleString('id-ID')}.`
      : 'Belum ada uang yang dapat dihapus.';
    state.modeStatus = msg;
    state.lastModeSpeech = msg;
    renderMoneyOutput();
    renderModeUI();
    audio.speak(msg);
  });

  btnMoneyTotal?.addEventListener('click', () => {
    const msg = `Total saat ini ${moneyTotalValue().toLocaleString('id-ID')} rupiah.`;
    say(msg);
  });

  btnMoneyNext?.addEventListener('click', () => {
    state.moneyPaused = false;
    say('Silakan tunjukkan uang berikutnya.');
  });

  btnMoneyReset?.addEventListener('click', () => {
    state.moneyBills = [];
    state.lastResult = null;
    state.moneyPaused = false;
    const msg = 'Hitungan uang direset ke nol rupiah.';
    state.modeStatus = msg;
    state.lastModeSpeech = msg;
    renderMoneyOutput();
    renderModeUI();
    audio.speak(msg);
  });

  searchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = searchInput?.value || '';
    if (val.trim()) {
      setTargetQuery(val, { speakPrompt: true, transcriptText: val.trim() });
      searchInput.value = '';
    }
  });

  // Cek Rambu / Baca Tulisan: pindai otomatis saat objek stabil di tengah bingkai (alur AssistiveTools)
  const stable = { label: '', since: 0, lastCapture: 0 };
  window.setInterval(() => {
    if (!state.cameraOn || state.mode === 'navigation' || state.mode === 'money' || state.isAnalyzing) { stable.label = ''; return; }
    if (!videoEl || videoEl.readyState < 2) return;
    const W = videoEl.videoWidth || 640;
    const H = videoEl.videoHeight || 480;
    const cand = state.detectedObjects.find((item) => {
      if (state.mode === 'sign') return /traffic light|stop sign/i.test(item.class) && item.spatialPosition === 'tengah';
      const [x, y, w, h] = item.bbox;
      return item.spatialPosition === 'tengah' && x > W * 0.08 && y > H * 0.08 && x + w < W * 0.92 && y + h < H * 0.92 && w / W > 0.12 && w / W < 0.82;
    });
    if (!cand) { stable.label = ''; return; }
    if (stable.label !== cand.class) { stable.label = cand.class; stable.since = Date.now(); return; }
    if (Date.now() - stable.since >= 1200 && Date.now() - stable.lastCapture > 7000) {
      stable.since = Date.now();
      stable.lastCapture = Date.now();
      runAdditionalModeScan();
    }
  }, 300);

  window.addEventListener('pagehide', () => stopAllModes({ silent: true }));
  window.addEventListener('beforeunload', () => stopAllModes({ silent: true }));

  renderDetectedList([]);
  syncControlsUI();
}

function initFeatureCamera() {
  const card = document.querySelector('.feature-camera');
  const video = document.getElementById('feature-camera-video');
  const toggle = document.getElementById('feature-camera-toggle');
  const message = document.getElementById('feature-camera-message');
  const status = document.getElementById('feature-camera-status');
  if (!card || !video || !toggle) return;
  let stream = null;

  const stop = () => {
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    video.srcObject = null;
    card.classList.remove('is-live');
    toggle.setAttribute('aria-pressed', 'false');
    toggle.textContent = 'Aktifkan kamera';
    status.textContent = 'Kamera siaga';
  };

  toggle.addEventListener('click', async () => {
    if (stream) {
      stop();
      message.textContent = 'Kamera dimatikan. Aktifkan kembali kapan saja.';
      return;
    }
    toggle.disabled = true;
    status.textContent = 'Menghubungkan…';
    message.textContent = 'Meminta izin kamera perangkat…';
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Browser tidak menyediakan akses kamera. Buka melalui HTTPS atau localhost.');
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'user' }, width: { ideal: 640 } }, audio: false });
      video.srcObject = stream;
      await video.play();
      card.classList.add('is-live');
      toggle.setAttribute('aria-pressed', 'true');
      toggle.textContent = 'Matikan kamera';
      status.textContent = 'Kamera aktif';
      message.textContent = 'Feed kamera langsung aktif. Video diproses hanya di perangkat ini.';
      stream.getVideoTracks().forEach((track) => track.addEventListener('ended', stop, { once: true }));
    } catch (error) {
      stop();
      const name = error instanceof DOMException ? error.name : '';
      const friendly = name === 'NotAllowedError' || name === 'PermissionDeniedError'
        ? 'Izin kamera ditolak. Ubah izin kamera browser untuk mengaktifkan pratinjau.'
        : name === 'NotFoundError' || name === 'DevicesNotFoundError'
          ? 'Kamera tidak ditemukan pada perangkat ini.'
          : error instanceof Error ? error.message : 'Kamera tidak dapat dibuka saat ini.';
      status.textContent = 'Kamera tidak tersedia';
      message.textContent = friendly;
    } finally {
      toggle.disabled = false;
    }
  });
  window.addEventListener('pagehide', stop, { once: true });
}

// ===== Navigasi Rute GPS (Leaflet + OSRM + Nominatim) — port dari RouteNavigationPanel / navigationService =====
function initRouteNavigation() {
  const mapEl = document.getElementById('route-map');
  if (!mapEl) return;
  const $ = (id) => document.getElementById(id);
  const gpsStatusEl = $('route-gps-status');
  const gpsBtn = $('route-gps-btn');
  const form = $('route-form');
  const input = $('route-input');
  const goBtn = $('route-go');
  const candidatesEl = $('route-candidates');
  const errorEl = $('route-error');
  const stepBox = $('route-steps');
  const summaryEl = $('route-summary');
  const counterEl = $('route-counter');
  const stepTextEl = $('route-step-text');
  const speakBtn = $('route-speak');
  const simBtn = $('route-sim');

  const DEMO_POS = { lat: -7.2654, lng: 112.7521, accuracy: 15 };
  const speak = (text) => {
    if (!text) return;
    if (window.lenteraAssistant?.announce) {
      window.lenteraAssistant.announce(text);
    } else {
      window.lenteraAudio?.speak(text);
    }
  };
  const st = { pos: null, route: null, stepIndex: 0, dest: null, lastSpoken: -1, simIndex: 0, watchId: null };
  let map = null;
  let userMarker = null;
  let accuracyCircle = null;
  let destMarker = null;
  let routeLine = null;

  const haversine = (a, b, c, d) => {
    const R = 6371000;
    const rad = (x) => (x * Math.PI) / 180;
    const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  };
  const fmtDist = (m) => (m < 1000 ? `${Math.max(1, Math.round(m))} meter` : `${(m / 1000).toFixed(1).replace('.', ',')} kilometer`);
  const MOD = { left: 'ke kiri', right: 'ke kanan', 'slight left': 'agak ke kiri', 'slight right': 'agak ke kanan', 'sharp left': 'tajam ke kiri', 'sharp right': 'tajam ke kanan', uturn: 'putar balik' };
  const mod = (m) => MOD[m] || 'lurus';

  function instruction(type, modifier, street, dist) {
    const road = street ? ` ke ${street}` : '';
    const d = dist >= 15 ? ` sejauh ${fmtDist(dist)}` : '';
    if (type === 'depart') return `Mulai berjalan ${mod(modifier)}${road}${d}.`;
    if (type === 'arrive') return 'Anda telah tiba di lokasi tujuan.';
    if (type === 'roundabout' || type === 'rotary') return `Masuk bundaran lalu ambil arah ${mod(modifier)}${road}.`;
    if (type === 'turn' || type === 'end of road' || type === 'fork') return `Belok ${mod(modifier)}${road}${d}.`;
    if (type === 'continue' || type === 'new name') return `Tetap ${mod(modifier)}${road}${d}.`;
    return `Lanjut ${mod(modifier)}${road}${d}.`;
  }

  async function geocode(query, near) {
    const params = new URLSearchParams({ format: 'json', limit: '5', q: query, 'accept-language': 'id' });
    if (near) {
      const dl = 0.25;
      params.set('viewbox', `${near.lng - dl},${near.lat + dl},${near.lng + dl},${near.lat - dl}`);
    }
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Pencarian lokasi gagal (HTTP ${res.status}).`);
    const data = await res.json();
    return data.map((i) => ({ name: i.display_name.split(',')[0]?.trim() || i.display_name, lat: Number(i.lat), lng: Number(i.lon) }));
  }

  async function walkingRoute(from, to) {
    const url = `https://router.project-osrm.org/route/v1/foot/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Gagal menghitung rute jalan kaki (HTTP ${res.status}).`);
    const data = await res.json();
    if (data.code !== 'Ok' || !data.routes?.length) throw new Error('Rute jalan kaki tidak ditemukan untuk lokasi tersebut.');
    const r = data.routes[0];
    return {
      coords: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      distance: r.distance,
      duration: r.duration,
      steps: (r.legs[0]?.steps ?? []).map((s) => ({
        text: instruction(s.maneuver.type, s.maneuver.modifier, s.name, s.distance),
        lat: s.maneuver.location[1],
        lng: s.maneuver.location[0]
      }))
    };
  }

  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = !msg;
    if (msg) speak(msg);
  }

  if (window.L) {
    map = window.L.map(mapEl, { center: [DEMO_POS.lat, DEMO_POS.lng], zoom: 14 });
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 19 }).addTo(map);
    setTimeout(() => map.invalidateSize(), 400);
  } else {
    mapEl.textContent = 'Peta tidak dapat dimuat (periksa koneksi internet). Panduan arah suara tetap berfungsi.';
  }

  function drawUser() {
    if (!map || !st.pos) return;
    const ll = [st.pos.lat, st.pos.lng];
    if (!userMarker) {
      userMarker = window.L.circleMarker(ll, { radius: 8, color: '#ffffff', weight: 2.5, fillColor: '#4d2c00', fillOpacity: 1 }).addTo(map);
      map.setView(ll, 16);
    } else userMarker.setLatLng(ll);
    if (st.pos.accuracy) {
      const radius = Math.min(st.pos.accuracy, 120);
      if (!accuracyCircle) accuracyCircle = window.L.circle(ll, { radius, color: '#c08a42', weight: 1, fillColor: '#c08a42', fillOpacity: 0.14 }).addTo(map);
      else { accuracyCircle.setLatLng(ll); accuracyCircle.setRadius(radius); }
    }
  }

  function drawRoute() {
    if (!map) return;
    routeLine?.remove(); routeLine = null;
    destMarker?.remove(); destMarker = null;
    if (st.dest) destMarker = window.L.circleMarker([st.dest.lat, st.dest.lng], { radius: 8, color: '#ffffff', weight: 2.5, fillColor: '#b91c1c', fillOpacity: 1 }).bindPopup(st.dest.name).addTo(map);
    if (st.route?.coords.length) {
      routeLine = window.L.polyline(st.route.coords, { color: '#4d2c00', weight: 5, opacity: 0.85 }).addTo(map);
      map.fitBounds(routeLine.getBounds(), { padding: [30, 30] });
    }
  }

  function renderStep() {
    const r = st.route;
    stepBox.hidden = !r;
    if (!r) return;
    const step = r.steps[st.stepIndex];
    const mins = Math.max(1, Math.round(r.duration / 60));
    summaryEl.textContent = `Total ${fmtDist(r.distance)} (${mins} mnt)`;
    const left = step && st.pos ? ` • ${fmtDist(haversine(st.pos.lat, st.pos.lng, step.lat, step.lng))} lagi` : '';
    counterEl.textContent = `Langkah ${st.stepIndex + 1} / ${r.steps.length}${left}`;
    stepTextEl.textContent = step ? step.text : '';
  }

  function checkAdvance(pos) {
    const r = st.route;
    const cur = r?.steps[st.stepIndex];
    if (!cur) return;
    if (haversine(pos.lat, pos.lng, cur.lat, cur.lng) <= 18 && st.stepIndex < r.steps.length - 1) {
      st.stepIndex += 1;
      if (st.lastSpoken !== st.stepIndex) { st.lastSpoken = st.stepIndex; speak(r.steps[st.stepIndex].text); }
    }
    renderStep();
  }

  function setGps(message, active) {
    if (gpsStatusEl) { gpsStatusEl.textContent = message; gpsStatusEl.classList.toggle('is-active', Boolean(active)); }
  }

  function watchGps() {
    if (!('geolocation' in navigator)) { st.pos = st.pos || DEMO_POS; setGps('Browser tidak mendukung GPS; memakai posisi simulasi.'); drawUser(); return; }
    if (st.watchId !== null) navigator.geolocation.clearWatch(st.watchId);
    setGps('Mencari sinyal GPS real-time…');
    st.watchId = navigator.geolocation.watchPosition(
      (p) => {
        st.pos = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy };
        setGps(`GPS aktif (akurasi ±${Math.round(p.coords.accuracy)} m)`, true);
        drawUser();
        checkAdvance(st.pos);
      },
      (err) => {
        st.pos = st.pos || DEMO_POS;
        setGps(err.code === 1 ? 'Izin lokasi ditolak; memakai posisi simulasi.' : 'Sinyal GPS belum tersedia; memakai posisi simulasi.');
        drawUser();
      },
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 10000 }
    );
  }

  // Ambil posisi sekali agar rute dimulai dari lokasi pengguna, bukan titik demo
  function ensurePosition() {
    if (st.pos) return Promise.resolve(st.pos);
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) { st.pos = DEMO_POS; resolve(st.pos); return; }
      navigator.geolocation.getCurrentPosition(
        (p) => { st.pos = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }; setGps(`GPS aktif (akurasi ±${Math.round(p.coords.accuracy)} m)`, true); drawUser(); watchGps(); resolve(st.pos); },
        () => { st.pos = DEMO_POS; setGps('Izin lokasi ditolak; memakai posisi simulasi.'); drawUser(); resolve(st.pos); },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }

  async function startRouteTo(place) {
    st.dest = place;
    candidatesEl.innerHTML = '';
    showError('');
    try {
      const origin = await ensurePosition();
      const r = await walkingRoute(origin, place);
      st.route = r; st.stepIndex = 0; st.simIndex = 0; st.lastSpoken = 0;
      drawRoute(); renderStep();
      const mins = Math.max(1, Math.round(r.duration / 60));
      speak(`Rute ke ${place.name} ditemukan, jarak ${fmtDist(r.distance)}, perkiraan ${mins} menit jalan kaki. ${r.steps[0]?.text ?? ''}`);
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Gagal membuat rute.');
    }
  }

  async function search(query) {
    const q = (query || '').trim();
    if (!q) return;
    goBtn.disabled = true; goBtn.textContent = 'Mencari…';
    showError('');
    try {
      const origin = await ensurePosition();
      const results = await geocode(q, origin);
      if (!results.length) { showError(`Lokasi "${q}" tidak ditemukan. Coba nama tempat yang lebih spesifik.`); return; }
      if (results.length > 1) {
        results.slice(0, 3).forEach((c) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'route-chip'; b.textContent = c.name;
          b.addEventListener('click', () => startRouteTo(c));
          candidatesEl.appendChild(b);
        });
      }
      await startRouteTo(results[0]);
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Pencarian lokasi gagal.');
    } finally {
      goBtn.disabled = false; goBtn.textContent = 'Cari Rute';
    }
  }

  form?.addEventListener('submit', (e) => { e.preventDefault(); search(input.value); });
  gpsBtn?.addEventListener('click', watchGps);
  speakBtn?.addEventListener('click', () => { const s = st.route?.steps[st.stepIndex]; if (s) speak(s.text); });
  simBtn?.addEventListener('click', () => {
    const r = st.route;
    if (!r?.coords.length) return;
    st.simIndex = Math.min(st.simIndex + Math.max(1, Math.floor(r.coords.length / Math.max(3, r.steps.length))), r.coords.length - 1);
    const [lat, lng] = r.coords[st.simIndex];
    st.pos = { lat, lng, accuracy: 8 };
    setGps('Simulasi pergerakan GPS aktif');
    drawUser();
    checkAdvance(st.pos);
  });

  window.lenteraRoute = {
    go(dest) {
      input.value = dest;
      mapEl.closest('.route-panel')?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      search(dest);
    }
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { initCameraAssistant(); initFeatureCamera(); initRouteNavigation(); });
} else {
  initCameraAssistant();
  initFeatureCamera();
  initRouteNavigation();
}
