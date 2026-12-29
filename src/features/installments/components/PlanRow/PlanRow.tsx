import { Link } from 'react-router'
import { formatShortMonth, type MonthString } from '@/domain/dates'
import { planProgress, type InstallmentPlan } from '@/domain/installments'
import { findById, nameOf, type ReferenceData } from '@/domain/ledger'
import { formatMoney } from '@/domain/money'
import { editPlanPath } from '@/shared/config/routes'
import list from '@/shared/styles/list.module.css'
import { CategoryBadge } from '@/shared/ui/CategoryBadge'
import { INSTALLMENT_TEXTS as TEXTS } from '../../texts'

interface PlanRowProps {
  plan: InstallmentPlan
  references: ReferenceData
  currentMonth: MonthString
}

export function PlanRow({ plan, references, currentMonth }: PlanRowProps) {
  const category = findById(references.categories, plan.categoryId)
  const { pastCount, remainingCents, lastMonth, isActive } = planProgress(plan, currentMonth)
  const details = [
    nameOf(references.methods, plan.paymentMethodId),
    isActive ? TEXTS.progress(pastCount, plan.count) : TEXTS.done,
    isActive && TEXTS.until(formatShortMonth(lastMonth)),
  ].filter(Boolean)
  const amount = isActive ? remainingCents : plan.totalCents
  const money = formatMoney({ cents: amount, currency: plan.currency })

  return (
    <Link to={editPlanPath(plan.id)} className={list.row}>
      <CategoryBadge icon={category?.icon ?? ''} colorToken={category?.colorToken ?? 'category-10'} />
      <div className={list.main}>
        <p className={list.title}>{plan.description || category?.name}</p>
        <p className={list.detail}>{details.join(', ')}</p>
      </div>
      <span className="amount">{isActive ? TEXTS.remaining(money) : money}</span>
    </Link>
  )
}
