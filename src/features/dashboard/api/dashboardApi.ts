import { addMonths, type MonthString } from '@/domain/dates'
import { fetchMonthlyTotals } from '@/infrastructure/supabase/readers/monthlyTotals'
import { EVOLUTION_MONTHS } from '@/shared/config/limits'

/** Un año hasta el mes elegido: alcanza para el mes, el anterior y la evolución. */
export const fetchYearTotals = (month: MonthString) =>
  fetchMonthlyTotals(addMonths(month, 1 - EVOLUTION_MONTHS), month)
