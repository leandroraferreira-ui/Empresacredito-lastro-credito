import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  APPS, brl, CATEGORIAS_DESPESA, DIAS_CURTOS, hojeIso, faixaDaHora, FAIXAS, fmtKm, fmtNum, kmTotalCorrida, lucroCorrida, num,
  type App, type CategoriaDespesa, type Corrida, type Faixa,
} from "../lib/calc";
import { useStore } from "../lib/store";
import { Botao, Campo, Card, Chips, cx, Secao, Titulo, toast } from "../components/ui";

const VAZIO = { valor: "", kmBusca: "", kmCorrida: "", tempo: "" };
const COR_APP: Record<App, string> = { Uber: "bg-white text-black", "99": "bg-amarelo text-black", inDrive: "bg-[#C1F11D] text-black", Particular: "bg-verde text-black" };

export function Lancar() {
  const [modo, setModo] = useState<"corrida" | "despesa">("corrida");
  return (
    <div className="animate-fadein">
      <Titulo sub="Registre corridas e gastos para o app calcular seu lucro líquido">Lançar</Titulo>
      <Chips cols={2} valor={modo} onChange={setModo} opcoes={[{ v: "corrida", label: "🚗 Corrida" }, { v: "despesa", label: "🧾 Despesa" }]} />
      <div className="mt-3">{modo === "corrida" ? <LancarCorrida /> : <LancarDespesa />}</div>
    </div>
  );
}

