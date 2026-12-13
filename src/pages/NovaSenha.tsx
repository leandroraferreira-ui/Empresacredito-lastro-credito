import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { supabase } from "@/integrations/supabase/client";
import { avaliarSenha } from "@/lib/senha";

export default function NovaSenha() {
  const navigate = useNavigate();
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const r = avaliarSenha(senha);
    if (!r.ok) return setErro(r.msg ?? "Senha fraca.");
    setEnviando(true);
    const { error } = await supabase.auth.updateUser({ password: senha });
    setEnviando(false);
    if (error) return setErro("Link expirado ou inválido. Solicite um novo.");
    toast.success("Senha alterada.");
    navigate("/painel", { replace: true });
  }

  return (
    <AuthLayout titulo="Criar nova senha">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field id="senha" label="Nova senha" erro={erro} ajuda="Mínimo de 10 caracteres.">
          <Input id="senha" type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} aria-invalid={Boolean(erro)} />
        </Field>
        <Button type="submit" className="w-full" disabled={enviando}>
          {enviando && <Loader2 className="animate-spin" />} Salvar senha
        </Button>
      </form>
    </AuthLayout>
  );
}
