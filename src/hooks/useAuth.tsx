import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase, supabaseConfigurado } from "@/integrations/supabase/client";
import type { Empresa } from "@/integrations/supabase/types";

interface AuthCtx {
  user: User | null;
  session: Session | null;
  empresa: Empresa | null;
  saldoCentavos: number;
  carregando: boolean;
  recarregar: () => Promise<void>;
  sair: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [saldoCentavos, setSaldo] = useState(0);
  const [carregando, setCarregando] = useState(true);

  const carregarConta = useCallback(async (s: Session | null) => {
    if (!s) {
      setEmpresa(null);
      setSaldo(0);
      return;
    }
    const { data: emp } = await supabase
      .from("companies")
      .select("id, cnpj, razao_social, status, created_at")
      .maybeSingle();
    setEmpresa((emp as Empresa) ?? null);
    if (emp) {
      const { data: w } = await supabase.from("wallets").select("balance_cents").eq("company_id", emp.id).maybeSingle();
      setSaldo(w?.balance_cents ?? 0);
    }
  }, []);

  useEffect(() => {
    if (!supabaseConfigurado) {
      setCarregando(false);
      return;
    }
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, s) => {
      setSession(s);
      // Evita chamadas ao Supabase dentro do callback (recomendação da documentação).
      setTimeout(() => void carregarConta(s), 0);
    });
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await carregarConta(data.session);
      setCarregando(false);
    });
    return () => sub.subscription.unsubscribe();
  }, [carregarConta]);

  const valor = useMemo<AuthCtx>(
    () => ({
      user: session?.user ?? null,
      session,
      empresa,
      saldoCentavos,
      carregando,
      recarregar: () => carregarConta(session),
      sair: async () => {
        await supabase.auth.signOut();
      },
    }),
    [session, empresa, saldoCentavos, carregando, carregarConta],
  );

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
