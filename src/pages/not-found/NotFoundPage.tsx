import { ROUTES } from '@/shared/config/routes'
import { ButtonLink } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PAGE_TEXTS } from '../texts'

export default function NotFoundPage() {
  return (
    <EmptyState
      title={PAGE_TEXTS.notFoundTitle} description={PAGE_TEXTS.notFoundDescription}
      action={<ButtonLink to={ROUTES.home}>{PAGE_TEXTS.goHome}</ButtonLink>}
    />
  )
}
