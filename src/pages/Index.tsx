import { Link } from "react-router-dom";
import {
  ArrowRight, BadgeCheck, Building2, Check, ClipboardCheck, FileSearch, Gauge, Home, KeyRound,
  Lock, ScrollText, ShieldCheck, ShoppingBag, Store, Truck, Wallet, Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PRODUTOS } from "@/lib/catalogo";
import { centavosParaReais } from "@/lib/format";
import { cn } from "@/lib/utils";

const passos = [
  { icone: Building2, titulo: "Cadastre sua empresa", texto: "Crie a conta com o CNPJ. Validamos a empresa antes de liberar as consultas." },
  { icone: Wallet, titulo: "Adicione créditos", texto: "Recarga via Pix a partir de R$ 30. Sem mensalidade, sem fidelidade." },
  { icone: ClipboardCheck, titulo: "Informe a finalidade", texto: "Escolha o motivo da consulta. Fica registrado para sua segurança e a do consultado." },
  { icone: Zap, titulo: "Decida em segundos", texto: "Relatório claro, em linguagem simples, disponível no histórico por 90 dias." },
];

const publico = [
  { icone: Store, texto: "Lojas e comércio com venda a prazo" },
  { icone: Home, texto: "Imobiliárias e administradoras" },
  { icone: Truck, texto: "Locadoras de veículos e equipamentos" },
  { icone: ShoppingBag, texto: "Prestadores de serviço recorrente" },
  { icone: FileSearch, texto: "Escritórios de cobrança" },
  { icone: Gauge, texto: "Pequenas financeiras e cooperativas" },
];

const conformidade = [
  { icone: BadgeCheck, titulo: "Somente empresas validadas", texto: "Conferimos CNPJ, atividade e sócios antes de liberar o acesso. Nada de cadastro anônimo." },
  { icone: ScrollText, titulo: "Finalidade em cada consulta", texto: "O cliente declara o motivo e aceita o termo de uso a cada consulta. Tudo fica registrado." },
  { icone: KeyRound, titulo: "Trilha de auditoria", texto: "Data, hora, usuário, documento, IP e finalidade de cada consulta, para responder a qualquer titular." },
  { icone: Lock, titulo: "Segurança de ponta a ponta", texto: "Tráfego criptografado, dados mascarados no histórico, acesso por perfil e retenção mínima." },
  { icone: ShieldCheck, titulo: "Origem dos dados declarada", texto: "Trabalhamos apenas com fornecedores licenciados e informamos a origem dos dados na nossa página de LGPD." },
  { icone: FileSearch, titulo: "Sem localização de pessoas", texto: "Não vendemos busca de endereço, telefone ou parentes. Nosso produto é análise de crédito, e só isso." },
];

const perguntas = [
  { p: "Preciso pagar mensalidade?", r: "Não. Você compra créditos e paga apenas pelas consultas que fizer. O saldo não expira enquanto a conta estiver ativa." },
  { p: "Pessoa física pode usar?", r: "O serviço é voltado a empresas. Contas de pessoa física só são aceitas em casos justificados e passam por análise." },
  { p: "Para quais finalidades posso consultar?", r: "Análise de crédito: venda a prazo, locação, concessão de crédito, contratação de serviço recorrente, cobrança de dívida existente e avaliação de fornecedores. Curiosidade, disputas pessoais e revenda do relatório são proibidas." },
  { p: "De onde vêm os dados?", r: "De fornecedores de informação de crédito licenciados, com contrato que autoriza a revenda. A lista de fontes está na página de LGPD." },
  { p: "E se a consulta falhar?", r: "Se houver erro técnico do fornecedor, o valor volta automaticamente para o seu saldo." },
  { p: "O consultado fica sabendo?", r: "Qualquer pessoa pode pedir à nossa equipe de privacidade a relação de empresas que consultaram seu CPF, como garante a LGPD. Por isso registramos a finalidade de cada consulta." },
];

