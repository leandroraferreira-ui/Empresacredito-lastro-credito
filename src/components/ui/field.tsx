import type { ReactNode } from "react";
import { Label } from "./label";

interface FieldProps {
  id: string;
  label: string;
  erro?: string;
  ajuda?: string;
  children: ReactNode;
}

/** Agrupa rótulo, campo, ajuda e mensagem de erro com os atributos de acessibilidade certos. */
export function Field({ id, label, erro, ajuda, children }: FieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {ajuda && !erro && <p id={`${id}-ajuda`} className="text-xs text-muted-foreground">{ajuda}</p>}
      {erro && (
        <p id={`${id}-erro`} role="alert" className="text-xs font-medium text-destructive">
          {erro}
        </p>
      )}
    </div>
  );
}
