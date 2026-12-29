import type { Category, Member, PaymentMethod } from './types'

/** Lo que hace falta para mostrar un movimiento con nombres en vez de ids. */
export interface ReferenceData {
  categories: Category[]
  methods: PaymentMethod[]
  members: Member[]
}

export const findById = <T extends { id: string }>(items: T[], id: string): T | undefined =>
  items.find((item) => item.id === id)

export const nameOf = (items: { id: string; name: string }[], id: string): string => findById(items, id)?.name ?? ''
