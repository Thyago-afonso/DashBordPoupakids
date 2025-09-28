// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

/**
 * 🔐 CORS – coloque ANTES das rotas
 * Deixe as duas origens do Live Server (127 e localhost)
 * e responda explicitamente ao preflight (OPTIONS).
 */
const allowedOrigins = [
  "http://127.0.0.1:5500",
  "http://localhost:5500",
];

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
  }
  res.header("Vary", "Origin"); // para caches/CDNs
  res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  // se quiser enviar cookies/credenciais: res.header("Access-Control-Allow-Credentials","true");

  if (req.method === "OPTIONS") {
    // ✅ responde o preflight e encerra
    return res.sendStatus(200);
  }
  next();
});

// Se preferir, pode somar o cors() também (não substitui o bloco acima para o preflight 404):
app.use(cors({ origin: allowedOrigins }));

app.use(express.json());

// --------- SUA ROTA ----------
app.post("/api/predict", async (req, res) => {
  // ... sua lógica aqui ...
  return res.json({ risco: "Médio" });
});

// --------- START ----------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`API em http://localhost:${PORT}`)
);
