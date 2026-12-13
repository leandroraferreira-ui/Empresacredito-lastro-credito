import { clienteAdmin } from "../_shared/supabase.ts";
import { hmacHex, iguaisSeguro } from "../_shared/http.ts";

/**
 * Recebe a confirmação de pagamento do gateway (chamada servidor-a-servidor).
 * Segurança: assinatura HMAC-SHA256 do corpo bruto no cabeçalho x-signature,
 * crédito idempotente no banco e conferência do valor pago.
 * Adapte a verificação de assinatura ao esquema do gateway escolhido.
 */
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("método não permitido", { status: 405 });

  const segredo = Deno.env.get("WEBHOOK_SECRET");
  if (!segredo || segredo.length < 32) return new Response("indisponível", { status: 503 });

  const bruto = await req.text();
  if (bruto.length > 16_384) return new Response("corpo grande demais", { status: 413 });

  const recebida = (req.headers.get("x-signature") ?? "").toLowerCase();
  const esperada = await hmacHex(segredo, bruto);
  if (!iguaisSeguro(recebida, esperada)) return new Response("assinatura inválida", { status: 401 });

  let evento: { pedido_id?: string; gateway_ref?: string; status?: string; valor_centavos?: number };
  try {
    evento = JSON.parse(bruto);
  } catch {
    return new Response("json inválido", { status: 400 });
  }
  if (!evento.pedido_id || !/^[0-9a-f-]{36}$/i.test(evento.pedido_id)) return new Response("pedido inválido", { status: 400 });
  if (evento.status !== "pago") return new Response("ignorado", { status: 200 });

  const admin = clienteAdmin();
  const { error } = await admin.rpc("creditar_pedido", {
    p_order: evento.pedido_id,
    p_gateway_ref: evento.gateway_ref?.slice(0, 120) ?? null,
    p_amount: Number(evento.valor_centavos),
  });
  if (error) {
    console.error("creditar_pedido", error.message);
    await admin.from("audit_logs").insert({ action: "webhook_rejeitado", target: evento.pedido_id, metadata: { motivo: error.message } });
    // 4xx para erros de negócio (gateway não deve reenviar indefinidamente).
    return new Response("rejeitado", { status: 422 });
  }
  return new Response("ok", { status: 200 });
});
