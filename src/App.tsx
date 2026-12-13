import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "@/hooks/useAuth";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { RotaProtegida } from "@/components/RotaProtegida";
import Index from "@/pages/Index";
import NotFound from "@/pages/NotFound";

// Divisão de código: o painel e as páginas legais só são baixados quando acessados.
const Entrar = lazy(() => import("@/pages/Entrar"));
const Cadastro = lazy(() => import("@/pages/Cadastro"));
const RecuperarSenha = lazy(() => import("@/pages/RecuperarSenha"));
const NovaSenha = lazy(() => import("@/pages/NovaSenha"));
const Privacidade = lazy(() => import("@/pages/legal/Privacidade"));
const Termos = lazy(() => import("@/pages/legal/Termos"));
const Lgpd = lazy(() => import("@/pages/legal/Lgpd"));
const PainelLayout = lazy(() => import("@/components/layout/PainelLayout").then((m) => ({ default: m.PainelLayout })));
const VisaoGeral = lazy(() => import("@/pages/painel/VisaoGeral"));
const Consultar = lazy(() => import("@/pages/painel/Consultar"));
const ConsultaDetalhe = lazy(() => import("@/pages/painel/ConsultaDetalhe"));
const Historico = lazy(() => import("@/pages/painel/Historico"));
const Creditos = lazy(() => import("@/pages/painel/Creditos"));
const Conta = lazy(() => import("@/pages/painel/Conta"));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/privacidade" element={<Privacidade />} />
              <Route path="/termos" element={<Termos />} />
              <Route path="/lgpd" element={<Lgpd />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="/entrar" element={<Entrar />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/recuperar-senha" element={<RecuperarSenha />} />
            <Route path="/nova-senha" element={<NovaSenha />} />
            <Route path="/painel" element={<RotaProtegida><PainelLayout /></RotaProtegida>}>
              <Route index element={<VisaoGeral />} />
              <Route path="consultar" element={<Consultar />} />
              <Route path="consultas/:id" element={<ConsultaDetalhe />} />
              <Route path="historico" element={<Historico />} />
              <Route path="creditos" element={<Creditos />} />
              <Route path="conta" element={<Conta />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
      <Toaster richColors position="top-right" />
    </AuthProvider>
  );
}
