import { GoogleGenAI, Type } from '@google/genai';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const schemas = {
  money: {
    type: Type.OBJECT,
    properties: {
      terdeteksi: { type: Type.BOOLEAN },
      daftar_uang: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { nominal: { type: Type.NUMBER }, jenis: { type: Type.STRING, enum: ['kertas', 'logam'] }, jumlah: { type: Type.NUMBER } }, required: ['nominal', 'jenis', 'jumlah'] } },
      subtotal_foto: { type: Type.NUMBER }, perlu_foto_ulang: { type: Type.BOOLEAN }, alasan_ulang: { type: Type.STRING }, kalimat_tts: { type: Type.STRING },
    }, required: ['terdeteksi', 'daftar_uang', 'subtotal_foto', 'perlu_foto_ulang', 'alasan_ulang', 'kalimat_tts'],
  },
  sign: {
    type: Type.OBJECT,
    properties: { ada_rambu: { type: Type.BOOLEAN }, nama_rambu: { type: Type.STRING }, kategori: { type: Type.STRING, enum: ['larangan', 'peringatan', 'perintah', 'petunjuk', 'lampu_lalu_lintas', 'fasilitas_pejalan_kaki', 'lainnya'] }, posisi: { type: Type.STRING, enum: ['kiri', 'tengah', 'kanan'] }, saran_keselamatan_tunanetra: { type: Type.STRING }, kalimat_tts: { type: Type.STRING } },
    required: ['ada_rambu', 'nama_rambu', 'kategori', 'posisi', 'saran_keselamatan_tunanetra', 'kalimat_tts'],
  },
  text: {
    type: Type.OBJECT,
    properties: { teks_terdeteksi: { type: Type.BOOLEAN }, jenis_objek: { type: Type.STRING }, teks_lengkap: { type: Type.STRING }, ringkasan: { type: Type.STRING }, peringatan_keterbacaan: { type: Type.STRING } },
    required: ['teks_terdeteksi', 'jenis_objek', 'teks_lengkap', 'ringkasan', 'peringatan_keterbacaan'],
  },
} as const;

const instructions = {
  money: 'Kenali hanya uang Rupiah yang benar-benar terlihat, termasuk emisi lama dan baru serta koin. Jangan menebak; jika tidak jelas atau terpotong, minta foto ulang. Jumlahkan nominal semua uang pada foto. Kalimat TTS bahasa Indonesia ringkas.',
  sign: 'Kenali rambu dan fasilitas pejalan kaki Indonesia. Utamakan keselamatan pejalan kaki tunanetra; jangan memberi instruksi menyeberang kecuali kondisi aman dapat dipastikan. Posisi relatif terhadap tengah gambar. Kalimat TTS singkat bahasa Indonesia.',
  text: 'Baca teks yang terlihat setepat mungkin dalam bahasa aslinya. Pertahankan angka, dosis dan instruksi apa adanya. Ringkasan bahasa Indonesia. Sebutkan bagian buram atau terpotong.',
} as const;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metode tidak didukung.' });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'Layanan analisis belum dikonfigurasi.' });
  try {
    const { mode, image } = req.body as { mode?: keyof typeof schemas; image?: string };
    if (!mode || !(mode in schemas) || typeof image !== 'string') return res.status(400).json({ error: 'Permintaan tidak valid.' });
    const match = image.match(/^data:(image\/(?:jpeg|png|webp));base64,([\s\S]+)$/);
    if (!match || match[2].length > 12_000_000) return res.status(400).json({ error: 'Gambar tidak valid atau terlalu besar.' });
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: instructions[mode] }, { inlineData: { mimeType: match[1], data: match[2] } }] }],
      config: { responseMimeType: 'application/json', responseSchema: schemas[mode] },
    });
    const parsed = JSON.parse(response.text || '{}');
    return res.status(200).json(parsed);
  } catch (error) {
    console.error('Gemini analysis failed:', error);
    return res.status(502).json({ error: 'Analisis gagal. Silakan coba lagi.' });
  }
}
