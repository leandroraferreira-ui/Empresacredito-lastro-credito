import { createPortal } from "react-dom";
import { MessageCircle, X } from "lucide-react";
import { brl, fmtKm, resumir } from "../lib/calc";
import { useStore } from "../lib/store";
import { BotaoWhatsApp, Botao, cx, Linha } from "./ui";

const duracao = (ms: number) => {
  const min = Math.round(ms / 60000);
  return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}`;
};
const hora = (t: number) => new Date(t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

/** Folha de resumo exibida ao encerrar uma jornada (turno). */
export function ResumoJornada({ inicio, fim, fechar }: { inicio: number; fim: number; fechar: () => void }) {
  const { config, corridas, despesas } = useStore();
  const dentro = (t: number) => t >= inicio && t <= fim;
  const cs = corridas.filter((c) => dentro(c.criadoEm));
  const gastos = despesas.filter((d) => dentro(d.criadoEm)).reduce((s, d) => s + d.valor, 0);
  const minutos = (fim - inicio) / 60000;
  const r = resumir(cs, config, minutos, gastos);

  const texto = [
    `🟢 *Resumo da jornada* — ${new Date(inicio).toLocaleDateString("pt-BR")}`,
    `⏱️ ${hora(inicio)} às ${hora(fim)} (${duracao(fim - inicio)})`,
    `🚗 ${r.qtd} corridas · ${fmtKm(r.km)}`,
    `💵 Faturamento: ${brl(r.bruto)}`,
    `🧾 Despesas: ${brl(r.custoRodagem + r.despesas)}`,
    `💰 Lucro líquido: ${brl(r.lucro)} · ${brl(r.rHora)}/h`,
  ].join("\n");

  // Portal no <body>: fica acima da navegação e fora de qualquer container animado.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm animate-fadein" onClick={fechar}>
      <div
        className="w-full max-w-[430px] rounded-t-[28px] bg-card border-t border-line p-5 pb-[max(20px,env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Resumo da jornada"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[13px] text-muted">Jornada encerrada · {hora(inicio)}–{hora(fim)}</div>
            <div className="text-[22px] font-extrabold">Resumo da jornada</div>
          </div>
          <button onClick={fechar} aria-label="Fechar" className="w-10 h-10 rounded-full bg-card2 grid place-items-center">
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <Bloco k="Faturamento" v={brl(r.bruto)} />
          <Bloco k="Despesas" v={brl(r.custoRodagem + r.despesas)} cor="text-vermelho" />
          <Bloco k="Lucro líquido" v={brl(r.lucro)} cor={r.lucro < 0 ? "text-vermelho" : "text-verde"} />
        </div>

        <div className="mt-3">
          <Linha k="Tempo rodando" v={duracao(fim - inicio)} />
          <Linha k="Corridas" v={String(r.qtd)} />
          <Linha k="Km rodados" v={`${fmtKm(r.km)} (morto ${Math.round(r.pctMorto)}%)`} />
          <Linha k="R$/hora líquido" v={brl(r.rHora)} />
          <Linha k="Gastos avulsos" v={brl(r.despesas)} />
        </div>
        {r.qtd === 0 && <p className="text-[12px] text-muted mt-2">Nenhuma corrida lançada durante esta jornada.</p>}

        <div className="grid grid-cols-2 gap-2 mt-4">
          <Botao variante="fantasma" onClick={fechar}>Fechar</Botao>
          <BotaoWhatsApp texto={texto}>
            <MessageCircle size={18} /> Enviar
          </BotaoWhatsApp>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Bloco({ k, v, cor }: { k: string; v: string; cor?: string }) {
  return (
    <div className="rounded-2xl bg-card2 border border-line p-2.5 text-center">
      <div className="text-[10px] text-muted">{k}</div>
      <div className={cx("text-[15px] font-extrabold tabular-nums mt-0.5", cor)}>{v}</div>
    </div>
  );
}
