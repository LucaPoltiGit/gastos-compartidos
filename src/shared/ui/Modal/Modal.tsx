import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { COMMON_TEXTS } from '../../texts/common'
import { IconButton } from '../Button'
import styles from './Modal.module.css'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/** Se muestra al montarse. <dialog> ya resuelve foco, Escape y fondo inerte. */
export function Modal({ title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // "Layout" para cerrarlo antes de que salga de la página: si no, el foco no vuelve al botón que lo abrió.
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref} className={styles.dialog} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose() }}
    >
      <header className={styles.header}>
        <h2 id={titleId}>{title}</h2>
        <IconButton icon="close" label={COMMON_TEXTS.close} onClick={onClose} />
      </header>
      {children}
    </dialog>
  )
}
