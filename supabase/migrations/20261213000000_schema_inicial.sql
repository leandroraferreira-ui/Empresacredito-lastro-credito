-- =====================================================================
-- Lastro · esquema inicial
-- Princípios:
--   1. RLS em todas as tabelas. O navegador só LÊ os dados da própria empresa.
--   2. Saldo, consultas e auditoria só mudam por funções SECURITY DEFINER
--      executáveis apenas pela service_role (Edge Functions).
--   3. Débito em duas fases (reserva -> conclusão/estorno) com lock de linha,
--      para nunca cobrar consulta que falhou nem permitir saldo negativo.
-- =====================================================================

-- gen_random_uuid() é nativo no Postgres 13+ (Supabase usa 15+).

-- ---------------------------------------------------------------------
-- Validação de CNPJ no banco (mesma regra do front e da Edge Function)
-- ---------------------------------------------------------------------
create or replace function public.cnpj_valido(p text)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
  d int[];
  pesos1 int[] := array[5,4,3,2,9,8,7,6,5,4,3,2];
  pesos2 int[] := array[6,5,4,3,2,9,8,7,6,5,4,3,2];
  soma int; r int; dv1 int; dv2 int; i int;
begin
  if p is null or p !~ '^\d{14}$' or p ~ '^(\d)\1{13}$' then return false; end if;
  d := string_to_array(p, null)::int[];
  soma := 0; for i in 1..12 loop soma := soma + d[i] * pesos1[i]; end loop;
  r := soma % 11; dv1 := case when r < 2 then 0 else 11 - r end;
  soma := 0; for i in 1..13 loop soma := soma + d[i] * pesos2[i]; end loop;
  r := soma % 11; dv2 := case when r < 2 then 0 else 11 - r end;
  return d[13] = dv1 and d[14] = dv2;
end $$;

-- ---------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------
create type public.company_status as enum ('pendente', 'verificada', 'bloqueada');

create table public.companies (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null unique references auth.users(id) on delete restrict,
  cnpj          char(14) not null unique check (public.cnpj_valido(cnpj)),
  razao_social  text not null check (char_length(razao_social) between 3 and 200),
  responsavel   text check (char_length(responsavel) <= 120),
  status        public.company_status not null default 'pendente',
  verified_at   timestamptz,
  verified_by   text,
  created_at    timestamptz not null default now()
);

create table public.wallets (
  company_id     uuid primary key references public.companies(id) on delete restrict,
  balance_cents  bigint not null default 0 check (balance_cents >= 0),
  updated_at     timestamptz not null default now()
);

create table public.products (
  code         text primary key,
  name         text not null,
  doc_type     text not null check (doc_type in ('cpf', 'cnpj')),
  price_cents  integer not null check (price_cents > 0),
  active       boolean not null default true
);

create table public.consultations (
  id               uuid primary key default gen_random_uuid(),
  company_id       uuid not null references public.companies(id) on delete restrict,
  user_id          uuid not null references auth.users(id) on delete restrict,
  product_code     text not null references public.products(code),
  document_hash    text not null,               -- HMAC-SHA256 com pepper secreto (não reversível)
  document_masked  text not null,               -- ex.: ***.456.789-**
  purpose          text not null check (purpose in
                     ('venda_prazo','locacao','concessao_credito','contratacao_servico','cobranca','fornecedor')),
  terms_accepted   boolean not null check (terms_accepted),
  price_cents      integer not null check (price_cents > 0),
  status           text not null default 'processando' check (status in ('processando','concluida','estornada')),
  result           jsonb,
  provider         text,
  created_at       timestamptz not null default now(),
  completed_at     timestamptz,
  expires_at       timestamptz not null default now() + interval '90 days'
);
create index consultations_company_created_idx on public.consultations (company_id, created_at desc);
create index consultations_document_hash_idx on public.consultations (document_hash);

