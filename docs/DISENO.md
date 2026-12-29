# Diseño

## Idea

Cálida, clara y tranquila. Tiene que parecer algo de los dos, no la app de un banco. Muestra la realidad sin retar: "Te pasaste $12.000 en salidas", no "¡Alerta!".

Cada pantalla responde una pregunta principal. Lo demás aparece al tocar.

## Navegación

**Celu:** barra inferior con Inicio, Movimientos, botón **+** al centro, Cuotas y Más. En Más: Metas, Fijos, Presupuestos, Deudas y Ajustes.

**PC:** barra lateral con todas las secciones, botón "Nuevo movimiento" siempre visible y contenido en dos o tres columnas. Exportar, Copia y Archivar aparecen solo acá.

El mes elegido se mantiene al cambiar de pantalla.

## Pantallas

| Pantalla | Pregunta que responde | Contenido |
|---|---|---|
| Inicio | ¿Cómo venimos este mes? | Disponible con su desglose, gastos por categoría, próximos vencimientos, metas y últimos movimientos |
| Movimientos | ¿Qué entró y qué salió? | Lista por día, buscador y filtros. En PC, tabla ordenable |
| Cuotas | ¿Cuánto tenemos comprometido? | Barras de los próximos 12 meses, total por tarjeta y compras activas |
| Metas | ¿Cuánto falta? | Tarjetas con progreso, porcentaje y aporte mensual sugerido |
| Fijos | ¿Qué falta pagar? | Lista por vencimiento con marca de pagado |
| Presupuestos | ¿En qué nos estamos pasando? | Barra por categoría: gastado, límite y resto |
| Deudas | ¿Quién nos debe y a quién le debemos? | Nos deben y debemos, con lo que falta de cada una |

## Cargar un movimiento

Es la pantalla más importante. Orden:

1. **Monto**, con teclado numérico ya abierto.
2. **Categoría**, en grilla con ícono y las más usadas primero.
3. **Guardar.**

Lo demás ya viene completo y se puede tocar para cambiar: gasto, hoy, pagó quien está usando la app, último medio de pago y compartido. La nota es opcional.

Si el medio de pago es crédito, aparecen la cantidad de cuotas y el mes de la primera. No hay un formulario aparte.

Al guardar: confirmación breve con "Deshacer".

## Color

Los componentes usan solo nombres por función. Los valores están únicamente en `tokens.css`, con versión clara y oscura.

| Token | Uso | Claro | Oscuro |
|---|---|---|---|
| `--color-bg` | Fondo | `#F7F5F0` | `#171A18` |
| `--color-surface` | Tarjetas | `#FFFFFF` | `#212623` |
| `--color-text` | Texto | `#1F2A25` | `#EEF1EC` |
| `--color-text-muted` | Texto secundario | `#5C6962` | `#A9B5AE` |
| `--color-border` | Bordes | `#DDDCD3` | `#38403B` |
| `--color-primary` | Acciones | `#1F6B54` | `#7CCFB0` |
| `--color-on-primary` | Texto sobre acción | `#FFFFFF` | `#10231C` |
| `--color-income` | Ingresos | `#1F6B54` | `#7CCFB0` |
| `--color-expense` | Gastos | `#B0452F` | `#F09A84` |
| `--color-saving` | Ahorro | `#3D5FA8` | `#9DB7F0` |
| `--color-warning` | Cerca del límite | `#8A5A00` | `#EBC06A` |

Las categorías usan una paleta aparte, `--category-1` a `--category-10`, y conservan su color en toda la app. Verificá el contraste de todos los pares en los dos modos: 4,5:1 para texto y 3:1 para íconos y gráficos.

## Tipografía y espacio

- Una sola familia para la interfaz. Los montos usan `font-variant-numeric: tabular-nums` para que las columnas queden alineadas.
- El monto principal es lo más grande de cada pantalla.
- Texto de 16 px como mínimo en formularios, así iOS no hace zoom.
- Espacios en múltiplos de 4 px.

## Gráficos

- Gastos por categoría: **barras horizontales ordenadas**, con monto y porcentaje. Se comparan mejor que una torta.
- Evolución: ingresos y gastos por mes.
- Cuotas: barras por mes.
- Más de 7 categorías: las menores se agrupan en "Otras", que se puede abrir.
- Tocar una barra lleva a sus movimientos.
- Cada gráfico tiene un título que se entiende solo y una alternativa en texto.

## Formato

- Pesos: `$ 12.500`. Los centavos se muestran solo si existen.
- Dólares: `US$ 100`. Nunca `$` solo.
- Fechas: "Hoy", "Ayer" o "lun 28 dic".
- Gastos con signo menos e ingresos con signo más. El color nunca es la única señal.

## Accesibilidad

- Zonas táctiles de 44 px o más.
- Todo se puede usar con teclado, con foco visible.
- Etiquetas reales en los campos, no solo placeholder.
- Se respeta `prefers-reduced-motion`.

## Estados

- **Vacío:** explica para qué sirve la pantalla y ofrece la primera acción.
- **Cargando:** silueta del contenido, sin saltos.
- **Error:** qué pasó y un botón para reintentar.
- **Sin conexión:** aviso fijo y discreto. Lo escrito se conserva.
