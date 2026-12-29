# App de gastos compartidos

App web instalable (PWA) para que una pareja controle ingresos, gastos, cuotas, deudas y metas desde el celu y la PC, con los mismos datos. La plata es un **pozo común**: no se divide ni se calcula quién le debe a quién dentro de la pareja.

Documentos del proyecto. Leé el que corresponda antes de tocar esa parte:

- `docs/PLAN.md`: etapas, alcance y criterios de terminado. **Se trabaja una etapa por vez.**
- `docs/DATOS.md`: tablas, reglas de cálculo, seguridad y archivado.
- `docs/DISENO.md`: pantallas, componentes, colores y accesibilidad.

## Tecnologías

| Para qué | Qué usamos |
|---|---|
| Interfaz | React + TypeScript estricto + Vite |
| Rutas | React Router |
| Datos del servidor | TanStack Query |
| Formularios y validación | React Hook Form + Zod |
| Estilos | CSS Modules + variables CSS (tokens) |
| Gráficos | Recharts |
| Base, login y tiempo real | Supabase (Postgres, Auth, Realtime) |
| Excel | ExcelJS, cargado solo al exportar |
| Instalable | vite-plugin-pwa |
| Tests | Vitest + Testing Library |
| Hosting | Cloudflare Workers (archivos estáticos) |

No hay backend propio. La seguridad vive en Postgres con RLS, y las operaciones de varios pasos son funciones SQL.

Antes de instalar o configurar una librería, consultá su documentación oficial actual. No agregues dependencias fuera de esta tabla sin preguntar.

## Plugins de Claude Code

Los instala Luca. No son dependencias de la app. Si falta uno, avisá y seguí sin él.

| Plugin | Usalo para |
|---|---|
| `context7` | Consultar documentación actual antes de instalar o configurar una librería |
| `frontend-design` | Crear o cambiar pantallas. `docs/DISENO.md` tiene prioridad sobre sus sugerencias |
| `playwright` | Abrir la app, probar el flujo y revisar en 375 px y 1280 px |
| MCP de `supabase` | Revisar tablas, políticas y avisos de seguridad, **solo en `gastos-dev`** |

- El MCP de Supabase nunca se conecta a `prod`.
- Los cambios de base se hacen siempre con archivos en `supabase/migrations`, nunca directo por el MCP.

Las librerías de la app las instalás vos con npm, en la etapa que las necesite. No las instales todas al principio.

## Arquitectura

```
src/
  app/              Arranque: App, router, providers
  pages/            Una carpeta por pantalla. Solo componen features
  features/         Una carpeta por funcionalidad
    transactions/   installments/   recurring/   budgets/
    goals/          loans/          categories/  household/
    dashboard/      auth/           export/      archive/
  domain/           Cálculos puros, sin React ni Supabase
    money/  dates/  installments/  goals/  summary/
  infrastructure/   Único lugar que habla con el exterior
    supabase/  excel/  files/
  shared/
    ui/             Botón, Input, Modal, Card, etc.
    hooks/          Hooks genéricos
    styles/         tokens.css, reset.css, global.css
    texts/          Textos comunes
    errors/         Tipos de error y su traducción a mensajes
    config/         Constantes, rutas y variables de entorno
supabase/migrations/  Todos los cambios de base, en SQL
```

Cada feature tiene esta forma. Creá solo las carpetas que use:

```
features/transactions/
  components/       Un componente por carpeta: X.tsx + X.module.css + X.test.tsx
  hooks/            useTransactions.ts, useCreateTransaction.ts
  api/              Consultas y conversión fila de la base <-> modelo
  schemas/          Validaciones Zod
  types.ts
  texts.ts          Todos los textos visibles de la feature
  index.ts          Lo único que se puede importar desde afuera
```

### Quién puede importar a quién

`app → pages → features → domain → shared`

- `infrastructure` solo se importa desde `features/*/api`, desde las features `export` y `archive`, y desde `app`.
- `infrastructure` puede importar de `domain` y `shared`.
- `domain` solo importa de `domain` y de `shared/config`.
- `shared` no importa de ninguna otra capa.
- Una feature **no importa otra feature**. Si dos se necesitan, las combina la página. Si comparten un cálculo, va a `domain`.
- Desde afuera, una feature se importa solo por su `index.ts`.

