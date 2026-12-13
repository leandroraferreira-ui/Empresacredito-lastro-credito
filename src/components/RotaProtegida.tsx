import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";

export function RotaProtegida({ children }: { children: ReactNode }) {
  const { user, carregando } = useAuth();
  const local = useLocation();
  if (carregando) {
    return (
      <div className="flex min-h-screen items-center justify-center" aria-busy="true">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Carregando" />
      </div>
    );
  }
  if (!user) return <Navigate to="/entrar" replace state={{ de: local.pathname }} />;
  return <>{children}</>;
}
