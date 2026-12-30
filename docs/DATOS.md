# Datos y reglas de cálculo

## Tablas

Todas tienen `id`, `created_at` y `household_id`, salvo que se indique otra cosa. Los montos son `bigint` en centavos, siempre con `currency` (`ARS` o `USD`).

| Tabla | Qué guarda | Campos principales |
|---|---|---|
| `households` | El hogar | `name`. Sin `household_id` |
| `household_members` | Quiénes lo forman | `user_id` (vacío si comparte el correo), `display_name`, `color_token` |
| `categories` | Categorías | `name`, `icon`, `color_token`, `kind` (`income`, `expense`), `archived_at` |
| `payment_methods` | Efectivo, débito, billetera, crédito | `name`, `type`, `owner_id`, `closing_day`, `due_day` |
| `transactions` | Ingresos y gastos que no son con crédito | `kind`, `amount_cents`, `currency`, `occurred_on`, `category_id`, `payment_method_id`, `paid_by`, `scope` (`shared`, `personal`), `note`, `created_by` |
| `installment_plans` | Compras con crédito | `description`, `total_cents`, `currency`, `installments_count`, `purchased_on`, `first_due_month`, `category_id`, `payment_method_id`, `paid_by`, `scope` |
| `installments` | Cada cuota | `plan_id`, `number`, `due_month`, `amount_cents` |
| `recurring_rules` | Gastos fijos | `description`, `estimated_cents`, `currency`, `due_day`, `category_id`, `active` |
| `recurring_occurrences` | Un fijo en un mes | `rule_id`, `month`, `transaction_id`. Único por `rule_id` + `month` |
| `budgets` | Límite mensual | `category_id`, `month`, `limit_cents`, `currency` |
| `goals` | Metas | `name`, `target_cents`, `currency`, `deadline`, `icon`, `completed_at` |
| `savings_movements` | Aportes y retiros | `goal_id` (opcional), `direction`, `amount_cents`, `currency`, `cost_ars_cents` (si se compraron dólares), `occurred_on` |
| `loans` | Deudas con otras personas | `person_name`, `direction` (`owed_to_us`, `we_owe`), `amount_cents`, `currency`, `occurred_on`, `due_on`, `installments_count`, `moves_cash` |
| `loan_payments` | Pagos de esas deudas | `loan_id`, `amount_cents`, `occurred_on` |
| `monthly_summaries` | Totales de meses archivados | `month`, `kind`, `category_id`, `currency`, `total_cents` |
| `archives` | Registro de archivados | `cutoff_date`, `row_counts`, `checksum`, `file_name`, `created_by` |

La base también valida: montos mayores a cero y claves foráneas dentro del mismo hogar.

## Reglas

### Tarjeta de crédito

- **Toda compra con crédito es un `installment_plan`**, aunque sea en un pago. Así hay un solo camino y nada se cuenta dos veces.
- Cada cuota cuenta como gasto en su `due_month`, no en el mes de la compra.
- **Pagar el resumen no se registra como gasto.** La app lo aclara si alguien lo intenta.
- `first_due_month` se propone según el cierre de la tarjeta y se puede corregir a mano, porque los cierres se corren.
- Se puede cargar el total o el valor de la cuota. Con interés se carga lo que realmente se paga.
- Los centavos que sobran al dividir van en las primeras cuotas.

### Pozo común

- Todos los ingresos y gastos van al mismo total.
- `paid_by` indica quién cargó o hizo el gasto. Es informativo y no genera deuda.
- `scope` (`shared`, `personal`) es una etiqueta para filtrar. Un gasto personal también sale del pozo.

### Resultado del mes

```
disponible = ingresos
           - gastos (movimientos + cuotas del mes)
           - ahorro neto (aportes - retiros)
           - préstamos netos (lo que prestamos y devolvimos - lo que nos devolvieron y nos prestaron)
```

- Se muestra desglosado, nunca como un número sin explicación.
- La compra de dólares descuenta pesos por `cost_ars_cents` y suma dólares al ahorro.
- "Disponible" es el resultado de lo cargado, **no el saldo del banco**. La interfaz lo aclara.

### Deudas en cuotas y pagos pendientes

- Con varias cuotas, `due_on` es el vencimiento de la primera y es obligatorio. Las demás vencen el mismo día de los meses siguientes, o el último día si no existe.
- Las cuotas no se guardan: se calculan. Los pagos las cubren en orden y pueden ser parciales.
- **Pago pendiente** (`moves_cash = false`): al anotarlo no entró ni salió plata, por ejemplo una compra que un tercero pagó con su tarjeta. Cuentan solo los pagos, en el renglón "Préstamos".
- **Plata prestada** (`moves_cash = true`): cuenta desde la fecha del préstamo, y después cada pago.
- Los pagos nunca se marcan solos. Inicio avisa lo que hay que pagar y cobrar 15 días antes, y lo atrasado.

### Metas

`por mes = lo que falta / meses que quedan`, redondeado hacia arriba. Sin fecha límite no se muestra. Si venció, se ofrece cambiar la fecha.

## Seguridad

- Una función `is_household_member(household_id)` y políticas para leer, crear, modificar y borrar en todas las tablas.
- Nadie puede agregarse a un hogar desde la app. Los miembros se cargan desde el panel de Supabase.
- Las funciones SQL usan `security invoker` siempre que se pueda. Si una necesita `security definer`, fija `search_path` y verifica la membresía.
- Hay tests de acceso con un usuario ajeno al hogar.

## Operaciones atómicas

Van en funciones SQL, para que se haga todo o nada:

- `create_installment_plan` y `update_installment_plan`: compra + cuotas.
- `pay_recurring`: movimiento + marca de pagado.
- `archive_period`: resumen + borrado.

## Copia de seguridad y archivado

Son dos cosas distintas.

**Copia de seguridad:** baja todo a la PC y no borra nada. Se recomienda una vez por mes.

**Archivar:** baja los períodos viejos y los quita de la base. **Es opcional.** Con 10 movimientos por día se usan unos pocos MB por año, y el límite gratuito es de 500 MB. No hace falta para liberar espacio.

Cada copia genera dos archivos:

- `.json`: completo, con versión de formato. Es el que permite restaurar.
- `.xlsx`: para mirar.

Pasos para archivar, solo en la PC:

1. Elegir la fecha de corte. No puede incluir los últimos 12 meses.
2. Generar y guardar los archivos.
3. Pedir que se vuelva a elegir el `.json` guardado y comprobar cantidad de filas, totales y checksum. Una descarga iniciada no prueba que el archivo exista.
4. Mostrar cuántos registros se van a borrar y de qué fechas. Confirmar escribiendo `ARCHIVAR`.
5. `archive_period` vuelve a contar dentro de la transacción. Si algo cambió desde la copia, cancela sin borrar nada.

Nunca se archivan: compras con cuotas pendientes, deudas abiertas, metas ni ahorros.

Se conservan los totales mensuales, para que los gráficos históricos sigan funcionando.

La app permite abrir un `.json` archivado para consultarlo o restaurarlo. Restaurar dos veces el mismo archivo no duplica datos.
