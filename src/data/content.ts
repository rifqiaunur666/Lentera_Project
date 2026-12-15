import type { HotspotInfo, SimulationScenario, TeamMember } from '../types';

export const HOTSPOTS_DATA: HotspotInfo[] = [
  {
    id: 'camera',
    name: 'Sensor Kamera Miniatur (Wide-FOV)',
    nameEn: 'Miniature Camera Sensor (Wide-FOV)',
    category: 'Optical Input',
    position: [0, 0.22, 1.3],
    description: 'Kamera ringkas berdaya rendah yang diposisikan di jembatan tengah bingkai untuk menangkap aliran visual perspektif pengguna (POV) secara real-time.',
    descriptionEn: 'Compact low-power sensor positioned at the nose bridge to capture real-time first-person POV visual stream with minimal latency.',
    specs: [
      { label: 'Resolusi Sensor', value: '1080p @ 30 FPS HDR' },
      { label: 'Sudut Pandang (FOV)', value: '120° Ultrawide' },
      { label: 'Protokol', value: 'MIPI CSI-2 Low Latency' },
      { label: 'Konsumsi Daya', value: '~180 mW saat aktif' }
    ]
  },
  {
    id: 'microcontroller',
    name: 'Unit Mikrokontroler & Pemrosesan AI',
    nameEn: 'Microcontroller & Embedded AI Unit',
    category: 'Core Compute',
    position: [1.35, 0.15, -0.2],
    description: 'Unit komputasi tertanam di gagang kacamata kanan. Mengatur sinkronisasi sensor, kompresi frame OpenCV, eksekusi inferensi YOLO, dan modul manajemen daya.',
    descriptionEn: 'Embedded compute engine housed inside the right temple arm. Coordinates sensor sync, OpenCV frame prep, YOLO inference, and power distribution.',
    specs: [
      { label: 'Arsitektur', value: 'Dual-Core NPU + MCU' },
      { label: 'Clock Speed', value: '1.2 GHz Edge Engine' },
      { label: 'Konektivitas', value: 'BLE 5.3 & Wi-Fi Direct' },
      { label: 'Latensi Pipeline', value: '< 120 ms end-to-end' }
    ]
  },
  {
    id: 'audio',
    name: 'Transduser Suara Terbuka (Open-Ear / Bone Conduction)',
    nameEn: 'Open-Ear / Bone Conduction Audio Transducers',
    category: 'Acoustic Feedback',
    position: [1.4, 0.08, -1.1],
    description: 'Sistem transduser suara terarah yang menyampaikan instruksi navigasi tanpa menyumbat liang telinga, sehingga pengguna tetap mendengar suara klakson, lalu lintas, dan sekitar.',
    descriptionEn: 'Directional acoustic transceivers delivering crisp spatial audio cues without blocking the ear canal, maintaining critical ambient awareness.',
    specs: [
      { label: 'Tipe Transduser', value: 'Open-Ear Spatial Acoustic' },
      { label: 'Respon Frekuensi', value: '150 Hz - 18 kHz' },
      { label: 'Dukungan Bahasa', value: 'TTS Bahasa Indonesia & Inggris' },
      { label: 'Safety Index', value: '100% Ear-Canal Open' }
    ]
  },
  {
    id: 'battery',
    name: 'Baterai Li-Po Ergonomis & Distribusi Bobot',
    nameEn: 'Ergonomic Li-Po Battery Pack',
    category: 'Power Management',
    position: [-1.4, 0.05, -1.3],
    description: 'Sel baterai lithium-polimer berdensitas tinggi yang dipasang di ujung gagang belakang (temple tips), menciptakan penyeimbang beban alami (counterweight) agar kacamata tidak menekan hidung.',
    descriptionEn: 'High-density Li-Po cells housed at the rear temple tips, providing natural counterweight distribution to prevent nose bridge pressure fatigue.',
    specs: [
      { label: 'Kapasitas', value: '450 mAh Dual-Cell' },
      { label: 'Daya Tahan Aktif', value: '6 - 8 Jam Operasi Mandiri' },
      { label: 'Pengisian Daya', value: 'Pogo-pin Magnetic Fast Charge' },
      { label: 'Waktu Pengisian', value: '45 Menit (80%)' }
    ]
  },
  {
    id: 'frame',
    name: 'Sasis Ramping Polimer & Titanium Ringan',
    nameEn: 'Ultra-Lightweight Polymer & Titanium Chassis',
    category: 'Industrial Design',
    position: [0, 0, 0],
    description: 'Bingkai kacamata stylish bergaya kasual yang tidak tampak mencolok sebagai alat medis. Seluruh kabel dan antena tertanam rapi di dalam sasis monocoque berbobot 42 gram.',
    descriptionEn: 'Casual, discrete everyday glasses silhouette. All internal wiring and antennas are hermetically enclosed inside a 42g featherlight chassis.',
    specs: [
      { label: 'Total Bobot', value: '42.5 gram' },
      { label: 'Material Sasis', value: 'TR90 Polimer + Titanium Grade 5' },
      { label: 'Ketahanan Cuaca', value: 'IP54 Tahan Cipratan Air & Debu' },
      { label: 'Bentuk Estetika', value: 'Inconspicuous Classic Wayfarer' }
    ]
  }
];

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: 'stairs',
    category: 'navigation',
    title: 'Deteksi Tangga (Stair Warning)',
    titleEn: 'Stair & Elevation Drop Warning',
    badge: 'Keselamatan Utama',
    description: 'Lentera mengidentifikasi perubahan elevasi drastis seperti anak tangga turun atau trotoar curam yang sering terlewat oleh tongkat konvensional.',
    descriptionEn: 'Lentera detects elevation shifts such as descending stairs or steep curb edges that white canes frequently miss.',
    voiceAudioTextId: 'Hati-hati. Ada tiga anak tangga turun tepat satu meter di depan Anda.',
    voiceAudioTextEn: 'Caution. Three descending steps detected one meter directly ahead.',
    aiDetections: [
      { label: 'Tangga Turun (Descending Stairs)', confidence: 0.94, distance: '1.0 meter', action: 'Peringatan Audio Prioritas' },
      { label: 'Pegangan Tangga Kanan', confidence: 0.88, distance: '1.2 meter', action: 'Panduan Samping' }
    ],
    spatialHighlight: 'stairs'
  },
  {
    id: 'obstacle',
    category: 'navigation',
    title: 'Deteksi Rintangan Setinggi Kepala & Jalur',
    titleEn: 'Head-Level & Pathway Obstacle Avoidance',
    badge: 'Spasial Real-time',
    description: 'Kamera sudut lebar mendeteksi ranting pohon gantung, plang toko rendah, dan pilar beton yang berada di luar jangkauan sapuan tongkat tanah.',
    descriptionEn: 'Wide FOV camera spots overhead tree branches, protruding signboards, and pillars outside cane ground sweep radius.',
    voiceAudioTextId: 'Perhatian. Rintangan setinggi bahu di sebelah kiri. Silakan melangkah geser ke kanan dua langkah.',
    voiceAudioTextEn: 'Attention. Shoulder-height obstruction on the left. Please step two paces to the right.',
    aiDetections: [
      { label: 'Ranting Menggantung (Head Obstacle)', confidence: 0.91, distance: '1.8 meter', action: 'Rekomendasi Belok Kanan' },
      { label: 'Jalur Bebas Hambatan (Clear Path)', confidence: 0.96, distance: '4.0 meter', action: 'Koridor Aman' }
    ],
    spatialHighlight: 'obstacle'
  },
  {
    id: 'direction',
    category: 'navigation',
    title: 'Panduan Arah & Titik Tujuan (Wayfinding)',
    titleEn: 'Directional Guidance & Wayfinding',
    badge: 'Navigasi Spasial',
    description: 'Panduan suara terarah membimbing pengguna menuju pintu masuk, loket stasiun, atau kursi kosong di ruang tunggu publik.',
    descriptionEn: 'Spatial audio directional cues guide users directly toward transit gates, ticketing counters, or empty lobby seats.',
    voiceAudioTextId: 'Lurus lima belas meter, kemudian pintu masuk gedung berada di arah jarum jam dua.',
    voiceAudioTextEn: 'Proceed straight for fifteen meters; the building entrance is at your two oclock direction.',
    aiDetections: [
      { label: 'Pintu Masuk Otomatis', confidence: 0.95, distance: '15 meter', action: 'Target Navigasi' },
      { label: 'Guiding Block Kuning', confidence: 0.89, distance: '0.5 meter', action: 'Penjajaran Lintasan' }
    ],
    spatialHighlight: 'normal'
  },
  {
    id: 'emergency',
    category: 'navigation',
    title: 'Mode Darurat (Emergency SOS & Lokasi)',
    titleEn: 'Emergency SOS Broadcast & Live Location',
    badge: 'Protokol Proteksi',
    description: 'Aktivasi cepat melalui tombol taktil pada bingkai atau perintah suara darurat secara instan mengirim koordinat GPS dan rekaman audio ke nomor keluarga terdaftar.',
    descriptionEn: 'Quick tactile double-press or voice command broadcasts live GPS coordinates and automated emergency alert to family contacts.',
    voiceAudioTextId: 'Mode darurat aktif. Koordinat GPS dan status Anda telah dikirimkan ke kontak keluarga.',
    voiceAudioTextEn: 'Emergency SOS activated. Live GPS coordinates and status broadcast to registered family contacts.',
    aiDetections: [
      { label: 'Status SOS Siaga', confidence: 1.0, action: 'SMS / WhatsApp Gateway Terhubung' },
      { label: 'Akurasi GPS Satelit', confidence: 0.98, distance: 'Radius ±3 meter', action: 'Transmisi Telemetri' }
    ],
    spatialHighlight: 'sos'
  },
  {
    id: 'rupiah',
    category: 'environment',
    title: 'Pengenal Uang Kertas Rupiah Real-time',
    titleEn: 'Real-time Indonesian Rupiah Banknote Scanner',
    badge: 'Kemandirian Transaksi',
    description: 'Pengenalan instan nominal uang kertas Rupiah emisi baru maupun lama untuk memudahkan transaksi mandiri di pasar, warung, dan kasir.',
    descriptionEn: 'Instant identification of Indonesian Rupiah banknotes (new and older emissions) empowering independent daily purchases.',
    voiceAudioTextId: 'Terdeteksi uang kertas seratus ribu rupiah, emisi tahun dua ribu dua puluh dua, kondisi baik.',
    voiceAudioTextEn: 'Detected: One hundred thousand Rupiah banknote, emission 2022, good condition.',
    aiDetections: [
      { label: 'Uang Kertas Rp 100.000 (Merah)', confidence: 0.97, distance: '35 cm', action: 'Pembacaan Nominal Instan' },
      { label: 'Nominal Cadangan: Rp 50.000', confidence: 0.02, action: 'Tolak (Margin Aman)' }
    ],
    spatialHighlight: 'banknote'
  },
  {
    id: 'ocr',
    category: 'environment',
    title: 'OCR Pembaca Rambu, Label Obat & Menu',
    titleEn: 'OCR Signboard, Medicine Label & Menu Reader',
    badge: 'Teks ke Suara',
    description: 'Membaca plang nama jalan, jadwal transportasi, label kemasan botol obat, hingga daftar menu restoran saat pengguna menatap ke arah teks.',
    descriptionEn: 'Reads street signage, transit schedules, prescription medicine bottles, and restaurant menus as the wearer glances at the text.',
    voiceAudioTextId: 'Teks terbaca: Peron dua. Kereta Rel Listrik menuju Stasiun Manggarai berangkat pukul empat belas tiga puluh.',
    voiceAudioTextEn: 'Text read: Platform two. Commuter Line towards Manggarai Station departs at 14:30.',
    aiDetections: [
      { label: 'Papan Penunjuk Arah Kereta', confidence: 0.93, distance: '3.5 meter', action: 'Ekstraksi Tesseract / EasyOCR' },
      { label: 'Bahasa: Indonesia', confidence: 0.99, action: 'Sintesis Audio' }
    ],
    spatialHighlight: 'sign'
  },
  {
    id: 'color',
    category: 'environment',
    title: 'Pembaca Warna Pakaian & Objek',
    titleEn: 'Garment & Everyday Object Color Reader',
    badge: 'Aktivitas Harian',
    description: 'Menganalisis palet warna pakaian di depan lensa untuk membantu pengguna memilih pakaian serasi secara mandiri di pagi hari.',
    descriptionEn: 'Analyzes fabric color and pattern in front of the lens to assist users in coordinating their daily outfits independently.',
    voiceAudioTextId: 'Objek di depan Anda adalah kemeja katun berkerah, warna biru dongker polos.',
    voiceAudioTextEn: 'Object in front: Collared cotton shirt, plain deep navy blue color.',
    aiDetections: [
      { label: 'Warna Primer: Biru Dongker (#1E293B)', confidence: 0.96, distance: '40 cm', action: 'Analisis Spektrum HSV' },
      { label: 'Pola: Polos (Solid Texture)', confidence: 0.92, action: 'Klasifikasi Tekstur' }
    ],
    spatialHighlight: 'clothing'
  },
  {
    id: 'surroundings',
    category: 'environment',
    title: 'Deskripsi Komprehensif Lingkungan Sekitar',
    titleEn: 'Full Surroundings & Spatial Scene Summary',
    badge: 'Pemahaman Konteks',
    description: 'Saat pengguna meminta "Lentera, ada apa di depan saya?", sistem merangkum situasi ruangan, jumlah orang, tata letak furnitur, dan pintu keluar.',
    descriptionEn: 'On voice query "Lentera, describe my surroundings", the system summarizes room ambiance, people count, layout, and exits.',
    voiceAudioTextId: 'Anda berada di lobi ber-AC. Dua orang sedang duduk di sofa sebelah kiri, dan pintu kaca geser berada di kanan depan.',
    voiceAudioTextEn: 'You are in an air-conditioned lobby. Two individuals are seated on the left sofa, and an automatic glass door is ahead to your right.',
    aiDetections: [
      { label: 'Dua Orang Duduk', confidence: 0.92, distance: '3.0 meter', action: 'Deteksi Postur YOLO' },
      { label: 'Pintu Kaca Otomatis', confidence: 0.95, distance: '4.8 meter', action: 'Penanda Jalur Keluar' }
    ],
    spatialHighlight: 'normal'
  },
  {
    id: 'battery_status',
    category: 'system',
    title: 'Status Baterai & Diagnostik Suara',
    titleEn: 'Voice Battery Diagnostics & Status',
    badge: 'Sistem Terintegrasi',
    description: 'Cek kondisi perangkat secara instan melalui perintah suara atau ketukan tombol tanpa perlu aplikasi smartphone rumit.',
    descriptionEn: 'Instantly check device telemetry via voice query or temple tap without needing a companion smartphone app.',
    voiceAudioTextId: 'Daya baterai tersisa tujuh puluh delapan persen. Estimasi waktu operasional aktif lima jam dua puluh menit.',
    voiceAudioTextEn: 'Battery level at 78 percent. Estimated active operational time is five hours and twenty minutes.',
    aiDetections: [
      { label: 'Level Baterai: 78%', confidence: 1.0, action: 'Telemetri PMIC Real-time' },
      { label: 'Suhu Sistem: 31.4°C (Normal)', confidence: 1.0, action: 'Thermal Guard OK' }
    ],
    spatialHighlight: 'normal'
  },
  {
    id: 'speed_tuning',
    category: 'system',
    title: 'Kustomisasi Kecepatan & Volume Adaptif Suara',
    titleEn: 'Adaptive Speed & Ambient Volume Tuning',
    badge: 'Kenyamanan Personal',
    description: 'Pengguna tunanetra mahir sering kali terbiasa mendengarkan suara dengan kecepatan 1.5x - 2.0x. Lentera menyediakan pengaturan instan yang adaptif terhadap kebisingan sekitar.',
    descriptionEn: 'Experienced screen-reader users often prefer high-speed audio (1.5x - 2.0x). Lentera adapts playback tempo and auto-boosts in noisy streets.',
    voiceAudioTextId: 'Kecepatan suara disetel pada satu koma tiga kali. Volume otomatis menyesuaikan tingkat kebisingan sekitar.',
    voiceAudioTextEn: 'Voice speed set to 1.3x. Output volume automatically compensating for ambient street noise.',
    aiDetections: [
      { label: 'Kecepatan Bicara: 1.3x', confidence: 1.0, action: 'TTS Rate Engine' },
      { label: 'Noise Floor Sensor: 52 dB (Sedang)', confidence: 0.98, action: 'Gain Booster Dinamis' }
    ],
    spatialHighlight: 'normal'
  }
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Najwa Widianing Tyas',
    role: 'Project Manager',
    roleEn: 'Project Manager & Lead Coordinator',
    contribution: 'Memimpin koordinasi strategis proyek Lentera, perumusan visi kemandirian tunanetra, pemetaan kebutuhan pengguna, serta timeline pengembangan prototipe.',
    contributionEn: 'Led strategic project orchestration, user advocacy for visually impaired communities, problem scoping, and prototype delivery milestone management.',
    avatarInitials: 'NW',
    tags: ['Product Management', 'User Research', 'Ethics & Accessibility']
  },
  {
    name: 'Apta Nayottama',
    role: 'Programmer (AI & Computer Vision)',
    roleEn: 'AI & Computer Vision Engineer',
    contribution: 'Merancang arsitektur model deteksi objek YOLO, pipeline pra-pemrosesan OpenCV untuk deteksi tangga dan rintangan spasial, serta optimasi inferensi berlatensi rendah.',
    contributionEn: 'Architected the YOLO object detection framework, OpenCV spatial edge algorithms for stairs and obstacles, and low-latency edge inference optimizations.',
    avatarInitials: 'AN',
    tags: ['Python', 'OpenCV', 'YOLO Architecture', 'Edge AI']
  },
  {
    name: 'Rifqi Aunur Rahman',
    role: 'Programmer (Embedded & Systems)',
    roleEn: 'Embedded Systems & Software Engineer',
    contribution: 'Mengembangkan integrasi mikrokontroler, protokol transmisi sensor kamera, subsistem Text-to-Speech (TTS), speech recognition perintah suara, dan mekanisme SOS darurat.',
    contributionEn: 'Engineered microcontroller integrations, camera sensor streaming protocols, Text-to-Speech (TTS) pipelines, voice command recognition, and SOS triggers.',
    avatarInitials: 'RR',
    tags: ['Microcontroller', 'Speech Recognition', 'TTS Audio', 'IoT Telemetry']
  },
  {
    name: 'Tania Zahra Maharani',
    role: 'UI & Ergonomic Design',
    roleEn: 'Industrial Ergonomics & UI Designer',
    contribution: 'Merancang aspek ergonomi sasis kacamata kustom yang tidak mencolok, distribusi berat baterai di atas telinga, serta arsitektur antarmuka aplikasi pendamping keluarga.',
    contributionEn: 'Designed the discrete glasses chassis ergonomics, balanced temple weight distribution, and high-legibility interface design for the companion application.',
    avatarInitials: 'TZ',
    tags: ['Industrial Ergonomics', 'Spatial UX', 'Design Systems', 'Inclusive Design']
  },
  {
    name: 'Muhammad Hilfi Al Wafi',
    role: 'Public Speaking & Presentation',
    roleEn: 'Pitch Specialist & Communications Lead',
    contribution: 'Menyusun narasi storytelling teknikal Lentera, struktur presentasi dewan juri/recruiter, artikulasi dampak sosial kemandirian tunanetra, dan komunikasi publik prototipe.',
    contributionEn: 'Crafted the technical storytelling narrative, jury pitch articulation, social impact evaluation for visual disability inclusion, and public communications.',
    avatarInitials: 'HW',
    tags: ['Technical Storytelling', 'Public Speaking', 'Social Impact', 'Pitch Delivery']
  }
];

