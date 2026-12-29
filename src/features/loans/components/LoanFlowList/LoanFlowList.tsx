import { formatRelativeDate, type DateString } from '@/domain/dates'
import { formatSignedMoney } from '@/domain/money'
import list from '@/shared/styles/list.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { IconButton } from '@/shared/ui/Button'
import { LOAN_TEXTS as TEXTS } from '../../texts'
import type { LoanFlow } from '../../types'

interface LoanFlowListProps {
  flows: LoanFlow[]
  today: DateString
  onDeletePayment: (id: string) => void
}

/** Lo que entró y salió por deudas en el mes: forma el renglón "Préstamos" del panel. */
export function LoanFlowList({ flows, today, onDeletePayment }: LoanFlowListProps) {
  if (flows.length === 0) return <p className={list.detail}>{TEXTS.noFlows}</p>
  return (
    <ul>
      {flows.map((flow) => (
        <li key={flow.id} className={list.row}>
          <div className={list.main}>
            <p className={list.title}>{flow.personName}</p>
            <p className={list.detail}>{TEXTS.flowKinds[flow.source]}, {formatRelativeDate(flow.date, today).toLowerCase()}</p>
          </div>
          <span className="amount">
            {formatSignedMoney({ cents: flow.kind === 'loan_in' ? flow.cents : -flow.cents, currency: flow.currency })}
          </span>
          {flow.source === 'payment' && (
            <IconButton icon="trash" label={COMMON_TEXTS.delete} onClick={() => onDeletePayment(flow.id)} />
          )}
        </li>
      ))}
    </ul>
  )
}
