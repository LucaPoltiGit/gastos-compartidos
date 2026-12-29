import { DESKTOP_QUERY } from '../config/breakpoints'
import { useMediaQuery } from './useMediaQuery'

export const useIsDesktop = () => useMediaQuery(DESKTOP_QUERY)
