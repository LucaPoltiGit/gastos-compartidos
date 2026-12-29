export const REPORT_TEXTS = {
  sheets: { summary: 'Resumen', entries: 'Movimientos', installments: 'Cuotas', goals: 'Metas', loans: 'Deudas' },
  headers: {
    month: 'Mes', currency: 'Moneda', income: 'Ingresos', expense: 'Gastos', saving: 'Ahorro neto',
    loan: 'Préstamos netos', available: 'Disponible', date: 'Fecha', kind: 'Tipo', category: 'Categoría',
    detail: 'Detalle', method: 'Medio de pago', person: 'Quién', scope: 'Para quién', amount: 'Monto',
    dueMonth: 'Vence', purchase: 'Compra', number: 'Cuota', count: 'De', card: 'Tarjeta',
    goal: 'Meta', target: 'Objetivo', saved: 'Ahorrado', missing: 'Falta', progress: 'Avance', deadline: 'Fecha límite',
    direction: 'Tipo', paid: 'Pagado', dueOn: 'Fecha acordada',
  },
  kinds: { income: 'Ingreso', expense: 'Gasto' },
  scopes: { shared: 'Compartido', personal: 'Personal' },
  directions: { owed_to_us: 'Nos deben', we_owe: 'Debemos' },
  total: (what: string, currency: string) => `Total ${what} ${currency}`,
} as const
