import type { ChangeEvent } from 'react'
import { ARCHIVE_TEXTS } from '../../texts'
import styles from './FilePicker.module.css'

interface FilePickerProps {
  disabled?: boolean
  onSelect: (file: File) => void
}

export function FilePicker({ disabled, onSelect }: FilePickerProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) onSelect(file)
    // Permite volver a elegir el mismo archivo después de un error.
    event.target.value = ''
  }
  return (
    <label className={styles.picker}>
      {ARCHIVE_TEXTS.chooseFile}
      <input type="file" accept=".json,application/json" className="visually-hidden" disabled={disabled} onChange={handleChange} />
    </label>
  )
}
