# Informe

La app está programada completa, etapas 1 a 11. La probé en esta PC con una base local de prueba. Después la conecté a Supabase y la publiqué. **Todavía no se probó en celulares reales.**

## Cómo probarla ahora, sin Supabase

```
npm install --prefix tools/local-backend     (solo si falta esa carpeta node_modules)
npm run backend:local                         (en una terminal)
npm run dev:local                             (en otra, y abrir http://localhost:5173)
```

| Usuario | Contraseña | Para qué |
|---|---|---|
| luca@local.test | prueba123 | Vos |
| pareja@local.test | prueba123 | Tu pareja. Abrilo en otra ventana privada para ver los cambios en vivo |
| ajeno@local.test | prueba123 | Un extraño: no tiene que ver nada |

Para empezar de cero, cerrá el backend y borrá `tools/local-backend/.data`.

## Qué funciones tiene

- **Entrar**: con correo y contraseña. Sin registro público.
- **Cargar un movimiento**: gasto o ingreso, en pesos o dólares. Recuerda el último medio de pago y guarda un borrador si se corta.
- **Deshacer**: al cargar o borrar un movimiento o una compra en cuotas.
- **Movimientos**: lista, edición, filtros y búsqueda de notas en todos los meses.
- **Cuotas**: calcula la primera según el cierre de la tarjeta, muestra los próximos 12 meses y el total por tarjeta.
- **Inicio**: disponible, gastos por categoría, comparación con el mes anterior, 12 meses, vencimientos, metas y últimos movimientos. Los totales se tocan y llevan al detalle.
- **Gastos fijos**: vencimiento, qué falta pagar y pago con el monto real.
- **Presupuestos**: aviso al 80 % y al 100 %. Se copian del mes anterior con un toque.
- **Metas y ahorro**: en pesos o dólares, con cuánto ahorrar por mes. Comprar dólares cuenta como ahorro.
- **Deudas**: con pagos parciales y fecha acordada. No cuentan como gasto.
- **Exportar a Excel** (PC): por mes, año o rango, con fórmulas y filtros.
- **Copia de seguridad** (PC): bajar todo, mirar un archivo y restaurar. Recuerda hacerla cada mes.
- **Archivar** (PC): saca meses viejos, con comprobación del archivo antes de borrar.
- **Ajustes**: categorías, medios de pago, nombre, modo claro u oscuro y cerrar sesión.
- **En vivo**: lo que carga uno le aparece al otro.
- **Instalable**: con ícono y aviso de versión nueva.

## Qué probé

- `npm run check` pasa: tipos, lint, 153 tests y build.
- 23 tests de la base sobre un Postgres real local: permisos, cuotas, pagos, copia y archivado.
- En el navegador, el flujo de cada sección, en 375 y 1280 px. Revisé modo oscuro en Inicio, Nuevo movimiento y Cuotas.
- $100.000 en 3 cuotas suma exacto y cruza bien de año.
- Tocar dos veces "Marcar como pagado" crea un solo movimiento.
- El Excel abre sin avisos en Excel y, al recalcular, los totales coinciden.
- Copia, restauración y archivado, también con archivos equivocados.
- Sin internet: avisa, no pierde lo escrito y se recupera al volver la conexión.

## Qué no pude hacer o falta

- **Celulares reales**: no probé la instalación en Android ni en iPhone, ni medí la carga con una persona. En el navegador automático el gasto se guarda en menos de 1 segundo.
- **Publicar en Cloudflare**: está configurado, sin probar. Hay que actualizar Node a 22.19 o más; tenés 22.13.1.
- **Google Sheets**: no abrí el Excel ahí.
- **Lector de pantalla**: no lo probé.
- **Avisos de seguridad de `exceljs`**: `npm audit` marca dos librerías que usa por dentro. La app solo escribe archivos de Excel, no los lee, así que el riesgo es bajo.
- **Git**: no creé el repositorio ni hice commits.

## En qué quedó la conexión con Supabase

- `gastos-dev` está creado, con las 9 migraciones aplicadas desde el editor SQL y el registro público desactivado.
- Hay **un solo usuario**, compartido. En cada movimiento se elige quién pagó: Luca o Dai.
- `.env` apunta a `gastos-dev` y guarda el correo y la contraseña de la app.
- Probé ahí todas las secciones, los cambios en vivo, y copia, vaciado y restauración: volvió todo igual. Después borré los datos de prueba.
- Falta anotar las migraciones como aplicadas. Hasta entonces, **no correr `npm run db:push`**: intentaría crear todo de nuevo. Se arregla con `npx supabase login`, `npx supabase link` y `npx supabase migration repair --status applied` con cada versión.

## Publicación

