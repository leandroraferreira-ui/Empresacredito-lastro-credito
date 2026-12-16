import { useState } from "react";
import { Check, X } from "lucide-react";
import { analisarOferta, APPS, brl, faixaDaHora, fmtKm, fmtNum, num, type App, type Veredito } from "../lib/calc";
import { useStore } from "../lib/store";
import { Botao, Campo, Card, Chips, cx, Linha, Secao, SimNao, Titulo, toast } from "../components/ui";

const VAZIO = { valor: "", kmBusca: "", kmCorrida: "", tempo: "", kmVolta: "", paradas: "" };

const ESTILO: Record<Veredito, { cor: string; bg: string; borda: string; emoji: string }> = {
  ACEITA: { cor: "text-verde", bg: "bg-verde/10", borda: "border-verde", emoji: "🟢" },
  PENSA: { cor: "text-amarelo", bg: "bg-amarelo/10", borda: "border-amarelo", emoji: "🟡" },
  REJEITA: { cor: "text-vermelho", bg: "bg-vermelho/10", borda: "border-vermelho", emoji: "🔴" },
};
const FAIXA_BG: Record<Veredito, string> = { ACEITA: "bg-verde", PENSA: "bg-amarelo", REJEITA: "bg-vermelho" };

export function Copiloto() {
  const { config, custo, addCorrida, ofertas, addOferta } = useStore();
  const [f, setF] = useState(VAZIO);
  const [volta, setVolta] = useState(false);
  const [app, setApp] = useState<App>("Uber");
  const set = (k: keyof typeof VAZIO) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  const kmCorrida = num(f.kmCorrida);
  const kmVolta = volta ? (f.kmVolta === "" ? kmCorrida : num(f.kmVolta)) : 0;
  const paradas = Math.round(num(f.paradas));
  const oferta = { valor: num(f.valor), kmBusca: num(f.kmBusca), kmCorrida, kmVolta, tempoMin: num(f.tempo) };
  const pronto = oferta.valor > 0 && oferta.kmCorrida > 0 && oferta.tempoMin > 0;
  const a = analisarOferta(oferta, config);
  const e = ESTILO[a.veredito];
  const motivos = paradas >= 2 ? [...a.motivos, `${paradas} paradas: cada uma come tempo sem pagar mais.`] : a.motivos;

  const limpar = () => {
    setF(VAZIO);
    setVolta(false);
  };
  const decidir = (aceita: boolean) => {
    addOferta({ app, ...oferta, paradas, veredito: a.veredito, aceita });
    if (aceita) {
      const agora = new Date();
      addCorrida({ app, diaSemana: agora.getDay(), faixa: faixaDaHora(agora.getHours()), ...oferta });
      toast("Aceita e salva nas corridas ✅");
    } else {
      toast("Oferta recusada registrada");
    }
    limpar();
  };

  return (
    <div className="animate-fadein">
      <Titulo sub={`Verde ≥ ${brl(config.verde)}/km · Amarelo ≥ ${brl(config.amarelo)}/km · custo ${brl(custo.total)}/km`}>Copiloto PRO</Titulo>

      <Chips cols={4} opcoes={APPS.map((x) => ({ v: x, label: x }))} valor={app} onChange={setApp} />

      <Card className="space-y-3 mt-3">
        <Campo label="Valor da oferta" prefixo="R$" valor={f.valor} onChange={set("valor")} placeholder="0,00" />
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Km pra buscar (morto)" sufixo="km" valor={f.kmBusca} onChange={set("kmBusca")} placeholder="0" />
          <Campo label="Km da corrida" sufixo="km" valor={f.kmCorrida} onChange={set("kmCorrida")} placeholder="0" />
          <Campo label="Tempo total" sufixo="min" tipo="numeric" valor={f.tempo} onChange={set("tempo")} placeholder="0" />
          <Campo label="Paradas" tipo="numeric" valor={f.paradas} onChange={set("paradas")} placeholder="0" />
        </div>
        <SimNao label="Volta vazia?" valor={volta} onChange={setVolta} />
        {volta && <Campo label="Km da volta vazia" sufixo="km" valor={f.kmVolta} onChange={set("kmVolta")} placeholder={kmCorrida ? fmtNum(kmCorrida) : "igual à corrida"} dica="Em branco = mesma distância da corrida" />}
      </Card>

      {pronto ? (
        <div className="animate-fadein">
          {/* Cartão da oferta */}
          <div className={cx("mt-4 rounded-[20px] border-2 overflow-hidden", e.borda, e.bg)}>
            <div className={cx("px-4 py-2 text-black font-extrabold text-[16px] tabular-nums", FAIXA_BG[a.veredito])}>
              {app} · {brl(oferta.valor)} · {Math.round(oferta.tempoMin)} min · {fmtNum(a.kmTotal)} km
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div className={cx("text-[40px] font-black tracking-tight leading-none", e.cor)}>{a.veredito}</div>
                <span className="text-[30px] leading-none">{e.emoji}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3">
                <Num k="R$/km real" v={brl(a.rKm)} cor={a.rKm >= config.verde ? "text-verde" : a.rKm >= config.amarelo ? "text-amarelo" : "text-vermelho"} />
                <Num k="R$/h proj." v={brl(a.rHora)} cor={a.rHora >= config.minHora ? "text-verde" : "text-amarelo"} />
                <Num k="Km morto" v={`${Math.round(a.pctMorto)}%`} cor={a.pctMorto < 30 ? "text-verde" : "text-amarelo"} />
              </div>
              {paradas > 0 && <div className="mt-2 text-[13px] font-semibold text-amarelo">● {paradas} parada{paradas > 1 ? "s" : ""}</div>}
              <div className="mt-2 text-[14px] space-y-0.5">
                {motivos.map((m) => <p key={m}>{m}</p>)}
              </div>
            </div>
          </div>

          <Card className="mt-3">
            <Linha k="Km total (busca + corrida + volta)" v={fmtKm(a.kmTotal)} />
            <Linha k={`Custo (${fmtNum(a.kmTotal)} km × ${brl(custo.total)})`} v={`− ${brl(a.custo)}`} />
            <Linha k="Lucro real" v={<span className={a.lucro < 0 ? "text-vermelho" : "text-verde"}>{brl(a.lucro)}</span>} forte />
          </Card>

          <div className="grid grid-cols-2 gap-2 mt-3">
            <Botao variante="fantasma" onClick={() => decidir(false)}>
              <X size={18} className="text-vermelho" /> Recusei
            </Botao>
            <Botao onClick={() => decidir(true)}>
              <Check size={18} strokeWidth={3} /> Aceitei · salvar
            </Botao>
          </div>
        </div>
      ) : (
        <p className="text-center text-muted text-sm mt-6">Preencha valor, km da corrida e tempo para o Copiloto decidir.</p>
      )}

      <Secao acao={ofertas.length > 0 && <span className="text-[12px] text-muted">{ofertas.filter((o) => o.aceita).length} aceitas · {ofertas.filter((o) => !o.aceita).length} recusadas</span>}>
        Últimas ofertas
      </Secao>
      {ofertas.length === 0 ? (
        <Card className="text-center text-muted text-sm">As ofertas que você analisar aparecem aqui.</Card>
      ) : (
        <div className="space-y-2">
          {ofertas.slice(0, 15).map((o) => {
            const km = o.kmBusca + o.kmCorrida + o.kmVolta;
            const rKm = km > 0 ? o.valor / km : 0;
            return (
              <div key={o.id} className="rounded-[20px] bg-card border border-line p-3 flex items-center gap-3">
                <span className={cx("w-1.5 self-stretch rounded-full", FAIXA_BG[o.veredito])} />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-[14px] tabular-nums truncate">
                    {o.app} · {brl(o.valor)} · {Math.round(o.tempoMin)} min · {fmtNum(km)} km
                  </div>
                  <div className="text-[12px] text-muted">
                    {new Date(o.criadoEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} · {brl(rKm)}/km{o.paradas > 0 && ` · ${o.paradas} parada${o.paradas > 1 ? "s" : ""}`}
                  </div>
                </div>
                <span className={cx("text-[11px] font-bold rounded-lg px-2 py-1", o.aceita ? "bg-verde/15 text-verde" : "bg-vermelho/15 text-vermelho")}>
                  {o.aceita ? "Aceita" : "Recusada"}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Num({ k, v, cor }: { k: string; v: string; cor: string }) {
  return (
    <div>
      <div className="text-[11px] text-muted">{k}</div>
      <div className={cx("text-[18px] font-extrabold tabular-nums", cor)}>{v}</div>
    </div>
  );
}
