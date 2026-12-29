import type { Category } from '@/domain/ledger'
import list from '@/shared/styles/list.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Button, IconButton } from '@/shared/ui/Button'
import { CategoryBadge } from '@/shared/ui/CategoryBadge'
import { FormError } from '@/shared/ui/FormError'
import { useArchiveCategory } from '../../hooks/useArchiveCategory'
import { CATEGORY_TEXTS } from '../../texts'

interface CategoryListProps {
  categories: Category[]
  onEdit: (category: Category) => void
}

export function CategoryList({ categories, onEdit }: CategoryListProps) {
  const archive = useArchiveCategory()
  return (
    <>
      <FormError error={archive.error} />
      <ul>
        {categories.map((category) => (
          <li key={category.id} className={list.row}>
            <CategoryBadge icon={category.icon} colorToken={category.colorToken} />
            <div className={list.main}>
              <p className={list.title}>{category.name}</p>
              {category.isArchived && <p className={list.detail}>{CATEGORY_TEXTS.archived}</p>}
            </div>
            <Button
              variant="ghost" disabled={archive.isPending}
              onClick={() => archive.mutate({ id: category.id, isArchived: !category.isArchived })}
            >
              {category.isArchived ? CATEGORY_TEXTS.restore : CATEGORY_TEXTS.archive}
            </Button>
            <IconButton icon="edit" label={`${COMMON_TEXTS.edit} ${category.name}`} onClick={() => onEdit(category)} />
          </li>
        ))}
      </ul>
    </>
  )
}