function LancarDespesa() {
  const { despesas, addDespesa, delDespesa } = useStore();
  const [cat, setCat] = useState<CategoriaDespesa>("Alimentação");
  const [valor, setValor] = useState("");
  const hoje = hojeIso();
  const doDia = despesas.filter((d) => d.data === hoje);
  const total = doDia.reduce((s, d) => s + d.valor, 0);
  const salvar = () => {
    addDespesa({ categoria: cat, valor: num(valor) });
    setValor("");
    toast("Despesa lançada ✅");
  };
  return (
    <>
      <Card className="space-y-4">
        <div>
          <div className="text-[12px] text-muted mb-1">Categoria</div>
          <Chips cols={3} opcoes={CATEGORIAS_DESPESA.map((c) => ({ v: c, label: c }))} valor={cat} onChange={setCat} />
        </div>
        <Campo label="Valor" prefixo="R$" valor={valor} onChange={setValor} placeholder="0,00" />
        <p className="text-[12px] text-muted">Combustível, parcela, seguro e manutenção já entram no custo por km. Aqui vão os gastos avulsos do dia.</p>
        <Botao onClick={salvar} disabled={num(valor) <= 0}>
          <Plus size={20} strokeWidth={3} /> Lançar despesa
        </Botao>
      </Card>

      <Secao acao={<span className="text-[13px] font-bold text-vermelho tabular-nums">{brl(total)}</span>}>Despesas de hoje</Secao>
      {doDia.length === 0 ? (
        <Card className="text-center text-muted text-sm">Nenhuma despesa hoje.</Card>
      ) : (
        <div className="space-y-2">
          {doDia.map((d) => (
            <Card key={d.id} className="!p-3 flex items-center gap-3">
              <div className="flex-1">
                <div className="font-bold text-[15px]">{d.categoria}</div>
                <div className="text-[12px] text-muted">{new Date(d.criadoEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</div>
              </div>
              <div className="font-bold text-vermelho tabular-nums">{brl(d.valor)}</div>
              <button aria-label="Excluir despesa" onClick={() => delDespesa(d.id)} className="p-2 text-muted active:text-vermelho">
                <Trash2 size={16} />
              </button>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

function LancarCorrida() {
  const { config, custo, corridas, addCorrida } = useStore();
  const agora = new Date();
  const [app, setApp] = useState<App>("Uber");
  const [dia, setDia] = useState(agora.getDay());
  const [faixa, setFaixa] = useState<Faixa>(faixaDaHora(agora.getHours()));
  const [f, setF] = useState(VAZIO);
  const [editando, setEditando] = useState<string | null>(null);
  const set = (k: keyof typeof VAZIO) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  const valido = num(f.valor) > 0 && num(f.kmCorrida) > 0;

  const salvar = () => {
    addCorrida({ app, diaSemana: dia, faixa, valor: num(f.valor), kmBusca: num(f.kmBusca), kmCorrida: num(f.kmCorrida), kmVolta: 0, tempoMin: num(f.tempo) });
    setF(VAZIO);
    toast("Corrida lançada ✅");
  };

  return (
    <>
      <Card className="space-y-4">
        <div>
          <div className="text-[12px] text-muted mb-1">App</div>
          <Chips cols={4} opcoes={APPS.map((x) => ({ v: x, label: x }))} valor={app} onChange={setApp} />
        </div>
        <div>
          <div className="text-[12px] text-muted mb-1">Dia da semana</div>
          <Chips cols={7} opcoes={[1, 2, 3, 4, 5, 6, 0].map((d) => ({ v: d, label: DIAS_CURTOS[d] }))} valor={dia} onChange={setDia} />
        </div>
        <div>
          <div className="text-[12px] text-muted mb-1">Horário</div>
          <div className="grid grid-cols-3 gap-2">
            {FAIXAS.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => setFaixa(x.id)}
                className={cx("rounded-xl border px-2 py-2 text-left active:scale-95 transition-all", faixa === x.id ? "bg-verde text-black border-verde" : "bg-card2 border-line")}
              >
                <div className="text-[12px] font-bold leading-tight">{x.nome}</div>
                <div className={cx("text-[11px]", faixa === x.id ? "text-black/70" : "text-muted")}>{x.horas}</div>
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Valor" prefixo="R$" valor={f.valor} onChange={set("valor")} placeholder="0,00" />
          <Campo label="Tempo" sufixo="min" tipo="numeric" valor={f.tempo} onChange={set("tempo")} placeholder="0" />
          <Campo label="Km pra buscar" sufixo="km" valor={f.kmBusca} onChange={set("kmBusca")} placeholder="0" />
          <Campo label="Km da corrida" sufixo="km" valor={f.kmCorrida} onChange={set("kmCorrida")} placeholder="0" />
        </div>
        <Botao onClick={salvar} disabled={!valido}>
          <Plus size={20} strokeWidth={3} /> Lançar corrida
        </Botao>
      </Card>

      <Secao acao={<span className="text-[12px] text-muted">toque para editar</span>}>Corridas ({corridas.length})</Secao>
      {corridas.length === 0 ? (
        <Card className="text-center text-muted text-sm">Nenhuma corrida lançada ainda.</Card>
      ) : (
        <div className="space-y-2">
          {corridas.slice(0, 100).map((c) =>
            editando === c.id ? (
              <EditarCorrida key={c.id} corrida={c} fechar={() => setEditando(null)} />
            ) : (
              <ItemCorrida key={c.id} c={c} custoKm={custo.total} verde={config.verde} amarelo={config.amarelo} onClick={() => setEditando(c.id)} />
            ),
          )}
          {corridas.length > 100 && <p className="text-center text-[12px] text-muted">Mostrando as 100 mais recentes.</p>}
        </div>
      )}
    </>
  );
}

function ItemCorrida({ c, custoKm, verde, amarelo, onClick }: { c: Corrida; custoKm: number; verde: number; amarelo: number; onClick: () => void }) {
  const km = kmTotalCorrida(c);
  const lucro = lucroCorrida(c, custoKm);
  const rKm = km > 0 ? c.valor / km : 0;
  const faixa = FAIXAS.find((x) => x.id === c.faixa);
  const cor = rKm >= verde ? "bg-verde" : rKm >= amarelo ? "bg-amarelo" : "bg-vermelho";
  return (
    <button onClick={onClick} className="w-full text-left rounded-[20px] bg-card border border-line p-3 flex items-center gap-3 active:scale-[.98] transition-transform">
      <span className={cx("w-1.5 self-stretch rounded-full", cor)} />
      <span className={cx("text-[11px] font-bold rounded-lg px-2 py-1 shrink-0", COR_APP[c.app])}>{c.app}</span>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-[15px] tabular-nums">{brl(c.valor)}</div>
        <div className="text-[12px] text-muted truncate">
          {DIAS_CURTOS[c.diaSemana]} {c.data.slice(8, 10)}/{c.data.slice(5, 7)} · {faixa?.nome} · {fmtKm(km)} · {brl(rKm)}/km
        </div>
      </div>
      <div className={cx("text-[14px] font-bold tabular-nums", lucro < 0 ? "text-vermelho" : "text-verde")}>{brl(lucro)}</div>
    </button>
  );
}

function EditarCorrida({ corrida, fechar }: { corrida: Corrida; fechar: () => void }) {
  const { updCorrida, delCorrida } = useStore();
  const [v, setV] = useState({
    valor: fmtNum(corrida.valor, 2),
    kmBusca: fmtNum(corrida.kmBusca),
    kmCorrida: fmtNum(corrida.kmCorrida),
  });
  const salvar = () => {
    updCorrida(corrida.id, { valor: num(v.valor), kmBusca: num(v.kmBusca), kmCorrida: num(v.kmCorrida) });
    toast("Corrida atualizada ✅");
    fechar();
  };
  return (
    <Card className="!border-verde/50 space-y-3 animate-fadein">
      <div className="flex items-center justify-between">
        <div className="font-bold">Editar corrida · {corrida.app}</div>
        <button aria-label="Excluir corrida" onClick={() => { delCorrida(corrida.id); toast("Corrida excluída"); }} className="p-2 -m-2 text-vermelho">
          <Trash2 size={18} />
        </button>
      </div>
      <Campo label="Valor" prefixo="R$" valor={v.valor} onChange={(x) => setV({ ...v, valor: x })} />
      <div className="grid grid-cols-2 gap-3">
        <Campo label="Km pra buscar" sufixo="km" valor={v.kmBusca} onChange={(x) => setV({ ...v, kmBusca: x })} />
        <Campo label="Km da corrida" sufixo="km" valor={v.kmCorrida} onChange={(x) => setV({ ...v, kmCorrida: x })} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Botao variante="fantasma" onClick={fechar} className="!h-12">Cancelar</Botao>
        <Botao onClick={salvar} className="!h-12">Salvar</Botao>
      </div>
    </Card>
  );
}
