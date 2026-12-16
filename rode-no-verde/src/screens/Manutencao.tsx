import { useEffect, useState } from "react";
import { Disc3, Droplet, Wrench } from "lucide-react";
import { fmtKm, INTERVALOS, num, statusManutencao } from "../lib/calc";
import { useStore } from "../lib/store";
import { Campo, Card, corNivel, cx, Secao, Titulo } from "../components/ui";

const ITENS = [
  { id: "oleo", nome: "Troca de óleo", campo: "Última troca de óleo", intervalo: INTERVALOS.oleo, Icone: Droplet },
  { id: "revisao", nome: "Revisão", campo: "Última revisão", intervalo: INTERVALOS.revisao, Icone: Wrench },
  { id: "pneu", nome: "Pneus", campo: "Última troca de pneus", intervalo: INTERVALOS.pneu, Icone: Disc3 },
] as const;

export function Manutencao() {
  const { manutencao, setManutencao } = useStore();
  // Texto local para permitir digitação livre; grava no store a cada mudança.
  const [txt, setTxt] = useState(() => ({
    kmAtual: manutencao.kmAtual ? String(manutencao.kmAtual) : "",
    oleo: manutencao.oleo ? String(manutencao.oleo) : "",
    revisao: manutencao.revisao ? String(manutencao.revisao) : "",
    pneu: manutencao.pneu ? String(manutencao.pneu) : "",
  }));
  useEffect(() => {
    setManutencao({ kmAtual: num(txt.kmAtual), oleo: num(txt.oleo), revisao: num(txt.revisao), pneu: num(txt.pneu) });
  }, [txt, setManutencao]);
  const set = (k: keyof typeof txt) => (v: string) => setTxt((x) => ({ ...x, [k]: v.replace(/\D/g, "") }));

  const temKm = manutencao.kmAtual > 0;

  return (
    <div className="animate-fadein">
      <Titulo sub="Óleo a cada 10.000 km · revisão a cada 20.000 km · pneus a cada 50.000 km">Manutenção</Titulo>

      <Card>
        <Campo label="Km atual do painel" sufixo="km" tipo="numeric" valor={txt.kmAtual} onChange={set("kmAtual")} placeholder="Ex.: 48250" />
      </Card>

      <Secao>Status</Secao>
      <div className="space-y-2">
        {ITENS.map(({ id, nome, intervalo, Icone }) => {
          const ultima = manutencao[id];
          const st = statusManutencao(ultima, intervalo, manutencao.kmAtual);
          const usado = Math.min(1, Math.max(0, (manutencao.kmAtual - ultima) / intervalo));
          const cor = st.nivel === "ok" ? "bg-verde" : st.nivel === "alerta" ? "bg-amarelo" : "bg-vermelho";
          return (
            <Card key={id} className="!p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-card2 grid place-items-center">
                  <Icone size={18} className={temKm ? corNivel(st.nivel) : "text-muted"} />
                </div>
                <div className="flex-1">
                  <div className="font-bold">{nome}</div>
                  <div className="text-[12px] text-muted">
                    a cada {fmtKm(intervalo)}{ultima > 0 && ` · próxima em ${fmtKm(ultima + intervalo)}`}
                  </div>
                </div>
              </div>
              {temKm ? (
                <>
                  <div className={cx("mt-3 font-extrabold text-[17px]", corNivel(st.nivel))}>{st.texto}</div>
                  <div className="mt-2 h-2 rounded-full bg-black/40 overflow-hidden">
                    <div className={cx("h-full rounded-full transition-all", cor)} style={{ width: `${usado * 100}%` }} />
                  </div>
                </>
              ) : (
                <div className="mt-3 text-[13px] text-muted">Informe o km atual para ver o status.</div>
              )}
            </Card>
          );
        })}
      </div>

      <Secao>Últimas trocas (km do painel)</Secao>
      <Card className="space-y-3">
        {ITENS.map(({ id, campo }) => (
          <Campo key={id} label={campo} sufixo="km" tipo="numeric" valor={txt[id]} onChange={set(id)} placeholder="0" />
        ))}
      </Card>
    </div>
  );
}
