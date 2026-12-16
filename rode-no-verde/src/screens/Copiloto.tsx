import { useState } from "react";
import { Save } from "lucide-react";
import { analisarOferta, APPS, brl, faixaDaHora, fmtKm, fmtNum, num, type App } from "../lib/calc";
import { useStore } from "../lib/store";
import { Botao, Campo, Card, Chips, cx, Linha, SimNao, Titulo, toast } from "../components/ui";

const VAZIO = { valor: "", kmBusca: "", kmCorrida: "", tempo: "", kmVolta: "" };

export function Copiloto() {
  const { config, custo, addCorrida } = useStore();
  const [f, setF] = useState(VAZIO);
  const [volta, setVolta] = useState(false);
  const [app, setApp] = useState<App>("Uber");
  const set = (k: keyof typeof VAZIO) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  const kmCorrida = num(f.kmCorrida);
  const kmVolta = volta ? (f.kmVolta === "" ? kmCorrida : num(f.kmVolta)) : 0;
  const oferta = { valor: num(f.valor), kmBusca: num(f.kmBusca), kmCorrida, kmVolta, tempoMin: num(f.tempo) };
  const pronto = oferta.valor > 0 && oferta.kmCorrida > 0 && oferta.tempoMin > 0;
  const a = analisarOferta(oferta, config);

  const estilo = {
    ACEITA: { cor: "text-verde", bg: "bg-verde/10 border-verde/50", emoji: "🟢" },
    PENSA: { cor: "text-amarelo", bg: "bg-amarelo/10 border-amarelo/50", emoji: "🟡" },
    REJEITA: { cor: "text-vermelho", bg: "bg-vermelho/10 border-vermelho/50", emoji: "🔴" },
  }[a.veredito];

  const salvar = () => {
    const agora = new Date();
    addCorrida({ app, diaSemana: agora.getDay(), faixa: faixaDaHora(agora.getHours()), ...oferta });
    toast("Corrida salva ✅");
    setF(VAZIO);
    setVolta(false);
  };

  return (
    <div className="animate-fadein">
      <Titulo sub={`Verde ≥ ${brl(config.verde)}/km · Amarelo ≥ ${brl(config.amarelo)}/km · custo ${brl(custo.total)}/km`}>Copiloto PRO</Titulo>

      <Card className="space-y-3">
        <Campo label="Valor da oferta" prefixo="R$" valor={f.valor} onChange={set("valor")} placeholder="0,00" />
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Km pra buscar (morto)" sufixo="km" valor={f.kmBusca} onChange={set("kmBusca")} placeholder="0" />
          <Campo label="Km da corrida" sufixo="km" valor={f.kmCorrida} onChange={set("kmCorrida")} placeholder="0" />
        </div>
        <div className="grid grid-cols-2 gap-3 items-start">
          <Campo label="Tempo total" sufixo="min" tipo="numeric" valor={f.tempo} onChange={set("tempo")} placeholder="0" />
          <SimNao label="Volta vazia?" valor={volta} onChange={setVolta} />
        </div>
        {volta && <Campo label="Km da volta vazia" sufixo="km" valor={f.kmVolta} onChange={set("kmVolta")} placeholder={kmCorrida ? fmtNum(kmCorrida) : "igual à corrida"} dica="Em branco = mesma distância da corrida" />}
      </Card>

      {pronto ? (
        <div className="animate-fadein">
          <div className={cx("mt-4 rounded-[20px] border p-5 text-center", estilo.bg)}>
            <div className={cx("text-[44px] font-black tracking-tight leading-none", estilo.cor)}>
              {estilo.emoji} {a.veredito}
            </div>
            <div className="mt-2 text-[14px] space-y-0.5">
              {a.motivos.map((m) => <p key={m}>{m}</p>)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3">
            <Big k="R$/km real" v={brl(a.rKm)} cor={a.rKm >= config.verde ? "text-verde" : a.rKm >= config.amarelo ? "text-amarelo" : "text-vermelho"} />
            <Big k="R$/hora" v={brl(a.rHora)} cor={a.rHora >= config.minHora ? "text-verde" : "text-amarelo"} />
            <Big k="Km morto" v={`${Math.round(a.pctMorto)}%`} cor={a.pctMorto < 30 ? "text-verde" : "text-amarelo"} />
          </div>

          <Card className="mt-3">
            <Linha k="Km total (busca + corrida + volta)" v={fmtKm(a.kmTotal)} />
            <Linha k={`Custo (${fmtNum(a.kmTotal)} km × ${brl(custo.total)})`} v={`− ${brl(a.custo)}`} />
            <Linha k="Lucro real" v={<span className={a.lucro < 0 ? "text-vermelho" : "text-verde"}>{brl(a.lucro)}</span>} forte />
          </Card>

          <div className="mt-3">
            <div className="text-[12px] text-muted mb-1">App da corrida</div>
            <Chips cols={4} opcoes={APPS.map((x) => ({ v: x, label: x }))} valor={app} onChange={setApp} />
          </div>
          <Botao className="mt-3" onClick={salvar}>
            <Save size={18} /> Salvar corrida
          </Botao>
        </div>
      ) : (
        <p className="text-center text-muted text-sm mt-6">Preencha valor, km da corrida e tempo para o Copiloto decidir.</p>
      )}
    </div>
  );
}

function Big({ k, v, cor }: { k: string; v: string; cor: string }) {
  return (
    <div className="rounded-[20px] bg-card border border-line p-3 text-center">
      <div className="text-[11px] text-muted">{k}</div>
      <div className={cx("text-[18px] font-extrabold mt-1 tabular-nums", cor)}>{v}</div>
    </div>
  );
}
