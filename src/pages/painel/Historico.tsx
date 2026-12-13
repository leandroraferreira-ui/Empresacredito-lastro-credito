import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import type { Consulta } from "@/integrations/supabase/types";
import { nomeProduto, rotuloFinalidade } from "@/lib/catalogo";
import { centavosParaReais, formatarDataHora } from "@/lib/format";

const POR_PAGINA = 20;

export default function Historico() {
  const [pagina, setPagina] = useState(0);
  const [itens, setItens] = useState<Consulta[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    supabase
      .from("consultations")
      .select("id, product_code, document_masked, purpose, price_cents, status, created_at, expires_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(pagina * POR_PAGINA, pagina * POR_PAGINA + POR_PAGINA - 1)
      .then(({ data, count }) => {
        setItens((data as Consulta[]) ?? []);
        setTotal(count ?? 0);
      });
  }, [pagina]);

  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Histórico de consultas</h1>
        <p className="text-sm text-muted-foreground">Relatórios ficam disponíveis por 90 dias. Os documentos aparecem mascarados.</p>
      </div>
      <Card>
        <CardContent className="p-0">
          {itens.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-16 text-sm text-muted-foreground">
              <History className="h-8 w-8" aria-hidden="true" /> Nenhuma consulta encontrada.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Data</th>
                    <th className="px-4 py-3 font-medium">Consulta</th>
                    <th className="px-4 py-3 font-medium">Documento</th>
                    <th className="hidden px-4 py-3 font-medium lg:table-cell">Finalidade</th>
                    <th className="px-4 py-3 text-right font-medium">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {itens.map((c) => (
                    <tr key={c.id} className="hover:bg-muted/40">
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{formatarDataHora(c.created_at)}</td>
                      <td className="px-4 py-3">
                        <Link to={`/painel/consultas/${c.id}`} className="font-medium text-primary hover:underline">{nomeProduto(c.product_code)}</Link>
                        {c.status !== "concluida" && <Badge variant="warning" className="ml-2">{c.status}</Badge>}
                      </td>
                      <td className="px-4 py-3 font-mono">{c.document_masked}</td>
                      <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">{rotuloFinalidade(c.purpose)}</td>
                      <td className="px-4 py-3 text-right">{centavosParaReais(c.price_cents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
      {paginas > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <Button variant="outline" size="icon" disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)} aria-label="Página anterior"><ChevronLeft /></Button>
          <span>{pagina + 1} de {paginas}</span>
          <Button variant="outline" size="icon" disabled={pagina + 1 >= paginas} onClick={() => setPagina((p) => p + 1)} aria-label="Próxima página"><ChevronRight /></Button>
        </div>
      )}
    </div>
  );
}
