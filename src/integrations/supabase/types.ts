export type StatusEmpresa = "pendente" | "verificada" | "bloqueada";

export interface Empresa {
  id: string;
  cnpj: string;
  razao_social: string;
  status: StatusEmpresa;
  created_at: string;
}

export interface Consulta {
  id: string;
  product_code: string;
  document_masked: string;
  purpose: string;
  price_cents: number;
  status: "processando" | "concluida" | "estornada";
  result: Record<string, unknown> | null;
  created_at: string;
  expires_at: string;
}

export interface MovimentoCarteira {
  id: string;
  amount_cents: number;
  kind: "recarga" | "bonus" | "consulta" | "estorno" | "ajuste";
  description: string;
  created_at: string;
}
