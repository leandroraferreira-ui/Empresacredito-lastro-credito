import { useState } from "react";
import { Fuel, Trash2 } from "lucide-react";
import { brl, fmtKm, fmtNum, num } from "../lib/calc";
import { useStore } from "../lib/store";
import { Botao, Campo, Card, Secao, Stat, Titulo, toast } from "../components/ui";

const VAZIO = { litros: "", valor: "", km: "", preco: "" };

export function Abastecer() {
  const { config, custo, abastecimentos, addAbastecimento, delAbastecimento } = useStore();
  const [f, setF] = useState(VAZIO);
  const set = (k: keyof typeof VAZIO) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  const litros = num(f.litros);
  const valor = num(f.valor);
  const km = num(f.km);
  // Preço/litro: o digitado, ou calculado a partir de valor ÷ litros.
  const preco = f.preco !== "" ? num(f.preco) : litros > 0 ? valor / litros : 0;
  const consumoReal = litros > 0 && km > 0 ? km / litros : 0;

  const salvar = () => {
    addAbastecimento({ litros, valor: valor || litros * preco, km, precoLitro: Math.round(preco * 100) / 100 });
    setF(VAZIO);
    toast("Salvo! Consumo e custo/km atualizados ✅");
  };

  return (
    <div className="animate-fadein">
      <Titulo sub="Cada abastecimento atualiza seu consumo médio e o custo por km">Abastecer</Titulo>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Consumo médio" valor={`${fmtNum(config.consumo)}`} sub="km/l" cor="text-verde" />
        <Stat label="Preço/litro" valor={brl(config.precoLitro)} sub="último" />
        <Stat label="Combustível/km" valor={brl(custo.combustivel)} sub={`total ${brl(custo.total)}`} />
      </div>

      <Card className="space-y-3 mt-3">
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Litros" sufixo="L" valor={f.litros} onChange={set("litros")} placeholder="0" />
          <Campo label="Valor total" prefixo="R$" valor={f.valor} onChange={set("valor")} placeholder="0,00" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Km desde o último" sufixo="km" valor={f.km} onChange={set("km")} placeholder="0" />
          <Campo label="Preço/litro" prefixo="R$" valor={f.preco} onChange={set("preco")} placeholder={preco ? fmtNum(preco, 2) : "4,00"} dica={f.preco === "" && preco ? "calculado" : undefined} />
        </div>
        {consumoReal > 0 && (
          <div className="rounded-2xl bg-card2 px-4 py-3 flex justify-between items-center animate-fadein">
            <span className="text-muted text-sm">Consumo real deste tanque</span>
            <span className={`font-extrabold text-[18px] ${consumoReal >= config.consumo ? "text-verde" : "text-amarelo"}`}>{fmtNum(consumoReal)} km/l</span>
          </div>
        )}
        <Botao onClick={salvar} disabled={litros <= 0 || preco <= 0}>
          <Fuel size={18} /> Salvar abastecimento
        </Botao>
      </Card>

      <Secao>Histórico</Secao>
      {abastecimentos.length === 0 ? (
        <Card className="text-center text-muted text-sm">Nenhum abastecimento ainda.</Card>
      ) : (
        <div className="space-y-2">
          {abastecimentos.map((a) => (
            <Card key={a.id} className="!p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-verde/15 grid place-items-center shrink-0">
                <Fuel size={18} className="text-verde" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-[15px]">{brl(a.valor)} · {fmtNum(a.litros)} L</div>
                <div className="text-[12px] text-muted">
                  {new Date(a.data + "T12:00").toLocaleDateString("pt-BR")} · {brl(a.precoLitro)}/L
                  {a.km > 0 && ` · ${fmtKm(a.km)} · ${fmtNum(a.km / a.litros)} km/l`}
                </div>
              </div>
              <button aria-label="Excluir" onClick={() => delAbastecimento(a.id)} className="p-2 text-muted active:text-vermelho">
                <Trash2 size={16} />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
