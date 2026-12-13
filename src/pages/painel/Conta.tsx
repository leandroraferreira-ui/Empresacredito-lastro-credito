import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { formatarCNPJ } from "@/lib/documento";
import { MARCA } from "@/lib/catalogo";

const statusCfg = {
  pendente: { rotulo: "Em análise", variant: "warning" as const },
  verificada: { rotulo: "Verificada", variant: "success" as const },
  bloqueada: { rotulo: "Bloqueada", variant: "destructive" as const },
};

export default function Conta() {
  const { empresa, user } = useAuth();
  const st = empresa ? statusCfg[empresa.status] : null;

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Empresa</h1>
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Dados cadastrais</CardTitle>
          {st && <Badge variant={st.variant}>{st.rotulo}</Badge>}
        </CardHeader>
        <CardContent>
          {empresa ? (
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Razão social</dt><dd className="font-medium">{empresa.razao_social}</dd></div>
              <div><dt className="text-muted-foreground">CNPJ</dt><dd className="font-mono font-medium">{formatarCNPJ(empresa.cnpj)}</dd></div>
              <div><dt className="text-muted-foreground">Usuário responsável</dt><dd className="font-medium">{user?.email}</dd></div>
              <div><dt className="text-muted-foreground">Cliente desde</dt><dd className="font-medium">{new Date(empresa.created_at).toLocaleDateString("pt-BR")}</dd></div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhuma empresa vinculada a este usuário.</p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Privacidade e segurança</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>Para alterar dados cadastrais, incluir usuários ou encerrar a conta, escreva para <a className="text-primary underline" href={`mailto:${MARCA.emailContato}`}>{MARCA.emailContato}</a>.</p>
          <p>Questões de proteção de dados: <a className="text-primary underline" href={`mailto:${MARCA.emailDPO}`}>{MARCA.emailDPO}</a>.</p>
        </CardContent>
      </Card>
    </div>
  );
}
