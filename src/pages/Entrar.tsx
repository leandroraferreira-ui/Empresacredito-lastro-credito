import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { supabase } from "@/integrations/supabase/client";

export default function Entrar() {
  const navigate = useNavigate();
  const local = useLocation() as { state?: { de?: string } };
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
    setEnviando(false);
    if (error) {
      // Mensagem genérica: não revela se o e-mail existe.
      setErro(error.message.includes("Email not confirmed") ? "Confirme seu e-mail antes de entrar." : "E-mail ou senha incorretos.");
      return;
    }
    toast.success("Bem-vindo de volta!");
    const destino = local.state?.de?.startsWith("/painel") ? local.state.de : "/painel";
    navigate(destino, { replace: true });
  }

  return (
    <AuthLayout titulo="Entrar" subtitulo="Acesse o painel da sua empresa.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field id="email" label="E-mail">
          <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field id="senha" label="Senha">
          <Input id="senha" type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
        </Field>
        {erro && <p role="alert" className="text-sm font-medium text-destructive">{erro}</p>}
        <Button type="submit" className="w-full" disabled={enviando}>
          {enviando && <Loader2 className="animate-spin" />} Entrar
        </Button>
      </form>
      <div className="flex justify-between text-sm">
        <Link to="/recuperar-senha" className="text-primary hover:underline">Esqueci a senha</Link>
        <Link to="/cadastro" className="text-primary hover:underline">Criar conta</Link>
      </div>
    </AuthLayout>
  );
}
