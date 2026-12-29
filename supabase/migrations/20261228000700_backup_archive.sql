-- Copia, archivado y restauración.

-- Una sola lectura con todo: así la copia es una foto de un mismo instante.
create function public.export_backup()
returns jsonb
language plpgsql stable security invoker set search_path = ''
as $$
declare
  v_result jsonb := '{}'::jsonb;
  v_rows jsonb;
  t text;
begin
  foreach t in array array[
    'households', 'household_members', 'categories', 'payment_methods', 'transactions',
    'installment_plans', 'installments', 'recurring_rules', 'recurring_occurrences', 'budgets',
    'goals', 'savings_movements', 'loans', 'loan_payments', 'archives', 'monthly_summaries'
  ] loop
    execute format('select coalesce(jsonb_agg(to_jsonb(r) order by r.id), ''[]''::jsonb) from public.%I r', t)
      into v_rows;
    v_result := v_result || jsonb_build_object(t, v_rows);
  end loop;
  return v_result;
end;
$$;

-- Lo que se puede archivar antes de una fecha: nunca cuotas pendientes ni deudas abiertas.
create function public.archivable_rows(p_cutoff date)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  with old_transactions as (
    select * from public.transactions where occurred_on < p_cutoff
  ), old_plans as (
    select * from public.installment_plans p
    where not exists (select 1 from public.installments i where i.plan_id = p.id and i.due_month >= p_cutoff)
  ), old_loans as (
    select l.* from public.loans l
    where l.occurred_on < p_cutoff
      and l.amount_cents = (select coalesce(sum(p.amount_cents), 0) from public.loan_payments p where p.loan_id = l.id)
      and not exists (select 1 from public.loan_payments p where p.loan_id = l.id and p.occurred_on >= p_cutoff)
  )
  select jsonb_build_object(
    'transactions', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]') from old_transactions r),
    'installment_plans', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]') from old_plans r),
    'installments', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]')
      from public.installments r where r.plan_id in (select id from old_plans)),
    'recurring_occurrences', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]')
      from public.recurring_occurrences r where r.transaction_id in (select id from old_transactions)),
    'loans', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]') from old_loans r),
    'loan_payments', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]')
      from public.loan_payments r where r.loan_id in (select id from old_loans))
  );
$$;

create function public.count_rows(p_data jsonb)
returns jsonb
language sql immutable security invoker set search_path = ''
as $$
  select coalesce(jsonb_object_agg(key, jsonb_array_length(value)), '{}') from jsonb_each(p_data);
$$;

create function public.export_archive(p_cutoff date)
returns jsonb
language plpgsql stable security invoker set search_path = ''
as $$
declare
  v_rows jsonb := public.archivable_rows(p_cutoff);
begin
  return jsonb_build_object(
    'data', v_rows || jsonb_build_object(
      'household_members', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]') from public.household_members r),
      'categories', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]') from public.categories r),
      'payment_methods', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]') from public.payment_methods r),
      'recurring_rules', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]') from public.recurring_rules r)
    ),
    'row_counts', public.count_rows(v_rows),
    'fingerprint', md5(v_rows::text)
  );
end;
$$;

-- Guarda los totales y borra. Si algo cambió desde la copia, corta sin tocar nada.
create function public.archive_period(
  p_cutoff date, p_row_counts jsonb, p_fingerprint text, p_file_name text
)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_household uuid := public.current_household_id();
  v_today date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_rows jsonb;
  v_archive_id uuid;
