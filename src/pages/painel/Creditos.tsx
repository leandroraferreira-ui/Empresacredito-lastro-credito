import { useEffect, useState } from "react";
import { Check, Copy, Gift, Loader2, QrCode } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { MovimentoCarteira } from "@/integrations/supabase/types";
import { PACOTES_RECARGA } from "@/lib/catalogo";
import { centavosParaReais, formatarDataHora } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Pedido { pedido_id: string; pix_copia_e_cola?: string; qr_code_base64?: string; mensagem?: string }

export default function Creditos() {
  const { saldoCentavos, empresa, recarregar } = useAuth();
  const [escolhido, setEscolhido] = useState(PACOTES_RECARGA[1].valorCentavos);
  const [gerando, setGerando] = useState(false);
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [movs, setMovs] = useState<MovimentoCarteira[]>([]);

  useEffect(() => {
    if (!empresa) return;
    supabase.from("wallet_transactions").select("id, amount_cents, kind, description, created_at")
      .order("created_at", { ascending: false }).limit(30)
      .then(({ data }) => setMovs((data as MovimentoCarteira[]) ?? []));
  }, [empresa, saldoCentavos]);

  // Enquanto houver Pix pendente, atualiza o saldo a cada 5 s (o webhook credita no servidor).
  useEffect(() => {
    if (!pedido?.pix_copia_e_cola) return;
    const t = setInterval(() => void recarregar(), 5000);
    return () => clearInterval(t);
  }, [pedido, recarregar]);

  async function gerarPix() {
    setGerando(true);
    const { data, error } = await supabase.functions.invoke("criar-pedido", { body: { valor_centavos: escolhido } });
    setGerando(false);
    if (error || !data) return toast.error("Não foi possível gerar o Pix. Tente novamente.");
    setPedido(data as Pedido);
  }

  async function copiar() {
    if (!pedido?.pix_copia_e_cola) return;
    await navigator.clipboard.writeText(pedido.pix_copia_e_cola);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Créditos</h1>
        <p className="text-sm text-muted-foreground">Saldo atual: <strong className="text-foreground">{centavosParaReais(saldoCentavos)}</strong></p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Adicionar créditos via Pix</CardTitle>
            <CardDescription>O saldo é liberado automaticamente após a confirmação do pagamento.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Valor da recarga">
              {PACOTES_RECARGA.map((p) => (
                <button key={p.valorCentavos} type="button" role="radio" aria-checked={escolhido === p.valorCentavos}
                  onClick={() => { setEscolhido(p.valorCentavos); setPedido(null); }}
                  className={cn("rounded-lg border p-4 text-left transition-colors",
                    escolhido === p.valorCentavos ? "border-primary bg-secondary ring-1 ring-primary" : "hover:bg-muted")}>
                  <span className="block text-xl font-bold">{centavosParaReais(p.valorCentavos)}</span>
                  {p.bonusCentavos > 0 ? (
                    <span className="flex items-center gap-1 text-xs text-success"><Gift className="h-3 w-3" /> +{centavosParaReais(p.bonusCentavos)} de bônus</span>
                  ) : <span className="text-xs text-muted-foreground">Recarga mínima</span>}
                </button>
              ))}
            </div>
            <Button className="w-full" size="lg" onClick={gerarPix} disabled={gerando}>
              {gerando ? <Loader2 className="animate-spin" /> : <QrCode />} Gerar Pix de {centavosParaReais(escolhido)}
            </Button>

            {pedido && (
              <div className="space-y-3 rounded-lg border bg-muted/40 p-4 text-center" aria-live="polite">
                {pedido.qr_code_base64 && (
                  <img src={`data:image/png;base64,${pedido.qr_code_base64}`} alt="QR Code Pix" className="mx-auto h-48 w-48 rounded bg-white p-2" />
                )}
                {pedido.pix_copia_e_cola ? (
                  <>
                    <p className="break-all rounded bg-background p-2 font-mono text-xs">{pedido.pix_copia_e_cola}</p>
                    <Button variant="outline" size="sm" onClick={copiar}>{copiado ? <Check /> : <Copy />} {copiado ? "Copiado" : "Copiar código Pix"}</Button>
                    <p className="text-xs text-muted-foreground">Aguardando pagamento… esta página atualiza sozinha.</p>
                  </>
                ) : (
                  <p className="text-sm">{pedido.mensagem}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Movimentações</CardTitle></CardHeader>
          <CardContent>
            {movs.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Nenhuma movimentação.</p>
            ) : (
              <ul className="divide-y text-sm">
                {movs.map((m) => (
                  <li key={m.id} className="flex justify-between gap-4 py-2.5">
                    <span>
                      <span className="block">{m.description}</span>
                      <span className="text-xs text-muted-foreground">{formatarDataHora(m.created_at)}</span>
                    </span>
                    <span className={cn("whitespace-nowrap font-medium", m.amount_cents < 0 ? "text-foreground" : "text-success")}>
                      {m.amount_cents > 0 ? "+" : ""}{centavosParaReais(m.amount_cents)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
