import { useState } from "react";
import { Copy, MessageCircle } from "lucide-react";
import { brl, brl0, fmtKm, num, precoParticular } from "../lib/calc";
import { useStore } from "../lib/store";
import { Botao, BotaoWhatsApp, Campo, Card, copiar, Linha, SimNao, Titulo, toast } from "../components/ui";

export function Particular() {
  const { config, custo } = useStore();
  const [kmIda, setKmIda] = useState("");
  const [volta, setVolta] = useState(true);
  const [pedagio, setPedagio] = useState("");
  const [lucroKm, setLucroKm] = useState("1,20");

  const p = precoParticular({ kmIda: num(kmIda), voltaVazia: volta, pedagio: num(pedagio), lucroKm: num(lucroKm) }, config);
  const texto = `Olá! Orçamento particular - ${config.carroCurto}: ${Math.round(num(kmIda) * 10) / 10} km - Valor: ${brl0(p.preco)} - Fechamos?`;

  const copiarOrc = async () => {
    await copiar(texto);
    toast("Orçamento copiado ✅");
  };

  return (
    <div className="animate-fadein">
      <Titulo sub="Preço justo pra corrida por fora, sem taxa de app">Corrida Particular</Titulo>

      <Card className="space-y-3">
        <Campo label="Km de ida" sufixo="km" valor={kmIda} onChange={setKmIda} placeholder="0" />
        <SimNao label="Volta vazia?" valor={volta} onChange={setVolta} />
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Pedágio (total)" prefixo="R$" valor={pedagio} onChange={setPedagio} placeholder="0,00" />
          <Campo label="Lucro desejado" prefixo="R$" sufixo="/km" valor={lucroKm} onChange={setLucroKm} />
        </div>
      </Card>

      <Card className="mt-4 text-center !p-6 relative overflow-hidden">
        <div className="absolute -left-12 -bottom-12 w-40 h-40 rounded-full bg-verde/15 blur-2xl" />
        <div className="relative">
          <div className="text-[13px] text-muted">Preço justo</div>
          <div className="text-[56px] font-black tracking-tighter text-verde leading-none mt-1 tabular-nums">{brl0(p.preco)}</div>
          <div className="text-[12px] text-muted mt-2">arredondado pra cima de 5 em 5</div>
        </div>
      </Card>

      <Card className="mt-3">
        <Linha k={`Km total${volta ? " (ida + volta)" : ""}`} v={fmtKm(p.km)} />
        <Linha k={`Custo (${brl(custo.total)}/km)`} v={brl(p.km * custo.total)} />
        {num(pedagio) > 0 && <Linha k="Pedágio" v={brl(num(pedagio))} />}
        <Linha k={`Seu lucro (${brl(num(lucroKm))}/km)`} v={brl(p.lucro)} />
        <Linha k="Total calculado" v={brl(p.bruto)} forte />
      </Card>

      <Card className="mt-3 !bg-[#0B2A17] !border-verde/30">
        <div className="text-[11px] text-verde font-semibold mb-1">Mensagem</div>
        <p className="text-[15px]">{texto}</p>
      </Card>

      <div className="grid grid-cols-2 gap-2 mt-3">
        <Botao variante="fantasma" onClick={copiarOrc} disabled={p.preco === 0}>
          <Copy size={18} /> Copiar
        </Botao>
        <BotaoWhatsApp texto={texto} desativado={p.preco === 0}>
          <MessageCircle size={18} /> WhatsApp
        </BotaoWhatsApp>
      </div>
    </div>
  );
}
