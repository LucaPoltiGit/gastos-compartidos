import path from 'node:path'
import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'
import { layerImports } from './layer-imports.js'

RuleTester.describe = describe
RuleTester.it = it

const src = (file) => path.resolve(import.meta.dirname, '../src', file)
const valid = (file, source) => ({ filename: src(file), code: `import x from '${source}'` })
const invalid = (file, source) => ({ ...valid(file, source), errors: 1 })

new RuleTester().run('layer-imports', layerImports, {
  valid: [
    valid('pages/home/HomePage.tsx', '@/features/dashboard'),
    valid('features/goals/api/goalsApi.ts', '@/infrastructure/supabase/client'),
    valid('features/archive/hooks/useBackup.ts', '@/infrastructure/files/saveFile'),
    valid('features/goals/components/GoalCard/GoalCard.tsx', '../../types'),
    valid('domain/goals/monthly.ts', '@/shared/config/limits'),
    valid('app/App.tsx', '@/infrastructure/supabase/realtime'),
    valid('infrastructure/excel/workbook.ts', 'exceljs'),
  ],
  invalid: [
    invalid('features/goals/hooks/useGoals.ts', '@/features/loans'),
    invalid('features/goals/hooks/useGoals.ts', '../../loans/types'),
    invalid('features/goals/hooks/useGoals.ts', '@/infrastructure/supabase/client'),
    invalid('pages/home/HomePage.tsx', '@/features/goals/hooks/useGoals'),
    invalid('pages/home/HomePage.tsx', '@/infrastructure/supabase/client'),
    invalid('domain/goals/monthly.ts', '@/shared/ui/Button'),
    invalid('shared/ui/Button/Button.tsx', '@/domain/money'),
    invalid('features/goals/api/goalsApi.ts', '@supabase/supabase-js'),
  ],
})
