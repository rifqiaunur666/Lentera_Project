import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'
import { GoogleGenAI, Type } from '@google/genai'
import type { IncomingMessage, ServerResponse } from 'http'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const schemas = {
  money: {
    type: Type.OBJECT,
    properties: {
      terdeteksi: { type: Type.BOOLEAN },
      daftar_uang: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            nominal: { type: Type.NUMBER },
            jenis: { type: Type.STRING, enum: ['kertas', 'logam'] },
            jumlah: { type: Type.NUMBER },
          },
          required: ['nominal', 'jenis', 'jumlah'],
        },
      },
      subtotal_foto: { type: Type.NUMBER },
      perlu_foto_ulang: { type: Type.BOOLEAN },
      alasan_ulang: { type: Type.STRING },
      kalimat_tts: { type: Type.STRING },
    },
    required: ['terdeteksi', 'daftar_uang', 'subtotal_foto', 'perlu_foto_ulang', 'alasan_ulang', 'kalimat_tts'],
  },
  sign: {
    type: Type.OBJECT,
    properties: {
      ada_rambu: { type: Type.BOOLEAN },
      nama_rambu: { type: Type.STRING },
      kategori: { type: Type.STRING, enum: ['larangan', 'peringatan', 'perintah', 'petunjuk', 'lampu_lalu_lintas', 'fasilitas_pejalan_kaki', 'lainnya'] },
      posisi: { type: Type.STRING, enum: ['kiri', 'tengah', 'kanan'] },
      saran_keselamatan_tunanetra: { type: Type.STRING },
      kalimat_tts: { type: Type.STRING },
    },
    required: ['ada_rambu', 'nama_rambu', 'kategori', 'posisi', 'saran_keselamatan_tunanetra', 'kalimat_tts'],
  },
  text: {
    type: Type.OBJECT,
    properties: {
      teks_terdeteksi: { type: Type.BOOLEAN },
      jenis_objek: { type: Type.STRING },
      teks_lengkap: { type: Type.STRING },
      ringkasan: { type: Type.STRING },
      peringatan_keterbacaan: { type: Type.STRING },
    },
    required: ['teks_terdeteksi', 'jenis_objek', 'teks_lengkap', 'ringkasan', 'peringatan_keterbacaan'],
  },
} as const

const instructions = {
  money: [
    'Analisis foto untuk menghitung uang Rupiah Indonesia yang benar-benar terlihat.',
    'Hitung setiap lembar uang kertas dan setiap koin satu kali. Jangan menghitung gambar uang yang tercetak pada layar, poster, atau benda lain sebagai uang fisik.',
    'Kenali nominal dari tulisan angka dan ciri uang yang tampak. Jangan menebak nominal yang tidak terbaca.',
    'Kelompokkan uang berdasarkan nominal dan jenis. Untuk setiap kelompok, isi jumlah sebagai banyaknya lembar/koin.',
    'Nominal uang kertas Rupiah yang umum: 1000, 2000, 5000, 10000, 20000, 50000, 100000. Nominal koin yang umum: 100, 200, 500, 1000.',
    'subtotal_foto wajib sama dengan jumlah seluruh (nominal × jumlah). Jika ada uang terpotong, tertutup, buram, atau tidak dapat dipastikan, set perlu_foto_ulang true dan jelaskan pada alasan_ulang.',
    'Jika tidak ada uang yang terlihat, gunakan terdeteksi false, daftar_uang kosong, subtotal_foto 0.',
    'Balas dalam struktur JSON yang diminta. Kalimat TTS harus singkat dalam bahasa Indonesia.',
  ].join(' '),
  sign: 'Kenali rambu dan fasilitas pejalan kaki Indonesia. Utamakan keselamatan pejalan kaki tunanetra; jangan memberi instruksi menyeberang kecuali kondisi aman dapat dipastikan. Posisi relatif terhadap tengah gambar. Kalimat TTS singkat bahasa Indonesia.',
  text: 'Baca teks yang terlihat setepat mungkin dalam bahasa aslinya. Pertahankan angka, dosis dan instruksi apa adanya. Ringkasan bahasa Indonesia. Sebutkan bagian buram atau terpotong.',
} as const

