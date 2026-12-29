-- Totales de meses archivados y vistas de lectura.

create table public.archives (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  cutoff_date date not null,
  row_counts jsonb not null,
  checksum text not null,
  file_name text not null,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  -- Al restaurar, los totales guardados dejan de valer porque vuelven los movimientos.
  restored_at timestamptz,
  unique (household_id, id)
);

create table public.monthly_summaries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  archive_id uuid not null,
  month date not null check (extract(day from month) = 1),
  kind text not null check (kind in ('income', 'expense', 'loan_out', 'loan_in')),
  category_id uuid,
  currency text not null check (currency in ('ARS', 'USD')),
  total_cents bigint not null check (total_cents > 0),
  foreign key (household_id, archive_id) references public.archives (household_id, id) on delete cascade,
  foreign key (household_id, category_id) references public.categories (household_id, id)
);

create index monthly_summaries_by_month on public.monthly_summaries (household_id, month);

do $$
declare
  t text;
begin
  foreach t in array array['archives', 'monthly_summaries'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "miembros leen" on public.%I for select to authenticated using (public.is_household_member(household_id))', t);
    execute format('create policy "miembros crean" on public.%I for insert to authenticated with check (public.is_household_member(household_id))', t);
    execute format('create policy "miembros modifican" on public.%I for update to authenticated using (public.is_household_member(household_id)) with check (public.is_household_member(household_id))', t);
    execute format('create policy "miembros borran" on public.%I for delete to authenticated using (public.is_household_member(household_id))', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end;
$$;

-- Todo lo que cuenta como ingreso o gasto, en una sola lista. El panel, la lista de
-- movimientos y los presupuestos salen de acá: por eso los totales siempre coinciden.
create view public.ledger_entries with (security_invoker = true) as
select t.id, t.household_id, 'transaction' as source, t.id as source_id, t.kind,
       t.amount_cents, t.currency, t.occurred_on, date_trunc('month', t.occurred_on)::date as month,
       t.category_id, t.payment_method_id, t.paid_by, t.scope, t.note as description,
       null::smallint as installment_number, null::smallint as installments_count, t.created_at
from public.transactions t
union all
select i.id, i.household_id, 'installment', p.id, 'expense',
       i.amount_cents, p.currency,
       -- La cuota se muestra el día que vence la tarjeta, sin pasarse de fin de mes.
       (i.due_month + (least(m.due_day::int,
         extract(day from i.due_month + interval '1 month' - interval '1 day')::int) - 1))::date,
       i.due_month, p.category_id, p.payment_method_id, p.paid_by, p.scope, p.description,
       i.number, p.installments_count, p.created_at
from public.installments i
join public.installment_plans p on p.id = i.plan_id
join public.payment_methods m on m.id = p.payment_method_id;

create view public.loan_flows with (security_invoker = true) as
select l.id, l.household_id, l.id as loan_id, l.person_name, 'loan' as source,
       case l.direction when 'owed_to_us' then 'loan_out' else 'loan_in' end as kind,
       l.amount_cents, l.currency, l.occurred_on, date_trunc('month', l.occurred_on)::date as month
from public.loans l
union all
select p.id, p.household_id, l.id, l.person_name, 'payment',
       case l.direction when 'owed_to_us' then 'loan_in' else 'loan_out' end,
       p.amount_cents, l.currency, p.occurred_on, date_trunc('month', p.occurred_on)::date
from public.loan_payments p
join public.loans l on l.id = p.loan_id;

create view public.loan_balances with (security_invoker = true) as
select l.*, coalesce((select sum(p.amount_cents) from public.loan_payments p where p.loan_id = l.id), 0)::bigint as paid_cents
from public.loans l;

create view public.savings_balances with (security_invoker = true) as
select household_id, goal_id, currency,
       sum(case direction when 'deposit' then amount_cents else -amount_cents end)::bigint as balance_cents
from public.savings_movements
group by household_id, goal_id, currency;

create view public.monthly_totals with (security_invoker = true) as
select household_id, month, kind, category_id, currency, sum(cents)::bigint as total_cents
from (
  select household_id, month, kind, category_id, currency, amount_cents as cents from public.ledger_entries
  union all
  select household_id, month, kind, null, currency, amount_cents from public.loan_flows
  union all
  -- Los dólares comprados con pesos descuentan pesos, no dólares.
  select household_id, date_trunc('month', occurred_on)::date,
         case direction when 'deposit' then 'saving_out' else 'saving_in' end, null,
         case when cost_ars_cents is null then currency else 'ARS' end,
         coalesce(cost_ars_cents, amount_cents)
  from public.savings_movements
  union all
  select household_id, month, kind, category_id, currency, total_cents from public.monthly_summaries
) entries
group by household_id, month, kind, category_id, currency;

revoke all on public.ledger_entries, public.loan_flows, public.loan_balances,
  public.savings_balances, public.monthly_totals from anon, authenticated;
grant select on public.ledger_entries, public.loan_flows, public.loan_balances,
  public.savings_balances, public.monthly_totals to authenticated;
