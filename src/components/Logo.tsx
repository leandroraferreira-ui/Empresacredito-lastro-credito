import { Link } from "react-router-dom";
import { MARCA } from "@/lib/catalogo";
import { cn } from "@/lib/utils";

export function Logo({ className, claro = false }: { className?: string; claro?: boolean }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2 font-semibold", className)} aria-label={`${MARCA.nome}, página inicial`}>
      <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg", claro ? "bg-white/10 ring-1 ring-white/20" : "bg-primary")}>
        <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
          <path d="M10 8v16h12" stroke="#5eead4" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className={cn("text-lg", claro ? "text-white" : "text-primary")}>{MARCA.nome}</span>
    </Link>
  );
}
