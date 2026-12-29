import { useMutation } from '@tanstack/react-query'
import { makeBackup, restoreFile } from '../api/backupApi'
import { parseBackupFile } from '../schemas/backupFile'

export const useMakeBackup = () => useMutation({ mutationFn: makeBackup })
export const useRestore = () => useMutation({ mutationFn: restoreFile })
export const useOpenFile = () => useMutation({ mutationFn: async (file: File) => parseBackupFile(await file.text()) })
