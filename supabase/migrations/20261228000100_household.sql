-- Hogar, miembros, categorías y medios de pago, con RLS desde el inicio.

create table public.households (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (length(trim(name)) between 1 and 60)
);

create table public.household_members (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null references public.households (id) on delete cascade,
  -- Una persona pertenece a un solo hogar: así la app nunca mezcla datos.
  user_id uuid not null unique references auth.users (id) on delete cascade,
  display_name text not null check (length(trim(display_name)) between 1 and 40),
  color_token text not null default 'category-1' check (color_token ~ '^category-([1-9]|10)$'),
  unique (household_id, id)
);

-- Necesita security definer: si leyera household_members con RLS se llamaría a sí misma.
create function public.is_household_member(p_household_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.household_members m
    where m.household_id = p_household_id and m.user_id = (select auth.uid())
  );
$$;

create function public.current_household_id()
returns uuid
language sql stable security invoker set search_path = ''
as $$
  select m.household_id from public.household_members m where m.user_id = (select auth.uid());
$$;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 40),
  icon text not null check (length(icon) between 1 and 16),
  color_token text not null check (color_token ~ '^category-([1-9]|10)$'),
  kind text not null check (kind in ('income', 'expense')),
  archived_at timestamptz,
  unique (household_id, id),
  unique (household_id, id, kind)
);

create table public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  household_id uuid not null default public.current_household_id()
    references public.households (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 40),
  type text not null check (type in ('cash', 'debit', 'wallet', 'credit')),
  owner_id uuid,
  closing_day smallint check (closing_day between 1 and 31),
  due_day smallint check (due_day between 1 and 31),
  archived_at timestamptz,
  unique (household_id, id),
  foreign key (household_id, owner_id) references public.household_members (household_id, id),
  constraint credit_needs_days check (
    (type = 'credit' and closing_day is not null and due_day is not null)
    or (type <> 'credit' and closing_day is null and due_day is null)
  )
);

-- El hogar se crea desde el panel de Supabase; esto lo deja listo para usar.
create function public.seed_household_defaults()
returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  insert into public.categories (household_id, name, icon, color_token, kind) values
    (new.id, 'Supermercado', '🛒', 'category-1', 'expense'),
    (new.id, 'Comida afuera', '🍕', 'category-2', 'expense'),
    (new.id, 'Transporte', '🚌', 'category-3', 'expense'),
    (new.id, 'Casa', '🏠', 'category-4', 'expense'),
    (new.id, 'Servicios', '💡', 'category-5', 'expense'),
    (new.id, 'Salud', '💊', 'category-6', 'expense'),
    (new.id, 'Salidas', '🎬', 'category-7', 'expense'),
    (new.id, 'Ropa', '👕', 'category-8', 'expense'),
    (new.id, 'Regalos', '🎁', 'category-9', 'expense'),
    (new.id, 'Otros gastos', '📦', 'category-10', 'expense'),
    (new.id, 'Sueldo', '💼', 'category-1', 'income'),
    (new.id, 'Trabajo extra', '🛠️', 'category-3', 'income'),
    (new.id, 'Otros ingresos', '💵', 'category-6', 'income');
  insert into public.payment_methods (household_id, name, type) values
    (new.id, 'Efectivo', 'cash'),
    (new.id, 'Débito', 'debit'),
    (new.id, 'Billetera virtual', 'wallet');
  return new;
end;
$$;

create trigger seed_defaults after insert on public.households
  for each row execute function public.seed_household_defaults();

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.categories enable row level security;
alter table public.payment_methods enable row level security;

-- Sin políticas de alta ni baja: el hogar y sus miembros se cargan desde el panel.
create policy "miembros leen su hogar" on public.households
  for select to authenticated using (public.is_household_member(id));
create policy "miembros renombran su hogar" on public.households
  for update to authenticated
  using (public.is_household_member(id)) with check (public.is_household_member(id));
create policy "miembros se ven entre si" on public.household_members
  for select to authenticated using (public.is_household_member(household_id));
create policy "miembros editan su hogar" on public.household_members
  for update to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));

create policy "miembros leen" on public.categories
  for select to authenticated using (public.is_household_member(household_id));
create policy "miembros crean" on public.categories
  for insert to authenticated with check (public.is_household_member(household_id));
create policy "miembros modifican" on public.categories
  for update to authenticated
  using (public.is_household_member(household_id)) with check (public.is_household_member(household_id));
create policy "miembros borran" on public.categories
  for delete to authenticated using (public.is_household_member(household_id));

create policy "miembros leen" on public.payment_methods
  for select to authenticated using (public.is_household_member(household_id));
create policy "miembros crean" on public.payment_methods
  for insert to authenticated with check (public.is_household_member(household_id));
create policy "miembros modifican" on public.payment_methods
  for update to authenticated
  using (public.is_household_member(household_id)) with check (public.is_household_member(household_id));
create policy "miembros borran" on public.payment_methods
  for delete to authenticated using (public.is_household_member(household_id));

-- Permisos explícitos: Supabase está dejando de otorgarlos solo.
revoke all on public.households, public.household_members, public.categories, public.payment_methods
  from anon, authenticated;
grant select on public.households, public.household_members to authenticated;
grant update (name) on public.households to authenticated;
grant update (display_name, color_token) on public.household_members to authenticated;
grant select, insert, delete on public.categories, public.payment_methods to authenticated;
-- El tipo no se puede cambiar: los movimientos ya cargados dependen de él.
grant update (name, icon, color_token, archived_at) on public.categories to authenticated;
grant update (name, owner_id, closing_day, due_day, archived_at) on public.payment_methods to authenticated;

revoke execute on function public.is_household_member(uuid) from public, anon;
grant execute on function public.is_household_member(uuid) to authenticated;
