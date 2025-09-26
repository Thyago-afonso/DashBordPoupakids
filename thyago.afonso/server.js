import express from "express";
import cors from "cors";
import dotenv from "dotenv";
// se estiver no Node 18+, o fetch global já existe; se quiser forçar:
// import fetch from "node-fetch";

dotenv.config();
const app = express();

app.use(cors({ origin: ["http://127.0.0.1:5500","http://localhost:5500","http://localhost:3000"] }));
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const OPENAI_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_KEY) {
  console.error("ERRO: defina OPENAI_API_KEY no arquivo .env");
  process.exit(1);
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/predict", async (req, res) => {
  try {
    const payload = req.body; // { idade, pontos, atividades, poupanca }
    const messages = [
      { role: "system", content: "Você é um sistema que prevê risco de desengajamento: responda apenas com 'Baixo', 'Médio' ou 'Alto'." },
      { role: "user", content: JSON.stringify(payload) }
    ];

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        max_tokens: 20,
        temperature: 0.0
      })
    });

    const data = await r.json();
    if (!r.ok) return res.status(500).json({ error: data });

    const texto = (data.choices?.[0]?.message?.content ?? "").trim();
    res.json({ risco: texto });
  } catch (err) {
    console.error("Erro no /api/predict:", err);
    res.status(500).json({ error: "Erro no servidor" });
  }
});

app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
