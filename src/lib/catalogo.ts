/**
 * Catálogo exibido no site. O preço cobrado é SEMPRE o da tabela `products` no banco;
 * estes valores servem apenas para a vitrine e devem ser mantidos iguais à migração.
 */
export type TipoDocumento = "cpf" | "cnpj";

export interface Produto {
  codigo: string;
  nome: string;
  tipo: TipoDocumento;
  precoCentavos: number;
  descricao: string;
  itens: string[];
  destaque?: boolean;
}

export const PRODUTOS: Produto[] = [
  {
    codigo: "cpf_restricoes",
    nome: "Restrições CPF",
    tipo: "cpf",
    precoCentavos: 1490,
    descricao: "Dívidas e pendências financeiras registradas.",
    itens: ["Pendências financeiras", "Cheques sem fundo", "Situação cadastral"],
  },
  {
    codigo: "cpf_score",
    nome: "Restrições + Score CPF",
    tipo: "cpf",
    precoCentavos: 2490,
    descricao: "Pendências e pontuação de risco de crédito.",
    itens: ["Tudo da consulta de restrições", "Score de crédito (0 a 1000)", "Faixa de risco"],
    destaque: true,
  },
  {
    codigo: "cpf_protestos",
    nome: "Protesto nacional CPF",
    tipo: "cpf",
    precoCentavos: 1490,
    descricao: "Protestos em cartórios de todo o país.",
    itens: ["Quantidade de protestos", "Valores e cartórios", "Datas dos registros"],
  },
  {
    codigo: "cpf_completa",
    nome: "Completa CPF",
    tipo: "cpf",
    precoCentavos: 3990,
    descricao: "Visão completa para decisões de maior valor.",
    itens: ["Score e restrições", "Protestos nacionais", "Identificação cadastral", "Recomendação de risco"],
  },
  {
    codigo: "cnpj_restricoes",
    nome: "Restrições CNPJ",
    tipo: "cnpj",
    precoCentavos: 1790,
    descricao: "Débitos, score empresarial e protestos.",
    itens: ["Pendências financeiras", "Score empresarial", "Protestos"],
  },
  {
    codigo: "cnpj_completa",
    nome: "Completa CNPJ",
    tipo: "cnpj",
    precoCentavos: 3490,
    descricao: "Situação cadastral, quadro societário e restrições.",
    itens: ["Dados cadastrais da Receita", "Quadro societário", "Restrições e protestos", "Score empresarial"],
    destaque: true,
  },
];

export const FINALIDADES = [
  { valor: "venda_prazo", rotulo: "Venda a prazo / crediário" },
  { valor: "locacao", rotulo: "Locação de imóvel ou bem" },
  { valor: "concessao_credito", rotulo: "Concessão de crédito ou financiamento" },
  { valor: "contratacao_servico", rotulo: "Contratação de serviço recorrente" },
  { valor: "cobranca", rotulo: "Cobrança de dívida existente" },
  { valor: "fornecedor", rotulo: "Avaliação de fornecedor ou parceiro (CNPJ)" },
] as const;

export type Finalidade = (typeof FINALIDADES)[number]["valor"];

export const PACOTES_RECARGA = [
  { valorCentavos: 3000, bonusCentavos: 0 },
  { valorCentavos: 10000, bonusCentavos: 500 },
  { valorCentavos: 30000, bonusCentavos: 2500 },
  { valorCentavos: 100000, bonusCentavos: 12000 },
];

export const MARCA = {
  nome: "Lastro",
  descricao: "Análise de crédito para empresas",
  emailContato: "contato@exemplo.com.br",
  emailDPO: "privacidade@exemplo.com.br",
  whatsapp: "", // ex.: "5511999999999"
  razaoSocial: "[RAZÃO SOCIAL A DEFINIR] LTDA",
  cnpj: "[CNPJ A DEFINIR]",
  endereco: "[Endereço a definir]",
};

export const nomeProduto = (codigo: string) => PRODUTOS.find((p) => p.codigo === codigo)?.nome ?? codigo;
export const rotuloFinalidade = (valor: string) => FINALIDADES.find((f) => f.valor === valor)?.rotulo ?? valor;
