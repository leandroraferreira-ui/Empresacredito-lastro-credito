# Lastro · Consultas de crédito para empresas

Site e plataforma (MVP) de consultas de CPF/CNPJ para análise de crédito, pré-pagas e sem mensalidade.
Stack no padrão **Lovable**: React + Vite + TypeScript + Tailwind CSS + componentes shadcn/ui + **Supabase**
(Auth, Postgres com RLS e Edge Functions).

> "Lastro" é um nome provisório. Antes de usar, faça busca de anterioridade no INPI (seção 4 do plano).

## O que já está pronto

| Área | Conteúdo |
|---|---|
| Site | Landing (como funciona, preços, público, conformidade, FAQ), Privacidade, Termos B2B, LGPD com formulário do titular |
| Conta | Cadastro com CNPJ validado (dígito verificador no front e no banco), login, recuperação de senha, confirmação de e-mail |
| Painel | Visão geral, nova consulta com **finalidade obrigatória + termo**, relatório, histórico paginado, créditos via Pix, dados da empresa |
| Backend | Esquema SQL com RLS, débito em 2 fases (reserva → conclusão/estorno), webhook de pagamento idempotente, auditoria, retenção de 90 dias |
| Fornecedor | Camada `provedor.ts` com **sandbox** (dados fictícios, determinísticos) e modelo HTTP para o fornecedor real |

Fora do escopo de propósito (seção 2 do plano): localização de pessoas, telefone/endereço, dados de proprietário de veículo.

## Segurança (resumo)

- **Navegador só lê.** Saldo, consultas e auditoria só mudam por funções `SECURITY DEFINER` executáveis apenas pela `service_role`.
- **RLS em todas as tabelas**; cada empresa vê apenas os próprios dados. `audit_logs` é inacessível ao navegador.
- **Preço vem do banco**, nunca do front. Bônus de recarga é definido no servidor.
- **Sem saldo negativo nem cobrança de consulta com falha**: lock na carteira, reserva e estorno automático (idempotente).
- **Antiabuso**: 15 consultas/minuto e 300/dia por empresa; 5 pedidos Pix pendentes/hora; 5 solicitações de titular/dia por e-mail.
- **Minimização**: documento salvo como HMAC-SHA256 com pepper secreto + versão mascarada (`***.982.247-**`); relatório apagado após 90 dias, registro mantido para auditoria.
- **Webhook** com assinatura HMAC em tempo constante, limite de tamanho e conferência do valor pago.
- **Cabeçalhos HTTP**: CSP restritiva, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy` (`vercel.json` e `public/_headers`).
- **Auth**: PKCE, senha mínima de 10 caracteres com variedade, confirmação de e-mail, mensagens que não revelam se o e-mail existe.
- **CORS** das Edge Functions limitado à lista `ALLOWED_ORIGINS`.
- **Empresa começa `pendente`**: consultas só após validação manual (KYC B2B).

## Como rodar

```bash
npm install
cp .env.example .env          # preencha URL e chave anon do Supabase
npm run dev                   # http://localhost:8080
npm test                      # testes de validação de CPF/CNPJ e senha
npm run build
```

### Supabase

```bash
supabase link --project-ref SEU_PROJETO
supabase db push                                   # aplica supabase/migrations
cp supabase/functions/.env.example supabase/functions/.env
#   gere os segredos: openssl rand -hex 32  (DOCUMENT_PEPPER e WEBHOOK_SECRET)
supabase secrets set --env-file supabase/functions/.env
supabase functions deploy consultar
supabase functions deploy criar-pedido
supabase functions deploy webhook-pagamento --no-verify-jwt
```

No painel do Supabase: Authentication → URL Configuration (site e redirects `/painel` e `/nova-senha`);
habilite `pg_cron` e agende `select public.aplicar_retencao()` (comando no fim da migração).

**Liberar uma empresa após o KYC** (SQL Editor):

```sql
update companies set status = 'verificada', verified_at = now(), verified_by = 'nome do analista'
where cnpj = '11222333000181';
```

**Testar recarga sem gateway** (simula o webhook):

```bash
BODY='{"pedido_id":"<uuid do pedido>","status":"pago","valor_centavos":10000,"gateway_ref":"teste-1"}'
SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$WEBHOOK_SECRET" -hex | cut -d' ' -f2)
curl -X POST "$SUPABASE_URL/functions/v1/webhook-pagamento" -H "x-signature: $SIG" -d "$BODY"
```

## Usar no Lovable

Suba este repositório no GitHub e importe no Lovable (ou conecte o projeto Lovable ao repositório).
Conecte o Supabase pela integração nativa; a migração e as funções estão nas pastas padrão.

## Pendências antes de produção

1. Contrato com fornecedor de dados → implementar o mapeamento em `supabase/functions/_shared/provedor.ts` e usar `DATA_PROVIDER=fornecedor`.
2. Gateway Pix (Mercado Pago, Asaas, Efí, Pagar.me…) → completar `criar-pedido` e adaptar a assinatura em `webhook-pagamento`.
3. Revisão jurídica dos textos legais (marcados como minuta) e dados da empresa em `src/lib/catalogo.ts` (`MARCA`).
4. Painel administrativo (KYC, bloqueios, solicitações de titulares), multiusuário por empresa, 2FA (Supabase MFA).
5. Captcha no cadastro e no formulário do titular (ex.: Cloudflare Turnstile, já suportado pelo Supabase Auth).
6. Teste de invasão antes do lançamento.
