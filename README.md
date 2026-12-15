# LENTERA — Desain + Fitur AI (gabungan)

**Desain** memakai HTML/CSS statis dari zip `desain` (tampilan tidak diubah, hanya ditambah panel Navigasi Rute dengan gaya yang sama).
**Fungsi** diport dari zip React: kamera + deteksi objek COCO-SSD, perintah suara, **Gemini asli** untuk Hitung Uang / Cek Rambu / Baca Tulisan,
navigasi rute GPS (Leaflet + OSRM), audio feedback, dan mode simulasi.

## Jalankan (Windows)
1. Pasang Node.js 18+ (disarankan LTS 20/22).
2. Klik dua kali `setup.bat` (memasang dependency dan membuat `.env.local`).
3. Buka `.env.local`, isi `GEMINI_API_KEY` dari Google AI Studio.
4. Klik dua kali `start.bat`, lalu buka http://localhost:5173

Terminal: `npm install` → salin `.env.local.example` ke `.env.local` → `npm start`.

> Jangan buka `index.html` langsung (file://). Kamera butuh localhost/HTTPS dan analisis Gemini butuh server ini.

## Struktur
- `index.html`, `style.css`, `camera-assistant.js`, `accessibility.js`, `three-scene.js`, `assets/` — desain + logika browser
- `server.mjs` — server lokal: file statis + `POST /api/analyze`
- `lib/gemini.mjs` — skema, prompt, dan panggilan Gemini (dipindah dari `vite.config.ts` proyek React)
- `api/analyze.js` — handler yang sama untuk deploy Vercel (set `GEMINI_API_KEY` di Environment Variables)

## Perintah suara
- "Cari kursi" (mode Deteksi Objek) · "Hitung uang" / "Cek rambu" / "Baca tulisan" (langsung memindai)
- Uang: "total berapa", "hapus terakhir", "reset hitungan", "lanjut"
- Hasil: "ulangi", "ringkas", "baca lengkap", "berhenti"
- "Navigasikan saya ke Stasiun Gubeng"

## Catatan
- Mode simulasi tidak memakai Gemini (gambarnya gambar buatan); pindai AI butuh kamera nyata.
- Navigasi memakai Nominatim dan OSRM publik (butuh internet, batas pemakaian wajar).
- File `three-scene` dan `download-assets` di zip desain tidak punya ekstensi; di sini diganti nama jadi `.js` dan `.sh` sesuai yang dipanggil `index.html`.
