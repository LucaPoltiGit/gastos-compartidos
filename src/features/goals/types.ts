import type { Goal, SavingsMovement } from '@/domain/goals'

export type { SavingsBalance, SavingsMovement } from '@/domain/goals'

/** Sin id es una meta nueva. */
export type GoalInput = Pick<Goal, 'name' | 'icon' | 'targetCents' | 'currency' | 'deadline'> & { id?: string | undefined }
export type SavingsInput = Omit<SavingsMovement, 'id'>
