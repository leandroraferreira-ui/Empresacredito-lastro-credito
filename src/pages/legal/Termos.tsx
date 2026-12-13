import { LegalPage } from "./LegalPage";
import { MARCA } from "@/lib/catalogo";

export default function Termos() {
  return (
    <LegalPage titulo="Termos de Uso (B2B)" atualizado="13/12/2026">
      <p>Ao criar uma conta, a empresa cliente ("Cliente") concorda com estes termos com a {MARCA.razaoSocial} ("{MARCA.nome}").</p>
      <h2>1. Objeto</h2>
      <p>Disponibilização, mediante créditos pré-pagos, de relatórios de informação de crédito sobre CPF e CNPJ, fornecidos por terceiros licenciados.</p>
      <h2>2. Elegibilidade e validação</h2>
      <p>O serviço é destinado a pessoas jurídicas. O {MARCA.nome} pode solicitar documentos, recusar ou suspender cadastros a seu critério, especialmente em caso de inconsistência ou suspeita de fraude.</p>
      <h2>3. Uso permitido</h2>
      <ul>
        <li>Análise de crédito para venda a prazo, locação, concessão de crédito ou contratação de serviço.</li>
        <li>Cobrança de dívida existente e lícita.</li>
        <li>Avaliação de fornecedores e parceiros comerciais (CNPJ).</li>
      </ul>
      <h2>4. Uso proibido</h2>
      <ul>
        <li>Consultas por curiosidade, para localizar, monitorar ou perseguir pessoas, ou em disputas pessoais.</li>
        <li>Discriminação de qualquer natureza, inclusive em processos de emprego, salvo hipóteses legais.</li>
        <li>Revenda, compartilhamento ou publicação dos relatórios.</li>
        <li>Consultas automatizadas em massa fora da API contratada.</li>
      </ul>
      <h2>5. Finalidade e registro</h2>
      <p>A cada consulta o Cliente declara a finalidade e aceita este termo. Cada consulta é registrada com usuário, data, hora, IP e finalidade, e esses registros podem ser usados para responder a titulares e autoridades.</p>
      <h2>6. Créditos, preços e estornos</h2>
      <p>Os créditos são pré-pagos e debitados apenas por consulta concluída. Falhas técnicas do fornecedor geram estorno automático ao saldo. Preços podem ser alterados com aviso prévio no site; não há mensalidade.</p>
      <h2>7. Responsabilidades</h2>
      <p>O Cliente é o único responsável pelas decisões tomadas com base nos relatórios e pelo uso conforme a LGPD, figurando como controlador dos dados que consulta. O uso indevido gera bloqueio imediato, sem reembolso, e direito de regresso por eventuais danos.</p>
      <h2>8. Suspensão e encerramento</h2>
      <p>Qualquer parte pode encerrar a relação a qualquer momento. Saldo remanescente será devolvido, descontadas taxas de transação, salvo em caso de violação destes termos.</p>
      <h2>9. Foro</h2>
      <p>Fica eleito o foro da comarca da sede do {MARCA.nome}, com renúncia a qualquer outro.</p>
    </LegalPage>
  );
}
