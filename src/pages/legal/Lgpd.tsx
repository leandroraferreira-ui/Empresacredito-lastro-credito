import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { LegalPage } from "./LegalPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import { MARCA } from "@/lib/catalogo";
import { supabase } from "@/integrations/supabase/client";
import { cpfValido, formatarCPF, somenteDigitos } from "@/lib/documento";

const tiposPedido = [
  ["acesso", "Saber quais dados meus vocês tratam"],
  ["consultas", "Saber quais empresas consultaram meu CPF"],
  ["correcao", "Corrigir dados incorretos"],
  ["oposicao", "Me opor a um tratamento"],
  ["outro", "Outro assunto"],
] as const;

export default function Lgpd() {
  const [form, setForm] = useState({ nome: "", email: "", cpf: "", tipo: "acesso", mensagem: "" });
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [protocolo, setProtocolo] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.nome.trim().length < 3 || !/^\S+@\S+\.\S+$/.test(form.email) || !cpfValido(form.cpf)) {
      return setErro("Preencha nome, e-mail e um CPF válido.");
    }
    setErro("");
    setEnviando(true);
    const id = crypto.randomUUID();
    const { error } = await supabase.from("data_subject_requests").insert({
      id,
      full_name: form.nome.trim().slice(0, 120),
      email: form.email.trim().slice(0, 254),
      cpf: somenteDigitos(form.cpf),
      request_type: form.tipo,
      message: form.mensagem.trim().slice(0, 2000),
    });
    setEnviando(false);
    if (error) return setErro("Não foi possível enviar agora. Escreva para " + MARCA.emailDPO + ".");
    setProtocolo(id.slice(0, 8).toUpperCase());
  }

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: k === "cpf" ? formatarCPF(e.target.value) : e.target.value }));

  return (
    <LegalPage titulo="LGPD e direitos do titular" atualizado="13/12/2026">
      <h2>Quem somos</h2>
      <p>
        {MARCA.razaoSocial}, CNPJ {MARCA.cnpj}, {MARCA.endereco}. Atuamos como revendedor de informações de crédito de
        fornecedores licenciados. Não somos gestor de banco de dados do Cadastro Positivo.
      </p>
      <h2>Por que tratamos dados de pessoas consultadas</h2>
      <p>
        Exclusivamente para proteção do crédito (art. 7º, X, da LGPD): permitir que empresas validadas avaliem o risco antes
        de vender a prazo, alugar ou conceder crédito.
      </p>
      <h2>Origem dos dados</h2>
      <ul>
        <li>[Fornecedor 1 – nome, CNPJ e tipo de dado, a preencher após contrato]</li>
        <li>Protestos: centrais de cartórios de protesto, via fornecedor contratado.</li>
        <li>Dados de empresas: bases públicas da Receita Federal.</li>
      </ul>
      <h2>O que não fazemos</h2>
      <p>Não vendemos localização de pessoas, endereços, telefones, vínculos familiares ou dados de proprietários de veículos.</p>
      <h2>Encarregado (DPO)</h2>
      <p>[Nome do encarregado] · <a className="text-primary underline" href={`mailto:${MARCA.emailDPO}`}>{MARCA.emailDPO}</a></p>

      <h2 id="solicitacao">Faça sua solicitação</h2>
      <p className="text-sm text-muted-foreground">Respondemos em até 15 dias. Podemos pedir documento para confirmar sua identidade.</p>
      {protocolo ? (
        <p role="status" className="rounded-md border border-success/40 bg-success/10 p-4 text-sm">
          Solicitação registrada. Protocolo <strong>{protocolo}</strong>. Responderemos no e-mail informado.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="not-prose space-y-4 rounded-lg border p-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="t-nome" label="Nome completo"><Input id="t-nome" autoComplete="name" value={form.nome} onChange={set("nome")} /></Field>
            <Field id="t-cpf" label="CPF"><Input id="t-cpf" inputMode="numeric" value={form.cpf} onChange={set("cpf")} /></Field>
          </div>
          <Field id="t-email" label="E-mail para resposta"><Input id="t-email" type="email" autoComplete="email" value={form.email} onChange={set("email")} /></Field>
          <Field id="t-tipo" label="Tipo de solicitação">
            <Select id="t-tipo" value={form.tipo} onChange={set("tipo")}>
              {tiposPedido.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </Select>
          </Field>
          <Field id="t-msg" label="Detalhes (opcional)"><Textarea id="t-msg" maxLength={2000} value={form.mensagem} onChange={set("mensagem")} /></Field>
          {erro && <p role="alert" className="text-sm font-medium text-destructive">{erro}</p>}
          <Button type="submit" disabled={enviando}>{enviando && <Loader2 className="animate-spin" />} Enviar solicitação</Button>
        </form>
      )}
    </LegalPage>
  );
}
