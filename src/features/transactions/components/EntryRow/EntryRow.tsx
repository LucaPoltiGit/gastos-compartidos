import { Link } from 'react-router'
import { findById, nameOf, signedMoney, type LedgerEntry, type ReferenceData } from '@/domain/ledger'
import { formatSignedMoney } from '@/domain/money'
import { editPlanPath, editTransactionPath } from '@/shared/config/routes'
import list from '@/shared/styles/list.module.css'
import { CategoryBadge } from '@/shared/ui/CategoryBadge'
import { TRANSACTION_TEXTS as TEXTS } from '../../texts'
import styles from './EntryRow.module.css'

interface EntryRowProps {
  entry: LedgerEntry
  references: ReferenceData
}

export function EntryRow({ entry, references }: EntryRowProps) {
  const category = findById(references.categories, entry.categoryId)
  const details = [
    entry.description && category?.name,
    entry.installment && TEXTS.installment(entry.installment.number, entry.installment.count),
    nameOf(references.methods, entry.paymentMethodId),
    nameOf(references.members, entry.paidBy),
    entry.scope === 'personal' && TEXTS.scopes.personal.toLowerCase(),
  ].filter(Boolean)
  const path = entry.source === 'transaction' ? editTransactionPath : editPlanPath

  return (
    <Link to={path(entry.sourceId)} className={`${list.row} ${styles.link}`}>
      <CategoryBadge icon={category?.icon ?? ''} colorToken={category?.colorToken ?? 'category-10'} />
      <div className={list.main}>
        <p className={list.title}>{entry.description || category?.name}</p>
        <p className={list.detail}>{details.join(', ')}</p>
      </div>
      <span className="amount" data-kind={entry.kind}>{formatSignedMoney(signedMoney(entry))}</span>
    </Link>
  )
}
