import { AlertTriangle, CheckCircle2, FlaskConical, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { centavosParaReais } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface ResultadoConsulta {
  sandbox?: boolean;
  fonte?: string;
  consultado_em?: string;
  identificacao?: { nome?: string; situacao_cadastral?: string; data_referencia?: string };
  score?: { valor: number; faixa: string; probabilidade_inadimplencia: number };
  pendencias?: { credor: string; tipo: string; valor_centavos: number; data: string }[];
  protestos?: { cartorio: string; uf: string; valor_centavos: number; data: string }[];
  cheques_sem_fundo?: number;
  empresa?: {
    razao_social: string; nome_fantasia?: string; abertura: string; situacao: string; cnae: string;
    capital_social_centavos: number; socios: { nome: string; qualificacao: string }[];
  };
  recomendacao?: { nivel: "baixo" | "medio" | "alto"; texto: string };
}

const nivelCfg = {
  baixo: { rotulo: "Baixo risco", variant: "success" as const, icone: CheckCircle2, cor: "text-success" },
  medio: { rotulo: "Risco moderado", variant: "warning" as const, icone: AlertTriangle, cor: "text-warning" },
  alto: { rotulo: "Alto risco", variant: "destructive" as const, icone: ShieldAlert, cor: "text-destructive" },
};

function Linha({ rotulo, valor }: { rotulo: string; valor?: string | number }) {
  if (valor === undefined || valor === "") return null;
  return (
    <div className="flex justify-between gap-4 border-b py-2 text-sm last:border-0">
      <dt className="text-muted-foreground">{rotulo}</dt>
      <dd className="text-right font-medium">{valor}</dd>
    </div>
  );
}

export function Relatorio({ r }: { r: ResultadoConsulta }) {
  const nivel = r.recomendacao ? nivelCfg[r.recomendacao.nivel] : null;

  return (
    <div className="space-y-5">
      {r.sandbox && (
        <div className="flex items-start gap-3 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm" role="note">
          <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <p><strong>Ambiente de testes.</strong> Dados fictícios gerados automaticamente. Não use para decisões reais.</p>
        </div>
      )}

      {nivel && r.recomendacao && (
        <Card>
          <CardContent className="flex items-start gap-4 p-6">
            <nivel.icone className={cn("h-8 w-8 shrink-0", nivel.cor)} aria-hidden="true" />
            <div className="space-y-1">
              <Badge variant={nivel.variant}>{nivel.rotulo}</Badge>
              <p className="text-sm">{r.recomendacao.texto}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {r.score && (
          <Card>
            <CardHeader><CardTitle className="text-base">Score de crédito</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-end justify-between">
                <span className="text-5xl font-bold text-primary">{r.score.valor}</span>
                <span className="text-sm text-muted-foreground">de 1000 · faixa {r.score.faixa}</span>
              </div>
              <div className="h-2.5 rounded-full bg-gradient-to-r from-destructive via-warning to-success" role="meter"
                aria-valuemin={0} aria-valuemax={1000} aria-valuenow={r.score.valor} aria-label="Score">
                <div className="relative h-full" style={{ width: `${r.score.valor / 10}%` }}>
                  <span className="absolute -right-1.5 -top-1 h-[18px] w-3 rounded-sm border-2 border-white bg-primary shadow" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Probabilidade estimada de inadimplência em 12 meses: <strong className="text-foreground">{r.score.probabilidade_inadimplencia.toLocaleString("pt-BR")}%</strong>
              </p>
            </CardContent>
          </Card>
        )}

        {(r.identificacao || r.empresa) && (
          <Card>
            <CardHeader><CardTitle className="text-base">Identificação</CardTitle></CardHeader>
            <CardContent>
              <dl>
                {r.identificacao && (
                  <>
                    <Linha rotulo="Nome" valor={r.identificacao.nome} />
                    <Linha rotulo="Situação cadastral" valor={r.identificacao.situacao_cadastral} />
                  </>
                )}
                {r.empresa && (
                  <>
                    <Linha rotulo="Razão social" valor={r.empresa.razao_social} />
                    <Linha rotulo="Nome fantasia" valor={r.empresa.nome_fantasia} />
                    <Linha rotulo="Situação" valor={r.empresa.situacao} />
                    <Linha rotulo="Abertura" valor={new Date(r.empresa.abertura).toLocaleDateString("pt-BR")} />
                    <Linha rotulo="Atividade principal" valor={r.empresa.cnae} />
                    <Linha rotulo="Capital social" valor={centavosParaReais(r.empresa.capital_social_centavos)} />
                  </>
                )}
              </dl>
            </CardContent>
          </Card>
        )}
      </div>

      {r.empresa?.socios && r.empresa.socios.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Quadro societário</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y text-sm">
              {r.empresa.socios.map((s) => (
                <li key={s.nome} className="flex justify-between py-2"><span>{s.nome}</span><span className="text-muted-foreground">{s.qualificacao}</span></li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {r.pendencias && (
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Pendências financeiras</CardTitle>
            <Badge variant={r.pendencias.length ? "destructive" : "success"}>{r.pendencias.length}</Badge>
          </CardHeader>
          <CardContent>
            {r.pendencias.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma pendência encontrada.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-muted-foreground"><tr><th className="py-2 font-medium">Credor</th><th className="font-medium">Tipo</th><th className="font-medium">Data</th><th className="text-right font-medium">Valor</th></tr></thead>
                  <tbody className="divide-y">
                    {r.pendencias.map((p, i) => (
                      <tr key={i}><td className="py-2">{p.credor}</td><td>{p.tipo}</td><td>{new Date(p.data).toLocaleDateString("pt-BR")}</td><td className="text-right">{centavosParaReais(p.valor_centavos)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {r.protestos && (
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Protestos em cartório</CardTitle>
            <Badge variant={r.protestos.length ? "destructive" : "success"}>{r.protestos.length}</Badge>
          </CardHeader>
          <CardContent>
            {r.protestos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum protesto encontrado.</p>
            ) : (
              <ul className="divide-y text-sm">
                {r.protestos.map((p, i) => (
                  <li key={i} className="flex justify-between gap-4 py-2">
                    <span>{p.cartorio} · {p.uf} · {new Date(p.data).toLocaleDateString("pt-BR")}</span>
                    <span className="font-medium">{centavosParaReais(p.valor_centavos)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {r.cheques_sem_fundo !== undefined && (
        <p className="text-sm text-muted-foreground">Cheques sem fundo registrados: <strong className="text-foreground">{r.cheques_sem_fundo}</strong></p>
      )}

      <p className="text-xs text-muted-foreground">
        Fonte: {r.fonte ?? "fornecedor licenciado"}. Relatório de uso exclusivo da empresa consultante para a finalidade
        declarada. É proibido compartilhar ou revender. A decisão de crédito é de responsabilidade da empresa.
      </p>
    </div>
  );
}
