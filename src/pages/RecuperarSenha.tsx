import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { supabase } from "@/integrations/supabase/client";

export default function RecuperarSenha() {
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/nova-senha` });
    setEnviando(false);
    setEnviado(true); // Mesma resposta exista ou não a conta.
  }

  return (
    <AuthLayout titulo="Recuperar senha" subtitulo="Enviaremos um link para criar uma nova senha.">
      {enviado ? (
        <p className="rounded-md border p-4 text-sm">Se houver uma conta com esse e-mail, você receberá o link em instantes.</p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Field id="email" label="E-mail">
            <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Button type="submit" className="w-full" disabled={enviando}>
            {enviando && <Loader2 className="animate-spin" />} Enviar link
          </Button>
        </form>
      )}
      <Link to="/entrar" className="block text-center text-sm text-primary hover:underline">Voltar ao login</Link>
    </AuthLayout>
  );
}
