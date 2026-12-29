import { Link } from 'react-router'
import { formatRelativeDate, type DateString } from '@/domain/dates'
import { findById, nameOf, signedMoney, type LedgerEntry, type ReferenceData } from '@/domain/ledger'
import { formatSignedMoney } from '@/domain/money'
import { editPlanPath, editTransactionPath } from '@/shared/config/routes'
import { TRANSACTION_TEXTS as TEXTS } from '../../texts'
import styles from './EntryTable.module.css'

interface EntryTableRowProps {
  entry: LedgerEntry
  references: ReferenceData
  today: DateString
}

export function EntryTableRow({ entry, references, today }: EntryTableRowProps) {
  const category = findById(references.categories, entry.categoryId)
  const { installment } = entry
  const path = entry.source === 'transaction' ? editTransactionPath : editPlanPath
  return (
    <tr>
      <td>{formatRelativeDate(entry.date, today)}</td>
      <td>
        <Link to={path(entry.sourceId)} className={styles.link}>{entry.description || TEXTS.noNote}</Link>
        {installment && <span className={styles.muted}> {TEXTS.installment(installment.number, installment.count)}</span>}
      </td>
      <td><span aria-hidden="true">{category?.icon}</span> {category?.name}</td>
      <td>{nameOf(references.methods, entry.paymentMethodId)}</td>
      <td>{nameOf(references.members, entry.paidBy)}</td>
      <td className="amount" data-column="amount" data-kind={entry.kind}>{formatSignedMoney(signedMoney(entry))}</td>
    </tr>
  )
}
