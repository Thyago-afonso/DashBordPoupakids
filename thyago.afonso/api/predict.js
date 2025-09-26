import fetch from 'node-fetch';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).send('Method not allowed');
  }

  const { idade, pontos, atividades, poupanca } = req.body;
  // sua lógica ou chamada à OpenAI aqui
  res.status(200).json({ risco: "Médio" });
}
