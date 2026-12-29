-- Actualización en vivo y permisos de funciones.

do $$
declare
  t text;
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  foreach t in array array[
    'household_members', 'categories', 'payment_methods', 'transactions', 'installment_plans',
    'recurring_rules', 'recurring_occurrences', 'budgets', 'goals', 'savings_movements',
    'loans', 'loan_payments', 'archives'
  ] loop
    execute format('alter publication supabase_realtime add table public.%I', t);
  end loop;
end;
$$;

-- Sin sesión no se puede llamar a nada.
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
