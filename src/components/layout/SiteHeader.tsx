import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/hooks/useAuth";

const links = [
  { href: "/#como-funciona", rotulo: "Como funciona" },
  { href: "/#consultas", rotulo: "Consultas e preços" },
  { href: "/#conformidade", rotulo: "Conformidade" },
  { href: "/#perguntas", rotulo: "Dúvidas" },
];

export function SiteHeader() {
  const { user } = useAuth();
  const [aberto, setAberto] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex" aria-label="Principal">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-foreground">
              {l.rotulo}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <Button asChild>
              <Link to="/painel">Acessar painel</Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link to="/entrar">Entrar</Link>
              </Button>
              <Button asChild>
                <Link to="/cadastro">Criar conta grátis</Link>
              </Button>
            </>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-expanded={aberto}
          aria-controls="menu-mobile"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? <X /> : <Menu />}
        </Button>
      </div>
      {aberto && (
        <nav id="menu-mobile" className="border-t md:hidden" aria-label="Menu móvel">
          <div className="container flex flex-col gap-1 py-4">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setAberto(false)} className="rounded-md px-2 py-2 hover:bg-muted">
                {l.rotulo}
              </a>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button variant="outline" asChild>
                <Link to={user ? "/painel" : "/entrar"}>{user ? "Painel" : "Entrar"}</Link>
              </Button>
              <Button asChild>
                <Link to="/cadastro">Criar conta</Link>
              </Button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
