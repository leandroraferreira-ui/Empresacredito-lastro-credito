import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, History, Search, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { Consulta } from "@/integrations/supabase/types";
import { centavosParaReais, formatarDataHora } from "@/lib/format";
import { nomeProduto } from "@/lib/catalogo";

export default function VisaoGeral() {
  const { saldoCentavos, empresa } = useAuth();
  const [recentes, setRecentes] = useState<Consulta[]>([]);
  const [mes, setMes] = useState({ qtd: 0, total: 0 });

  useEffect(() => {
    if (!empresa) return;
    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);
    supabase
      .from("consultations")
      .select("id, product_code, document_masked, purpose, price_cents, status, created_at, expires_at")
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => setRecentes((data as Consulta[]) ?? []));
    supabase
      .from("consultations")
      .select("price_cents")
      .eq("status", "concluida")
      .gte("created_at", inicioMes.toISOString())
      .then(({ data }) => setMes({ qtd: data?.length ?? 0, total: (data ?? []).reduce((s, c) => s + c.price_cents, 0) }));
  }, [empresa]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Visão geral</h1>
        <p className="text-sm text-muted-foreground">Resumo da sua conta.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardDescription>Saldo disponível</CardDescription></CardHeader>
          <CardContent className="flex items-end justify-between">
            <p className="text-3xl font-bold text-primary">{centavosParaReais(saldoCentavos)}</p>
            <Button size="sm" variant="outline" asChild><Link to="/painel/creditos"><Wallet /> Recarregar</Link></Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Consultas neste mês</CardDescription></CardHeader>
          <CardContent><p className="text-3xl font-bold">{mes.qtd}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Gasto neste mês</CardDescription></CardHeader>
          <CardContent><p className="text-3xl font-bold">{centavosParaReais(mes.total)}</p></CardContent>
        </Card>
      </div>

      <Card className="bg-primary text-primary-foreground">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-lg font-semibold">Fazer uma nova consulta</p>
            <p className="text-sm text-primary-foreground/70">CPF ou CNPJ, com resultado em segundos.</p>
          </div>
          <Button variant="accent" asChild><Link to="/painel/consultar"><Search /> Consultar agora</Link></Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Consultas recentes</CardTitle>
          <Button variant="ghost" size="sm" asChild><Link to="/painel/historico">Ver todas <ArrowRight /></Link></Button>
        </CardHeader>
        <CardContent>
          {recentes.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
              <History className="h-8 w-8" aria-hidden="true" /> Nenhuma consulta ainda.
            </div>
          ) : (
            <ul className="divide-y">
              {recentes.map((c) => (
                <li key={c.id}>
                  <Link to={`/painel/consultas/${c.id}`} className="flex items-center justify-between gap-4 py-3 text-sm hover:text-primary">
                    <span>
                      <span className="block font-medium">{nomeProduto(c.product_code)}</span>
                      <span className="font-mono text-xs text-muted-foreground">{c.document_masked}</span>
                    </span>
                    <span className="text-right text-xs text-muted-foreground">{formatarDataHora(c.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