export const PROBLEM_STATS = {
  indonesiaBlindness: {
    number: '3.750.000+',
    labelId: 'Warga Indonesia Mengalami Gangguan Penglihatan Berat / Kebutaan',
    labelEn: 'Indonesian Citizens Living with Severe Visual Impairment or Blindness',
    source: 'Kementerian Kesehatan RI & Survei RAAB (Rapid Assessment of Avoidable Blindness)'
  },
  cataractGap: {
    number: '81.2%',
    labelId: 'Kebutaan Disebabkan Katarak & Gangguan Refraksi yang Dapat Dicegah / Dikoreksi',
    labelEn: 'Blindness Caused by Cataracts & Uncorrected Refractive Errors with High Service Backlog',
    source: 'Pusat Data dan Informasi Kemenkes RI'
  },
  globalStat: {
    number: '2.2 Miliar',
    labelId: 'Populasi Global dengan Gangguan Penglihatan (Dekat atau Jauh)',
    labelEn: 'Global Population with Near or Distance Vision Impairment',
    source: 'World Health Organization (WHO) World Report on Vision'
  },
  sidewalkGaps: {
    number: '< 15%',
    labelId: 'Trotoar Perkotaan di Indonesia yang Memiliki Guiding Blocks Utuh & Bebas Hambatan',
    labelEn: 'Urban Sidewalks in Indonesia with Continuous, Unbroken Tactile Guiding Blocks',
    source: 'Kajian Aksesibilitas Fasilitas Publik Transportasi'
  }
};

