import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CONFIG_PADRAO, custoKm, dataDoDiaSemana, faixaDaHora, hojeIso, uid,
  type Abastecimento, type Config, type Corrida, type Despesa, type Manutencao, type Oferta, type Turno, type App, type Faixa,
} from "./calc";

const PREFIXO = "rnv:";

function usePersistido<T>(chave: string, inicial: T) {
  const [valor, setValor] = useState<T>(() => {
    try {
      const salvo = localStorage.getItem(PREFIXO + chave);
      if (salvo == null) return inicial;
      const lido = JSON.parse(salvo);
      // Mescla objetos para aceitar campos novos em versões futuras.
      return inicial && typeof inicial === "object" && !Array.isArray(inicial) ? { ...inicial, ...lido } : lido;
    } catch {
      return inicial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
    } catch {
      /* armazenamento cheio ou bloqueado: segue em memória */
    }
  }, [chave, valor]);
  return [valor, setValor] as const;
}

export const CHECKLIST = [
  { id: "pneu", texto: "Calibrar pneus" },
  { id: "oleo", texto: "Conferir óleo e água" },
  { id: "limpo", texto: "Carro limpo e cheiroso" },
  { id: "meta", texto: "Meta do dia definida" },
  { id: "auto", texto: "Desligar aceitação automática" },
];

export type NovaCorrida = Omit<Corrida, "id" | "criadoEm" | "data"> & { data?: string };

