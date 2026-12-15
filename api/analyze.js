// Endpoint serverless untuk deploy di Vercel (memakai mesin Gemini yang sama dengan server.mjs)
import { analyzeImage } from '../lib/gemini.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metode tidak didukung. Gunakan POST.' });
  const { mode, image } = req.body || {};
  const { status, body } = await analyzeImage({
    mode, image,
    apiKey: process.env.GEMINI_API_KEY,
    modelName: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  });
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(body);
}
