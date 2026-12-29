const RELEASE_DELAY_MS = 10_000

/** Inicia la descarga. No garantiza que el archivo haya quedado guardado. */
export function saveFile(name: string, content: Blob) {
  const url = URL.createObjectURL(content)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // Si se libera enseguida, algunos navegadores cancelan la descarga.
  setTimeout(() => URL.revokeObjectURL(url), RELEASE_DELAY_MS)
}
