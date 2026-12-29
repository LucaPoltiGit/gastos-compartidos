-- La pareja comparte un solo correo: una persona puede existir sin usuario propio.
-- Sin usuario no entra a la app, solo se la elige como "quién pagó".
alter table public.household_members alter column user_id drop not null;
