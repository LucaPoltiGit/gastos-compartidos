import { useLocation, useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config/routes'

/** Vuelve a donde estaba; si entró directo por un enlace o atajo, va al inicio. */
export function useGoBack() {
  const navigate = useNavigate()
  const { key } = useLocation()
  return () => void (key === 'default' ? navigate(ROUTES.home, { replace: true }) : navigate(-1))
}
