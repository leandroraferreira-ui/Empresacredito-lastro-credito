import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Relatorio, type ResultadoConsulta } from "@/components/Relatorio";
import { supabase } from "@/integrations/supabase/client";
import type { Consulta } from "@/integrations/supabase/types";
import { nomeProduto, rotuloFinalidade } from "@/lib/catalogo";
import { centavosParaReais, formatarDataHora } from "@/lib/format";

export default function ConsultaDetalhe() {
  const { id } = useParams();
  const [c, setC] = useState<Consulta | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return setCarregando(false);
    supabase.from("consultations").select("*").eq("id", id).maybeSingle().then(({ data }) => {
      setC(data as Consulta | null);
      setCarregando(false);
    });
  }, [id]);

  if (carregando) return <Loader2 className="mx-auto mt-20 h-6 w-6 animate-spin text-muted-foreground" aria-label="Carregando" />;
  if (!c) return <p className="text-muted-foreground">Consulta não encontrada.</p>;

  const expirado = new Date(c.expires_at) < new Date() || !c.result;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <Button variant="ghost" size="sm" asChild><Link to="/painel/historico"><ArrowLeft /> Histórico</Link></Button>
        {!expirado && <Button variant="outline" size="sm" onClick={() => window.print()}><Printer /> Imprimir</Button>}
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{nomeProduto(c.product_code)}</h1>
          <p className="font-mono text-muted-foreground">{c.document_masked}</p>
        </div>
        <div className="text-right text-sm text-muted-foreground">
          <p>{formatarDataHora(c.created_at)} · {centavosParaReais(c.price_cents)}</p>
          <p>Finalidade: {rotuloFinalidade(c.purpose)}</p>
          {c.status !== "concluida" && <Badge variant="warning" className="mt-1">{c.status}</Badge>}
        </div>
      </div>
      {expirado ? (
        <p className="rounded-md border p-6 text-sm text-muted-foreground">
          O conteúdo deste relatório foi descartado conforme nossa política de retenção (90 dias). O registro da consulta é mantido para auditoria.
        </p>
      ) : (
        <Relatorio r={c.result as ResultadoConsulta} />
      )}
    </div>
  );
}
