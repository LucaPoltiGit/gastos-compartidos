import { Link } from 'react-router'
import { BOTTOM_ROUTES, SECTIONS } from '@/shared/config/navigation'
import list from '@/shared/styles/list.module.css'
import { NAVIGATION_TEXTS } from '@/shared/texts/navigation'
import { Card } from '@/shared/ui/Card'
import { Icon } from '@/shared/ui/Icon'
import { PageHeader } from '@/shared/ui/PageHeader'
import { PAGE_TEXTS } from '../texts'

export default function MorePage() {
  return (
    <>
      <PageHeader title={PAGE_TEXTS.more} />
      <Card>
        <ul>
          {SECTIONS.filter((section) => !BOTTOM_ROUTES.includes(section.to)).map(({ to, icon, text }) => (
            <li key={to}>
              <Link to={to} className={list.row}>
                <Icon name={icon} />
                <span className={list.main}>{NAVIGATION_TEXTS.sections[text]}</span>
                <Icon name="right" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  )
}
