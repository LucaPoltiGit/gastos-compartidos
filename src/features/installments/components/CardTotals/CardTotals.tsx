import type { CardTotal } from '@/domain/installments'
import { nameOf, type PaymentMethod } from '@/domain/ledger'
import { formatMoney } from '@/domain/money'
import list from '@/shared/styles/list.module.css'
import { INSTALLMENT_TEXTS } from '../../texts'

interface CardTotalsProps {
  totals: CardTotal[]
  methods: PaymentMethod[]
}

export function CardTotals({ totals, methods }: CardTotalsProps) {
  if (totals.length === 0) return <p className={list.detail}>{INSTALLMENT_TEXTS.nothingDue}</p>
  return (
    <ul>
      {totals.map((card) => (
        <li key={card.paymentMethodId} className={list.row}>
          <span className={list.main}>{nameOf(methods, card.paymentMethodId)}</span>
          <strong className="amount">{card.totals.map(formatMoney).join(' y ')}</strong>
        </li>
      ))}
    </ul>
  )
}
