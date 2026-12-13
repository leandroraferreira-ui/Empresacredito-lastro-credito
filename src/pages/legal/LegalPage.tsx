import type { ReactNode } from "react";

export function LegalPage({ titulo, atualizado, children }: { titulo: string; atualizado: string; children: ReactNode }) {
  return (
    <article className="container max-w-3xl py-14">
      <h1 className="text-3xl font-bold">{titulo}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Última atualização: {atualizado}</p>
      <p className="mt-4 rounded-md border border-warning/40 bg-warning/10 p-3 text-xs">
        Minuta-modelo. Revisar com advogado de proteção de dados antes da publicação.
      </p>
      <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-foreground/90 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc">
        {children}
      </div>
    </article>
  );
}
