import type { ReactNode } from 'react'
import { ROUTES } from '@/shared/config/routes'
import { useIsDesktop } from '@/shared/hooks/useIsDesktop'
import { ButtonLink } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PAGE_TEXTS } from '../../texts'

export function DesktopOnly({ children }: { children: ReactNode }) {
  const isDesktop = useIsDesktop()
  if (isDesktop) return children
  return (
    <EmptyState
      title={PAGE_TEXTS.desktopOnlyTitle} description={PAGE_TEXTS.desktopOnlyDescription}
      action={<ButtonLink to={ROUTES.home}>{PAGE_TEXTS.goHome}</ButtonLink>}
    />
  )
}
