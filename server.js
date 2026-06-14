const express = require("express");
const Groq = require("groq-sdk");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Jalur tes dasar untuk memastikan server hidup
app.get("/", (req, res) => {
  res.send(
    "<h1>Koneksi Backend Berhasil!</h1><p>Server BizMind AI menggunakan GROQ sudah berjalan.</p>",
  );
});

// Inisialisasi Groq dengan API Key dari .env atau Environment Variables Vercel
const groq = new Groq({
  apiKey: process.env.OPENAI_API_KEY,
});

// Endpoint Utama Analisis Bisnis
app.post("/api/analisis-bisnis", async (req, res) => {
  const { modal, minat, target } = req.body;

  // Validasi input
  if (!modal || !minat || !target) {
    return res.status(400).json({ error: "Semua data wajib diisi!" });
  }

  const promptSystem = `Kamu adalah seorang konsultan bisnis profesional khusus UMKM dan Mahasiswa di Indonesia. 
  Tugasmu adalah menganalisis data input user dan memberikan rekomendasi bisnis yang realistis, taktis, dan mudah dipahami.
  PENTING: Berikan output langsung dalam format HTML siap pakai (cukup gunakan struktur div, h3, h4, p, table, atau list). 
  Gunakan bahasa Indonesia yang santai tapi profesional. JANGAN gunakan tag bungkus markdown seperti \`\`\`html di awal atau di akhir jawaban.`;

  const promptUser = `Tolong analisis ide bisnis dengan data berikut:
  - Modal Awal: Rp ${Number(modal).toLocaleString("id-ID")}
  - Minat Bidang: ${minat}
  - Target Pasar: ${target}`;

  try {
    // Memanggil API Groq Chat Completion
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: promptSystem },
        { role: "user", content: promptUser },
      ],
      temperature: 0.7,
    });

    res.json({ hasil: response.choices[0].message.content });
  } catch (error) {
    console.error("=== ERROR GROQ API ===");
    console.error(error.message || error);

    res.status(500).json({
      error: "Gagal mendapatkan analisis dari Groq AI.",
      detail: error.message,
    });
  }
});

// MENYALAKAN PORT
// Kondisi ini memastikan app.listen() HANYA berjalan di komputer lokal Anda.
// Di Vercel (lingkungan production), fungsi listen akan dilewati agar tidak membuat deployment stuck.
if (process.env.NODE_ENV !== "production") {
  app.listen(port, () => {
    console.log(`\n=== SERVER BIZMIND (GROQ) AKTIF ===`);
    console.log(`Berjalan di http://localhost:${port}`);
    console.log(`Tekan Ctrl + C di CMD untuk mematikan server\n`);
  });
}

// WAJIB: Export app agar bisa dieksekusi oleh engine serverless milik Vercel
module.exports = app;
