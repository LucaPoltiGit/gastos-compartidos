import { z } from 'zod'
import type { MonthString } from '@/domain/dates'
import type { Loan, LoanFlow } from '@/domain/loans'
import { supabase } from '../client'
import { read, readAll } from '../request'
import { centsField, currencyField } from './fields'

const loanSchema = z.object({
  id: z.string(), person_name: z.string(), direction: z.enum(['owed_to_us', 'we_owe']), amount_cents: centsField,
  paid_cents: centsField, currency: currencyField, occurred_on: z.string(), due_on: z.string().nullable(),
  installments_count: z.int(), moves_cash: z.boolean(),
}).transform((row): Loan => ({
  id: row.id, personName: row.person_name, direction: row.direction, amountCents: row.amount_cents,
  paidCents: row.paid_cents, currency: row.currency, occurredOn: row.occurred_on, dueOn: row.due_on,
  count: row.installments_count, movesCash: row.moves_cash,
}))

export const fetchLoans = (): Promise<Loan[]> =>
  readAll((from, to) => supabase().from('loan_balances').select('*')
    .order('occurred_on', { ascending: false }).order('id').range(from, to), loanSchema)

const flowSchema = z.object({
  id: z.string(), loan_id: z.string(), person_name: z.string(), source: z.enum(['loan', 'payment']),
  kind: z.enum(['loan_out', 'loan_in']), amount_cents: centsField, currency: currencyField, occurred_on: z.string(),
}).transform((row): LoanFlow => ({
  id: row.id, loanId: row.loan_id, personName: row.person_name, source: row.source, kind: row.kind,
  cents: row.amount_cents, currency: row.currency, date: row.occurred_on,
}))

export const fetchLoanFlows = (month: MonthString): Promise<LoanFlow[]> =>
  read(supabase().from('loan_flows').select('*').eq('month', month)
    .order('occurred_on', { ascending: false }).order('id'), z.array(flowSchema))
