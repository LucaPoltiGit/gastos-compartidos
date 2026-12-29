import { Link } from 'react-router'
import type { DateString } from '@/domain/dates'
import { goalProgress } from '@/domain/goals'
import { useGoals } from '@/features/goals'
import { ROUTES } from '@/shared/config/routes'
import { ButtonLink } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { PAGE_TEXTS } from '../texts'
import styles from './Home.module.css'

export function GoalsSection({ today }: { today: DateString }) {
  const goals = useGoals()
  return (
    <Card title={PAGE_TEXTS.goals}>
      <QueryView
        query={goals} loading={<Skeleton />} isEmpty={(items) => items.every((goal) => goal.completedAt)}
        empty={(
          <div className={styles.empty}>
            <p>{PAGE_TEXTS.noGoals}</p>
            <ButtonLink to={ROUTES.goals} variant="ghost">{PAGE_TEXTS.createGoal}</ButtonLink>
          </div>
        )}
      >
        {(items) => (
          <ul>
            {items.filter((goal) => !goal.completedAt).map((goal) => {
              const { percent } = goalProgress(goal, today)
              return (
                <li key={goal.id}>
                  <Link to={ROUTES.goals} className={styles.goal}>
                    <span>{goal.icon} {goal.name}</span>
                    <strong>{percent} %</strong>
                    <ProgressBar label={goal.name} percent={percent} color="var(--color-saving)" />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </QueryView>
    </Card>
  )
}
