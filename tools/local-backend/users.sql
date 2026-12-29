-- Usuarios de prueba. En la app real hay un solo correo; "pareja" sirve para probar permisos con dos. "ajeno" tiene su propio hogar: sirve para comprobar que no ve nada.
insert into auth.users (id, email, password) values
  ('20000000-0000-4000-8000-000000000001', 'luca@local.test', 'prueba123'),
  ('20000000-0000-4000-8000-000000000002', 'pareja@local.test', 'prueba123'),
  ('20000000-0000-4000-8000-000000000003', 'ajeno@local.test', 'prueba123');

insert into public.households (id, name) values
  ('10000000-0000-4000-8000-000000000001', 'Casa de prueba'),
  ('10000000-0000-4000-8000-000000000002', 'Otra casa');

insert into public.household_members (household_id, user_id, display_name, color_token) values
  ('10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'Luca', 'category-4'),
  ('10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', 'Pareja', 'category-7'),
  ('10000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000003', 'Ajeno', 'category-2');

insert into public.payment_methods (household_id, name, type, closing_day, due_day)
values ('10000000-0000-4000-8000-000000000001', 'Visa', 'credit', 24, 5);
