// Regras de negócio puras (sem React) — fáceis de testar.

export type App = "Uber" | "99" | "inDrive" | "Particular";
export type Faixa = "pico-manha" | "meio" | "pico-tarde" | "noite" | "madrugada";

export interface Config {
  nome: string;
  carro: string;
  carroCurto: string;
  precoLitro: number;
  consumo: number; // km/l
  parcela: number; // R$/mês
  seguro: number; // R$/mês
  outrosFixos: number; // R$/mês
  manutKm: number; // R$/km
  kmMes: number;
  verde: number; // R$/km mínimo para verde
  amarelo: number; // R$/km mínimo para amarelo
  minHora: number; // R$/hora mínimo para ACEITA
  meta: number; // lucro/mês
  diasTrabalho: number;
  diaParcela: number;
  diaSeguro: number;
  diaFolga: number; // 0=Dom ... 6=Sáb
}

export interface Corrida {
  id: string;
  data: string; // YYYY-MM-DD
  app: App;
  diaSemana: number; // 0..6
  faixa: Faixa;
  valor: number;
  kmBusca: number;
  kmCorrida: number;
  kmVolta: number;
  tempoMin: number;
  criadoEm: number;
}

export interface Abastecimento {
  id: string;
  data: string;
  litros: number;
  valor: number;
  km: number;
  precoLitro: number;
}

export interface Manutencao {
  kmAtual: number;
  oleo: number;
  revisao: number;
  pneu: number;
}

export const CATEGORIAS_DESPESA = ["Alimentação", "Lavagem", "Pedágio", "Estacionar", "Multa", "Outros"] as const;
export type CategoriaDespesa = (typeof CATEGORIAS_DESPESA)[number];

/** Gasto avulso do dia (combustível, parcela e seguro já estão no custo/km). */
export interface Despesa {
  id: string;
  data: string;
  categoria: CategoriaDespesa;
  valor: number;
  criadoEm: number;
}

/** Oferta analisada no Copiloto, aceita ou recusada. */
export interface Oferta {
  id: string;
  criadoEm: number;
  app: App;
  valor: number;
  kmBusca: number;
  kmCorrida: number;
  kmVolta: number;
  tempoMin: number;
  paradas: number;
  veredito: Veredito;
  aceita: boolean;
}

export interface Turno {
  inicio: number;
  fim: number | null;
}

export const CONFIG_PADRAO: Config = {
  nome: "Leandrro",
  carro: "VW Polo Comfort 1.0 TSI",
  carroCurto: "Polo Comfort",
  precoLitro: 4,
  consumo: 8.7,
  parcela: 2800,
  seguro: 245,
  outrosFixos: 0,
  manutKm: 0.13,
  kmMes: 5000,
  verde: 2.3,
  amarelo: 2.0,
  minHora: 35,
  meta: 6000,
  diasTrabalho: 26,
  diaParcela: 10,
  diaSeguro: 15,
  diaFolga: 0,
};

export const APPS: App[] = ["Uber", "99", "inDrive", "Particular"];
export const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const FAIXAS: { id: Faixa; nome: string; horas: string }[] = [
  { id: "pico-manha", nome: "Pico manhã", horas: "6–9h" },
  { id: "meio", nome: "Meio do dia", horas: "10–15h" },
  { id: "pico-tarde", nome: "Pico tarde", horas: "17–20h" },
  { id: "noite", nome: "Noite", horas: "21–23h" },
  { id: "madrugada", nome: "Madrugada", horas: "0–5h" },
];
export const INTERVALOS = { oleo: 10000, revisao: 20000, pneu: 50000 };

export const r2 = (n: number) => Math.round(n * 100) / 100;
export const num = (v: unknown) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  let t = String(v ?? "").trim();
  // Formato BR: "1.234,56" → "1234.56". Sem vírgula, ponto é decimal ("4.5").
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : 0;
};

/** Custo real por km, separado em partes (cada parte arredondada a centavos). */
export function custoKm(c: Config) {
  const combustivel = c.consumo > 0 ? r2(c.precoLitro / c.consumo) : 0;
  const fixo = c.kmMes > 0 ? r2((c.parcela + c.seguro + c.outrosFixos) / c.kmMes) : 0;
  const manutencao = r2(c.manutKm);
  return { combustivel, fixo, manutencao, total: r2(combustivel + fixo + manutencao) };
}

export const metaDia = (c: Config) => (c.diasTrabalho > 0 ? Math.ceil(c.meta / c.diasTrabalho) : 0);

