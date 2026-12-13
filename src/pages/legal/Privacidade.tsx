import { Link } from "react-router-dom";
import { LegalPage } from "./LegalPage";
import { MARCA } from "@/lib/catalogo";

export default function Privacidade() {
  return (
    <LegalPage titulo="Política de Privacidade" atualizado="13/12/2026">
      <p>
        Esta política explica como a {MARCA.razaoSocial} ("{MARCA.nome}"), CNPJ {MARCA.cnpj}, trata dados pessoais de
        clientes, usuários do site e pessoas consultadas, nos termos da Lei 13.709/2018 (LGPD).
      </p>
      <h2>1. Dados de clientes e usuários</h2>
      <ul>
        <li>Cadastro: nome, e-mail, CNPJ e razão social da empresa.</li>
        <li>Uso: registros de acesso, IP, navegador, consultas realizadas e finalidade declarada.</li>
        <li>Pagamento: dados da transação Pix fornecidos pelo intermediador de pagamento. Não armazenamos dados de cartão.</li>
      </ul>
      <p>Bases legais: execução de contrato, cumprimento de obrigação legal e legítimo interesse (prevenção a fraude e segurança).</p>
      <h2>2. Dados das pessoas consultadas</h2>
      <p>
        Os dados exibidos nos relatórios vêm de fornecedores de informação de crédito licenciados. São tratados com base na
        proteção do crédito (art. 7º, X, da LGPD), exclusivamente para análise de crédito pelas empresas clientes. Saiba mais na
        página <Link to="/lgpd" className="text-primary underline">LGPD e direitos do titular</Link>.
      </p>
      <h2>3. Compartilhamento</h2>
      <p>
        Compartilhamos dados apenas com fornecedores de dados de crédito, provedores de infraestrutura e de pagamento, sob
        contrato com cláusulas de proteção de dados, e com autoridades quando houver obrigação legal. Não vendemos dados de
        clientes.
      </p>
      <h2>4. Retenção</h2>
      <ul>
        <li>Conteúdo dos relatórios: 90 dias, depois é descartado.</li>
        <li>Registro da consulta (quem, quando, finalidade, documento mascarado): 5 anos, para auditoria e atendimento a titulares.</li>
        <li>Dados de cadastro e financeiros: durante o contrato e pelos prazos legais e fiscais.</li>
      </ul>
      <h2>5. Segurança</h2>
      <p>
        Criptografia em trânsito e em repouso, controle de acesso por perfil, isolamento dos dados de cada cliente no banco,
        registro de auditoria e monitoramento de uso anômalo.
      </p>
      <h2>6. Cookies</h2>
      <p>Usamos apenas armazenamento local estritamente necessário para manter sua sessão. Não usamos cookies de publicidade nesta versão.</p>
      <h2>7. Seus direitos e contato</h2>
      <p>
        Você pode solicitar acesso, correção, anonimização, portabilidade, informação sobre compartilhamento e eliminação,
        nos limites da lei. Encarregado (DPO): <a className="text-primary underline" href={`mailto:${MARCA.emailDPO}`}>{MARCA.emailDPO}</a>.
      </p>
    </LegalPage>
  );
}
