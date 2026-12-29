import { useMutation, useQuery } from '@tanstack/react-query'
import { AppError } from '@/shared/errors'
import { archivePeriod, fetchArchives, prepareArchive, type PreparedArchive } from '../api/archiveApi'
import { archiveKeys } from '../queryKeys'
import { parseBackupFile } from '../schemas/backupFile'

export const useArchives = () => useQuery({ queryKey: archiveKeys.list, queryFn: fetchArchives })
export const usePrepareArchive = () => useMutation({ mutationFn: prepareArchive })
export const useArchivePeriod = () => useMutation({ mutationFn: archivePeriod })

/** Comprueba que el archivo guardado en la PC sea exactamente el que se generó. */
export const useVerifyArchive = () => useMutation({
  mutationFn: async ({ selected, prepared }: { selected: File; prepared: PreparedArchive }) => {
    const file = await parseBackupFile(await selected.text())
    if (file.checksum !== prepared.file.checksum || file.fingerprint !== prepared.file.fingerprint) {
      throw new AppError('FILE_DIFFERENT')
    }
  },
})
