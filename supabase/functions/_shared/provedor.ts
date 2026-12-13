/**
 * Camada de abstração do fornecedor de dados.
 * Troque/adicione implementações sem mexer na lógica de cobrança e auditoria.
 * DATA_PROVIDER=sandbox (padrão) gera dados fictícios determinísticos.
 */

export interface PedidoConsulta {
  produto: string;
  documento: string;
  tipo: "cpf" | "cnpj";
}

export interface Provedor {
  nome: string;
  consultar(p: PedidoConsulta, sinal: AbortSignal): Promise<Record<string, unknown>>;
}

// ---------------------------------------------------------------- sandbox
async function semente(doc: string): Promise<number[]> {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("sandbox:" + doc));
  return Array.from(new Uint8Array(h));
}

const credores = ["Banco Fictício S.A.", "Loja Exemplo Ltda", "Financeira Modelo", "Telecom Teste"];
const cartorios = ["1º Tabelionato de Protesto", "2º Tabelionato de Protesto", "Cartório de Protesto Único"];
const ufs = ["SP", "RJ", "MG", "PR", "RS", "BA"];

const sandbox: Provedor = {
  nome: "sandbox",
  async consultar({ produto, documento, tipo }) {
    const b = await semente(documento);
    const score = 150 + Math.round((b[0] * 256 + b[1]) / 65535 * 830);
    const qtdPend = score > 700 ? 0 : b[2] % 4;
    const qtdProt = score > 600 ? 0 : b[3] % 3;
    const data = (i: number) => new Date(Date.now() - (30 + b[4 + i] * 5) * 86400000).toISOString().slice(0, 10);

    const pendencias = Array.from({ length: qtdPend }, (_, i) => ({
      credor: credores[b[8 + i] % credores.length],
      tipo: ["Cartão de crédito", "Empréstimo", "Conta de consumo", "Crediário"][b[12 + i] % 4],
      valor_centavos: 5000 + b[16 + i] * 900,
      data: data(i),
    }));
    const protestos = Array.from({ length: qtdProt }, (_, i) => ({
      cartorio: cartorios[b[20 + i] % cartorios.length],
      uf: ufs[b[22 + i] % ufs.length],
      valor_centavos: 20000 + b[24 + i] * 1500,
      data: data(i + 4),
    }));

    const nivel = score >= 700 && !qtdPend && !qtdProt ? "baixo" : score >= 450 && qtdPend < 2 ? "medio" : "alto";
    const recomendacao = {
      nivel,
      texto: {
        baixo: "Sem restrições relevantes. Perfil compatível com venda a prazo.",
        medio: "Há pontos de atenção. Considere entrada, prazo menor ou garantia.",
        alto: "Risco elevado. Recomenda-se venda à vista ou garantia real.",
      }[nivel],
    };
    const faixa = score >= 800 ? "A" : score >= 650 ? "B" : score >= 500 ? "C" : score >= 300 ? "D" : "E";
    const scoreObj = { valor: score, faixa, probabilidade_inadimplencia: Number(((1000 - score) / 25).toFixed(1)) };

    const base: Record<string, unknown> = {
      sandbox: true,
      fonte: "Ambiente de testes (dados fictícios)",
      consultado_em: new Date().toISOString(),
      recomendacao,
    };

    if (tipo === "cpf") {
      const ident = { nome: "PESSOA FICTÍCIA DE TESTE", situacao_cadastral: "Regular" };
      switch (produto) {
        case "cpf_restricoes": return { ...base, identificacao: ident, pendencias, cheques_sem_fundo: 0 };
        case "cpf_score": return { ...base, identificacao: ident, pendencias, score: scoreObj, cheques_sem_fundo: 0 };
        case "cpf_protestos": return { ...base, protestos };
        case "cpf_completa": return { ...base, identificacao: ident, pendencias, protestos, score: scoreObj, cheques_sem_fundo: 0 };
      }
    } else {
      const empresa = {
        razao_social: "EMPRESA FICTÍCIA DE TESTE LTDA",
        nome_fantasia: "Fictícia",
        abertura: new Date(Date.now() - (365 + b[30] * 20) * 86400000).toISOString().slice(0, 10),
        situacao: "Ativa",
        cnae: "47.89-0-99 · Comércio varejista de outros produtos",
        capital_social_centavos: (10 + b[31]) * 100000,
        socios: [
          { nome: "SÓCIO FICTÍCIO UM", qualificacao: "Sócio-administrador" },
          { nome: "SÓCIA FICTÍCIA DOIS", qualificacao: "Sócia" },
        ],
      };
      if (produto === "cnpj_restricoes") return { ...base, pendencias, protestos, score: scoreObj };
      if (produto === "cnpj_completa") return { ...base, empresa, pendencias, protestos, score: scoreObj };
    }
    throw new Error("produto não suportado pelo provedor");
  },
};

// ---------------------------------------------------------------- fornecedor real (modelo)
const fornecedorHttp: Provedor = {
  nome: "fornecedor",
  async consultar(p, sinal) {
    const url = Deno.env.get("PROVIDER_API_URL");
    const chave = Deno.env.get("PROVIDER_API_KEY");
    if (!url || !chave) throw new Error("fornecedor não configurado");
    const resp = await fetch(url, {
      method: "POST",
      signal: sinal,
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ produto: p.produto, documento: p.documento }),
    });
    if (!resp.ok) throw new Error(`fornecedor respondeu ${resp.status}`);
    // TODO: mapear a resposta do fornecedor contratado para o formato ResultadoConsulta do front.
    // Remova campos que não fazem parte do produto (ex.: telefone, endereço) antes de devolver.
    return await resp.json();
  },
};

export function provedorAtivo(): Provedor {
  return Deno.env.get("DATA_PROVIDER") === "fornecedor" ? fornecedorHttp : sandbox;
}
