import { useState, type ReactNode } from "react";
import { Save } from "lucide-react";
import { brl, CONFIG_PADRAO, custoKm, DIAS, metaDia, num, type Config as Cfg } from "../lib/calc";
import { useStore } from "../lib/store";
import { Botao, Campo, Card, Chips, Linha, Secao, Titulo, toast } from "../components/ui";

type Txt = Record<keyof Cfg, string>;
const TEXTO: (keyof Cfg)[] = ["nome", "carro", "carroCurto"];
const paraTexto = (c: Cfg) =>
  Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === "number" ? String(v).replace(".", ",") : v])) as Txt;
const paraConfig = (t: Txt) =>
  Object.fromEntries(Object.entries(t).map(([k, v]) => [k, TEXTO.includes(k as keyof Cfg) ? v : num(v)])) as unknown as Cfg;

export function Config() {
  const { config, setConfig, carregarExemplo, zerarTudo } = useStore();
  const [t, setT] = useState<Txt>(() => paraTexto(config));
  const [confirmaZerar, setConfirmaZerar] = useState(false);
  const set = (k: keyof Cfg) => (v: string) => setT((x) => ({ ...x, [k]: v }));

  const previa = paraConfig(t);
  const c = custoKm(previa);
  const mudou = JSON.stringify(previa) !== JSON.stringify(config);

  const salvar = () => {
    const nova = { ...previa, diaParcela: clampDia(previa.diaParcela), diaSeguro: clampDia(previa.diaSeguro) };
    setConfig(nova);
    setT(paraTexto(nova));
    toast("Salvo! Custo real recalculado ✅");
  };

  return (
    <div className="animate-fadein pb-20">
      <Titulo sub="Tudo editável. Ao salvar, o app inteiro recalcula.">Configurações</Titulo>

      {/* Custo detalhado */}
      <Card className="!p-5">
        <div className="text-[13px] text-muted">Seu custo real</div>
        <div className="text-[44px] font-black text-verde tracking-tight leading-none mt-1 tabular-nums">{brl(c.total)}<span className="text-[18px] text-muted font-bold">/km</span></div>
        <div className="mt-4 flex h-3 rounded-full overflow-hidden gap-[2px]">
          <div className="bg-verde" style={{ flex: c.combustivel }} />
          <div className="bg-verde/55" style={{ flex: c.fixo }} />
          <div className="bg-verde/25" style={{ flex: c.manutencao }} />
        </div>
        <div className="mt-3">
          <Linha k={<Leg cls="bg-verde">Combustível ({brl(previa.precoLitro)} ÷ {String(previa.consumo).replace(".", ",")} km/l)</Leg>} v={brl(c.combustivel)} />
          <Linha k={<Leg cls="bg-verde/55">Fixo (parcela + seguro + outros ÷ km/mês)</Leg>} v={brl(c.fixo)} />
          <Linha k={<Leg cls="bg-verde/25">Manutenção</Leg>} v={brl(c.manutencao)} />
          <div className="border-t border-line mt-1" />
          <Linha k="Total" v={brl(c.total)} forte />
          <Linha k={`Meta diária (${previa.diasTrabalho} dias)`} v={brl(metaDia(previa))} />
        </div>
      </Card>

      <Secao>Você e o carro</Secao>
      <Card className="space-y-3">
        <Campo label="Seu nome" tipo="text" valor={t.nome} onChange={set("nome")} />
        <Campo label="Carro" tipo="text" valor={t.carro} onChange={set("carro")} />
        <Campo label="Nome curto (orçamentos e abertura)" tipo="text" valor={t.carroCurto} onChange={set("carroCurto")} />
      </Card>

      <Secao>Combustível</Secao>
      <Card className="grid grid-cols-2 gap-3">
        <Campo label="Preço do litro" prefixo="R$" valor={t.precoLitro} onChange={set("precoLitro")} />
        <Campo label="Consumo" sufixo="km/l" valor={t.consumo} onChange={set("consumo")} />
      </Card>

      <Secao>Custos fixos (por mês)</Secao>
      <Card className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Parcela do carro" prefixo="R$" valor={t.parcela} onChange={set("parcela")} />
          <Campo label="Seguro" prefixo="R$" valor={t.seguro} onChange={set("seguro")} />
          <Campo label="Outros fixos" prefixo="R$" valor={t.outrosFixos} onChange={set("outrosFixos")} dica="IPVA, celular, internet…" />
          <Campo label="Km por mês" sufixo="km" tipo="numeric" valor={t.kmMes} onChange={set("kmMes")} />
        </div>
        <Campo label="Manutenção por km" prefixo="R$" sufixo="/km" valor={t.manutKm} onChange={set("manutKm")} />
      </Card>

      <Secao>Regra do Copiloto</Secao>
      <Card className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Campo label="🟢 Verde a partir de" prefixo="R$" sufixo="/km" valor={t.verde} onChange={set("verde")} />
          <Campo label="🟡 Amarelo a partir de" prefixo="R$" sufixo="/km" valor={t.amarelo} onChange={set("amarelo")} />
        </div>
        <Campo label="R$/hora mínimo para ACEITA" prefixo="R$" sufixo="/h" valor={t.minHora} onChange={set("minHora")} />
        <p className="text-[12px] text-muted">🔴 Abaixo de {brl(previa.amarelo)}/km o Copiloto manda rejeitar.</p>
      </Card>

      <Secao>Meta</Secao>
      <Card className="grid grid-cols-2 gap-3">
        <Campo label="Meta de lucro/mês" prefixo="R$" valor={t.meta} onChange={set("meta")} />
        <Campo label="Dias de trabalho" sufixo="dias" tipo="numeric" valor={t.diasTrabalho} onChange={set("diasTrabalho")} />
      </Card>

      <Secao>Vencimentos e folga</Secao>
      <Card className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Dia da parcela" tipo="numeric" valor={t.diaParcela} onChange={set("diaParcela")} />
          <Campo label="Dia do seguro" tipo="numeric" valor={t.diaSeguro} onChange={set("diaSeguro")} />
        </div>
        <div>
          <div className="text-[12px] text-muted mb-1">Dia da folga</div>
          <Chips cols={7} opcoes={[1, 2, 3, 4, 5, 6, 0].map((d) => ({ v: String(d), label: DIAS[d].slice(0, 3) }))} valor={t.diaFolga} onChange={set("diaFolga")} />
        </div>
      </Card>

      <Secao>Dados</Secao>
      <div className="grid grid-cols-2 gap-2">
        <Botao variante="fantasma" className="!h-12 text-sm" onClick={() => { carregarExemplo(); toast("Exemplo carregado"); }}>Carregar exemplo</Botao>
        <Botao
          variante="fantasma"
          className="!h-12 text-sm !text-vermelho"
          onClick={() => {
            if (!confirmaZerar) {
              setConfirmaZerar(true);
              window.setTimeout(() => setConfirmaZerar(false), 4000);
              return;
            }
            zerarTudo();
            setT(paraTexto(CONFIG_PADRAO));
            setConfirmaZerar(false);
            toast("Tudo zerado");
          }}
        >
          {confirmaZerar ? "Toque de novo p/ apagar" : "Zerar tudo"}
        </Botao>
      </div>

      {/* Salvar fixo acima da navegação */}
      <div className="fixed left-0 right-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 px-4 pointer-events-none">
        <div className="max-w-[430px] mx-auto pointer-events-auto">
          <Botao onClick={salvar} disabled={!mudou} className={mudou ? "" : "!opacity-0 pointer-events-none"}>
            <Save size={18} /> Salvar e recalcular
          </Botao>
        </div>
      </div>
    </div>
  );
}

const clampDia = (d: number) => Math.min(31, Math.max(1, Math.round(d) || 1));

function Leg({ cls, children }: { cls: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${cls}`} />
      <span className="text-[13px]">{children}</span>
    </span>
  );
}
