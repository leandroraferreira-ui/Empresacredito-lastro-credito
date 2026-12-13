import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Lock, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { FINALIDADES, PRODUTOS, type TipoDocumento } from "@/lib/catalogo";
import { cnpjValido, cpfValido, formatarDocumento, somenteDigitos } from "@/lib/documento";
import { centavosParaReais } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function Consultar() {
  const navigate = useNavigate();
  const { empresa, saldoCentavos, recarregar } = useAuth();
  const [tipo, setTipo] = useState<TipoDocumento>("cpf");
  const [produto, setProduto] = useState("cpf_score");
  const [documento, setDocumento] = useState("");
  const [finalidade, setFinalidade] = useState("");
  const [aceite, setAceite] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);

  const produtos = useMemo(() => PRODUTOS.filter((p) => p.tipo === tipo), [tipo]);
  const selecionado = PRODUTOS.find((p) => p.codigo === produto);
  const liberada = empresa?.status === "verificada";
  const saldoInsuficiente = selecionado ? saldoCentavos < selecionado.precoCentavos : false;

  function trocarTipo(t: TipoDocumento) {
    setTipo(t);
    setDocumento("");
    setProduto(PRODUTOS.find((p) => p.tipo === t && p.destaque)?.codigo ?? PRODUTOS.find((p) => p.tipo === t)!.codigo);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const novos: Record<string, string> = {};
    const valido = tipo === "cpf" ? cpfValido(documento) : cnpjValido(documento);
    if (!valido) novos.documento = `${tipo.toUpperCase()} inválido.`;
    if (!finalidade) novos.finalidade = "Selecione a finalidade.";
    if (!aceite) novos.aceite = "É preciso confirmar a finalidade.";
    setErros(novos);
    if (Object.keys(novos).length) return;

    setEnviando(true);
    const { data, error } = await supabase.functions.invoke("consultar", {
      body: { produto, documento: somenteDigitos(documento), finalidade, aceite_termo: true },
    });
    setEnviando(false);

    if (error || !data?.id) {
      let msg = "Não foi possível concluir a consulta. Nenhum valor foi cobrado.";
      try {
        const corpo = await (error as { context?: Response })?.context?.json();
        if (corpo?.erro) msg = corpo.erro;
      } catch { /* mantém mensagem padrão */ }
      toast.error(msg);
      await recarregar();
      return;
    }
    await recarregar();
    navigate(`/painel/consultas/${data.id}`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Nova consulta</h1>
        <p className="text-sm text-muted-foreground">O valor é descontado do saldo somente se a consulta for concluída.</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">1. Quem você quer consultar?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="inline-flex rounded-md border p-1" role="radiogroup" aria-label="Tipo de documento">
              {(["cpf", "cnpj"] as const).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={tipo === t} onClick={() => trocarTipo(t)}
                  className={cn("rounded px-5 py-1.5 text-sm font-medium transition-colors", tipo === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                  {t.toUpperCase()}
                </button>
              ))}
            </div>
            <Field id="documento" label={tipo === "cpf" ? "CPF" : "CNPJ"} erro={erros.documento}>
              <Input id="documento" inputMode="numeric" autoComplete="off" value={documento}
                placeholder={tipo === "cpf" ? "000.000.000-00" : "00.000.000/0000-00"}
                onChange={(e) => setDocumento(formatarDocumento(e.target.value, tipo))}
                aria-invalid={Boolean(erros.documento)} className="font-mono text-base" />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">2. Tipo de consulta</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Tipo de consulta">
              {produtos.map((p) => (
                <label key={p.codigo} className={cn("flex cursor-pointer flex-col gap-1 rounded-lg border p-4 transition-colors",
                  produto === p.codigo ? "border-primary bg-secondary ring-1 ring-primary" : "hover:bg-muted")}>
                  <input type="radio" name="produto" value={p.codigo} checked={produto === p.codigo} onChange={() => setProduto(p.codigo)} className="sr-only" />
                  <span className="flex items-center justify-between font-medium">{p.nome}<span className="text-primary">{centavosParaReais(p.precoCentavos)}</span></span>
                  <span className="text-xs text-muted-foreground">{p.descricao}</span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">3. Finalidade</CardTitle>
            <CardDescription>Exigida pela LGPD. Fica registrada junto à consulta.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field id="finalidade" label="Motivo da consulta" erro={erros.finalidade}>
              <Select id="finalidade" value={finalidade} onChange={(e) => setFinalidade(e.target.value)} aria-invalid={Boolean(erros.finalidade)}>
                <option value="">Selecione…</option>
                {FINALIDADES.map((f) => <option key={f.valor} value={f.valor}>{f.rotulo}</option>)}
              </Select>
            </Field>
            <div>
              <label className="flex items-start gap-2 text-sm">
                <Checkbox checked={aceite} onChange={(e) => setAceite(e.target.checked)} aria-invalid={Boolean(erros.aceite)} />
                <span>
                  Declaro que esta consulta tem a finalidade acima, ligada a uma relação comercial real com o consultado, e que
                  não vou compartilhar, revender nem usar o relatório para outro fim. Estou ciente de que a consulta é registrada
                  com meu usuário e IP.
                </span>
              </label>
              {erros.aceite && <p role="alert" className="mt-1 text-xs font-medium text-destructive">{erros.aceite}</p>}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 rounded-lg border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            <p>Total: <strong className="text-lg">{selecionado ? centavosParaReais(selecionado.precoCentavos) : "-"}</strong></p>
            <p className="text-muted-foreground">Saldo atual: {centavosParaReais(saldoCentavos)}</p>
          </div>
          {!liberada ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><Lock className="h-4 w-4" /> Consultas liberadas após a validação da empresa.</p>
          ) : saldoInsuficiente ? (
            <Button type="button" onClick={() => navigate("/painel/creditos")}>Saldo insuficiente · Recarregar</Button>
          ) : (
            <Button type="submit" size="lg" disabled={enviando}>
              {enviando ? <Loader2 className="animate-spin" /> : <Search />} Consultar
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
