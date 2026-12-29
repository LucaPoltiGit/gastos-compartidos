import { expect, it } from 'vitest'
import { createBackupFile, parseBackupFile } from './backupFile'

const create = () => createBackupFile({
  type: 'backup', fingerprint: null, cutoff: null, exportedAt: '2026-12-28T12:00:00.000Z',
  data: { transactions: [{ id: 'a', amount_cents: 1050, note: 'Café' }], goals: [] },
})

it('lo que se guarda se vuelve a leer igual, aunque se le cambie el formato', async () => {
  const file = await create()
  expect(file.rowCounts).toEqual({ transactions: 1, goals: 0 })
  expect(await parseBackupFile(JSON.stringify(file, null, 2))).toEqual(file)
})

it('detecta un archivo modificado', async () => {
  const text = JSON.stringify(await create()).replace('1050', '1051')
  await expect(parseBackupFile(text)).rejects.toMatchObject({ code: 'FILE_CHANGED' })
})

it.each(['', '{', '[]', '{"app":"otra"}'])('rechaza un archivo ajeno: %s', async (text) => {
  await expect(parseBackupFile(text)).rejects.toMatchObject({ code: 'FILE_INVALID' })
})
