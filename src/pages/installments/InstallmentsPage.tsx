import { monthOf, today } from '@/domain/dates'
import { INSTALLMENT_TEXTS as TEXTS, usePlans } from '@/features/installments'
import { ROUTES } from '@/shared/config/routes'
import { ButtonLink } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PageHeader } from '@/shared/ui/PageHeader'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { WithReferences } from '../components/WithReferences'
import type { References } from '../hooks/useReferences'
import { PlansOverview } from './PlansOverview'

export default function InstallmentsPage() {
  const plans = usePlans()
  return (
    <>
      <PageHeader title={TEXTS.title} />
      <WithReferences>
        {(references) => (
          <QueryView
            query={plans} loading={<Skeleton height={240} count={2} />}
            isEmpty={(items) => items.length === 0} empty={<NoPlans references={references} />}
          >
            {(items) => <PlansOverview plans={items} references={references} currentMonth={monthOf(today())} />}
          </QueryView>
        )}
      </WithReferences>
    </>
  )
}

function NoPlans({ references }: { references: References }) {
  const hasCard = references.methods.some((method) => method.type === 'credit' && !method.isArchived)
  return (
    <EmptyState
      title={TEXTS.emptyTitle} description={hasCard ? TEXTS.emptyDescription : TEXTS.noCardDescription}
      action={hasCard
        ? <ButtonLink to={ROUTES.newEntry} icon="plus">{TEXTS.addPurchase}</ButtonLink>
        : <ButtonLink to={ROUTES.settings}>{TEXTS.addCard}</ButtonLink>}
    />
  )
}
