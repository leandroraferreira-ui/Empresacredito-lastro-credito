import { useEffect, useState } from "react";

/** Ícone do app: quadrado verde, volante branco e folha verde no centro. */
export function IconeApp({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} className={className} aria-label="Rode no Verde">
      <defs>
        <linearGradient id="rnv-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#34D86F" />
          <stop offset="1" stopColor="#16A34A" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="url(#rnv-g)" />
      <g fill="none" stroke="#fff" strokeWidth="34" strokeLinecap="round">
        <circle cx="256" cy="256" r="150" />
        <path d="M116 230 C170 205 342 205 396 230" />
        <path d="M256 300 L256 400" />
      </g>
      <circle cx="256" cy="262" r="62" fill="#fff" />
      <path d="M226 292 C222 246 250 222 292 222 C296 262 272 292 226 292 Z" fill="#16A34A" />
      <path d="M232 286 L278 238" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

export function Splash({ carro, onFim }: { carro: string; onFim: () => void }) {
  const [saindo, setSaindo] = useState(false);
  useEffect(() => {
    const a = window.setTimeout(() => setSaindo(true), 950);
    const b = window.setTimeout(onFim, 1200);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [onFim]);
  return (
    <div
      className={`fixed inset-0 z-[60] bg-bg flex flex-col items-center justify-center transition-opacity duration-200 ${saindo ? "opacity-0" : "opacity-100"}`}
    >
      <div className="absolute w-72 h-72 rounded-full bg-verde/20 blur-3xl" />
      <div className="relative animate-pop flex flex-col items-center">
        <IconeApp size={104} className="drop-shadow-[0_20px_40px_rgba(34,197,94,.45)]" />
        <div className="mt-6 text-[32px] font-black tracking-tight text-verde">Rode no Verde</div>
        <div className="mt-1 text-muted font-medium">{carro}</div>
      </div>
    </div>
  );
}
