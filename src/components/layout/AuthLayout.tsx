import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { ShieldCheck } from "lucide-react";
import { AvisoSupabase } from "@/components/AvisoSupabase";

export function AuthLayout({ titulo, subtitulo, children }: { titulo: string; subtitulo?: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground md:flex">
        <Logo claro />
        <div className="max-w-md space-y-4">
          <ShieldCheck className="h-10 w-10 text-accent" aria-hidden="true" />
          <p className="text-2xl font-semibold leading-snug">
            Análise de crédito responsável: empresa validada, finalidade registrada e dados protegidos.
          </p>
        </div>
        <p className="text-xs text-primary-foreground/60">Conexão protegida por criptografia TLS.</p>
      </div>
      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <div className="md:hidden"><Logo /></div>
          <AvisoSupabase />
          <div>
            <h1 className="text-2xl font-bold">{titulo}</h1>
            {subtitulo && <p className="mt-1 text-sm text-muted-foreground">{subtitulo}</p>}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