export function faixaDaHora(h: number): Faixa {
  if (h >= 6 && h <= 9) return "pico-manha";
  if (h >= 10 && h <= 16) return "meio";
  if (h >= 17 && h <= 20) return "pico-tarde";
  if (h >= 21) return "noite";
  return "madrugada";
}

export type Veredito = "ACEITA" | "PENSA" | "REJEITA";

export interface Analise {
  kmTotal: number;
  custo: number;
  lucro: number;
  rKm: number;
  rHora: number;
  pctMorto: number;
  veredito: Veredito;
  motivos: string[];
}

/** Copiloto: decide se a oferta vale a pena. */
export function analisarOferta(
  o: { valor: number; kmBusca: number; kmCorrida: number; kmVolta: number; tempoMin: number },
  c: Config,
): Analise {
  const kmTotal = o.kmBusca + o.kmCorrida + o.kmVolta;
  const ck = custoKm(c).total;
  const custo = r2(kmTotal * ck);
  const lucro = r2(o.valor - custo);
  const rKm = kmTotal > 0 ? o.valor / kmTotal : 0;
  const rHora = o.tempoMin > 0 ? lucro / (o.tempoMin / 60) : 0;
  const pctMorto = kmTotal > 0 ? ((o.kmBusca + o.kmVolta) / kmTotal) * 100 : 0;

  const motivos: string[] = [];
  let veredito: Veredito;
  if (rKm >= c.verde && rHora >= c.minHora && pctMorto < 30) {
    veredito = "ACEITA";
    motivos.push("R$/km, R$/hora e km morto dentro da sua regra.");
  } else if (rKm >= c.amarelo) {
    veredito = "PENSA";
    if (rKm < c.verde) motivos.push(`R$/km abaixo do verde (${brl(c.verde)}).`);
    if (rHora < c.minHora) motivos.push(`R$/hora abaixo de ${brl(c.minHora)}.`);
    if (pctMorto >= 30) motivos.push("Km morto alto: 30% ou mais do trajeto sem passageiro.");
  } else {
    veredito = "REJEITA";
    motivos.push(
      lucro <= 0
        ? `Você paga pra levar: o custo (${brl(custo)}) é maior que a oferta.`
        : `Você paga pra levar: abaixo de ${brl(c.amarelo)}/km não cobre seu custo real com margem.`,
    );
  }
  return { kmTotal, custo, lucro, rKm, rHora, pctMorto, veredito, motivos };
}

export const kmTotalCorrida = (x: Corrida) => x.kmBusca + x.kmCorrida + x.kmVolta;
export const lucroCorrida = (x: Corrida, ck: number) => x.valor - kmTotalCorrida(x) * ck;

export interface Resumo {
  qtd: number;
  bruto: number;
  /** Custo dos km rodados (combustível + fixo + manutenção). */
  custoRodagem: number;
  /** Gastos avulsos lançados (alimentação, lavagem…). */
  despesas: number;
  /** Lucro líquido = bruto − custoRodagem − despesas. */
  lucro: number;
  km: number;
  kmMorto: number;
  pctMorto: number;
  minutos: number;
  rKm: number;
  rHora: number;
  score: number;
}

export function resumir(cs: Corrida[], c: Config, minutosTurno = 0, despesas = 0): Resumo {
  const ck = custoKm(c).total;
  let bruto = 0, km = 0, kmMorto = 0, minutos = 0;
  for (const x of cs) {
    bruto += x.valor;
    km += kmTotalCorrida(x);
    kmMorto += x.kmBusca + x.kmVolta;
    minutos += x.tempoMin;
  }
  const custoRodagem = km * ck;
  const lucro = bruto - custoRodagem - despesas;
  // R$/hora real: usa o tempo do turno (inclui espera) quando ele é maior que a soma das corridas.
  const horas = Math.max(minutos, minutosTurno) / 60;
  const rKm = km > 0 ? bruto / km : 0;
  const rHora = horas > 0 ? lucro / horas : 0;
  const pctMorto = km > 0 ? (kmMorto / km) * 100 : 0;
  return { qtd: cs.length, bruto, custoRodagem, despesas, lucro, km, kmMorto, pctMorto, minutos, rKm, rHora, score: score(rKm, rHora, pctMorto, cs.length, c) };
}

/** Score 0–100: 45 pts R$/km, 35 pts R$/hora, 20 pts km morto baixo. */
export function score(rKm: number, rHora: number, pctMorto: number, qtd: number, c: Config) {
  if (qtd === 0) return 0;
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  const piso = custoKm(c).total; // abaixo do custo = 0 pts; no verde = cheio
  const pKm = c.verde > piso ? clamp((rKm - piso) / (c.verde - piso)) : rKm >= c.verde ? 1 : 0;
  const pHora = clamp(rHora / c.minHora);
  const pMorto = clamp(1 - Math.max(0, pctMorto - 15) / 25); // ≤15% = cheio, ≥40% = zero
  return Math.round(pKm * 45 + pHora * 35 + pMorto * 20);
}

