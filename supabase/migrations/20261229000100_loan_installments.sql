-- Pagos pendientes en cuotas: "le pagamos 6 cuotas de $ 15.000 a Mati". No borra ni cambia datos.
-- Con cuotas, due_on es la fecha de la primera y las demás vencen el mismo día de los meses siguientes.
alter table public.loans
  add column installments_count smallint not null default 1 check (installments_count between 1 and 60),
  -- Falso si nadie dio plata al anotarla, por ejemplo una compra que un tercero pagó con su tarjeta.
  add column moves_cash boolean not null default true,
  add constraint loans_installments_need_date check (installments_count = 1 or due_on is not null),
  add constraint loans_cent_per_installment check (amount_cents >= installments_count);

-- Las copias anteriores no traen estas columnas y al restaurarlas llegan vacías.
create function public.fill_loan_defaults()
returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  new.installments_count := coalesce(new.installments_count, 1);
  new.moves_cash := coalesce(new.moves_cash, true);
  return new;
end;
$$;
revoke execute on function public.fill_loan_defaults() from public, anon;

create trigger fill_defaults before insert on public.loans
  for each row execute function public.fill_loan_defaults();

-- Las columnas nuevas van al final: así se reemplaza la vista sin borrarla.
create or replace view public.loan_balances with (security_invoker = true) as
select l.id, l.created_at, l.household_id, l.person_name, l.direction, l.amount_cents, l.currency, l.occurred_on, l.due_on,
       coalesce((select sum(p.amount_cents) from public.loan_payments p where p.loan_id = l.id), 0)::bigint as paid_cents,
       l.installments_count, l.moves_cash
from public.loans l;

-- Si al anotarla no se movió plata, cuentan solo los pagos.
create or replace view public.loan_flows with (security_invoker = true) as
select l.id, l.household_id, l.id as loan_id, l.person_name, 'loan' as source,
       case l.direction when 'owed_to_us' then 'loan_out' else 'loan_in' end as kind,
       l.amount_cents, l.currency, l.occurred_on, date_trunc('month', l.occurred_on)::date as month
from public.loans l
where l.moves_cash
union all
select p.id, p.household_id, l.id, l.person_name, 'payment',
       case l.direction when 'owed_to_us' then 'loan_in' else 'loan_out' end,
       p.amount_cents, l.currency, p.occurred_on, date_trunc('month', p.occurred_on)::date
from public.loan_payments p
join public.loans l on l.id = p.loan_id;
