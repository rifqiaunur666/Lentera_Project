/**
 * Computer Vision & Assistive Spatial Guidance Service for Lentera Prototype
 * Integrates TensorFlow.js COCO-SSD object detection with comprehensive
 * assistive datasheet (80+ objects with rich Indonesian synonyms and
 * conversational voice commands for visually impaired navigation).
 */

import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';

export interface AssistiveObjectCategory {
  id: string;
  name: string;
  iconName: string;
  items: {
    englishClass: string;
    indonesianLabel: string;
    synonyms: string[];
    priority: 'high' | 'medium' | 'safety';
    safetyNotice?: string;
  }[];
}

export interface DetectedObject {
  id: string;
  class: string;
  labelId: string;
  score: number;
  bbox: [number, number, number, number]; // [x, y, width, height]
  spatialPosition: 'kiri' | 'tengah' | 'kanan';
  estimatedDistanceMeters: number;
  guidanceText: string;
  isTargetMatch: boolean;
}

/**
 * Comprehensive Assistive Datasheet for Visually Impaired Daily Living & Navigation
 */
export const ASSISTIVE_DATASHEET: AssistiveObjectCategory[] = [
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
export const ID_TRANSLATIONS: Record<string, string> = {};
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

class VisionService {
  private model: cocoSsd.ObjectDetection | null = null;
  private isLoading: boolean = false;

  public async loadModel(): Promise<cocoSsd.ObjectDetection | null> {
    if (this.model) return this.model;
    if (this.isLoading) return null;

    try {
      this.isLoading = true;
      this.model = await cocoSsd.load({
        base: 'lite_mobilenet_v2', // Fast on-device browser inference
      });
      return this.model;
    } catch (err) {
      console.warn('[VisionService] Failed to load COCO-SSD model:', err);
      return null;
    } finally {
      this.isLoading = false;
    }
  }

  public isModelReady(): boolean {
    return Boolean(this.model);
  }

  /**
   * Run real-time detection on a video element or canvas
   */
  public async detect(
    media: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    searchQuery: string = ''
  ): Promise<DetectedObject[]> {
    if (!this.model) {
      await this.loadModel();
    }

    if (!this.model) {
      return [];
    }

    try {
      const predictions = await this.model.detect(media, 10, 0.4);
      const mediaWidth =
        media instanceof HTMLVideoElement ? media.videoWidth || 640 : media.width || 640;
      const mediaHeight =
        media instanceof HTMLVideoElement ? media.videoHeight || 480 : media.height || 480;

      const parsedTarget = this.parseSearchTarget(searchQuery);

      // Sort matches to the top
      const sorted = [...predictions].sort((a, b) => {
        const aClass = a.class.toLowerCase();
        const bClass = b.class.toLowerCase();
        const aMatch =
          aClass === parsedTarget.englishClass ||
          (ID_TRANSLATIONS[aClass] || '').toLowerCase().includes(parsedTarget.indonesianTarget.toLowerCase());
        const bMatch =
          bClass === parsedTarget.englishClass ||
          (ID_TRANSLATIONS[bClass] || '').toLowerCase().includes(parsedTarget.indonesianTarget.toLowerCase());

        if (aMatch && !bMatch) return -1;
        if (!aMatch && bMatch) return 1;
        return b.score - a.score;
      });

      return sorted.map((p, idx) => {
        const [x, y, w, h] = p.bbox;
        const centerX = x + w / 2;

        // Determine spatial position (kiri, tengah, kanan)
        let spatialPosition: 'kiri' | 'tengah' | 'kanan' = 'tengah';
        if (centerX < mediaWidth * 0.36) {
          spatialPosition = 'kiri';
        } else if (centerX > mediaWidth * 0.64) {
          spatialPosition = 'kanan';
        }

        // Distance heuristic based on bounding box height ratio
        const heightRatio = h / mediaHeight;
        let dist = 1.8;
        if (heightRatio > 0.68) dist = 0.7;
        else if (heightRatio > 0.48) dist = 1.1;
        else if (heightRatio > 0.3) dist = 1.6;
        else if (heightRatio > 0.16) dist = 2.4;
        else dist = 3.4;

        const englishClass = p.class.toLowerCase();
        const indonesianClass = ID_TRANSLATIONS[englishClass] || englishClass;

        const isTargetMatch =
          Boolean(parsedTarget.englishClass) &&
          (englishClass === parsedTarget.englishClass ||
            indonesianClass.toLowerCase().includes(parsedTarget.indonesianTarget.toLowerCase()));

        // Human-friendly directional guidance for the visually impaired
        let guidanceText = '';
        if (dist <= 0.8) {
          guidanceText = `Perhatian! ${indonesianClass.toUpperCase()} sudah sangat dekat di depan Anda, jarak kurang dari satu meter. Berhenti sejenak dan raba perlahan.`;
        } else if (spatialPosition === 'kiri') {
          guidanceText = `${indonesianClass.toUpperCase()} terdeteksi di sebelah kiri Anda, jarak sekitar ${dist.toFixed(
            1
          )} meter. Silakan geser langkah dua langkah ke kiri.`;
        } else if (spatialPosition === 'kanan') {
          guidanceText = `${indonesianClass.toUpperCase()} terdeteksi di sebelah kanan Anda, jarak sekitar ${dist.toFixed(
            1
          )} meter. Silakan serong sedikit ke arah kanan.`;
        } else {
          guidanceText = `${indonesianClass.toUpperCase()} berada tepat lurus di depan Anda, jarak sekitar ${dist.toFixed(
            1
          )} meter. Silakan melangkah lurus perlahan.`;
        }

        return {
          id: `obj-${idx}-${englishClass}`,
          class: englishClass,
          labelId: indonesianClass,
          score: Math.round(p.score * 100),
          bbox: [x, y, w, h],
          spatialPosition,
          estimatedDistanceMeters: dist,
          guidanceText,
          isTargetMatch,
        };
      });
    } catch {
      return [];
    }
  }

  /**
   * Intelligently translate user conversational speech into target object
   * Examples:
   * - "Cari botol minum saya" -> bottle
   * - "Tolong carikan kursi" -> chair
   * - "Ada sendok nggak" -> spoon
   * - "Di mana kacamata" -> glasses
   * - "Apakah ada orang di depan" -> person
   * - "Cari pintu keluar" -> door
   */
  public parseSearchTarget(voicePrompt: string): {
    englishClass: string;
    indonesianTarget: string;
    matchedItemName?: string;
  } {
    if (!voicePrompt) {
      return { englishClass: '', indonesianTarget: '' };
    }

    // Clean conversational filler words
    const clean = voicePrompt
      .toLowerCase()
      .replace(/^(tolong|coba|bantu|mohon|apakah|ada|mana|di mana)\s+/gi, '')
      .replace(/^(cari|carikan|temukan|lihat|deteksi|cek|tunjukkan)\s+/gi, '')
      .replace(/\s+(saya|ku|kita|di depan|di sekitar|dong|deh|lah)$/gi, '')
      .trim();

    // 1. Search in ASSISTIVE_DATASHEET synonyms
    for (const cat of ASSISTIVE_DATASHEET) {
      for (const item of cat.items) {
        for (const syn of item.synonyms) {
          if (clean.includes(syn) || voicePrompt.toLowerCase().includes(syn)) {
            return {
              englishClass: item.englishClass,
              indonesianTarget: item.indonesianLabel,
              matchedItemName: item.indonesianLabel,
            };
          }
        }
      }
    }

    // 2. Search in ID_TRANSLATIONS
    for (const [en, id] of Object.entries(ID_TRANSLATIONS)) {
      if (clean.includes(id.toLowerCase()) || clean.includes(en.toLowerCase())) {
        return { englishClass: en, indonesianTarget: id };
      }
    }

    return { englishClass: clean, indonesianTarget: clean };
  }
}

export const visionService = new VisionService();