/** Preço justo para corrida particular, arredondado pra cima de 5 em 5. */
export function precoParticular(p: { kmIda: number; voltaVazia: boolean; pedagio: number; lucroKm: number }, c: Config) {
  const km = p.kmIda * (p.voltaVazia ? 2 : 1);
  const custo = km * custoKm(c).total + p.pedagio;
  const lucro = km * p.lucroKm;
  const bruto = custo + lucro;
  return { km, custo, lucro, bruto, preco: bruto > 0 ? Math.ceil(bruto / 5) * 5 : 0 };
}

export type StatusItem = { restante: number; nivel: "ok" | "alerta" | "vencido"; texto: string };

export function statusManutencao(ultima: number, intervalo: number, kmAtual: number): StatusItem {
  const restante = ultima + intervalo - kmAtual;
  if (restante <= 0) return { restante, nivel: "vencido", texto: `🚨 VENCIDO há ${fmtKm(-restante)}` };
  if (restante <= 1000) return { restante, nivel: "alerta", texto: `⚠️ Faltam ${fmtKm(restante)}` };
  return { restante, nivel: "ok", texto: `✅ Faltam ${fmtKm(restante)}` };
}

/** Dias até o próximo vencimento no dia `dia` do mês. */
export function diasAte(dia: number, hoje = new Date()) {
  const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const ultimoDia = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  let alvo = new Date(base.getFullYear(), base.getMonth(), Math.min(dia, ultimoDia(base.getFullYear(), base.getMonth())));
  if (alvo < base) {
    const y = base.getFullYear(), m = base.getMonth() + 1;
    alvo = new Date(y, m, Math.min(dia, ultimoDia(y, m)));
  }
  return Math.round((alvo.getTime() - base.getTime()) / 86400000);
}

export function lembrete(dias: number) {
  if (dias === 0) return { nivel: "vencido" as const, texto: "🚨 VENCE HOJE" };
  if (dias <= 3) return { nivel: "alerta" as const, texto: `⚠️ Vence em ${dias} dia${dias > 1 ? "s" : ""}` };
  return { nivel: "ok" as const, texto: "✅ Em dia" };
}

/**
 * Meta do mês: quanto falta de lucro e quanto ainda precisa FATURAR para chegar lá.
 * O faturamento necessário usa a margem real do mês (lucro ÷ faturamento); sem dados, usa a regra do verde.
 */
export function metaMensal(c: Config, mes: { lucro: number; bruto: number; diasTrabalhados: number }) {
  const falta = Math.max(0, c.meta - mes.lucro);
  const ck = custoKm(c).total;
  const margemVerde = c.verde > 0 ? Math.max(0.05, (c.verde - ck) / c.verde) : 0.5;
  const margem = mes.bruto > 0 && mes.lucro > 0 ? mes.lucro / mes.bruto : margemVerde;
  const faturarFalta = falta / margem;
  const diasRestantes = Math.max(1, c.diasTrabalho - mes.diasTrabalhados);
  return {
    falta,
    pct: c.meta > 0 ? Math.min(100, (Math.max(0, mes.lucro) / c.meta) * 100) : 0,
    faturarFalta,
    diasRestantes,
    lucroPorDia: falta / diasRestantes,
    faturarPorDia: faturarFalta / diasRestantes,
  };
}

// ---------- datas ----------
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const hojeIso = () => iso(new Date());

/** Data mais recente (até hoje) que cai no dia da semana pedido. */
export function dataDoDiaSemana(diaSemana: number, hoje = new Date()) {
  const d = new Date(hoje);
  d.setDate(d.getDate() - ((d.getDay() - diaSemana + 7) % 7));
  return iso(d);
}

/** Datas Seg→Dom da semana atual. */
export function semanaAtual(hoje = new Date()) {
  const seg = new Date(hoje);
  seg.setDate(seg.getDate() - ((seg.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(seg);
    d.setDate(seg.getDate() + i);
    return iso(d);
  });
}

// ---------- formatação ----------
const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const brl = (n: number) => BRL.format(Number.isFinite(n) ? n : 0);
export const brl0 = (n: number) => "R$ " + Math.round(n).toLocaleString("pt-BR");
export const fmtKm = (n: number) => `${Math.round(n).toLocaleString("pt-BR")} km`;
export const fmtNum = (n: number, d = 1) => n.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
