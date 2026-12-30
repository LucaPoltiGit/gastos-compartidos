import { supabase } from '@/infrastructure/supabase/client'
import { fetchLoanFlows, fetchLoans } from '@/infrastructure/supabase/readers/loans'
import { execute } from '@/infrastructure/supabase/request'
import type { LoanInput, PaymentInput } from '../types'

export { fetchLoanFlows, fetchLoans }

export function saveLoan({ id, ...loan }: LoanInput): Promise<void> {
  const row = {
    person_name: loan.personName, direction: loan.direction, amount_cents: loan.amountCents,
    currency: loan.currency, occurred_on: loan.occurredOn, due_on: loan.dueOn,
    installments_count: loan.count, moves_cash: loan.movesCash,
  }
  const table = supabase().from('loans')
  return execute(id ? table.update(row).eq('id', id) : table.insert(row))
}

export const deleteLoan = (id: string): Promise<void> => execute(supabase().from('loans').delete().eq('id', id))

export const createPayment = ({ loanId, cents, date }: PaymentInput): Promise<void> =>
  execute(supabase().from('loan_payments').insert({ loan_id: loanId, amount_cents: cents, occurred_on: date }))

export const deletePayment = (id: string): Promise<void> =>
  execute(supabase().from('loan_payments').delete().eq('id', id))
