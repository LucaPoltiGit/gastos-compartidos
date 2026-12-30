# Plan

## Objetivo

Que los dos sepan, en menos de un minuto, cuánto entró, a dónde se fue la plata, qué cuotas vienen y cómo van las metas.

La app sirve si cargar un gasto desde el celu lleva **menos de 10 segundos**. Ante la duda entre más funciones o más velocidad de carga, gana la velocidad.

## Decisiones tomadas

| Tema | Decisión | Motivo |
|---|---|---|
| Tipo de app | PWA | Un solo código para celu y PC, sin tienda |
| Backend | Supabase | Trae base, login y tiempo real. Evita mantener un servidor |
| Hosting | Cloudflare Workers | Gratis para archivos estáticos y permite repo privado |
| Entornos | Dos proyectos de Supabase: `dev` y `prod` | Probar sin arriesgar los datos reales |
| División de gastos | Pozo común, sin saldos entre los dos | Los ingresos son compartidos. Simplifica la carga y los cálculos |
| Visibilidad | Los dos ven todo, también lo marcado como personal | Confirmado |
| Usuarios | Un solo correo compartido. En cada movimiento se elige quién pagó | Más simple para los dos. Lo pidió Luca |
| Sin conexión | No guarda sin internet en la v1, pero conserva el borrador | Sincronizar sin conexión suma mucha complejidad |

## Etapas

Desde la etapa 3 la app ya se usa de verdad. Lo que aprendan usándola puede cambiar el orden de lo que sigue.

### [ ] 0. Preparación (la hace Luca)

- Repo privado en GitHub.
- Un proyecto en Supabase, `gastos-dev`, que quedó con los datos reales. Las pruebas van en la base local. El plan original eran dos (`gastos-dev` y `gastos-prod`).
- Cuenta en Cloudflare.
- Crear el usuario desde el panel de Supabase (un solo correo para los dos) y **desactivar el registro público**.
- Instalar los plugins en Claude Code, uno por vez:

```
/plugin install context7@claude-plugins-official
/plugin install frontend-design@claude-plugins-official
/plugin install playwright@claude-plugins-official
```

- Antes de la etapa 2, conectar Supabase **solo a `gastos-dev`**. Se corre en la terminal, dentro del proyecto, reemplazando `ID_DE_DEV`:

```
claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp?project_ref=ID_DE_DEV"
```

Después, `/mcp` dentro de Claude Code para iniciar sesión.

### [x] 1. Base del proyecto

Vite, TypeScript estricto, estructura de carpetas, ESLint con límites de tamaño y de imports, Vitest, tokens de color y componentes básicos: Button, Input, MoneyInput, Card, Modal, EmptyState, ErrorState y Skeleton.

**Listo cuando:** `npm run check` pasa, y un import prohibido o un archivo de 151 líneas lo hace fallar.

### [ ] 2. Base de datos, login y publicación

Tablas de hogar, miembros, categorías y medios de pago, con RLS. Login, navegación celu/PC, categorías iniciales y PWA instalable.

**Listo cuando:** los dos entran desde su celu con la app instalada, y un tercer usuario de prueba en `dev` no ve ningún dato.

**Código listo, sin cerrar.** Falta: instalarla en los dos celus y repetir la prueba del tercer usuario en `gastos-dev`. Probado en la base local: el tercer usuario no ve nada.

### [ ] 3. Movimientos

Cargar, editar, borrar con opción de deshacer, buscar y filtrar. Actualización en vivo entre dispositivos.

**Listo cuando:** se carga un gasto en menos de 10 segundos y el otro celu lo muestra sin recargar.

**Código listo, sin cerrar.** Falta: probar entre los dos celus reales. Probado en la base local entre dos sesiones: se actualiza en menos de 1 segundo.

### [x] 4. Tarjetas y cuotas

Compras con crédito en 1 o más cuotas, vista de los próximos meses y total por tarjeta.

**Listo cuando:** una compra de $100.000 en 3 cuotas suma exactamente $100.000 y cada cuota cae en el mes correcto, también al cruzar de año.

### [x] 5. Panel principal

Disponible del mes, gastos por categoría, comparación con el mes anterior, evolución de 12 meses y próximos vencimientos.

**Listo cuando:** cada número del panel se puede tocar y lleva a los movimientos que lo forman, y la suma coincide.

### [x] 6. Gastos fijos y presupuestos

Alquiler, servicios y suscripciones con vencimiento y marca de pagado. Límite mensual por categoría con aviso al 80 % y al 100 %.

**Listo cuando:** marcar un fijo como pagado crea el movimiento una sola vez, aunque se toque dos veces.

### [x] 7. Metas y ahorro

Metas en pesos o dólares, aportes, retiros, porcentaje y cuánto hay que ahorrar por mes para llegar.

**Listo cuando:** comprar dólares aparece como ahorro y no como gasto.

### [x] 8. Deudas con otras personas

Quién nos debe y a quién le debemos, con pagos parciales y fecha acordada.

**Listo cuando:** un pago parcial baja lo que falta, y prestar plata no figura como gasto.

**Agregado el 29/12/2026:** deudas en cuotas y pagos pendientes, con aviso en Inicio. Publicado el mismo día, con la migración `20261229000100_loan_installments.sql` aplicada en la base real.

### [ ] 9. Exportar a Excel

Desde la PC, por mes, año o rango. Hojas: Resumen, Movimientos, Cuotas, Metas y Deudas. Con formato, filtros y totales con fórmulas.

**Listo cuando:** abre sin avisos en Excel y en Google Sheets, y los totales coinciden con la app.

**Código listo, sin cerrar.** Falta: abrirlo en Google Sheets. Probado en Excel: abre sin avisos y los totales coinciden.

### [x] 10. Copia de seguridad y archivado

Copia completa en la PC, restauración y archivado de períodos viejos, según `docs/DATOS.md`.

**Listo cuando:** en `dev` se hizo una copia, se vació la base, se restauró y quedó igual. **No se habilita en `prod` antes de esa prueba.**

**Probado en `gastos-dev`:** copia, vaciado y restauración, y quedó igual. Archivar se probó solo en la base local y sigue apagado hasta poner `VITE_ARCHIVE_ENABLED=true`.

### [ ] 11. Pulido

Modo oscuro, accesibilidad, velocidad y ajustes que surjan del uso real.

**Código listo, sin cerrar.** Hecho: modo oscuro, teclado, tamaños de toque y anchos de 320, 375 y 1280 px. Falta: ajustes que surjan del uso real.

## Lo que se agregó a la idea original

- Presupuesto por categoría: avisa antes de pasarse, no después.
- Gastos fijos con vencimiento.
- Cuánto de los próximos meses ya está comprometido en cuotas.
- Copia de seguridad: el plan gratuito de Supabase no incluye copias automáticas.
- Versión de escritorio sin Supabase, que se carga con las copias. La pidió Luca. Detalle en `INFORME.md`.

## Para más adelante

Foto del ticket, avisos de vencimiento, carga sin internet, cotización automática del dólar, valores ajustados por inflación e importar resúmenes de tarjeta. No construir nada de esto sin pedirlo.

## Riesgos

| Riesgo | Qué hacemos |
|---|---|
| Supabase gratis pausa el proyecto tras una semana de poca actividad | Con uso normal no debería pasar. Si pasa, se reactiva desde el panel. La app muestra un mensaje claro |
| Perder datos | Recordatorio mensual de copia en la PC y restauración probada |
| Dejar de cargar gastos | Carga rápida, pocas categorías y valores recordados |
| La app crece desordenada | Límites automáticos en ESLint y una etapa por vez |
