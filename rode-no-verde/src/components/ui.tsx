import { useState, type ReactNode } from "react";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function Card({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={cx("rounded-[20px] bg-card border border-line p-4", className)}>
      {children}
    </div>
  );
}

export function Titulo({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <header className="pt-2 pb-4">
      <h1 className="text-[28px] font-extrabold tracking-tight leading-tight">{children}</h1>
      {sub && <p className="text-muted text-sm mt-1">{sub}</p>}
    </header>
  );
}

export function Secao({ children, acao }: { children: ReactNode; acao?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mt-6 mb-2 px-1">
      <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted">{children}</h2>
      {acao}
    </div>
  );
}

/** Campo numérico/texto com rótulo, prefixo e sufixo. Guarda o texto digitado para aceitar vírgula. */
export function Campo({
  label, valor, onChange, prefixo, sufixo, tipo = "decimal", placeholder, dica,
}: {
  label: string;
  valor: string | number;
  onChange: (v: string) => void;
  prefixo?: string;
  sufixo?: string;
  tipo?: "decimal" | "numeric" | "text";
  placeholder?: string;
  dica?: string;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-medium text-muted">{label}</span>
      <div className="mt-1 flex items-center gap-2 rounded-2xl bg-card2 border border-line px-3 h-12 focus-within:border-verde/70 transition-colors">
        {prefixo && <span className="text-muted text-sm">{prefixo}</span>}
        <input
          className="flex-1 min-w-0 bg-transparent outline-none text-[17px] font-semibold placeholder:text-[#3d4b42]"
          inputMode={tipo === "text" ? "text" : tipo}
          type="text"
          value={valor}
          placeholder={placeholder}
          onChange={(e) => onChange(tipo === "text" ? e.target.value : e.target.value.replace(/[^\d.,-]/g, ""))}
        />
        {sufixo && <span className="text-muted text-sm">{sufixo}</span>}
      </div>
      {dica && <span className="block text-[11px] text-muted mt-1">{dica}</span>}
    </label>
  );
}

export function Chips<T extends string | number>({
  opcoes, valor, onChange, cols,
}: {
  opcoes: { v: T; label: ReactNode }[];
  valor: T;
  onChange: (v: T) => void;
  cols?: number;
}) {
  return (
    <div className={cx("gap-2", cols ? "grid" : "flex flex-wrap")} style={cols ? { gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` } : undefined}>
      {opcoes.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          onClick={() => onChange(o.v)}
          className={cx(
            "h-10 px-3 rounded-xl text-[13px] font-semibold border transition-all active:scale-95",
            o.v === valor ? "bg-verde text-black border-verde" : "bg-card2 border-line text-white/80",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SimNao({ label, valor, onChange }: { label: string; valor: boolean; onChange: (v: boolean) => void }) {
  return (
    <div>
      <span className="text-[12px] font-medium text-muted">{label}</span>
      <div className="mt-1">
        <Chips cols={2} opcoes={[{ v: "nao", label: "Não" }, { v: "sim", label: "Sim" }]} valor={valor ? "sim" : "nao"} onChange={(v) => onChange(v === "sim")} />
      </div>
    </div>
  );
}

export function Botao({
  children, onClick, variante = "verde", className, disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variante?: "verde" | "vermelho" | "fantasma";
  className?: string;
  disabled?: boolean;
}) {
  const estilos = {
    verde: "bg-verde text-black shadow-[0_8px_30px_-8px_rgba(34,197,94,.6)]",
    vermelho: "bg-vermelho text-white shadow-[0_8px_30px_-8px_rgba(239,68,68,.6)]",
    fantasma: "bg-card2 border border-line text-white",
  };
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cx("h-14 w-full rounded-2xl font-bold text-[16px] flex items-center justify-center gap-2 transition-transform active:scale-[.97] disabled:opacity-40", estilos[variante], className)}
    >
      {children}
    </button>
  );
}

export function Stat({ label, valor, sub, cor }: { label: string; valor: ReactNode; sub?: ReactNode; cor?: string }) {
  return (
    <div className="rounded-[20px] bg-card border border-line p-3">
      <div className="text-[11px] text-muted font-medium">{label}</div>
      <div className={cx("text-[19px] font-extrabold tracking-tight mt-1 tabular-nums", cor)}>{valor}</div>
      {sub && <div className="text-[11px] text-muted mt-0.5">{sub}</div>}
    </div>
  );
}

export function Linha({ k, v, forte }: { k: ReactNode; v: ReactNode; forte?: boolean }) {
  return (
    <div className={cx("flex justify-between py-1.5 text-[14px]", forte && "font-bold text-[15px]")}>
      <span className={forte ? "" : "text-muted"}>{k}</span>
      <span className="tabular-nums">{v}</span>
    </div>
  );
}

export const corNivel = (n: "ok" | "alerta" | "vencido") =>
  n === "ok" ? "text-verde" : n === "alerta" ? "text-amarelo" : "text-vermelho";

/** Toast simples. */
let avisar: (msg: string) => void = () => {};
let timerToast = 0;
export const toast = (msg: string) => avisar(msg);
export function Toaster() {
  const [msg, setMsg] = useState<string | null>(null);
  avisar = (m) => {
    setMsg(m);
    window.clearTimeout(timerToast);
    timerToast = window.setTimeout(() => setMsg(null), 2200);
  };
  if (!msg) return null;
  return (
    <div className="fixed inset-x-0 top-[max(16px,env(safe-area-inset-top))] z-50 flex justify-center px-4 pointer-events-none">
      <div className="animate-fadein rounded-full bg-verde text-black font-semibold text-sm px-4 py-2.5 shadow-lg text-center">{msg}</div>
    </div>
  );
}

export async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = texto;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

export const linkWhatsApp = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`;

/** Botão que abre o WhatsApp com o texto pronto (link normal: funciona em qualquer navegador). */
export function BotaoWhatsApp({ texto, children, variante = "verde", onClick, desativado }: {
  texto: string; children: ReactNode; variante?: "verde" | "fantasma"; onClick?: () => void; desativado?: boolean;
}) {
  return (
    <a
      href={linkWhatsApp(texto)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      aria-disabled={desativado}
      className={cx(
        "h-14 w-full rounded-2xl font-bold text-[16px] flex items-center justify-center gap-2 transition-transform active:scale-[.97]",
        variante === "verde" ? "bg-verde text-black shadow-[0_8px_30px_-8px_rgba(34,197,94,.6)]" : "bg-card2 border border-line text-white",
        desativado && "opacity-40 pointer-events-none",
      )}
    >
      {children}
    </a>
  );
}
