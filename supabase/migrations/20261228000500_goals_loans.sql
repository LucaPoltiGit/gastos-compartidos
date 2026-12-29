-- Metas, ahorro y deudas con otras personas.

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  target_cents bigint not null check (target_cents > 0 and target_cents <= 9000000000000),
  currency text not null check (currency in ('ARS', 'USD')),
  deadline date,
  icon text not null default '🎯' check (length(icon) between 1 and 16),
  completed_at timestamptz,
  unique (household_id, id),
  unique (household_id, id, currency)
);

create table public.savings_movements (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  goal_id uuid,
  direction text not null check (direction in ('deposit', 'withdrawal')),
  amount_cents bigint not null check (amount_cents > 0 and amount_cents <= 9000000000000),
  currency text not null check (currency in ('ARS', 'USD')),
  -- Pesos que salieron al comprar dólares, o que entraron al venderlos.
  cost_ars_cents bigint check (cost_ars_cents > 0 and cost_ars_cents <= 9000000000000),
  occurred_on date not null,
  check (cost_ars_cents is null or currency = 'USD'),
  -- La moneda va en la clave: un aporte no puede tener otra moneda que su meta.
  foreign key (household_id, goal_id, currency)
    references public.goals (household_id, id, currency) on delete set null (goal_id)
);

create index savings_by_date on public.savings_movements (household_id, occurred_on desc);
create index savings_by_goal on public.savings_movements (household_id, goal_id);

create table public.loans (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  person_name text not null check (length(trim(person_name)) between 1 and 60),
  direction text not null check (direction in ('owed_to_us', 'we_owe')),
  amount_cents bigint not null check (amount_cents > 0 and amount_cents <= 9000000000000),
  currency text not null check (currency in ('ARS', 'USD')),
  occurred_on date not null,
  due_on date,
  unique (household_id, id)
);

create table public.loan_payments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  loan_id uuid not null,
  amount_cents bigint not null check (amount_cents > 0),
  occurred_on date not null,
  foreign key (household_id, loan_id) references public.loans (household_id, id) on delete cascade
);

create index loan_payments_by_loan on public.loan_payments (household_id, loan_id);

-- No se puede pagar más de lo que se debe, ni cargando los dos al mismo tiempo.
create function public.check_loan_not_overpaid()
returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare
  v_amount bigint;
  v_paid bigint;
begin
  if tg_table_name = 'loans' then
    v_amount := new.amount_cents;
    select coalesce(sum(amount_cents), 0) into v_paid from public.loan_payments where loan_id = new.id;
  else
    select amount_cents into v_amount from public.loans where id = new.loan_id for update;
    select coalesce(sum(amount_cents), 0) + new.amount_cents into v_paid
    from public.loan_payments where loan_id = new.loan_id and id <> new.id;
  end if;
  if v_paid > v_amount then
    raise exception 'LOAN_OVERPAID' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger check_overpaid before insert or update on public.loan_payments
  for each row execute function public.check_loan_not_overpaid();
create trigger check_overpaid before update of amount_cents on public.loans
  for each row execute function public.check_loan_not_overpaid();

do $$
declare
  t text;
begin
  foreach t in array array['goals', 'savings_movements', 'loans', 'loan_payments'] loop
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