export const COMPARISON_DATA = [
  {
    dimension: 'Deteksi Rintangan Setinggi Kepala (Head-Level Hazards)',
    dimensionEn: 'Head-Level Hazard Detection',
    whiteCane: 'Sangat Terbatas (Hanya mendeteksi rintangan setinggi tanah / lutut)',
    whiteCaneEn: 'Very Limited (Only detects obstacles at ground/ankle level)',
    lentera: 'Optimal 360° (Kamera 120° FOV mendeteksi dahan, plang toko, dan pilar gantung)',
    lenteraEn: 'Optimal 360° (120° FOV camera detects branches, low signs, and overhead pillars)'
  },
  {
    dimension: 'Peringatan Elevasi & Tangga Turun',
    dimensionEn: 'Stair & Elevation Drop Prediction',
    whiteCane: 'Reaktif (Hanya setelah ujung tongkat jatuh ke anak tangga)',
    whiteCaneEn: 'Reactive (Only after cane tip plunges over the step)',
    lentera: 'Prediktif 2-3 Langkah (AI menghitung kedalaman kontur 1-2 meter di muka)',
    lenteraEn: 'Predictive 2-3 Paces (AI models contour depth 1-2 meters in advance)'
  },
  {
    dimension: 'Pencarian Barang Pribadi & Membaca Rambu',
    dimensionEn: 'Item Finding & Signboard Reading',
    whiteCane: 'Tidak Memungkinkan (Memerlukan bantuan penglihatan orang lain)',
    whiteCaneEn: 'Impossible (Requires sighted human companion assistance)',
    lentera: 'Mandiri (OCR instan, pengenal uang Rupiah, dan pembaca warna terintegrasi)',
    lenteraEn: 'Autonomous (Instant OCR, Rupiah currency scanner, and color reader built-in)'
  },
  {
    dimension: 'Situasi Darurat & Pelacakan Lokasi',
    dimensionEn: 'Emergency SOS & Geo-Location',
    whiteCane: 'Manual (Harus mencari dan mengoperasikan smartphone dengan tangan terpisah)',
    whiteCaneEn: 'Manual (Requires operating smartphone with free hand while disoriented)',
    lentera: 'Satu Sentuhan / Perintah Suara (Langsung siarkan GPS ke keluarga terdaftar)',
    lenteraEn: 'One-Touch / Voice Command (Instantly broadcasts GPS and audio cue to family)'
  },
  {
    dimension: 'Stigma Visual & Kepraktisan Ergonomis',
    dimensionEn: 'Visual Stigma & Ergonomic Form Factor',
    whiteCane: 'Sering kali menarik perhatian berlebih atau membebani satu tangan terus menerus',
    whiteCaneEn: 'Often attracts unsolicited attention and occupies one hand permanently',
    lentera: 'Kacamata kasual modis 42g; tangan bebas beraktivitas (hands-free)',
    lenteraEn: 'Discrete stylish 42g spectacles; hands remain free for daily activities'
  }
];