- Dirección: https://gastos.lucadai.workers.dev (Cloudflare Workers, plan gratuito).
- Usa la base `gastos-dev`, que pasa a tener los **datos reales**. No se creó `gastos-prod`. Las pruebas futuras van en la base local: `npm run backend:local` y `npm run dev:local`.
- Para publicar cambios: `npm run deploy`.
- Probado ya publicada, con un navegador en tamaño celu y otro en tamaño PC: entrar, cargar un gasto, verlo aparecer en el otro y abrir las secciones principales.

## Versión de escritorio

La misma app, con los datos guardados solo en la PC. No usa Supabase, internet ni contraseña, y no se sincroniza con la web.

- **Abrir:** acceso directo "Nuestra plata (PC)" del escritorio.
- **Instalar o actualizar:** `npm run desktop:install`, con la app cerrada. No toca los datos.
- **Dónde está todo:** `C:\Users\TU_USUARIO\NuestraPlata`. `datos` es la base y `copias` guarda lo que había antes de cada importación.
- **Cargar una copia:** en **Copia**. Reemplaza todo lo local; si la copia falla, queda como estaba.
- **Código:** `tools/desktop`, que reutiliza la base de pruebas y las mismas migraciones que Supabase. Pruebas: `npm run test:desktop`.
- **Necesita** Node y Chrome o Edge instalados.
- **Seguridad:** solo responde a su propia ventana. Los datos no están cifrados: quien use tu usuario de Windows los puede ver.

## Qué falta

1. Instalarla en los dos celus y probarla ahí.
2. Anotar las migraciones como aplicadas (arriba), antes de cualquier cambio de base.
3. Probar "Archivar", si lo van a usar. Está apagado.
4. Abrir el Excel exportado en Google Sheets.

SQL usado para crear el hogar, por si algún día hace falta otra base, después de crear el usuario:

```sql
with hogar as (
  insert into households (name) values ('Casa') returning id
)
insert into household_members (household_id, user_id, display_name, color_token)
select hogar.id, u.id, 'Luca', 'category-4' from hogar, auth.users u where u.email = 'CORREO'
union all
select hogar.id, null, 'Dai', 'category-7' from hogar;
```

## Qué cambié

- Moví los documentos: `CLAUDE_1.md` a `CLAUDE.md`, y `PLAN_1`, `DATOS_1` y `DISENO_1` a `docs/`. En `PLAN.md` solo marqué las etapas y anoté qué falta.
- No frené en cada etapa ni pedí el OK, como dice `CLAUDE.md`, porque me pediste terminarlo de corrido. Por eso también instalé todas las librerías juntas.

## Decisiones que tomé

**Herramientas**
- React Router 7, TypeScript 6 y jsdom 26, no las últimas versiones, porque son las compatibles con tu Node y con el lint.
- Creé `tools/local-backend`, que imita a Supabase para poder probar. Usa dos librerías fuera de tu tabla (`pglite` y `ws`), aisladas de la app. Se puede borrar entero.
- Los tipos de la base salieron de esa base local. Por eso hay que correr `db:types` con dev.

**Datos** (agregados a lo que dice `docs/DATOS.md`, que no toqué)
- Cada persona pertenece a un solo hogar, y puede no tener correo propio.
- "Pagó" propone la última persona elegida en ese dispositivo.
- Columnas nuevas: `payment_methods.archived_at`, `archives.restored_at` y `monthly_summaries.archive_id`. Permiten ocultar medios de pago y no contar dos veces un período restaurado.
- Una categoría no puede pasar de gasto a ingreso, ni un medio de pago cambiar de tipo: cambiaría los meses anteriores.
- Todo gasto con crédito es una compra en cuotas, aunque sea en 1.
- Un gasto fijo no se puede pagar con crédito. Se carga como compra en 1 cuota.
- Restaurar agrega lo que falta, sin pisar lo que ya está, y solo sirve en el mismo hogar.

**Pantallas**
- Le puse "Nuestra plata" de nombre, con ícono propio. Se cambia en `vite.config.ts`, `index.html` y `src/shared/texts/common.ts`.
- Los gastos van rayados en el gráfico, porque el rojo y el verde se confunden con daltonismo.
- Las barras por categoría no usan Recharts: así se tocan y se leen mejor.
- El resumen de la tarjeta deja de figurar en vencimientos cuando pasa la fecha. No se marca como pagado.
- "Archivar" viene apagado, porque el plan pide probarlo antes en dev.

## Qué agregaría más adelante

- Que los gastos fijos puedan ir a la tarjeta de crédito, como las suscripciones.
- Marcar como pagado el resumen de la tarjeta.
- Tests automáticos de las pantallas completas. Hoy las pantallas las probé a mano en el navegador.
- Que `npm run check` corra solo en cada subida a GitHub.
- Lo que ya anotaste en el plan: foto del ticket, avisos, carga sin internet y cotización del dólar.
