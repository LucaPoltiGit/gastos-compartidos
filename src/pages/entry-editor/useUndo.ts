import { useCallback } from 'react'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { useToast } from '@/shared/ui/Toast'
import { PAGE_TEXTS } from '../texts'

interface UndoOptions {
  text: string
  undo: () => Promise<unknown>
  undoneText: string
}

/** Aviso breve con "Deshacer". Si deshacer falla, también se avisa. */
export function useUndo() {
  const showToast = useToast()
  return useCallback(({ text, undo, undoneText }: UndoOptions) => {
    const onClick = () => {
      undo().then(
        () => showToast({ text: undoneText }),
        () => showToast({ text: PAGE_TEXTS.undoFailed }),
      )
    }
    showToast({ text, action: { label: COMMON_TEXTS.undo, onClick } })
  }, [showToast])
}
