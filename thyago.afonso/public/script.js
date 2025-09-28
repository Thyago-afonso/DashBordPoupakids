// public/script.js
document.addEventListener("DOMContentLoaded", () => {
  // === Detecta ambiente ===
  // Live Server normalmente roda em 127.0.0.1:5500 ou localhost:5500
  const runningOnLocalhost =
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.port === "5500";

  // Se local: chama o backend no 3000; se produção (Vercel): usa caminho relativo
  const API_BASE = runningOnLocalhost ? "http://localhost:3000" : "";

  // --- ELEMENTOS DO FORM ---
  const form          = document.getElementById("formPrevisao");
  const nomeEl        = document.getElementById("nome");
  const idadeEl       = document.getElementById("idade");
  const pontosEl      = document.getElementById("pontos");
  const atividadesEl  = document.getElementById("atividades");
  const metodoFavEl   = document.getElementById("metodoFavorito");
  const resultadoIAEl = document.getElementById("resultadoIA");

  // --- DADOS MOCKADOS INICIAIS ---
  const clientes = [
    { nome: "Ana",     idade: 8,  pontos: 1200, metodo: "Jogos",     poupanca: 500,  ultima: "20/09/2025", atividades: 15 },
    { nome: "Lucas",   idade: 10, pontos: 1500, metodo: "Aulas",     poupanca: 750,  ultima: "21/09/2025", atividades: 20 },
    { nome: "Mariana", idade: 9,  pontos: 900,  metodo: "Jogos",     poupanca: 300,  ultima: "19/09/2025", atividades: 8  },
    { nome: "Pedro",   idade: 11, pontos: 2000, metodo: "Desafios",  poupanca: 1200, ultima: "22/09/2025", atividades: 25 }
  ];

  // --- REGRAS ---
  function metodoSugerido({ pontos = 0, atividades = 0 }) {
    if (!atividades) return "Desafios";
    const ratio = pontos / atividades;
    if (ratio >= 100) return "Jogos";
    if (ratio >= 50)  return "Aulas";
    return "Desafios";
  }

  function riscoHeuristico({ pontos = 0, atividades = 0, poupanca = 0 }) {
    let score = 0;
    if (pontos < 800) score += 2; else if (pontos < 1500) score += 1;
    if (atividades < 10) score += 2; else if (atividades < 20) score += 1;
    if (poupanca < 400) score += 2; else if (poupanca < 800) score += 1;
    if (score >= 4) return "Alto";
    if (score >= 2) return "Médio";
    return "Baixo";
  }

  function atualizarTabela() {
    const tbody = document.getElementById("tabelaClientes");
    tbody.innerHTML = "";
    clientes.forEach(c => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${c.nome}</td>
        <td>${c.idade}</td>
        <td>${c.pontos}</td>
        <td>${c.metodo}</td>
        <td>R$ ${c.poupanca.toLocaleString("pt-BR")}</td>
        <td>${c.ultima}</td>
        <td>${metodoSugerido(c)}</td>
        <td>${riscoHeuristico(c)}</td>
      `;
      tbody.appendChild(tr);
    });
  }
  atualizarTabela();

  function upsertCliente(novo) {
    const ix = clientes.findIndex(c =>
      c.nome.trim().toLowerCase() === novo.nome.trim().toLowerCase()
    );
    if (ix >= 0) clientes[ix] = novo;
    else clientes.push(novo);
  }

  // --- SUBMIT ---
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nome           = nomeEl.value.trim();
    const idade          = +idadeEl.value;
    const pontos         = +pontosEl.value;
    const atividades     = +atividadesEl.value;
    const metodoFavorito = metodoFavEl.value;

    if (!nome) {
      alert("Informe o nome.");
      return;
    }

    const poupanca = Math.max(0, Math.round(pontos * 0.5));
    const payload  = { idade, pontos, atividades, poupanca };

    resultadoIAEl.textContent = "Prevendo...";

    try {
      const r = await fetch(`${API_BASE}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!r.ok) throw new Error(await r.text());
      const data = await r.json();
      const riscoPrevisto = (data.risco || "Médio").trim();

      resultadoIAEl.textContent =
        "Risco de desengajamento previsto: " + riscoPrevisto;

      upsertCliente({
        nome,
        idade,
        pontos,
        metodo: metodoFavorito,
        poupanca,
        ultima: new Date().toLocaleDateString("pt-BR"),
        atividades
      });

      atualizarTabela();
    } catch (err) {
      console.error("Erro previsão via backend:", err);
      const fallback = riscoHeuristico(payload);
      resultadoIAEl.textContent =
        `Erro na previsão online. Resultado local (heurística): ${fallback}`;
    }
  });

  // --- GRÁFICOS ---
  function criarGraficos() {
    if (typeof Chart === "undefined") {
      console.error("Chart.js não foi carregado.");
      return;
    }

    new Chart(document.getElementById("pizzaChart"), {
      type: "pie",
      data: {
        labels: ["Jogos", "Aulas", "Desafios"],
        datasets: [{ data: [55, 30, 15], backgroundColor: ["#4CAF50", "#FF9800", "#2196F3"] }]
      },
      options: { plugins: { title: { display: true, text: "Métodos mais usados" } }, maintainAspectRatio: false }
    });

    new Chart(document.getElementById("barChart"), {
      type: "bar",
      data: {
        labels: ["Mai","Jun","Jul","Ago","Set"],
        datasets: [{ label: "Clientes Ativos", data: [800,950,1100,1200,1250], backgroundColor: "#4CAF50" }]
      },
      options: { plugins: { title: { display: true, text: "Evolução de Clientes Ativos" } }, maintainAspectRatio: false }
    });

    new Chart(document.getElementById("lineChart"), {
      type: "line",
      data: {
        labels: ["6","7","8","9","10","11","12"],
        datasets: [{ label: "Pontuação Média por Idade", data: [300,500,700,1200,1500,1700,2000], borderColor: "#2196F3", fill: false }]
      },
      options: { plugins: { title: { display: true, text: "Pontuação Média por Idade" } }, maintainAspectRatio: false }
    });

    new Chart(document.getElementById("poupadoChart"), {
      type: "line",
      data: {
        labels: ["Mai","Jun","Jul","Ago","Set"],
        datasets: [{
          label: "Dinheiro Poupado (R$)",
          data: [50000,60000,70000,78000,85000],
          borderColor: "#4CAF50",
          fill: true,
          backgroundColor: "rgba(76,175,80,0.2)"
        }]
      },
      options: { plugins: { title: { display: true, text: "Evolução do Dinheiro Poupado" } }, maintainAspectRatio: false }
    });

    new Chart(document.getElementById("gastosChart"), {
      type: "doughnut",
      data: {
        labels: ["Brinquedos", "Doces", "Tecnologia", "Atividades"],
        datasets: [{ data: [40,25,20,15], backgroundColor: ["#FF5722","#FFC107","#2196F3","#9C27B0"] }]
      },
      options: { plugins: { title: { display: true, text: "Tipos de Gastos mais comuns" } }, maintainAspectRatio: false }
    });
  }
  criarGraficos();
});