type AnalysisMode = keyof typeof schemas

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    if (size > 15 * 1024 * 1024) throw new Error('Ukuran permintaan terlalu besar. Coba foto dengan resolusi lebih rendah.')
    chunks.push(buffer)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

function sendJson(res: ServerResponse, status: number, data: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(data))
}

function localGeminiApi(apiKey: string, modelName: string): Plugin {
  const handler = async (req: IncomingMessage, res: ServerResponse, next: (error?: Error) => void) => {
    const url = (req.url || '').split('?')[0]
    if (url !== '/api/analyze') return next()
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Metode tidak didukung. Gunakan POST.' })
    if (!apiKey) return sendJson(res, 503, { error: 'GEMINI_API_KEY belum diisi. Isi file .env.local lalu restart server.' })

    try {
      const body = await readBody(req) as { mode?: AnalysisMode; image?: string }
      const mode = body.mode
      const image = body.image
      if (!mode || !(mode in schemas) || typeof image !== 'string') {
        return sendJson(res, 400, { error: 'Data permintaan tidak valid. Pilih mode dan ambil foto ulang.' })
      }
      const match = image.match(/^data:(image\/(?:jpeg|png|webp));base64,([\s\S]+)$/)
      if (!match || match[2].length > 12_000_000) {
        return sendJson(res, 400, { error: 'Format foto tidak didukung atau ukuran foto terlalu besar.' })
      }

      const ai = new GoogleGenAI({ apiKey })
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [{
          role: 'user',
          parts: [
            { text: instructions[mode] },
            { inlineData: { mimeType: match[1], data: match[2] } },
          ],
        }],
        config: {
          responseMimeType: 'application/json',
          responseSchema: schemas[mode],
        },
      })

      const raw = response.text
      if (!raw) throw new Error('AI tidak mengembalikan hasil. Silakan pindai ulang.')
      const result = JSON.parse(raw) as Record<string, unknown>

      // Keep money arithmetic consistent with the detected denomination counts.
      if (mode === 'money' && Array.isArray(result.daftar_uang)) {
        const items = result.daftar_uang as Array<{ nominal?: number; jumlah?: number; jenis?: string }>
        const validItems = items.filter((item) =>
          Number.isFinite(item.nominal) && Number(item.nominal) > 0 &&
          Number.isFinite(item.jumlah) && Number(item.jumlah) > 0 &&
          ['kertas', 'logam'].includes(String(item.jenis))
        )
        result.daftar_uang = validItems
        result.subtotal_foto = validItems.reduce((sum, item) => sum + Number(item.nominal) * Number(item.jumlah), 0)
        result.terdeteksi = validItems.length > 0
      }
      return sendJson(res, 200, result)
    } catch (error) {
      console.error('[Lentera API] Gemini analysis error:', error)
      const message = error instanceof Error ? error.message : 'Terjadi kesalahan saat menganalisis gambar.'
      const lower = message.toLowerCase()
      let userMessage = message
      if (lower.includes('api key') || lower.includes('unauthorized') || lower.includes('permission')) {
        userMessage = 'API Key Gemini tidak valid atau belum memiliki izin. Periksa GEMINI_API_KEY di .env.local.'
      } else if (lower.includes('quota') || lower.includes('resource_exhausted') || lower.includes('rate')) {
        userMessage = 'Kuota atau batas permintaan Gemini sedang habis. Periksa kuota API atau coba lagi nanti.'
      } else if (lower.includes('model') && (lower.includes('not found') || lower.includes('unsupported'))) {
        userMessage = `Model Gemini "${modelName}" tidak tersedia untuk API Key ini. Periksa GEMINI_MODEL di .env.local.`
      } else if (lower.includes('json')) {
        userMessage = 'Jawaban AI tidak terbaca. Silakan ambil foto ulang.'
      }
      return sendJson(res, 502, { error: userMessage })
    }
  }

  return {
    name: 'lentera-local-gemini-api',
    configureServer(server) {
      server.middlewares.use(handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || ''
  const modelName = env.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-2.5-flash'

  return {
    plugins: [
      react(),
      tailwindcss(),
      localGeminiApi(apiKey, modelName),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
  }
})
