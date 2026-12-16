import { useCallback, useEffect, useRef, useState } from "react";
import { Calculator, Fuel, Handshake, Home, Plus, Settings, Wrench } from "lucide-react";
import { StoreProvider, useStore } from "./lib/store";
import { Splash } from "./components/marca";
import { cx, Toaster } from "./components/ui";
import { Inicio } from "./screens/Inicio";
import { Copiloto } from "./screens/Copiloto";
import { Particular } from "./screens/Particular";
import { Abastecer } from "./screens/Abastecer";
import { Manutencao } from "./screens/Manutencao";
import { Lancar } from "./screens/Lancar";
import { Config } from "./screens/Config";

const ABAS = [
  { id: "inicio", nome: "Início", Icone: Home },
  { id: "copiloto", nome: "Copiloto", Icone: Calculator },
  { id: "particular", nome: "Particular", Icone: Handshake },
  { id: "abastecer", nome: "Abastecer", Icone: Fuel },
  { id: "manutencao", nome: "Manutenção", Icone: Wrench },
  { id: "lancar", nome: "Lançar", Icone: Plus },
  { id: "config", nome: "Config", Icone: Settings },
] as const;
type Aba = (typeof ABAS)[number]["id"];

function Shell() {
  const { config } = useStore();
  const [splash, setSplash] = useState(true);
  const [aba, setAba] = useState<Aba>(() => {
    try {
      return (sessionStorage.getItem("rnv:aba") as Aba) || "inicio";
    } catch {
      return "inicio";
    }
  });
  const rolagem = useRef<HTMLElement>(null);
  const fimSplash = useCallback(() => setSplash(false), []);

  useEffect(() => {
    try {
      sessionStorage.setItem("rnv:aba", aba);
    } catch {
      /* sem armazenamento: tudo bem */
    }
    rolagem.current?.scrollTo({ top: 0 });
  }, [aba]);

  const tela = {
    inicio: <Inicio irPara={(a) => setAba(a as Aba)} />,
    copiloto: <Copiloto />,
    particular: <Particular />,
    abastecer: <Abastecer />,
    manutencao: <Manutencao />,
    lancar: <Lancar />,
    config: <Config />,
  }[aba];

  return (
    <div className="h-[100dvh] max-w-[430px] mx-auto flex flex-col bg-bg relative overflow-hidden">
      {splash && <Splash carro={config.carroCurto} onFim={fimSplash} />}
      <Toaster />
      <main ref={rolagem} className="flex-1 overflow-y-auto overscroll-contain px-4 pt-[max(12px,env(safe-area-inset-top))] pb-32">
        <div key={aba}>{tela}</div>
      </main>

      <nav className="absolute bottom-0 left-0 right-0 z-40 bg-[#070C09]/90 backdrop-blur-xl border-t border-line pb-[max(8px,env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-7 px-1 pt-2">
          {ABAS.map(({ id, nome, Icone }) => {
            const ativo = aba === id;
            if (id === "lancar")
              return (
                <button key={id} onClick={() => setAba(id)} className="flex flex-col items-center gap-1 -mt-5 active:scale-90 transition-transform" aria-label="Lançar corrida">
                  <span className={cx("w-12 h-12 rounded-2xl grid place-items-center shadow-[0_8px_24px_-6px_rgba(34,197,94,.7)]", ativo ? "bg-white text-black" : "bg-verde text-black")}>
                    <Icone size={26} strokeWidth={3} />
                  </span>
                  <span className={cx("text-[10px] font-semibold", ativo ? "text-verde" : "text-muted")}>{nome}</span>
                </button>
              );
            return (
              <button key={id} onClick={() => setAba(id)} className="flex flex-col items-center gap-1 py-1 active:scale-90 transition-transform">
                <Icone size={22} strokeWidth={ativo ? 2.5 : 2} className={ativo ? "text-verde" : "text-muted"} />
                <span className={cx("text-[10px] font-semibold tracking-tight", ativo ? "text-verde" : "text-muted")}>{nome}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
