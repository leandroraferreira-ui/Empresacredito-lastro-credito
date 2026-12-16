import { useState } from "react";
import { brl0, DIAS_CURTOS } from "../lib/calc";
import { cx } from "./ui";

/** Barras Seg→Dom com o lucro de cada dia. Toque numa barra para ver o valor. */
export function GraficoSemana({ dias, hoje, metaDia }: { dias: { data: string; lucro: number; qtd: number }[]; hoje: string; metaDia: number }) {
  const [sel, setSel] = useState<number | null>(null);
  const max = Math.max(metaDia, ...dias.map((d) => Math.abs(d.lucro)), 1);
  const ALT = 132;
  const total = dias.reduce((s, d) => s + d.lucro, 0);
  const metaY = (metaDia / max) * ALT;
  const ordem = [1, 2, 3, 4, 5, 6, 0]; // Seg..Dom

  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <div>
          <div className="text-[11px] text-muted">Lucro na semana</div>
          <div className="text-[22px] font-extrabold tabular-nums">{brl0(total)}</div>
        </div>
        <div className="text-right text-[11px] text-muted h-9">
          {sel != null && (
            <div className="animate-fadein">
              <div>{DIAS_CURTOS[ordem[sel]]} · {dias[sel].qtd} corrida{dias[sel].qtd === 1 ? "" : "s"}</div>
              <div className={cx("text-[15px] font-bold tabular-nums", dias[sel].lucro < 0 ? "text-vermelho" : "text-white")}>{brl0(dias[sel].lucro)}</div>
            </div>
          )}
        </div>
      </div>
      <div className="relative" style={{ height: ALT }}>
        {/* linha da meta diária */}
        <div className="absolute left-0 right-0 border-t border-dashed border-white/25" style={{ bottom: metaY }}>
          <span className="absolute right-0 -top-4 text-[10px] text-muted">meta {brl0(metaDia)}</span>
        </div>
        <div className="absolute inset-0 flex items-end gap-2">
          {dias.map((d, i) => {
            const h = Math.max(d.lucro !== 0 ? 4 : 0, (Math.abs(d.lucro) / max) * ALT);
            const ehHoje = d.data === hoje;
            return (
              <button
                key={d.data}
                type="button"
                aria-label={`${DIAS_CURTOS[ordem[i]]}: ${brl0(d.lucro)}`}
                onClick={() => setSel(sel === i ? null : i)}
                className="flex-1 h-full flex items-end justify-center"
              >
                <div
                  className={cx(
                    "w-full max-w-[30px] rounded-t-[4px] transition-all duration-500",
                    d.lucro < 0 ? "bg-vermelho" : ehHoje ? "bg-verde" : "bg-verde/45",
                    sel === i && "ring-2 ring-white/70",
                  )}
                  style={{ height: h }}
                />
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex gap-2 mt-2 border-t border-line pt-2">
        {dias.map((d, i) => (
          <div key={d.data} className={cx("flex-1 text-center text-[11px]", d.data === hoje ? "text-verde font-bold" : "text-muted")}>
            {DIAS_CURTOS[ordem[i]]}
          </div>
        ))}
      </div>
    </div>
  );
}
