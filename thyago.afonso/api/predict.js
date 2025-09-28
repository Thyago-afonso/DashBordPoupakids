import fetch from 'node-fetch';

export default async function handler(req, res) {
  // Pré-flight CORS (útil para dev; em prod no mesmo domínio nem precisa)
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { idade = 0, pontos = 0, atividades = 0, poupanca = 0 } = req.body || {};

    // --- regra/heurística simples (exemplo) ---
    let score = 0;
    if (pontos < 800) score += 2; else if (pontos < 1500) score += 1;
    if (atividades < 10) score += 2; else if (atividades < 20) score += 1;
    if (poupanca < 400) score += 2; else if (poupanca < 800) score += 1;
    const heuristica = score >= 4 ? "Alto" : score >= 2 ? "Médio" : "Baixo";

    // --- se quiser chamar a OpenAI, use sua chave de ambiente ---
    // const resp = await fetch("https://api.openai.com/v1/responses", {
    //   method: "POST",
    //   headers: {
    //     "Content-Type": "application/json",
    //     "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
    //   },
    //   body: JSON.stringify({
    //     model: "gpt-4.1-mini",
    //     input: `Dados: idade=${idade}, pontos=${pontos}, atividades=${atividades}, poupanca=${poupanca}.
    //             Classifique risco como Baixo/Médio/Alto. Responda só a palavra.`,
    //   }),
    // });
    // const data = await resp.json();
    // const risco = (data.output_text || heuristica).trim();

    const risco = heuristica; // ← por ora, retornando a heurística

    // (CORS abrindo geral para facilitar testes; no mesmo domínio não precisa)
    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.status(200).json({ risco });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal error" });
  }
}

