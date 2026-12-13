import { clienteAdmin, usuarioDaRequisicao } from "../_shared/supabase.ts";
import { corsHeaders, ipCliente, json, lerJson } from "../_shared/http.ts";

// Valores e bônus definidos NO SERVIDOR (o front só escolhe uma opção).
const PACOTES: Record<number, number> = { 3000: 0, 10000: 500, 30000: 2500, 100000: 12000 };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders(req) });
  if (req.method !== "POST") return json(req, { erro: "Método não permitido." }, 405);

  const user = await usuarioDaRequisicao(req);
  if (!user) return json(req, { erro: "Sessão expirada." }, 401);

  const corpo = await lerJson<{ valor_centavos?: number }>(req);
  const valor = Number(corpo?.valor_centavos);
  if (!(valor in PACOTES)) return json(req, { erro: "Valor de recarga inválido." }, 400);

  const admin = clienteAdmin();
  const { data: empresa } = await admin.from("companies").select("id, status").eq("owner_id", user.id).maybeSingle();
  if (!empresa) return json(req, { erro: "Conta sem empresa vinculada." }, 403);
  if (empresa.status === "bloqueada") return json(req, { erro: "Conta bloqueada." }, 403);

  // Limite de pedidos pendentes para evitar abuso.
  const { count } = await admin.from("payment_orders").select("id", { count: "exact", head: true })
    .eq("company_id", empresa.id).eq("status", "pendente").gte("created_at", new Date(Date.now() - 3600_000).toISOString());
  if ((count ?? 0) >= 5) return json(req, { erro: "Muitos pedidos pendentes. Aguarde alguns minutos." }, 429);

  const { data: pedido, error } = await admin.from("payment_orders").insert({
    company_id: empresa.id, user_id: user.id, amount_cents: valor, bonus_cents: PACOTES[valor],
    gateway: Deno.env.get("PAYMENT_GATEWAY") ?? null,
  }).select("id").single();
  if (error || !pedido) return json(req, { erro: "Não foi possível criar o pedido." }, 500);

  await admin.from("audit_logs").insert({
    company_id: empresa.id, user_id: user.id, action: "pedido_criado", target: pedido.id,
    ip: ipCliente(req), metadata: { valor },
  });

  // ------------------------------------------------------------------
  // Integração com o gateway de pagamento (Mercado Pago, Asaas, Pagar.me, Efí…)
  // 1. Crie a cobrança Pix no gateway com external_reference = pedido.id e valor = valor/100.
  // 2. Grave o id da cobrança em payment_orders.gateway_ref.
  // 3. Devolva o "copia e cola" e o QR Code em base64.
  // O crédito só acontece no webhook-pagamento, nunca aqui.
  // ------------------------------------------------------------------
  if (!Deno.env.get("PAYMENT_GATEWAY")) {
    return json(req, {
      pedido_id: pedido.id,
      mensagem: "Pedido registrado. O gateway de pagamento ainda não foi configurado neste ambiente.",
    });
  }
  return json(req, { erro: "Gateway configurado, mas a integração ainda não foi implementada." }, 501);
});
