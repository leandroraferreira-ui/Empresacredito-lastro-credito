import { useEffect, useMemo, useState } from "react";
import { Check, Play, Share2, Square, Trophy } from "lucide-react";
import {
  brl, brl0, DIAS, metaMensal, diasAte, FAIXAS, fmtKm, fmtNum, hojeIso, lembrete, lucroCorrida, metaDia, resumir, semanaAtual,
} from "../lib/calc";
import { CHECKLIST, minutosTurnoNoDia, useStore } from "../lib/store";
import { IconeApp } from "../components/marca";
import { GraficoSemana } from "../components/GraficoSemana";
import { ResumoJornada } from "../components/ResumoJornada";
import { Botao, BotaoWhatsApp, Card, Chips, copiar, corNivel, cx, linkWhatsApp, Secao, Stat, toast } from "../components/ui";

type Periodo = "hoje" | "semana" | "mes";

function useAgora(ativo: boolean) {
  const [agora, setAgora] = useState(Date.now());
  useEffect(() => {
    if (!ativo) return;
    const t = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [ativo]);
  return agora;
}

const dataHoje = () => {
  const t = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "short" }).replace(".", "");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const cronometro = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
};

export function Inicio({ irPara }: { irPara: (aba: string) => void }) {
  const { config, custo, corridas, despesas, turnos, turnoAtivo, alternarTurno, checklistHoje, marcarChecklist, carregarExemplo } = useStore();
  const [periodo, setPeriodo] = useState<Periodo>("hoje");
  const [resumoTurno, setResumoTurno] = useState<{ inicio: number; fim: number } | null>(null);
  const agora = useAgora(!!turnoAtivo);
  const hoje = hojeIso();
  const meta = metaDia(config);
  const semana = semanaAtual();
  const mesAtual = hoje.slice(0, 7);

  const gastos = (datas: (d: string) => boolean) => despesas.filter((d) => datas(d.data)).reduce((s, d) => s + d.valor, 0);
  const minTurnoHoje = minutosTurnoNoDia(turnos, hoje, agora);
  const doDia = corridas.filter((c) => c.data === hoje);
  const rHoje = resumir(doDia, config, minTurnoHoje, gastos((d) => d === hoje));
  const jornadasHoje = turnos.filter((t) => minutosTurnoNoDia([t], hoje, agora) > 0).length;

  const doMes = corridas.filter((c) => c.data.startsWith(mesAtual));
  const rMes = resumir(doMes, config, 0, gastos((d) => d.startsWith(mesAtual)));
  const mm = metaMensal(config, { lucro: rMes.lucro, bruto: rMes.bruto, diasTrabalhados: new Set(doMes.map((c) => c.data)).size });

  const turno = () => {
    if (turnoAtivo) setResumoTurno({ inicio: turnoAtivo.inicio, fim: Date.now() });
    alternarTurno();
  };

  const filtradas = periodo === "hoje" ? doDia : periodo === "semana" ? corridas.filter((c) => semana.includes(c.data)) : corridas.filter((c) => c.data.startsWith(mesAtual));
  const minTurnoPeriodo =
    periodo === "hoje" ? minTurnoHoje : (periodo === "semana" ? semana : Array.from(new Set(filtradas.map((c) => c.data)))).reduce((s, d) => s + minutosTurnoNoDia(turnos, d, agora), 0);
  const dentroPeriodo = (d: string) => (periodo === "hoje" ? d === hoje : periodo === "semana" ? semana.includes(d) : d.startsWith(mesAtual));
  const rPeriodo = resumir(filtradas, config, minTurnoPeriodo, gastos(dentroPeriodo));

  const pct = meta > 0 ? Math.min(100, (rHoje.lucro / meta) * 100) : 0;
  const falta = Math.max(0, meta - rHoje.lucro);
  const bateu = rHoje.lucro >= meta && meta > 0;

  const diasSemana = semana.map((data) => {
    const cs = corridas.filter((c) => c.data === data);
    return { data, qtd: cs.length, lucro: cs.reduce((s, c) => s + lucroCorrida(c, custo.total), 0) - gastos((d) => d === data) };
  });

  const ranking = useMemo(() => {
    const agrupar = <K extends string | number>(chave: (c: (typeof corridas)[number]) => K) => {
      const m = new Map<K, { lucro: number; min: number; qtd: number }>();
      for (const c of corridas) {
        const k = chave(c);
        const a = m.get(k) ?? { lucro: 0, min: 0, qtd: 0 };
        a.lucro += lucroCorrida(c, custo.total);
        a.min += c.tempoMin;
        a.qtd++;
        m.set(k, a);
      }
      return [...m.entries()]
        .map(([k, a]) => ({ k, ...a, porHora: a.min > 0 ? a.lucro / (a.min / 60) : 0 }))
        .sort((a, b) => b.porHora - a.porHora);
    };
    return { dias: agrupar((c) => c.diaSemana), faixas: agrupar((c) => c.faixa) };
  }, [corridas, custo.total]);

  const folga = new Date().getDay() === config.diaFolga;
  const lemb = [
    { nome: "Parcela", dia: config.diaParcela, valor: config.parcela },
    { nome: "Seguro", dia: config.diaSeguro, valor: config.seguro },
  ].map((l) => ({ ...l, ...lembrete(diasAte(l.dia)) }));

  const texto = (() => {
    const dataBR = new Date().toLocaleDateString("pt-BR");
    const sem = resumir(corridas.filter((c) => semana.includes(c.data)), config, 0, gastos((d) => semana.includes(d)));
    return [
      `🟢 *Rode no Verde* — ${dataBR}`,
      `🚗 ${config.carroCurto} · ${config.nome}`,
      ``,
      `*HOJE*`,
      `💵 Faturamento: ${brl(rHoje.bruto)}`,
      `🧾 Despesas: ${brl(rHoje.custoRodagem + rHoje.despesas)} (rodagem ${brl(rHoje.custoRodagem)} + gastos ${brl(rHoje.despesas)})`,
      `💰 Lucro líquido: ${brl(rHoje.lucro)}`,
      `🎯 Meta: ${brl0(meta)} — ${Math.round(pct)}%${bateu ? " ✅ BATIDA" : ` (faltam ${brl(falta)})`}`,
      `🛣️ Km: ${fmtKm(rHoje.km)} · morto ${fmtKm(rHoje.kmMorto)} (${Math.round(rHoje.pctMorto)}%)`,
      `⏱️ R$/hora: ${brl(rHoje.rHora)} · R$/km: ${brl(rHoje.rKm)}`,
      `📊 Score: ${rHoje.score}/100 · ${rHoje.qtd} corridas`,
      ``,
      `*SEMANA*`,
      `💰 Lucro líquido: ${brl(sem.lucro)} · ${sem.qtd} corridas · ${fmtKm(sem.km)}`,
      ``,
      `*MÊS*`,
      `🎯 Meta ${brl0(config.meta)} · ${Math.round(mm.pct)}% · falta faturar ~${brl0(mm.faturarFalta)}`,
      ``,
      `Custo real: ${brl(custo.total)}/km (comb. ${brl(custo.combustivel)} + fixo ${brl(custo.fixo)} + manut. ${brl(custo.manutencao)})`,
    ].join("\n");
  })();
  const exportar = async () => {
    if (await copiar(texto)) toast("Relatório copiado ✅");
  };

  return (
    <div className="animate-fadein">
      {/* Header */}
      <header className="flex items-center justify-between pt-2 pb-3">
        <div className="flex items-center gap-3">
          <IconeApp size={42} />
          <div>
            <div className="text-[22px] font-extrabold tracking-tight leading-none">Fala, {config.nome} 👋</div>
            <div className="text-muted text-[13px] mt-1">
              {dataHoje()} · {config.carroCurto}
            </div>
          </div>
        </div>
        <a href={linkWhatsApp(texto)} target="_blank" rel="noopener noreferrer" onClick={exportar} aria-label="Exportar relatório pro WhatsApp" className="w-11 h-11 rounded-full bg-card border border-line grid place-items-center active:scale-90">
          <Share2 size={18} className="text-verde" />
        </a>
      </header>

      {/* Lembretes */}
      <div className="grid grid-cols-2 gap-2">
        {lemb.map((l) => (
          <div key={l.nome} className={cx("rounded-2xl border px-3 py-2", l.nivel === "ok" ? "border-line bg-card" : l.nivel === "alerta" ? "border-amarelo/40 bg-amarelo/10" : "border-vermelho/50 bg-vermelho/10")}>
            <div className="text-[11px] text-muted">{l.nome} · dia {l.dia}</div>
            <div className={cx("text-[13px] font-bold", corNivel(l.nivel))}>{l.texto}</div>
          </div>
        ))}
      </div>

      {folga && (
        <div className="mt-3 rounded-2xl bg-card border border-line px-4 py-3 text-[14px]">😴 Hoje é seu dia de folga ({DIAS[config.diaFolga]}). Descansa que amanhã tem mais.</div>
      )}

      {/* Lucro do dia */}
      <Card className="mt-3 relative overflow-hidden !p-5">
        <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-verde/15 blur-2xl" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <div className="text-[13px] text-muted font-medium">Lucro líquido de hoje</div>
            {jornadasHoje > 0 && <span className="text-[11px] font-semibold text-verde bg-verde/10 border border-verde/30 rounded-full px-2 py-0.5">{jornadasHoje} jornada{jornadasHoje > 1 ? "s" : ""}</span>}
          </div>
          <div className={cx("text-[52px] font-black tracking-tighter leading-none mt-1 tabular-nums", rHoje.lucro < 0 ? "text-vermelho" : "text-verde")}>
            {brl(rHoje.lucro)}
          </div>
          <div className="text-[13px] text-muted mt-2">
            {rHoje.qtd} corrida{rHoje.qtd === 1 ? "" : "s"} · {fmtKm(rHoje.km)}
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4">
            <Pilula k="Faturamento" v={brl(rHoje.bruto)} />
            <Pilula k="Despesas" v={brl(rHoje.custoRodagem + rHoje.despesas)} cor="text-vermelho" onClick={() => irPara("lancar")} />
            <Pilula k="Lucro líquido" v={brl(rHoje.lucro)} cor={rHoje.lucro < 0 ? "text-vermelho" : "text-verde"} />
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-[12px] mb-1.5">
              <span className="font-semibold">Meta {brl0(meta)} · {Math.round(pct)}%</span>
              <span className="text-muted">{bateu ? "Meta batida 🎉" : `Faltam ${brl(falta)}`}</span>
            </div>
            <div className="h-3 rounded-full bg-black/40 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-verde/70 to-verde transition-all duration-700" style={{ width: `${Math.max(0, pct)}%` }} />
            </div>
          </div>
        </div>
      </Card>

      {bateu && (
        <div className="mt-3 rounded-2xl bg-verde text-black font-extrabold text-center py-3 px-3 animate-pop">✅ META DE HOJE BATIDA - Pode ir pra casa!</div>
      )}

      {/* Turno */}
      <div className="mt-3">
        <Botao variante={turnoAtivo ? "vermelho" : "verde"} onClick={turno} className="!h-16">
          {turnoAtivo ? <Square size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
          <span>{turnoAtivo ? "ENCERRAR TURNO" : "COMEÇAR TURNO"}</span>
          {turnoAtivo && <span className="font-mono tabular-nums ml-1">{cronometro(agora - turnoAtivo.inicio)}</span>}
        </Botao>
        {!turnoAtivo && minTurnoHoje > 0 && (
          <div className="text-center text-[12px] text-muted mt-2">Hoje você já rodou {cronometro(minTurnoHoje * 60000)}</div>
        )}
      </div>

      {/* 3 cards */}
      <div className="grid grid-cols-3 gap-2 mt-3">
        <Stat label="R$/hora" valor={brl0(rHoje.rHora)} sub={`mín. ${brl0(config.minHora)}`} cor={rHoje.qtd === 0 ? "" : rHoje.rHora >= config.minHora ? "text-verde" : "text-amarelo"} />
        <Stat
          label="Score"
          valor={<>{rHoje.score}<span className="text-[12px] text-muted font-semibold">/100</span></>}
          sub={rHoje.qtd === 0 ? "sem corridas" : rHoje.score >= 75 ? "no verde" : rHoje.score >= 50 ? "dá pra melhorar" : "atenção"}
          cor={rHoje.qtd === 0 ? "" : rHoje.score >= 75 ? "text-verde" : rHoje.score >= 50 ? "text-amarelo" : "text-vermelho"}
        />
        <Stat label="Custo/km" valor={brl(custo.total)} sub="custo real" />
      </div>

      {/* Meta do mês */}
      <Secao>Meta do mês</Secao>
      <Card>
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-[11px] text-muted">Lucro no mês</div>
            <div className="text-[22px] font-extrabold tabular-nums">{brl0(rMes.lucro)} <span className="text-[13px] text-muted font-semibold">de {brl0(config.meta)}</span></div>
          </div>
          <div className="text-[22px] font-extrabold text-verde tabular-nums">{Math.round(mm.pct)}%</div>
        </div>
        <div className="h-2.5 rounded-full bg-black/40 overflow-hidden mt-2">
          <div className="h-full rounded-full bg-verde transition-all duration-700" style={{ width: `${mm.pct}%` }} />
        </div>
        {mm.falta > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 mt-4">
            <Mini k="Falta de lucro" v={brl0(mm.falta)} />
            <Mini k="Precisa faturar ainda" v={`~${brl0(mm.faturarFalta)}`} cor="text-amarelo" />
            <Mini k={`Por dia (${mm.diasRestantes} dias)`} v={`~${brl0(mm.faturarPorDia)}`} />
            <Mini k="Lucro por dia" v={brl0(mm.lucroPorDia)} />
          </div>
        ) : (
          <div className="mt-3 font-bold text-verde">✅ Meta do mês batida! Tudo daqui pra frente é extra.</div>
        )}
      </Card>

      {/* Resumo por período */}
      <Secao>Resumo</Secao>
      <Card>
        <Chips cols={3} valor={periodo} onChange={setPeriodo} opcoes={[{ v: "hoje", label: "Hoje" }, { v: "semana", label: "Semana" }, { v: "mes", label: "Mês" }]} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 mt-4">
          <Mini k="Lucro líquido" v={brl(rPeriodo.lucro)} cor={rPeriodo.lucro < 0 ? "text-vermelho" : "text-verde"} />
          <Mini k="Faturamento" v={brl(rPeriodo.bruto)} />
          <Mini k="Km total" v={fmtKm(rPeriodo.km)} />
          <Mini k="Km morto (buscar)" v={`${fmtKm(rPeriodo.kmMorto)} · ${Math.round(rPeriodo.pctMorto)}%`} cor={rPeriodo.pctMorto >= 30 ? "text-amarelo" : ""} />
          <Mini k="R$/hora" v={brl(rPeriodo.rHora)} />
          <Mini k="R$/km" v={brl(rPeriodo.rKm)} cor={rPeriodo.qtd === 0 ? "" : rPeriodo.rKm >= config.verde ? "text-verde" : rPeriodo.rKm >= config.amarelo ? "text-amarelo" : "text-vermelho"} />
          <Mini k="Despesas (rodagem + gastos)" v={brl(rPeriodo.custoRodagem + rPeriodo.despesas)} />
          <Mini k="Corridas" v={String(rPeriodo.qtd)} />
          <Mini k="Score" v={`${rPeriodo.score}/100`} />
        </div>
      </Card>

      {/* Gráfico da semana */}
      <Secao>Semana</Secao>
      <Card>
        <GraficoSemana dias={diasSemana} hoje={hoje} metaDia={meta} />
      </Card>

      {/* Ranking */}
      <Secao>Ranking</Secao>
      {corridas.length === 0 ? (
        <Card className="text-center">
          <p className="text-muted text-sm">Lance corridas para descobrir seu melhor dia e horário.</p>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <Botao onClick={() => irPara("lancar")} className="!h-11 text-sm">+ Lançar corrida</Botao>
            <Botao variante="fantasma" onClick={carregarExemplo} className="!h-11 text-sm">Ver exemplo</Botao>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <RankCard titulo="Melhor dia" itens={ranking.dias.map((r) => ({ nome: DIAS[r.k as number], porHora: r.porHora, lucro: r.lucro }))} />
          <RankCard titulo="Melhor horário" itens={ranking.faixas.map((r) => {
            const f = FAIXAS.find((x) => x.id === r.k)!;
            return { nome: f.nome, sub: f.horas, porHora: r.porHora, lucro: r.lucro };
          })} />
        </div>
      )}

      {/* Checklist */}
      <Secao acao={<span className="text-[12px] text-muted">{checklistHoje.length}/{CHECKLIST.length}</span>}>Checklist antes de rodar</Secao>
      <Card className="!p-2">
        {CHECKLIST.map((item) => {
          const feito = checklistHoje.includes(item.id);
          return (
            <button key={item.id} onClick={() => marcarChecklist(item.id)} className="w-full flex items-center gap-3 px-2 py-3 rounded-xl active:bg-white/5 text-left">
              <span className={cx("w-6 h-6 rounded-lg grid place-items-center border-2 transition-colors", feito ? "bg-verde border-verde" : "border-[#33453a]")}>
                {feito && <Check size={16} strokeWidth={3} className="text-black" />}
              </span>
              <span className={cx("text-[15px]", feito && "text-muted line-through")}>
                {item.id === "meta" ? `${item.texto}: ${brl0(meta)}` : item.texto}
              </span>
            </button>
          );
        })}
      </Card>

      {resumoTurno && <ResumoJornada {...resumoTurno} fechar={() => setResumoTurno(null)} />}

      <div className="mt-5">
        <BotaoWhatsApp variante="fantasma" texto={texto} onClick={exportar}>
          <Share2 size={18} className="text-verde" /> Exportar relatório pro WhatsApp
        </BotaoWhatsApp>
      </div>
    </div>
  );
}

