-- Ingresos y gastos que no son con crédito.

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  kind text not null check (kind in ('income', 'expense')),
  amount_cents bigint not null check (amount_cents > 0 and amount_cents <= 9000000000000),
  currency text not null check (currency in ('ARS', 'USD')),
  occurred_on date not null,
  category_id uuid not null,
  payment_method_id uuid not null,
  paid_by uuid not null,
  scope text not null default 'shared' check (scope in ('shared', 'personal')),
  note text not null default '' check (length(note) <= 200),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  unique (household_id, id),
  foreign key (household_id, category_id, kind) references public.categories (household_id, id, kind),
  foreign key (household_id, payment_method_id) references public.payment_methods (household_id, id),
  foreign key (household_id, paid_by) references public.household_members (household_id, id)
);

create index transactions_by_date on public.transactions (household_id, occurred_on desc);
create index transactions_by_category on public.transactions (household_id, category_id);
create index transactions_by_method on public.transactions (household_id, payment_method_id);

-- Toda compra con crédito va por installment_plans; si no, se contaría dos veces.
create function public.check_payment_method_type()
returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare
  v_is_credit boolean;
begin
  select type = 'credit' into v_is_credit
  from public.payment_methods where id = new.payment_method_id;
  if tg_table_name = 'transactions' and v_is_credit then
    raise exception 'CREDIT_NEEDS_PLAN' using errcode = 'P0001';
  elsif tg_table_name = 'installment_plans' and not v_is_credit then
    raise exception 'PLAN_NEEDS_CREDIT' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger check_method before insert or update of payment_method_id on public.transactions
  for each row execute function public.check_payment_method_type();

alter table public.transactions enable row level security;
create policy "miembros leen" on public.transactions
  for select to authenticated using (public.is_household_member(household_id));
create policy "miembros crean" on public.transactions
  for insert to authenticated with check (public.is_household_member(household_id));
create policy "miembros modifican" on public.transactions
  for update to authenticated
  using (public.is_household_member(household_id)) with check (public.is_household_member(household_id));
create policy "miembros borran" on public.transactions
  for delete to authenticated using (public.is_household_member(household_id));

revoke all on public.transactions from anon, authenticated;
grant select, insert, update, delete on public.transactions to authenticated;