begin
  if v_household is null then
    raise exception 'NOT_ALLOWED' using errcode = 'P0001';
  end if;
  if extract(day from p_cutoff) <> 1 or p_cutoff > date_trunc('month', v_today) - interval '12 months' then
    raise exception 'ARCHIVE_TOO_RECENT' using errcode = 'P0001';
  end if;

  -- Nadie puede cargar ni editar entre el conteo y el borrado.
  lock table public.transactions, public.installment_plans, public.installments, public.loans,
    public.loan_payments, public.recurring_occurrences in share row exclusive mode;
  v_rows := public.archivable_rows(p_cutoff);
  if public.count_rows(v_rows) <> p_row_counts or md5(v_rows::text) <> p_fingerprint then
    raise exception 'ARCHIVE_CHANGED' using errcode = 'P0001';
  end if;
  if jsonb_array_length(v_rows -> 'transactions') + jsonb_array_length(v_rows -> 'installment_plans')
     + jsonb_array_length(v_rows -> 'loans') = 0 then
    raise exception 'ARCHIVE_EMPTY' using errcode = 'P0001';
  end if;

  insert into public.archives (household_id, cutoff_date, row_counts, checksum, file_name)
  values (v_household, p_cutoff, p_row_counts, p_fingerprint, p_file_name)
  returning id into v_archive_id;

  insert into public.monthly_summaries (household_id, archive_id, month, kind, category_id, currency, total_cents)
  select v_household, v_archive_id, month, kind, category_id, currency, sum(cents)
  from (
    select e.month, e.kind, e.category_id, e.currency, e.amount_cents as cents
    from public.ledger_entries e
    where e.source_id in (
      select (r ->> 'id')::uuid
      from jsonb_array_elements((v_rows -> 'transactions') || (v_rows -> 'installment_plans')) r
    )
    union all
    select f.month, f.kind, null, f.currency, f.amount_cents
    from public.loan_flows f
    where f.loan_id in (select (r ->> 'id')::uuid from jsonb_array_elements(v_rows -> 'loans') r)
  ) entries
  group by month, kind, category_id, currency;

  -- El fijo sigue figurando como pagado aunque su movimiento ya no esté.
  update public.recurring_occurrences set transaction_id = null
  where id in (select (r ->> 'id')::uuid from jsonb_array_elements(v_rows -> 'recurring_occurrences') r);
  delete from public.transactions
  where id in (select (r ->> 'id')::uuid from jsonb_array_elements(v_rows -> 'transactions') r);
  delete from public.installment_plans
  where id in (select (r ->> 'id')::uuid from jsonb_array_elements(v_rows -> 'installment_plans') r);
  delete from public.loans
  where id in (select (r ->> 'id')::uuid from jsonb_array_elements(v_rows -> 'loans') r);
  return v_archive_id;
end;
$$;

-- Sirve para copias y archivos. Lo que ya está no se toca, así que repetirla no duplica.
create function public.restore_backup(p_data jsonb, p_exported_at timestamptz, p_fingerprint text default null)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_household uuid := public.current_household_id();
  v_inserted jsonb := '{}'::jsonb;
  v_count bigint;
  v_target text;
  t text;
begin
  if v_household is null then
    raise exception 'NOT_ALLOWED' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from jsonb_each(p_data) tables, jsonb_array_elements(tables.value) r
    where tables.key <> 'households' and (r ->> 'household_id')::uuid is distinct from v_household
  ) then
    raise exception 'RESTORE_OTHER_HOUSEHOLD' using errcode = 'P0001';
  end if;

  if p_fingerprint is not null then
    -- Vuelven los movimientos: sus totales guardados contarían dos veces.
    delete from public.monthly_summaries where archive_id in (
      select id from public.archives where checksum = p_fingerprint and restored_at is null);
    update public.archives set restored_at = now() where checksum = p_fingerprint and restored_at is null;
  elsif exists (select 1 from public.archives where restored_at is null and created_at > p_exported_at) then
    raise exception 'RESTORE_ARCHIVE_FIRST' using errcode = 'P0001';
  end if;

  foreach t in array array[
    'categories', 'payment_methods', 'transactions', 'installment_plans', 'installments',
    'recurring_rules', 'recurring_occurrences', 'budgets', 'goals', 'savings_movements',
    'loans', 'loan_payments', 'archives', 'monthly_summaries'
  ] loop
    v_target := case t
      when 'monthly_summaries' then
        ' where r.archive_id in (select id from public.archives where restored_at is null)'
      -- Si la compra o la deuda ya tiene detalle, manda el actual: mezclarlos rompería el total.
      when 'installments' then
        ' where not exists (select 1 from public.installments x where x.plan_id = r.plan_id)'
      when 'loan_payments' then
        ' where not exists (select 1 from public.loan_payments x where x.loan_id = r.loan_id)'
      else '' end;
    execute format(
      'insert into public.%1$I select r.* from jsonb_populate_recordset(null::public.%1$I, $1) r%2$s on conflict do nothing',
      t, v_target
    ) using coalesce(p_data -> t, '[]'::jsonb);
    get diagnostics v_count = row_count;
    v_inserted := v_inserted || jsonb_build_object(t, v_count);
  end loop;

  update public.recurring_occurrences o set transaction_id = (r ->> 'transaction_id')::uuid
  from jsonb_array_elements(coalesce(p_data -> 'recurring_occurrences', '[]'::jsonb)) r
  where o.id = (r ->> 'id')::uuid and o.transaction_id is null and r ->> 'transaction_id' is not null;
  return v_inserted;
end;
$$;
