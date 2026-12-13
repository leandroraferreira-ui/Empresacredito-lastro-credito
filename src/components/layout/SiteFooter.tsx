import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { MARCA } from "@/lib/catalogo";

export function SiteFooter() {
  return (
    <footer className="border-t bg-primary text-primary-foreground/80">
      <div className="container grid gap-10 py-14 md:grid-cols-4">
        <div className="space-y-3 md:col-span-2">
          <Logo claro />
          <p className="max-w-sm text-sm">
            Consultas de CPF e CNPJ exclusivamente para análise de crédito, com cadastro empresarial validado e
            finalidade registrada em cada consulta.
          </p>
          <p className="text-xs text-primary-foreground/60">
            {MARCA.razaoSocial} · CNPJ {MARCA.cnpj} · {MARCA.endereco}
          </p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-white">Empresa</h2>
          <ul className="space-y-2 text-sm">
            <li><a href="/#consultas" className="hover:text-white">Consultas e preços</a></li>
            <li><a href="/#conformidade" className="hover:text-white">Conformidade</a></li>
            <li><a href={`mailto:${MARCA.emailContato}`} className="hover:text-white">Fale conosco</a></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-white">Privacidade</h2>
          <ul className="space-y-2 text-sm">
            <li><Link to="/privacidade" className="hover:text-white">Política de Privacidade</Link></li>
            <li><Link to="/termos" className="hover:text-white">Termos de Uso</Link></li>
            <li><Link to="/lgpd" className="hover:text-white">LGPD e direitos do titular</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container py-5 text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} {MARCA.nome}. Não somos gestor de banco de dados de crédito; atuamos como
          revendedor autorizado de fornecedores licenciados. Proibido o uso para fins diferentes da análise de crédito.
        </p>
      </div>
    </footer>
  );
}