export default function Index() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />
        <div className="container relative grid items-center gap-12 py-20 md:grid-cols-[1.1fr_0.9fr] md:py-28">
          <div className="space-y-7">
            <Badge className="bg-accent/15 text-accent">Sem mensalidade · Pré-pago · Resultado imediato</Badge>
            <h1 className="text-4xl font-bold leading-[1.1] md:text-5xl lg:text-6xl">
              Venda a prazo com <span className="text-accent">segurança</span>, decida em segundos.
            </h1>
            <p className="max-w-xl text-lg text-primary-foreground/75">
              Consultas de CPF e CNPJ para análise de crédito, com preço transparente, cadastro empresarial
              validado e conformidade com a LGPD em cada etapa.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" variant="accent" asChild>
                <Link to="/cadastro">Criar conta da empresa <ArrowRight /></Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/25 bg-transparent text-white hover:bg-white/10" asChild>
                <a href="#consultas">Ver consultas e preços</a>
              </Button>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-primary-foreground/70">
              {["Recarga mínima de R$ 30", "Pix com crédito na hora", "Estorno automático em falha"].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" /> {t}</li>
              ))}
            </ul>
          </div>

          {/* Prévia de relatório */}
          <div className="relative" aria-hidden="true">
            <div className="absolute -inset-4 rounded-2xl bg-accent/20 blur-2xl" />
            <Card className="relative border-0 text-foreground shadow-2xl">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardDescription>Restrições + Score CPF</CardDescription>
                  <Badge variant="success">Baixo risco</Badge>
                </div>
                <CardTitle className="font-mono text-base">***.456.789-**</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <div className="mb-2 flex items-end justify-between">
                    <span className="text-sm text-muted-foreground">Score de crédito</span>
                    <span className="text-3xl font-bold text-primary">782</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-gradient-to-r from-destructive via-warning to-success">
                    <div className="relative h-full" style={{ width: "78.2%" }}>
                      <span className="absolute -right-1.5 -top-1 h-4.5 h-[18px] w-3 rounded-sm border-2 border-white bg-primary shadow" />
                    </div>
                  </div>
                </div>
                <dl className="grid grid-cols-3 gap-3 text-center">
                  {[["0", "Pendências"], ["0", "Protestos"], ["0", "Cheques"]].map(([n, r]) => (
                    <div key={r} className="rounded-md bg-muted p-3">
                      <dd className="text-xl font-semibold">{n}</dd>
                      <dt className="text-xs text-muted-foreground">{r}</dt>
                    </div>
                  ))}
                </dl>
                <p className="rounded-md bg-secondary p-3 text-sm text-secondary-foreground">
                  Sem restrições. Perfil compatível com venda a prazo.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="scroll-mt-20 py-20">
        <div className="container">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">Como funciona</h2>
            <p className="mt-3 text-muted-foreground">Do cadastro ao relatório em quatro passos.</p>
          </div>
          <ol className="grid gap-6 md:grid-cols-4">
            {passos.map(({ icone: Icone, titulo, texto }, i) => (
              <li key={titulo} className="relative rounded-lg border bg-card p-6">
                <span className="absolute right-5 top-5 text-4xl font-bold text-muted">{i + 1}</span>
                <Icone className="mb-4 h-8 w-8 text-primary" aria-hidden="true" />
                <h3 className="mb-2 font-semibold">{titulo}</h3>
                <p className="text-sm text-muted-foreground">{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Consultas */}
      <section id="consultas" className="scroll-mt-20 bg-muted/50 py-20">
        <div className="container">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">Consultas e preços</h2>
            <p className="mt-3 text-muted-foreground">Preço por consulta, descontado do seu saldo. Sem taxa de adesão.</p>
          </div>
          {(["cpf", "cnpj"] as const).map((tipo) => (
            <div key={tipo} className="mb-12 last:mb-0">
              <h3 className="mb-5 text-lg font-semibold">{tipo === "cpf" ? "Pessoa física (CPF)" : "Pessoa jurídica (CNPJ)"}</h3>
              <div className={cn("grid gap-5", tipo === "cpf" ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2 lg:max-w-[50%] lg:pr-2.5")}>
                {PRODUTOS.filter((p) => p.tipo === tipo).map((p) => (
                  <Card key={p.codigo} className={cn("flex flex-col", p.destaque && "border-primary ring-1 ring-primary")}>
                    <CardHeader>
                      {p.destaque && <Badge className="mb-1 w-fit">Mais escolhida</Badge>}
                      <CardTitle className="text-base">{p.nome}</CardTitle>
                      <CardDescription>{p.descricao}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="mb-4 text-3xl font-bold text-primary">{centavosParaReais(p.precoCentavos)}</p>
                      <ul className="space-y-2 text-sm">
                        {p.itens.map((item) => (
                          <li key={item} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {item}</li>
                        ))}
                      </ul>
                    </CardContent>
                    <CardFooter>
                      <Button variant={p.destaque ? "default" : "outline"} className="w-full" asChild>
                        <Link to="/cadastro">Consultar</Link>
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          ))}
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Em breve: histórico de veículo (sem dados do proprietário), cobrança digital, protesto de dívidas e API.
          </p>
        </div>
      </section>

      {/* Para quem */}
      <section className="py-20">
        <div className="container grid items-center gap-12 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">Feito para quem vende a prazo</h2>
            <p className="mt-4 text-muted-foreground">
              Pequenas e médias empresas que precisam analisar crédito antes de vender, alugar ou contratar, mas não
              têm contrato direto com um birô.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {publico.map(({ icone: Icone, texto }) => (
              <li key={texto} className="flex items-center gap-3 rounded-lg border p-4 text-sm">
                <Icone className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /> {texto}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Conformidade */}
      <section id="conformidade" className="scroll-mt-20 bg-secondary py-20">
        <div className="container">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">Conformidade não é detalhe</h2>
            <p className="mt-3 text-muted-foreground">
              Dados de crédito exigem responsabilidade. É por isso que empresas sérias escolhem a {"Lastro"}.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {conformidade.map(({ icone: Icone, titulo, texto }) => (
              <div key={titulo} className="rounded-lg bg-background p-6 shadow-sm">
                <Icone className="mb-4 h-7 w-7 text-primary" aria-hidden="true" />
                <h3 className="mb-2 font-semibold">{titulo}</h3>
                <p className="text-sm text-muted-foreground">{texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="perguntas" className="scroll-mt-20 py-20">
        <div className="container max-w-3xl">
          <h2 className="mb-10 text-center text-3xl font-bold md:text-4xl">Perguntas frequentes</h2>
          <div className="divide-y rounded-lg border">
            {perguntas.map(({ p, r }) => (
              <details key={p} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {p}
                  <span className="text-xl text-muted-foreground transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">{r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20">
        <div className="container">
          <div className="flex flex-col items-center gap-6 rounded-2xl bg-primary px-6 py-14 text-center text-primary-foreground">
            <h2 className="max-w-2xl text-3xl font-bold">Comece hoje. Pague só pelo que consultar.</h2>
            <p className="max-w-xl text-primary-foreground/75">Cadastro gratuito. Liberação após validação do CNPJ.</p>
            <Button size="lg" variant="accent" asChild>
              <Link to="/cadastro">Criar conta da empresa <ArrowRight /></Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
