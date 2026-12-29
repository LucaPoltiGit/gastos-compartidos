import type { ReactNode } from 'react'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { IconButton } from '@/shared/ui/Button'
import styles from './EditorLayout.module.css'
import { useGoBack } from './useGoBack'

export function EditorLayout({ title, children }: { title: string; children: ReactNode }) {
  const goBack = useGoBack()
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <IconButton icon="left" label={COMMON_TEXTS.back} onClick={goBack} />
        <h1>{title}</h1>
      </header>
      {children}
    </div>
  )
}
