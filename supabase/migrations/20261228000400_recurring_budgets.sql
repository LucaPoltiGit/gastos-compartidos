-- Gastos fijos y presupuestos.

create table public.recurring_rules (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  description text not null check (length(trim(description)) between 1 and 80),
  estimated_cents bigint not null check (estimated_cents > 0 and estimated_cents <= 9000000000000),
  currency text not null check (currency in ('ARS', 'USD')),
  due_day smallint not null check (due_day between 1 and 31),
  category_id uuid not null,
  category_kind text not null default 'expense' check (category_kind = 'expense'),
  active boolean not null default true,
  unique (household_id, id),
  foreign key (household_id, category_id, category_kind) references public.categories (household_id, id, kind)
);

create table public.recurring_occurrences (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  rule_id uuid not null,
  month date not null check (extract(day from month) = 1),
  -- Null significa "pagado, pero el movimiento ya se archivó".
  transaction_id uuid,
  unique (rule_id, month),
  foreign key (household_id, rule_id) references public.recurring_rules (household_id, id) on delete cascade,
  -- Si se borra el movimiento, el fijo vuelve a figurar como pendiente.
  foreign key (household_id, transaction_id) references public.transactions (household_id, id) on delete cascade
);

create index recurring_occurrences_by_transaction on public.recurring_occurrences (household_id, transaction_id);

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  category_id uuid not null,
  category_kind text not null default 'expense' check (category_kind = 'expense'),
  month date not null check (extract(day from month) = 1),
  limit_cents bigint not null check (limit_cents > 0 and limit_cents <= 9000000000000),
  currency text not null check (currency in ('ARS', 'USD')),
  unique (category_id, month, currency),
  foreign key (household_id, category_id, category_kind)
    references public.categories (household_id, id, kind) on delete cascade
);

create index budgets_by_month on public.budgets (household_id, month);

-- Tocar dos veces "pagado", o tocarlo los dos a la vez, crea un solo movimiento:
-- el bloqueo de la regla pone los pedidos en fila y el segundo encuentra la marca.
create function public.pay_recurring(
  p_rule_id uuid, p_month date, p_amount_cents bigint, p_occurred_on date,
  p_payment_method_id uuid, p_paid_by uuid
)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_rule public.recurring_rules;
  v_transaction_id uuid;
begin
  select * into v_rule from public.recurring_rules where id = p_rule_id for update;
  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;

  select transaction_id into v_transaction_id
  from public.recurring_occurrences where rule_id = p_rule_id and month = p_month;
  if found then
    return v_transaction_id;
  end if;

  insert into public.transactions (
    household_id, kind, amount_cents, currency, occurred_on, category_id, payment_method_id, paid_by, note
  ) values (
    v_rule.household_id, 'expense', p_amount_cents, v_rule.currency, p_occurred_on,
    v_rule.category_id, p_payment_method_id, p_paid_by, v_rule.description
  ) returning id into v_transaction_id;
  insert into public.recurring_occurrences (household_id, rule_id, month, transaction_id)
  values (v_rule.household_id, p_rule_id, p_month, v_transaction_id);
  return v_transaction_id;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['recurring_rules', 'recurring_occurrences', 'budgets'] loop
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
