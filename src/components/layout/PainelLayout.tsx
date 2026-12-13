import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { History, LayoutDashboard, LogOut, Search, Wallet, Building2, AlertTriangle } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { centavosParaReais } from "@/lib/format";
import { cn } from "@/lib/utils";

const itens = [
  { to: "/painel", rotulo: "Visão geral", icone: LayoutDashboard, end: true },
  { to: "/painel/consultar", rotulo: "Nova consulta", icone: Search },
  { to: "/painel/historico", rotulo: "Histórico", icone: History },
  { to: "/painel/creditos", rotulo: "Créditos", icone: Wallet },
  { to: "/painel/conta", rotulo: "Empresa", icone: Building2 },
];

export function PainelLayout() {
  const { empresa, saldoCentavos, sair, user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-muted/40 md:grid md:grid-cols-[240px_1fr]">
      <aside className="hidden border-r bg-background md:flex md:flex-col">
        <div className="flex h-16 items-center border-b px-5">
          <Logo />
        </div>
        <nav className="flex-1 space-y-1 p-3" aria-label="Painel">
          {itens.map(({ to, rotulo, icone: Icone, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  isActive ? "bg-secondary font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )
              }
            >
              <Icone className="h-4 w-4" aria-hidden="true" />
              {rotulo}
            </NavLink>
          ))}
        </nav>
        <div className="border-t p-4 text-xs text-muted-foreground">
          <p className="truncate" title={user?.email ?? ""}>{user?.email}</p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 w-full justify-start px-2"
            onClick={async () => {
              await sair();
              navigate("/");
            }}
          >
            <LogOut /> Sair
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b bg-background px-4 md:px-8">
          <div className="md:hidden"><Logo /></div>
          <p className="hidden truncate text-sm text-muted-foreground md:block">{empresa?.razao_social ?? "Empresa não cadastrada"}</p>
          <NavLink to="/painel/creditos" className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm hover:bg-muted">
            <Wallet className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="sr-only">Saldo:</span>
            <span className="font-semibold">{centavosParaReais(saldoCentavos)}</span>
          </NavLink>
        </header>

        {empresa?.status === "pendente" && (
          <div className="flex items-start gap-3 border-b border-warning/30 bg-warning/10 px-4 py-3 text-sm md:px-8" role="status">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
            <p>
              Seu cadastro está em análise. Conferimos CNPJ, atividade e sócios antes de liberar consultas,
              normalmente em até 1 dia útil. Você já pode adicionar créditos.
            </p>
          </div>
        )}
        {empresa?.status === "bloqueada" && (
          <div className="border-b border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive md:px-8" role="alert">
            Conta bloqueada para consultas. Fale com o suporte para regularizar.
          </div>
        )}

        <main className="flex-1 p-4 pb-24 md:p-8">
          <Outlet />
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background md:hidden" aria-label="Painel (móvel)">
          {itens.map(({ to, rotulo, icone: Icone, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn("flex flex-col items-center gap-1 py-2 text-[11px]", isActive ? "text-primary" : "text-muted-foreground")
              }
            >
              <Icone className="h-5 w-5" aria-hidden="true" />
              {rotulo.split(" ")[0]}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
