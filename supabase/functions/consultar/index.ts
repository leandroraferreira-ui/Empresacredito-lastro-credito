import { clienteAdmin, usuarioDaRequisicao } from "../_shared/supabase.ts";
import { corsHeaders, hmacHex, ipCliente, json, lerJson } from "../_shared/http.ts";
import { cnpjValido, cpfValido, mascarar } from "../_shared/documento.ts";
import { provedorAtivo } from "../_shared/provedor.ts";

const FINALIDADES = new Set(["venda_prazo", "locacao", "concessao_credito", "contratacao_servico", "cobranca", "fornecedor"]);
const PRODUTOS: Record<string, "cpf" | "cnpj"> = {
  cpf_restricoes: "cpf", cpf_score: "cpf", cpf_protestos: "cpf", cpf_completa: "cpf",
  cnpj_restricoes: "cnpj", cnpj_completa: "cnpj",
};
const MENSAGENS: Record<string, [number, string]> = {
  EMPRESA_NAO_ENCONTRADA: [403, "Conta sem empresa vinculada."],
  EMPRESA_NAO_VERIFICADA: [403, "Sua empresa ainda não foi validada para consultas."],
  PRODUTO_INVALIDO: [400, "Tipo de consulta indisponível."],
  SALDO_INSUFICIENTE: [402, "Saldo insuficiente. Adicione créditos para continuar."],
  LIMITE_POR_MINUTO: [429, "Muitas consultas em pouco tempo. Aguarde um minuto."],
  LIMITE_DIARIO: [429, "Limite diário de consultas atingido. Fale com o suporte para ampliar."],
};

interface Corpo { produto?: string; documento?: string; finalidade?: string; aceite_termo?: boolean }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders(req) });
  if (req.method !== "POST") return json(req, { erro: "Método não permitido." }, 405);

  const user = await usuarioDaRequisicao(req);
  if (!user) return json(req, { erro: "Sessão expirada. Entre novamente." }, 401);

  const corpo = await lerJson<Corpo>(req);
  const produto = corpo?.produto ?? "";
  const documento = (corpo?.documento ?? "").replace(/\D/g, "");
  const finalidade = corpo?.finalidade ?? "";
  const tipo = PRODUTOS[produto];

  if (!tipo) return json(req, { erro: "Tipo de consulta inválido." }, 400);
  if (tipo === "cpf" ? !cpfValido(documento) : !cnpjValido(documento)) return json(req, { erro: "Documento inválido." }, 400);
  if (!FINALIDADES.has(finalidade)) return json(req, { erro: "Finalidade inválida." }, 400);
  if (corpo?.aceite_termo !== true) return json(req, { erro: "É preciso aceitar o termo de finalidade." }, 400);

  const pepper = Deno.env.get("DOCUMENT_PEPPER");
  if (!pepper || pepper.length < 32) {
    console.error("DOCUMENT_PEPPER ausente ou curto");
    return json(req, { erro: "Serviço indisponível." }, 503);
  }

  const admin = clienteAdmin();
  const ip = ipCliente(req);
  const userAgent = req.headers.get("user-agent")?.slice(0, 300) ?? null;
  const docHash = await hmacHex(pepper, documento);

  // Fase 1: reserva atômica do valor.
  const { data: consultaId, error: errReserva } = await admin.rpc("reservar_consulta", {
    p_user: user.id, p_product: produto, p_doc_hash: docHash, p_doc_masked: mascarar(documento), p_purpose: finalidade,
  });
  if (errReserva || !consultaId) {
    const codigo = Object.keys(MENSAGENS).find((k) => errReserva?.message?.includes(k));
    await admin.from("audit_logs").insert({
      user_id: user.id, action: "consulta_recusada", target: produto, ip, user_agent: userAgent,
      metadata: { motivo: codigo ?? "erro_interno", finalidade },
    });
    if (!codigo) console.error("reservar_consulta", errReserva);
    const [status, msg] = codigo ? MENSAGENS[codigo] : [500, "Não foi possível iniciar a consulta."];
    return json(req, { erro: msg }, status);
  }

  // Fase 2: chama o fornecedor com timeout; em falha, estorna.
  const provedor = provedorAtivo();
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), 15000);
  try {
    const resultado = await provedor.consultar({ produto, documento, tipo }, controle.signal);
    const { error } = await admin.rpc("concluir_consulta", { p_id: consultaId, p_result: resultado, p_provider: provedor.nome });
    if (error) throw error;
    await admin.from("audit_logs").insert({
      user_id: user.id, action: "consulta_concluida", target: consultaId, ip, user_agent: userAgent,
      metadata: { produto, finalidade, doc_hash: docHash, provedor: provedor.nome },
    });
    return json(req, { id: consultaId });
  } catch (e) {
    console.error("falha no provedor", e instanceof Error ? e.message : e);
    await admin.rpc("estornar_consulta", { p_id: consultaId });
    await admin.from("audit_logs").insert({
      user_id: user.id, action: "consulta_estornada", target: consultaId, ip, user_agent: userAgent,
      metadata: { produto, finalidade },
    });
    return json(req, { erro: "O fornecedor de dados não respondeu. O valor foi devolvido ao seu saldo." }, 502);
  } finally {
    clearTimeout(timer);
  }
});
