# 👓 LENTERA — AI Smart Glasses & Spatial Navigation Assistant
> **Showcase Interaktif 3D & Technical Storytelling Web Application**  
> Diciptakan oleh **Kelompok 6** • Berdasarkan Desain UI/UX Figma & Prototipe AI

---

## 🌟 Struktur Proyek Rapi & Sederhana (Clean Vite + React)

Struktur proyek dibuat bersih, datar, dan mudah dipahami:

```text
Lentera_Project/
├── public/                     # Static assets (foto mata bergerak, icons, favicon)
│   ├── assets/eyes/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/                        # Kode sumber aplikasi React + TypeScript
│   ├── assets/                 # Aset grafis lokal
│   ├── components/             # Seluruh komponen UI (Flat & Modular)
│   │   ├── FigmaNavbar.tsx
│   │   ├── FigmaHero.tsx
│   │   ├── FigmaProblemStats.tsx
│   │   ├── HeroSection.tsx
│   │   ├── ProblemSection.tsx
│   │   ├── HardwareExplorer.tsx
│   │   ├── AiPipelineSection.tsx
│   │   ├── InteractiveSimulator.tsx
│   │   ├── RoadmapSection.tsx
│   │   ├── TeamSection.tsx
│   │   ├── Footer.tsx
│   │   ├── GlassesCanvas.tsx
│   │   ├── GlassesModel.tsx
│   │   └── SpatialScene.tsx
│   ├── data/                   # Data konten dwibahasa, hardware specs, skenario
│   ├── hooks/                  # Custom hooks (Lenis smooth scroll)
│   ├── services/               # Audio service (Spatial Audio & Web Speech synthesis)
│   ├── types/                  # TypeScript interface definitions
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── .vscode/                    # Konfigurasi VS Code (auto-hide node_modules)
├── index.html                  # HTML root
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── .gitignore
├── .oxlintrc.json
└── README.md
```

---

## 🎨 Fitur Utama & Desain Figma

### 1. Hero Banner: Animasi Foto Mata Bergerak & Tipografi Ikonik
- **Animasi Marquee Halus**: 3 baris foto mata close-up resolusi tinggi yang menampilkan berbagai kondisi penglihatan (katarak senilis matang, opasitas kornea, kelainan refraksi, dan mata sehat dari berbagai usia dan etnis).
  - *Baris 1*: Bergerak halus ke arah kiri secara berkelanjutan.
  - *Baris 2*: Bergerak halus ke arah kanan (*reverse glide*).
  - *Baris 3*: Bergerak halus ke arah kiri dengan variasi tempo.
  - *Hover Tooltip*: Menampilkan diagnosis/kondisi saat kursor diarahkan ke salah satu mata.
- **Tipografi Berskala Besar**: Teks **"A New Perspective"** dan **"A Better Life"** melintang secara elegan di atas pita mata yang bergerak dengan font serif editorial (*Cormorant Garamond* / *Playfair Display*).
- **Navbar Elegan**: Logo *Lentera* (warm bronze serif), menu *About*, *Features*, *Contact*, tombol *Get a Demo*, serta ikon aksesibilitas universal.

### 2. Section Dampak: "Dunia Terus Bergerak, Namun Jutaan Orang Kehilangan Arah"
- Latar belakang gradien organik hangat (*warm caramel & bronze ambient blur*).
- **3 Statistik Kunci**:
  1. **2,2 Miliar+ Jiwa** — Hidup dengan gangguan penglihatan di seluruh dunia *(Sumber: WHO)*.
  2. **3% Penduduk Lansia Indonesia** — Mengalami kebutaan pada usia 50 tahun ke atas, dengan 81% kasus disebabkan oleh katarak *(Sumber: Kemenkes & PERDAMI)*.
  3. **Hanya 36% Terlayani** — Penderita kelainan refraksi yang mendapatkan koreksi kacamata yang tepat *(Sumber: WHO)*.

### 3. Simulator Interaktif & Audio Feedback Spasial
- Simulasi skenario deteksi rintangan, tangga, dan nominal uang Rupiah secara langsung.
- Web Audio API (earcon chimes 3D) dan Web Speech API berbahasa Indonesia & Inggris.

### 4. Sensasi Scroll Luar Biasa: Integrasi Lenis Smooth Scroll
- Inertia scrolling yang sangat halus (60 FPS tanpa jeda / *jitter*).
- Menghormati pengaturan aksesibilitas sistem operasi (`prefers-reduced-motion`).

---

## 🚀 Cara Menjalankan Aplikasi

```bash
# 1. Jalankan development server
npm run dev

# 2. Atau jalankan build produksi & preview
npm run build
npm run preview
```
Buka peramban Anda di: **`http://localhost:5173`**.

---

# Menjalankan versi lokal dengan Gemini API (Windows)

Versi ini mempertahankan desain dan susunan antarmuka dari proyek asli. Perubahan hanya pada koneksi backend analisis lokal dan perilaku pemindaian uang agar tidak berjalan otomatis.

## Persiapan
- Instal Node.js versi LTS terbaru (Node 20.19+ atau Node 22+).
- Siapkan API Key Gemini dari https://aistudio.google.com/apikey.
- Ekstrak folder proyek ke lokasi biasa, bukan di dalam file ZIP.

## Langkah 1 — Instal dependency
Klik dua kali `setup.bat`, atau jalankan di terminal:
```bash
npm install
```

## Langkah 2 — Masukkan API Key
1. Salin file `.env.local.example`.
2. Ubah nama salinannya menjadi `.env.local` (pastikan bukan `.env.local.txt`).
3. Isi:
```env
GEMINI_API_KEY=API_KEY_GEMINI_MILIKMU
GEMINI_MODEL=gemini-2.5-flash
```
Jangan membagikan file `.env.local` karena berisi rahasia API Key.

## Langkah 3 — Jalankan
Klik dua kali `start.bat`, atau jalankan:
```bash
npm run dev
```
Buka alamat lokal yang ditampilkan Vite, biasanya http://localhost:5173.

## Langkah 4 — Pindai uang
1. Aktifkan kamera utama.
2. Pilih fitur **Hitung Uang**.
3. Arahkan semua uang ke kamera dengan pencahayaan cukup.
4. Tekan **Pindai sekarang**.
5. Tunggu hasil AI. Untuk menambah tumpukan/kelompok uang berikutnya, tekan **Lanjut / tambah lagi** sebelum scan berikutnya.
6. Tombol **Reset** menghapus hitungan sesi.

## Perbaikan teknis
- Saat `npm run dev`, Vite sekarang menyediakan endpoint `POST /api/analyze` yang sebelumnya hanya disiapkan untuk deployment Vercel. Ini memperbaiki kegagalan request API di localhost.
- API Key dibaca di backend Vite dari `.env.local`, tidak dikirim ke kode browser.
- Mode Hitung Uang tidak lagi memicu pemindaian otomatis dari deteksi objek. Pemindaian hanya berjalan saat tombol ditekan atau perintah suara yang sesuai digunakan.
- Error API yang umum (API Key, kuota, model, format foto) ditampilkan lebih jelas.
- Fitur lain dan desain antarmuka asli dipertahankan.

## Jika masih gagal
- Pastikan server sudah dihentikan dan dijalankan ulang setelah mengubah `.env.local`.
- Pastikan nama file tepat `.env.local`, bukan `.env.local.txt`.
- Periksa kuota dan status API Key di Google AI Studio.
- Buka browser Developer Tools (F12) > Network > pilih request `analyze` > Response untuk melihat pesan error.
- Kamera browser harus diizinkan. Gunakan `localhost` atau `127.0.0.1`.
