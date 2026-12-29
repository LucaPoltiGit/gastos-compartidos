import { useMutation } from '@tanstack/react-query'
import { AppError } from '@/shared/errors'
import { loadCopy } from '../api/importApi'
import { parseBackupFile } from '../schemas/backupFile'

export const useImportCopy = () => useMutation({ mutationFn: loadCopy })

/** Un período archivado trae solo una parte: reemplazar todo con eso perdería el resto. */
export const useOpenFullCopy = () => useMutation({
  mutationFn: async (selected: File) => {
    const file = await parseBackupFile(await selected.text())
    if (file.type !== 'backup') throw new AppError('FILE_NOT_FULL')
    return file
  },
})
