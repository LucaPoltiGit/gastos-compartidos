-- Compras con crédito: la compra y sus cuotas se guardan juntas o no se guardan.

create table public.installment_plans (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  description text not null default '' check (length(description) <= 200),
  total_cents bigint not null check (total_cents > 0 and total_cents <= 9000000000000),
  currency text not null check (currency in ('ARS', 'USD')),
  installments_count smallint not null check (installments_count between 1 and 60),
  purchased_on date not null,
  first_due_month date not null check (extract(day from first_due_month) = 1),
  category_id uuid not null,
  category_kind text not null default 'expense' check (category_kind = 'expense'),
  payment_method_id uuid not null,
  paid_by uuid not null,
  scope text not null default 'shared' check (scope in ('shared', 'personal')),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  unique (household_id, id),
  check (total_cents >= installments_count),
  check (first_due_month >= date_trunc('month', purchased_on)::date),
  foreign key (household_id, category_id, category_kind) references public.categories (household_id, id, kind),
  foreign key (household_id, payment_method_id) references public.payment_methods (household_id, id),
  foreign key (household_id, paid_by) references public.household_members (household_id, id)
);

create table public.installments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  plan_id uuid not null,
  number smallint not null check (number >= 1),
  due_month date not null check (extract(day from due_month) = 1),
  amount_cents bigint not null check (amount_cents > 0),
  unique (plan_id, number),
  foreign key (household_id, plan_id) references public.installment_plans (household_id, id) on delete cascade
);

create index installments_by_month on public.installments (household_id, due_month);
create index installment_plans_by_category on public.installment_plans (household_id, category_id);
create index installment_plans_by_method on public.installment_plans (household_id, payment_method_id);

create trigger check_method before insert or update of payment_method_id on public.installment_plans
  for each row execute function public.check_payment_method_type();

-- Los centavos que sobran van de a uno en las primeras cuotas.
create function public.generate_installments(p_plan public.installment_plans)
returns void
language sql security invoker set search_path = ''
as $$
  insert into public.installments (household_id, plan_id, number, due_month, amount_cents)
  select p_plan.household_id, p_plan.id, n,
         (p_plan.first_due_month + make_interval(months => n - 1))::date,
         p_plan.total_cents / p_plan.installments_count
           + case when n <= p_plan.total_cents % p_plan.installments_count then 1 else 0 end
  from generate_series(1, p_plan.installments_count::int) as n;
$$;

create function public.create_installment_plan(
  p_description text, p_total_cents bigint, p_currency text, p_installments_count int,
  p_purchased_on date, p_first_due_month date, p_category_id uuid, p_payment_method_id uuid,
  p_paid_by uuid, p_scope text, p_id uuid default null
)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_plan public.installment_plans;
begin
  insert into public.installment_plans (
    id, description, total_cents, currency, installments_count, purchased_on,
    first_due_month, category_id, payment_method_id, paid_by, scope
  ) values (
    coalesce(p_id, gen_random_uuid()), p_description, p_total_cents, p_currency, p_installments_count,
    p_purchased_on, p_first_due_month, p_category_id, p_payment_method_id, p_paid_by, p_scope
  ) returning * into v_plan;
  perform public.generate_installments(v_plan);
  return v_plan.id;
end;
$$;

create function public.update_installment_plan(
  p_id uuid, p_description text, p_total_cents bigint, p_currency text, p_installments_count int,
  p_purchased_on date, p_first_due_month date, p_category_id uuid, p_payment_method_id uuid,
  p_paid_by uuid, p_scope text
)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_plan public.installment_plans;
begin
  update public.installment_plans set
    description = p_description, total_cents = p_total_cents, currency = p_currency,
    installments_count = p_installments_count, purchased_on = p_purchased_on,
    first_due_month = p_first_due_month, category_id = p_category_id,
    payment_method_id = p_payment_method_id, paid_by = p_paid_by, scope = p_scope
  where id = p_id returning * into v_plan;
  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;
  delete from public.installments where plan_id = p_id;
  perform public.generate_installments(v_plan);
  return v_plan.id;
end;
$$;

alter table public.installment_plans enable row level security;
alter table public.installments enable row level security;
create policy "miembros leen" on public.installment_plans
  for select to authenticated using (public.is_household_member(household_id));
create policy "miembros crean" on public.installment_plans
  for insert to authenticated with check (public.is_household_member(household_id));
create policy "miembros modifican" on public.installment_plans
  for update to authenticated
  using (public.is_household_member(household_id)) with check (public.is_household_member(household_id));
create policy "miembros borran" on public.installment_plans
  for delete to authenticated using (public.is_household_member(household_id));
create policy "miembros leen" on public.installments
  for select to authenticated using (public.is_household_member(household_id));
create policy "miembros crean" on public.installments
  for insert to authenticated with check (public.is_household_member(household_id));
create policy "miembros modifican" on public.installments
  for update to authenticated
  using (public.is_household_member(household_id)) with check (public.is_household_member(household_id));
create policy "miembros borran" on public.installments
  for delete to authenticated using (public.is_household_member(household_id));

revoke all on public.installment_plans, public.installments from anon, authenticated;
grant select, insert, update, delete on public.installment_plans, public.installments to authenticated;
