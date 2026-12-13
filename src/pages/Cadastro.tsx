import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Loader2, MailCheck } from "lucide-react";
import { z } from "zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { supabase } from "@/integrations/supabase/client";
import { cnpjValido, formatarCNPJ, somenteDigitos } from "@/lib/documento";
import { avaliarSenha } from "@/lib/senha";

const schema = z.object({
  nome: z.string().trim().min(3, "Informe seu nome completo.").max(120),
  email: z.string().trim().email("E-mail inválido.").max(254),
  senha: z.string().superRefine((v, ctx) => {
    const r = avaliarSenha(v);
    if (!r.ok) ctx.addIssue({ code: "custom", message: r.msg });
  }),
  cnpj: z.string().refine(cnpjValido, "CNPJ inválido."),
  razaoSocial: z.string().trim().min(3, "Informe a razão social.").max(200),
  aceite: z.literal(true, { errorMap: () => ({ message: "É preciso aceitar os termos." }) }),
});

type Erros = Partial<Record<keyof z.infer<typeof schema>, string>>;

export default function Cadastro() {
  const [form, setForm] = useState({ nome: "", email: "", senha: "", cnpj: "", razaoSocial: "", aceite: false });
  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [concluido, setConcluido] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErroGeral("");
    const r = schema.safeParse(form);
    if (!r.success) {
      const novos: Erros = {};
      for (const issue of r.error.issues) novos[issue.path[0] as keyof Erros] ??= issue.message;
      setErros(novos);
      return;
    }
    setErros({});
    setEnviando(true);
    // A empresa e a carteira são criadas por um gatilho no banco, que valida o CNPJ de novo.
    const { error } = await supabase.auth.signUp({
      email: r.data.email,
      password: r.data.senha,
      options: {
        emailRedirectTo: `${window.location.origin}/painel`,
        data: { full_name: r.data.nome, cnpj: somenteDigitos(r.data.cnpj), razao_social: r.data.razaoSocial },
      },
    });
    setEnviando(false);
    if (error) {
      setErroGeral(
        /database error/i.test(error.message)
          ? "Não foi possível concluir. Verifique se o CNPJ já não possui conta."
          : "Não foi possível criar a conta. Tente novamente em instantes.",
      );
      return;
    }
    setConcluido(true);
  }

  if (concluido) {
    return (
      <AuthLayout titulo="Confirme seu e-mail">
        <div className="space-y-4 rounded-lg border p-6 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-success" aria-hidden="true" />
          <p>
            Enviamos um link para <strong>{form.email}</strong>. Depois de confirmar, nossa equipe valida o CNPJ e libera
            as consultas.
          </p>
          <Button asChild variant="outline"><Link to="/entrar">Ir para o login</Link></Button>
        </div>
      </AuthLayout>
    );
  }

  const inv = (k: keyof Erros) => ({ "aria-invalid": Boolean(erros[k]), "aria-describedby": erros[k] ? `${k}-erro` : undefined });

  return (
    <AuthLayout titulo="Criar conta da empresa" subtitulo="Gratuito. As consultas são liberadas após a validação do CNPJ.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="cnpj" label="CNPJ" erro={erros.cnpj}>
            <Input id="cnpj" inputMode="numeric" placeholder="00.000.000/0000-00" value={form.cnpj}
              onChange={(e) => set("cnpj", formatarCNPJ(e.target.value))} {...inv("cnpj")} />
          </Field>
          <Field id="razaoSocial" label="Razão social" erro={erros.razaoSocial}>
            <Input id="razaoSocial" autoComplete="organization" value={form.razaoSocial}
              onChange={(e) => set("razaoSocial", e.target.value)} {...inv("razaoSocial")} />
          </Field>
        </div>
        <Field id="nome" label="Seu nome" erro={erros.nome}>
          <Input id="nome" autoComplete="name" value={form.nome} onChange={(e) => set("nome", e.target.value)} {...inv("nome")} />
        </Field>
        <Field id="email" label="E-mail corporativo" erro={erros.email}>
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} {...inv("email")} />
        </Field>
        <Field id="senha" label="Senha" erro={erros.senha} ajuda="Mínimo de 10 caracteres, combinando letras, números ou símbolos.">
          <Input id="senha" type="password" autoComplete="new-password" value={form.senha} onChange={(e) => set("senha", e.target.value)} {...inv("senha")} />
        </Field>
        <div className="space-y-1">
          <label className="flex items-start gap-2 text-sm">
            <Checkbox checked={form.aceite} onChange={(e) => set("aceite", e.target.checked)} {...inv("aceite")} />
            <span>
              Li e aceito os <Link to="/termos" target="_blank" className="text-primary underline">Termos de Uso</Link> e a{" "}
              <Link to="/privacidade" target="_blank" className="text-primary underline">Política de Privacidade</Link>, e declaro
              que usarei as consultas apenas para análise de crédito.
            </span>
          </label>
          {erros.aceite && <p id="aceite-erro" role="alert" className="text-xs font-medium text-destructive">{erros.aceite}</p>}
        </div>
        {erroGeral && <p role="alert" className="text-sm font-medium text-destructive">{erroGeral}</p>}
        <Button type="submit" className="w-full" disabled={enviando}>
          {enviando && <Loader2 className="animate-spin" />} Criar conta
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Já tem conta? <Link to="/entrar" className="text-primary hover:underline">Entrar</Link>
      </p>
    </AuthLayout>
  );
}
