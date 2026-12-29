import { MemberForm } from '@/features/household'
import { IS_LOCAL_APP } from '@/shared/config/env'
import { THEMES, useTheme } from '@/shared/hooks/useTheme'
import { Card } from '@/shared/ui/Card'
import { PageHeader } from '@/shared/ui/PageHeader'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import { PageColumns } from '../components/PageColumns'
import { WithReferences } from '../components/WithReferences'
import { PAGE_TEXTS as TEXTS } from '../texts'
import { CategorySettings } from './CategorySettings'
import { MethodSettings } from './MethodSettings'
import { SessionSettings } from './SessionSettings'

const THEME_OPTIONS = THEMES.map((value) => ({ value, label: TEXTS.themes[value] }))

export default function SettingsPage() {
  const { theme, changeTheme } = useTheme()
  return (
    <>
      <PageHeader title={TEXTS.settings} />
      <WithReferences>
        {(references) => (
          <PageColumns
            main={<CategorySettings categories={references.categories} />}
            side={(
              <>
                <MethodSettings methods={references.methods} members={references.members} />
                <Card title={TEXTS.people}>
                  {references.members.map((member, index) => <MemberForm key={member.id} member={member} position={index + 1} />)}
                </Card>
                <Card title={TEXTS.appearance}>
                  <SegmentedControl label={TEXTS.theme} hideLabel options={THEME_OPTIONS} value={theme} onChange={changeTheme} />
                </Card>
                {!IS_LOCAL_APP && <SessionSettings />}
              </>
            )}
          />
        )}
      </WithReferences>
    </>
  )
}