Estas reglas se controlan con ESLint. Si el lint falla, se corrige el código, no la regla.

## Reglas de código

**Una responsabilidad por archivo.** Si para describir un archivo hace falta decir "y", se divide.

- Límites que controla ESLint: 150 líneas por archivo y 50 por función. Excepciones: tests, migraciones y tipos generados.
- Un componente por archivo. Los componentes muestran; los hooks coordinan; `api` consulta; `domain` calcula.
- Un componente nunca llama a Supabase ni hace cuentas de plata.
- Extraé a `shared` cuando algo se repite por segunda vez y significa lo mismo. No crees abstracciones por las dudas.

**Nada suelto.**

| Qué | Dónde va |
|---|---|
| Textos, títulos, etiquetas, placeholders | `texts.ts` de la feature o `shared/texts` |
| Colores, espacios, radios, sombras, tipografía | `shared/styles/tokens.css` |
| Mensajes de error | `shared/errors` |
| Números y valores fijos | `shared/config` |
| Rutas | `shared/config/routes.ts` |
| Claves de TanStack Query | `queryKeys.ts` de la feature |
| Tipos de la base | `infrastructure/supabase/database.types.ts`, generado. No editar a mano |

**Nombres.** Código en inglés, textos de la interfaz en español rioplatense, comentarios en español. Un comentario explica el porqué, no el qué.

**TypeScript.** Sin `any`, sin `as` para tapar errores y sin `@ts-ignore`.

## Plata y fechas: reglas que no se rompen

1. Los montos son **enteros en centavos**. Nunca decimales de punto flotante.
2. Pesos y dólares **nunca se suman entre sí**. Todo monto viaja con su moneda.
3. Al dividir una compra en cuotas, la suma de las cuotas da exactamente el total.
4. Las fechas de movimientos son `YYYY-MM-DD`, sin hora. "Hoy" se calcula en `America/Argentina/Buenos_Aires`.
5. Toda función de `domain` lleva tests, con casos de redondeo y de cambio de mes y de año.

## Errores

- `infrastructure` y `api` convierten cualquier falla en un `AppError` con código, por ejemplo `NETWORK` o `NOT_ALLOWED`.
- `shared/errors` traduce cada código a un mensaje que diga qué pasó y qué hacer.
- Toda pantalla con datos resuelve cuatro estados: cargando, vacío, error y con datos.
- Si falla un guardado, lo que la persona escribió no se pierde.
- Nunca se oculta un error con un `catch` vacío.

## Seguridad

- Toda tabla tiene RLS activado en la misma migración que la crea.
- Las vistas usan `security_invoker = true`.
- En el frontend va solo la clave pública de Supabase. La clave secreta o `service_role` no se usa ni se sube nunca.
- `.env` está en `.gitignore`. Se mantiene un `.env.example` sin valores.
- No se registran montos ni datos personales en la consola.

## Cómo trabajar

1. Leé la etapa actual en `docs/PLAN.md` y mostrá un plan corto con los archivos que vas a crear. Esperá el OK.
2. Implementá en pasos chicos. Primero `domain` con sus tests, después `api`, después la interfaz.
3. Antes de decir que está listo corré `npm run check` (tipos, lint, tests y build) y revisá la pantalla en 375 px y en 1280 px.
4. Marcá la etapa en `docs/PLAN.md`, contá qué se probó y qué no, y frená. No empieces la siguiente sin confirmación.

Preguntá antes de:

- borrar datos o correr una migración que elimine tablas o columnas;
- aplicar cualquier migración en la base real (`prod`);
- cambiar una regla de este archivo o de `docs/DATOS.md`.

Una migración ya aplicada no se edita: se crea otra.

## Comandos

```
npm run dev         Desarrollo
npm run check       Tipos + lint + tests + build
npm run test        Tests
npm run db:push     Aplica migraciones a la base vinculada
npm run db:types    Regenera los tipos de la base
```

Creá estos scripts en la etapa 1. `db:push` tiene que mostrar a qué proyecto apunta antes de aplicar.