create table public.wallet_transactions (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references public.companies(id) on delete restrict,
  amount_cents  bigint not null check (amount_cents <> 0),
  kind          text not null check (kind in ('recarga','bonus','consulta','estorno','ajuste')),
  description   text not null,
  reference_id  uuid,
  created_at    timestamptz not null default now()
);
create index wallet_tx_company_created_idx on public.wallet_transactions (company_id, created_at desc);
-- Idempotência: um pedido de recarga só credita uma vez; uma consulta só estorna uma vez.
create unique index wallet_tx_unica_idx on public.wallet_transactions (kind, reference_id)
  where kind in ('recarga', 'bonus', 'estorno');

create table public.payment_orders (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references public.companies(id) on delete restrict,
  user_id       uuid not null references auth.users(id) on delete restrict,
  amount_cents  integer not null check (amount_cents >= 3000 and amount_cents <= 500000),
  bonus_cents   integer not null default 0 check (bonus_cents >= 0),
  status        text not null default 'pendente' check (status in ('pendente','pago','expirado','cancelado')),
  gateway       text,
  gateway_ref   text unique,
  created_at    timestamptz not null default now(),
  paid_at       timestamptz
);
create index payment_orders_company_idx on public.payment_orders (company_id, created_at desc);

create table public.audit_logs (
  id          bigint generated always as identity primary key,
  company_id  uuid,
  user_id     uuid,
  action      text not null,
  target      text,
  ip          inet,
  user_agent  text,
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index audit_logs_company_idx on public.audit_logs (company_id, created_at desc);

create table public.data_subject_requests (
  id            uuid primary key default gen_random_uuid(),
  full_name     text not null check (char_length(full_name) between 3 and 120),
  email         text not null check (char_length(email) <= 254 and email ~* '^\S+@\S+\.\S+$'),
  cpf           char(11) not null check (cpf ~ '^\d{11}$'),
  request_type  text not null check (request_type in ('acesso','consultas','correcao','oposicao','outro')),
  message       text not null default '' check (char_length(message) <= 2000),
  status        text not null default 'aberta' check (status in ('aberta','em_andamento','respondida')),
  created_at    timestamptz not null default now()
);

-- Anti-spam no canal do titular: no máximo 5 solicitações por e-mail em 24 h.
create or replace function public.limitar_solicitacoes_titular()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.data_subject_requests
       where lower(email) = lower(new.email) and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'LIMITE_SOLICITACOES';
  end if;
  new.status := 'aberta';
  new.created_at := now();
  return new;
end $$;
create trigger trg_limitar_solicitacoes before insert on public.data_subject_requests
  for each row execute function public.limitar_solicitacoes_titular();

-- ---------------------------------------------------------------------
-- Catálogo (fonte da verdade dos preços)
-- ---------------------------------------------------------------------
insert into public.products (code, name, doc_type, price_cents) values
  ('cpf_restricoes',  'Restrições CPF',          'cpf',  1490),
  ('cpf_score',       'Restrições + Score CPF',  'cpf',  2490),
  ('cpf_protestos',   'Protesto nacional CPF',   'cpf',  1490),
  ('cpf_completa',    'Completa CPF',            'cpf',  3990),
  ('cnpj_restricoes', 'Restrições CNPJ',         'cnpj', 1790),
  ('cnpj_completa',   'Completa CNPJ',           'cnpj', 3490);

-- ---------------------------------------------------------------------
-- Cadastro: cria empresa + carteira quando o usuário se registra
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_cnpj text := regexp_replace(coalesce(new.raw_user_meta_data->>'cnpj', ''), '\D', '', 'g');
  v_razao text := trim(coalesce(new.raw_user_meta_data->>'razao_social', ''));
  v_nome text := left(trim(coalesce(new.raw_user_meta_data->>'full_name', '')), 120);
  v_company uuid;
begin
  if v_cnpj = '' then
    return new; -- usuário criado pelo painel do Supabase (ex.: equipe interna)
  end if;
  if not public.cnpj_valido(v_cnpj) or char_length(v_razao) < 3 then
    raise exception 'CADASTRO_INVALIDO';
  end if;
  insert into public.companies (owner_id, cnpj, razao_social, responsavel)
    values (new.id, v_cnpj, left(v_razao, 200), v_nome)
    returning id into v_company;
  insert into public.wallets (company_id) values (v_company);
  insert into public.audit_logs (company_id, user_id, action, target)
    values (v_company, new.id, 'cadastro_empresa', v_cnpj);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Helper para as políticas RLS
-- ---------------------------------------------------------------------
create or replace function public.minha_empresa_id()
returns uuid language sql stable security definer set search_path = '' as $$
  select id from public.companies where owner_id = auth.uid()
$$;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.companies              enable row level security;
alter table public.wallets                enable row level security;
alter table public.products               enable row level security;
alter table public.consultations          enable row level security;
alter table public.wallet_transactions    enable row level security;
alter table public.payment_orders         enable row level security;
alter table public.audit_logs             enable row level security;
alter table public.data_subject_requests  enable row level security;

create policy "empresa: dono lê" on public.companies
  for select to authenticated using (owner_id = auth.uid());

create policy "carteira: dono lê" on public.wallets
  for select to authenticated using (company_id = public.minha_empresa_id());

create policy "produtos: leitura pública" on public.products
  for select to anon, authenticated using (active);

create policy "consultas: dono lê" on public.consultations
  for select to authenticated using (company_id = public.minha_empresa_id());

create policy "movimentos: dono lê" on public.wallet_transactions
  for select to authenticated using (company_id = public.minha_empresa_id());

create policy "pedidos: dono lê" on public.payment_orders
  for select to authenticated using (company_id = public.minha_empresa_id());

create policy "titular: envia solicitação" on public.data_subject_requests
  for insert to anon, authenticated with check (status = 'aberta');
-- audit_logs: sem políticas -> inacessível ao navegador.

-- Defesa em profundidade: além do RLS, retira privilégios de escrita do navegador.
revoke insert, update, delete, truncate on
  public.companies, public.wallets, public.products, public.consultations,
  public.wallet_transactions, public.payment_orders, public.audit_logs
  from anon, authenticated;
revoke select on public.audit_logs from anon, authenticated;
revoke select, update, delete, truncate on public.data_subject_requests from anon, authenticated;
grant insert on public.data_subject_requests to anon, authenticated;

-- ---------------------------------------------------------------------
-- Funções de negócio (somente service_role)
-- ---------------------------------------------------------------------

-- Fase 1: valida, aplica limites, reserva o valor e cria a consulta "processando".
create or replace function public.reservar_consulta(
  p_user uuid, p_product text, p_doc_hash text, p_doc_masked text, p_purpose text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_company public.companies%rowtype;
  v_price int;
  v_saldo bigint;
  v_id uuid;
begin
  select * into v_company from public.companies where owner_id = p_user;
  if not found then raise exception 'EMPRESA_NAO_ENCONTRADA'; end if;
  if v_company.status <> 'verificada' then raise exception 'EMPRESA_NAO_VERIFICADA'; end if;

  select price_cents into v_price from public.products where code = p_product and active;
  if not found then raise exception 'PRODUTO_INVALIDO'; end if;

  -- Antiabuso: limites por empresa.
  if (select count(*) from public.consultations
        where company_id = v_company.id and created_at > now() - interval '1 minute') >= 15 then
    raise exception 'LIMITE_POR_MINUTO';
  end if;
  if (select count(*) from public.consultations
        where company_id = v_company.id and created_at > now() - interval '1 day') >= 300 then
    raise exception 'LIMITE_DIARIO';
  end if;

  -- Lock da carteira: serializa débitos concorrentes da mesma empresa.
  select balance_cents into v_saldo from public.wallets where company_id = v_company.id for update;
  if v_saldo < v_price then raise exception 'SALDO_INSUFICIENTE'; end if;

  insert into public.consultations
    (company_id, user_id, product_code, document_hash, document_masked, purpose, terms_accepted, price_cents)
  values (v_company.id, p_user, p_product, p_doc_hash, p_doc_masked, p_purpose, true, v_price)
  returning id into v_id;

  update public.wallets set balance_cents = balance_cents - v_price, updated_at = now()
    where company_id = v_company.id;
  insert into public.wallet_transactions (company_id, amount_cents, kind, description, reference_id)
    values (v_company.id, -v_price, 'consulta', 'Consulta ' || p_product, v_id);
  return v_id;
end $$;

-- Fase 2a: grava o resultado.
create or replace function public.concluir_consulta(p_id uuid, p_result jsonb, p_provider text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.consultations
     set status = 'concluida', result = p_result, provider = p_provider, completed_at = now()
   where id = p_id and status = 'processando';
  if not found then raise exception 'CONSULTA_INVALIDA'; end if;
end $$;

-- Fase 2b: estorna (idempotente).
create or replace function public.estornar_consulta(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v public.consultations%rowtype;
begin
  select * into v from public.consultations where id = p_id and status = 'processando' for update;
  if not found then return; end if;
  update public.consultations set status = 'estornada', completed_at = now() where id = p_id;
  update public.wallets set balance_cents = balance_cents + v.price_cents, updated_at = now()
    where company_id = v.company_id;
  insert into public.wallet_transactions (company_id, amount_cents, kind, description, reference_id)
    values (v.company_id, v.price_cents, 'estorno', 'Estorno por falha técnica', p_id);
end $$;

-- Crédito de recarga confirmado pelo webhook (idempotente, confere o valor).
create or replace function public.creditar_pedido(p_order uuid, p_gateway_ref text, p_amount int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare o public.payment_orders%rowtype;
begin
  select * into o from public.payment_orders where id = p_order for update;
  if not found then raise exception 'PEDIDO_NAO_ENCONTRADO'; end if;
  if o.status = 'pago' then return false; end if;           -- já processado
  if o.status <> 'pendente' then raise exception 'PEDIDO_INVALIDO'; end if;
  if p_amount <> o.amount_cents then raise exception 'VALOR_DIVERGENTE'; end if;

  update public.payment_orders set status = 'pago', paid_at = now(), gateway_ref = coalesce(p_gateway_ref, gateway_ref)
    where id = p_order;
  update public.wallets set balance_cents = balance_cents + o.amount_cents + o.bonus_cents, updated_at = now()
    where company_id = o.company_id;
  insert into public.wallet_transactions (company_id, amount_cents, kind, description, reference_id)
    values (o.company_id, o.amount_cents, 'recarga', 'Recarga via Pix', p_order);
  if o.bonus_cents > 0 then
    insert into public.wallet_transactions (company_id, amount_cents, kind, description, reference_id)
      values (o.company_id, o.bonus_cents, 'bonus', 'Bônus de recarga', p_order);
  end if;
  insert into public.audit_logs (company_id, action, target, metadata)
    values (o.company_id, 'recarga_paga', p_order::text, jsonb_build_object('valor', o.amount_cents, 'bonus', o.bonus_cents));
  return true;
end $$;

-- Retenção: descarta o conteúdo dos relatórios vencidos e consultas presas em "processando".
create or replace function public.aplicar_retencao()
returns void language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  update public.consultations set result = null where expires_at < now() and result is not null;
  for r in select id from public.consultations
            where status = 'processando' and created_at < now() - interval '10 minutes' loop
    perform public.estornar_consulta(r.id);
  end loop;
end $$;

revoke all on function public.reservar_consulta(uuid, text, text, text, text) from public, anon, authenticated;
revoke all on function public.concluir_consulta(uuid, jsonb, text)            from public, anon, authenticated;
revoke all on function public.estornar_consulta(uuid)                         from public, anon, authenticated;
revoke all on function public.creditar_pedido(uuid, text, int)                from public, anon, authenticated;
revoke all on function public.aplicar_retencao()                              from public, anon, authenticated;
revoke all on function public.handle_new_user()                               from public, anon, authenticated;
revoke all on function public.limitar_solicitacoes_titular()                  from public, anon, authenticated;
grant execute on function public.reservar_consulta(uuid, text, text, text, text) to service_role;
grant execute on function public.concluir_consulta(uuid, jsonb, text)            to service_role;
grant execute on function public.estornar_consulta(uuid)                         to service_role;
grant execute on function public.creditar_pedido(uuid, text, int)                to service_role;
grant execute on function public.aplicar_retencao()                              to service_role;

-- Agendamento diário da retenção (habilite a extensão pg_cron no painel do Supabase):
-- select cron.schedule('retencao-diaria', '17 3 * * *', $$select public.aplicar_retencao()$$);