function Pilula({ k, v, cor, onClick }: { k: string; v: string; cor?: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-2xl bg-black/30 border border-line px-2 py-2 text-left">
      <div className="text-[10px] text-muted">{k}</div>
      <div className={cx("text-[14px] font-extrabold tabular-nums leading-tight mt-0.5", cor)}>{v}</div>
    </button>
  );
}

function Mini({ k, v, cor }: { k: string; v: string; cor?: string }) {
  return (
    <div>
      <div className="text-[11px] text-muted">{k}</div>
      <div className={cx("text-[16px] font-bold tabular-nums", cor)}>{v}</div>
    </div>
  );
}

function RankCard({ titulo, itens }: { titulo: string; itens: { nome: string; sub?: string; porHora: number; lucro: number }[] }) {
  const top = itens[0];
  return (
    <Card className="!p-3">
      <div className="flex items-center gap-1.5 text-[11px] text-muted"><Trophy size={13} className="text-amarelo" /> {titulo}</div>
      <div className="text-[18px] font-extrabold mt-1 leading-tight">{top.nome}</div>
      {top.sub && <div className="text-[11px] text-muted">{top.sub}</div>}
      <div className="text-verde font-bold text-[14px] mt-1 tabular-nums">{brl0(top.porHora)}/h</div>
      <div className="mt-2 space-y-1">
        {itens.slice(1, 4).map((it, i) => (
          <div key={it.nome} className="flex justify-between text-[11px] text-muted">
            <span>{i + 2}. {it.nome}</span>
            <span className="tabular-nums">{fmtNum(it.porHora, 0)}/h</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