function useStoreValue() {
  const [config, setConfig] = usePersistido<Config>("config", CONFIG_PADRAO);
  const [corridas, setCorridas] = usePersistido<Corrida[]>("corridas", []);
  const [abastecimentos, setAbastecimentos] = usePersistido<Abastecimento[]>("abastecimentos", []);
  const [manutencao, setManutencao] = usePersistido<Manutencao>("manutencao", { kmAtual: 0, oleo: 0, revisao: 0, pneu: 0 });
  const [turnos, setTurnos] = usePersistido<Turno[]>("turnos", []);
  const [despesas, setDespesas] = usePersistido<Despesa[]>("despesas", []);
  const [ofertas, setOfertas] = usePersistido<Oferta[]>("ofertas", []);
  const [checklist, setChecklist] = usePersistido<{ data: string; feitos: string[] }>("checklist", { data: hojeIso(), feitos: [] });

  const custo = useMemo(() => custoKm(config), [config]);

  const addCorrida = useCallback(
    (c: NovaCorrida) => {
      const nova: Corrida = { ...c, id: uid(), criadoEm: Date.now(), data: c.data ?? dataDoDiaSemana(c.diaSemana) };
      setCorridas((xs) => [nova, ...xs]);
      return nova;
    },
    [setCorridas],
  );
  const addDespesa = useCallback(
    (d: Omit<Despesa, "id" | "criadoEm" | "data">) =>
      setDespesas((xs) => [{ ...d, id: uid(), criadoEm: Date.now(), data: hojeIso() }, ...xs]),
    [setDespesas],
  );
  const delDespesa = useCallback((id: string) => setDespesas((xs) => xs.filter((x) => x.id !== id)), [setDespesas]);

  /** Guarda a oferta no histórico (máx. 50). */
  const addOferta = useCallback(
    (o: Omit<Oferta, "id" | "criadoEm">) => setOfertas((xs) => [{ ...o, id: uid(), criadoEm: Date.now() }, ...xs].slice(0, 50)),
    [setOfertas],
  );

  const updCorrida = useCallback(
    (id: string, patch: Partial<Corrida>) => setCorridas((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x))),
    [setCorridas],
  );
  const delCorrida = useCallback((id: string) => setCorridas((xs) => xs.filter((x) => x.id !== id)), [setCorridas]);

  /** Recalcula consumo médio (km ÷ litros de todos os tanques) e preço do litro mais recente. */
  const aplicarAbastecimentos = useCallback(
    (todos: Abastecimento[]) => {
      const comKm = todos.filter((x) => x.km > 0 && x.litros > 0);
      const km = comKm.reduce((s, x) => s + x.km, 0);
      const litros = comKm.reduce((s, x) => s + x.litros, 0);
      setAbastecimentos(todos);
      setConfig((c) => ({
        ...c,
        consumo: litros > 0 ? Math.round((km / litros) * 100) / 100 : c.consumo,
        precoLitro: todos[0]?.precoLitro > 0 ? todos[0].precoLitro : c.precoLitro,
      }));
    },
    [setAbastecimentos, setConfig],
  );
  const addAbastecimento = useCallback(
    (a: Omit<Abastecimento, "id" | "data">) => aplicarAbastecimentos([{ ...a, id: uid(), data: hojeIso() }, ...abastecimentos]),
    [abastecimentos, aplicarAbastecimentos],
  );
  const delAbastecimento = useCallback(
    (id: string) => aplicarAbastecimentos(abastecimentos.filter((x) => x.id !== id)),
    [abastecimentos, aplicarAbastecimentos],
  );

  const turnoAtivo = turnos.find((t) => t.fim == null) ?? null;
  const alternarTurno = useCallback(() => {
    setTurnos((ts) => {
      const aberto = ts.find((t) => t.fim == null);
      if (aberto) return ts.map((t) => (t === aberto ? { ...t, fim: Date.now() } : t));
      return [...ts.slice(-200), { inicio: Date.now(), fim: null }];
    });
  }, [setTurnos]);

  const checklistHoje = checklist.data === hojeIso() ? checklist.feitos : [];
  const marcarChecklist = useCallback(
    (id: string) =>
      setChecklist((c) => {
        const feitos = c.data === hojeIso() ? c.feitos : [];
        return { data: hojeIso(), feitos: feitos.includes(id) ? feitos.filter((f) => f !== id) : [...feitos, id] };
      }),
    [setChecklist],
  );

  const carregarExemplo = useCallback(() => {
    const exemplo: Corrida[] = [];
    const apps: App[] = ["Uber", "99", "Uber", "inDrive", "Uber", "99"];
    const faixas: Faixa[] = ["pico-manha", "meio", "pico-tarde", "pico-tarde", "noite", "madrugada"];
    const hoje = new Date();
    for (let d = 0; d < 7; d++) {
      const dia = new Date(hoje);
      dia.setDate(hoje.getDate() - d);
      const n = d === 0 ? 7 : 8 + ((d * 3) % 5);
      for (let i = 0; i < n; i++) {
        const seed = (d * 31 + i * 17) % 23;
        const faixa = faixas[(i + d) % faixas.length];
        const kmCorrida = 4 + (seed % 12);
        const kmBusca = 1 + (seed % 4);
        const rKm = (faixa.startsWith("pico") ? 2.45 : 2.05) + (seed % 6) * 0.08;
        exemplo.push({
          id: uid(),
          data: dataDoDiaSemana(dia.getDay(), hoje),
          diaSemana: dia.getDay(),
          app: apps[(i + seed) % apps.length],
          faixa,
          kmBusca,
          kmCorrida,
          kmVolta: 0,
          valor: Math.round((kmBusca + kmCorrida) * rKm * 100) / 100,
          tempoMin: Math.round(kmCorrida * 2.4 + kmBusca * 2),
          criadoEm: dia.getTime() - i * 3600000,
        });
      }
    }
    setCorridas(exemplo);
    setDespesas([
      { id: uid(), data: hojeIso(), categoria: "Alimentação", valor: 22, criadoEm: Date.now() - 7200000 },
      { id: uid(), data: hojeIso(), categoria: "Lavagem", valor: 30, criadoEm: Date.now() - 3600000 },
    ]);
    setManutencao({ kmAtual: 48250, oleo: 38900, revisao: 40000, pneu: 12000 });
  }, [setCorridas, setDespesas, setManutencao]);

  const zerarTudo = useCallback(() => {
    setCorridas([]);
    setDespesas([]);
    setOfertas([]);
    setAbastecimentos([]);
    setTurnos([]);
    setManutencao({ kmAtual: 0, oleo: 0, revisao: 0, pneu: 0 });
    setConfig(CONFIG_PADRAO);
  }, [setCorridas, setDespesas, setOfertas, setAbastecimentos, setTurnos, setManutencao, setConfig]);

  return {
    config, setConfig, custo,
    corridas, addCorrida, updCorrida, delCorrida,
    despesas, addDespesa, delDespesa,
    ofertas, addOferta,
    abastecimentos, addAbastecimento, delAbastecimento,
    manutencao, setManutencao,
    turnos, turnoAtivo, alternarTurno,
    checklistHoje, marcarChecklist,
    carregarExemplo, zerarTudo,
  };
}

export type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore fora do StoreProvider");
  return s;
}

/** Minutos de turno trabalhados em uma data (YYYY-MM-DD). */
export function minutosTurnoNoDia(turnos: Turno[], data: string, agora = Date.now()) {
  const [y, m, d] = data.split("-").map(Number);
  const ini = new Date(y, m - 1, d).getTime();
  const fim = ini + 86400000;
  let ms = 0;
  for (const t of turnos) {
    const a = Math.max(t.inicio, ini);
    const b = Math.min(t.fim ?? agora, fim);
    if (b > a) ms += b - a;
  }
  return ms / 60000;
}

export { faixaDaHora };