export const ROADMAP_MILESTONES = [
  {
    quarter: 'Fase 01',
    title: 'Validasi Prototipe & Uji Empati Pengguna',
    titleEn: 'Prototype Validation & Co-Design with Blind Communities',
    status: 'Selesai (Completed)',
    points: [
      'Pengujian akurasi deteksi model YOLO untuk rintangan umum di area kampus.',
      'Sesi usability interview bersama tunanetra Buta Total & Kurang Awas.',
      'Penyusunan arsitektur hardware mikrokontroler dan kamera 1080p.'
    ],
    pointsEn: [
      'YOLO obstacle accuracy benchmarking in pedestrian campus environments.',
      'In-depth usability interviews with totally blind and low-vision participants.',
      'Microcontroller architecture and 1080p miniature camera integration.'
    ]
  },
  {
    quarter: 'Fase 02',
    title: 'Miniaturisasi Sasis & Audio Konduksi Tulang',
    titleEn: 'Chassis Miniaturization & Bone Conduction Integration',
    status: 'Sedang Berjalan (Active)',
    points: [
      'Penyempurnaan cetakan sasis 42 gram dengan bahan polimer TR90 lentur.',
      'Integrasi transduser bone-conduction tertanam di gagang kacamata.',
      'Pengujian algoritma pengenal mata uang Rupiah emisi terbaru dengan 98%+ recall.'
    ],
    pointsEn: [
      'Refining custom 42g chassis molds using flexible TR90 polymer.',
      'Direct integration of bone conduction transducers into the temple arms.',
      'Benchmarking Indonesian Rupiah currency scanner with 98%+ recall rate.'
    ]
  },
  {
    quarter: 'Fase 03',
    title: 'Inferensi On-Device Penuh (Zero-Cloud Latency)',
    titleEn: 'Full On-Device Edge Inference (Zero-Cloud Latency)',
    status: 'Mendatang (Target Q3)',
    points: [
      'Kuantisasi model YOLOv8n ke format INT8 untuk komputasi NPU hemat daya.',
      'Operasional offline 100% tanpa membutuhkan kuota internet atau sinyal seluler.',
      'Peningkatan daya tahan baterai menjadi 10+ jam pemakaian aktif.'
    ],
    pointsEn: [
      'INT8 quantization of YOLOv8n for sub-watt NPU edge computation.',
      '100% offline operational independence without cellular coverage dependencies.',
      'Active battery endurance optimization targeting 10+ hours continuous use.'
    ]
  },
  {
    quarter: 'Fase 04',
    title: 'Integrasi Ekosistem Kota Pintar & Transportasi Publik',
    titleEn: 'Smart City Public Transit Ecosystem Integration',
    status: 'Rencana Jangka Panjang',
    points: [
      'Sinkronisasi otomatis dengan suar Bluetooth (BLE Beacons) di stasiun KRL & halte busway.',
      'Sertifikasi standar aksesibilitas medis & keselamatan perangkat pakai.',
      'Distribusi subsidi bekerja sama dengan yayasan disabilitas dan kementerian terkait.'
    ],
    pointsEn: [
      'Automatic sync with transit BLE beacons across commuter rail and busway stations.',
      'Assistive device safety certification and medical accessibility compliance.',
      'Subsidy and distribution partnerships with disability advocacy foundations.'
    ]
  }
];
