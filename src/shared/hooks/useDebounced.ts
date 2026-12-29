import { useEffect, useState } from 'react'
import { SEARCH_DEBOUNCE_MS } from '../config/time'

/** Espera a que se deje de escribir antes de avisar el cambio. */
export function useDebounced<T>(value: T): T {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [value])
  return settled
}
