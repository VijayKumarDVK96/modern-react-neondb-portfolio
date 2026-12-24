import { useEffect, useState } from 'react'
import type { UseMutationResult } from '@tanstack/react-query'
import type { FieldErrors } from '../../lib/validators'
import { Icon } from '../Icon'

type CrudFormContext<TForm extends Record<string, unknown>> = {
  form: TForm
  setField: <K extends keyof TForm>(key: K, value: TForm[K]) => void
  errors: FieldErrors<TForm>
}

type CrudManagerProps<
  TItem extends { id: number },
  TForm extends Record<string, unknown>,
  TCreate,
  TUpdate,
> = {
  title: string
  subtitle: string
  addLabel: string
  items: TItem[]
  isLoading: boolean
  initialForm: TForm
  toForm: (item: TItem) => TForm
  toPayload: (form: TForm) => TCreate & TUpdate
  validate: (form: TForm) => FieldErrors<TForm>
  mutations: {
    create: UseMutationResult<TItem, Error, TCreate>
    update: UseMutationResult<TItem, Error, { id: number; data: TUpdate }>
    remove: UseMutationResult<void, Error, number>
  }
  renderCard: (item: TItem) => React.ReactNode
  renderForm: (ctx: CrudFormContext<TForm>) => React.ReactNode
  gridClassName?: string
  toolbar?: React.ReactNode
  headerActions?: React.ReactNode
  reorderable?: boolean
}

export function CrudManager<
  TItem extends { id: number; order?: number },
  TForm extends Record<string, unknown>,
  TCreate = unknown,
  TUpdate = unknown,
>({
  title,
  subtitle,
  addLabel,
  items,
  isLoading,
  initialForm,
  toForm,
  toPayload,
  validate,
  mutations,
  renderCard,
  renderForm,
  gridClassName = 'admin-items-grid',
  toolbar,
  headerActions,
  reorderable = false,
}: CrudManagerProps<TItem, TForm, TCreate, TUpdate>) {
  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<TForm>(initialForm)
  const [errors, setErrors] = useState<FieldErrors<TForm>>({})
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [orderedItems, setOrderedItems] = useState<TItem[]>(items)
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null)
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)
  const [isReordering, setIsReordering] = useState(false)

  useEffect(() => {
    setOrderedItems(items)
  }, [items])

  function setField<K extends keyof TForm>(key: K, value: TForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  function openCreate() {
    setForm(initialForm)
    setErrors({})
    setEditingId(null)
    setBanner(null)
    setMode('create')
  }

  function openEdit(item: TItem) {
    setForm(toForm(item))
    setErrors({})
    setEditingId(item.id)
    setBanner(null)
    setMode('edit')
  }

  function closeForm() {
    setMode('list')
    setEditingId(null)
    setErrors({})
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setBanner(null)
    const payload = toPayload(form)

    try {
      if (mode === 'edit' && editingId !== null) {
        await mutations.update.mutateAsync({ id: editingId, data: payload })
        setBanner({ type: 'success', text: 'Updated successfully.' })
      } else {
        await mutations.create.mutateAsync(payload)
        setBanner({ type: 'success', text: 'Created successfully.' })
      }
      closeForm()
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Save failed.',
      })
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Are you sure you want to delete this item?')) return
    setBanner(null)
    try {
      await mutations.remove.mutateAsync(id)
      setBanner({ type: 'success', text: 'Deleted successfully.' })
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete failed.',
      })
    }
  }

  async function handleDrop(targetIdx: number) {
    if (draggedIdx === null || draggedIdx === targetIdx || isReordering) {
      setDraggedIdx(null)
      setDragOverIdx(null)
      return
    }

    const previous = orderedItems
    const next = [...orderedItems]
    const [moved] = next.splice(draggedIdx, 1)
    next.splice(targetIdx, 0, moved)

    setOrderedItems(next)
    setDraggedIdx(null)
    setDragOverIdx(null)
    setIsReordering(true)
    setBanner(null)

    try {
      const updates = next
        .map((item, idx) => ({ item, newOrder: next.length - idx }))
        .filter(({ item, newOrder }) => item.order !== newOrder)

      await Promise.all(
        updates.map(({ item, newOrder }) =>
          mutations.update.mutateAsync({
            id: item.id,
            data: { order: newOrder } as unknown as TUpdate,
          }),
        ),
      )
      setBanner({ type: 'success', text: 'Positions saved.' })
    } catch (err) {
      setOrderedItems(previous)
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Reorder failed.',
      })
    } finally {
      setIsReordering(false)
    }
  }

  const isSaving = mutations.create.isPending || mutations.update.isPending

  return (
    <div className="admin-panel-section">
      <div className="admin-section-head">
        <div>
          <h2 className="admin-section-title">{title}</h2>
          <p className="admin-section-subtitle">{subtitle}</p>
        </div>
        {mode === 'list' ? (
          <div className="admin-head-actions">
            {headerActions}
            <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
              <Icon name="FaPlus" size={13} />
              <span>{addLabel}</span>
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn--secondary btn--sm" onClick={closeForm}>
            <Icon name="FaArrowLeft" size={13} />
            <span>Back to List</span>
          </button>
        )}
      </div>

      {banner && (
        <div className={`admin-alert ${banner.type}`} role="status">
          <Icon
            name={banner.type === 'success' ? 'FaCircleCheck' : 'FaCircleExclamation'}
            size={15}
          />
          <span>{banner.text}</span>
        </div>
      )}

      {mode === 'list' && toolbar}

      {mode !== 'list' ? (
        <form className="admin-form-card" onSubmit={handleSubmit} noValidate>
          <h3 className="admin-form-card__title">
            {mode === 'edit' ? `Edit ${title.replace(/s$/, '')}` : addLabel}
          </h3>
          <div className="admin-form-grid">
            {renderForm({ form, setField, errors })}
          </div>
          <div className="admin-form-actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={closeForm}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary btn--sm" disabled={isSaving}>
              {isSaving ? 'Saving…' : mode === 'edit' ? 'Save Changes' : 'Create'}
            </button>
          </div>
        </form>
      ) : isLoading ? (
        <p className="admin-muted">Loading {title.toLowerCase()}…</p>
      ) : items.length === 0 ? (
        <div className="admin-empty-state">
          <p>No items yet. Click &ldquo;{addLabel}&rdquo; to add your first entry.</p>
        </div>
      ) : (
        <div className={gridClassName}>
          {orderedItems.map((item, idx) => (
            <div
              key={item.id}
              className={[
                'admin-item-card',
                reorderable ? 'admin-item-card--draggable' : '',
                draggedIdx === idx ? 'admin-item-card--dragging' : '',
                dragOverIdx === idx && draggedIdx !== idx ? 'admin-item-card--drag-over' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              draggable={reorderable && !isReordering}
              onDragStart={(e) => {
                if (!reorderable || isReordering) return
                setDraggedIdx(idx)
                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData('text/plain', String(item.id))
              }}
              onDragOver={(e) => {
                if (!reorderable || draggedIdx === null) return
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
                if (dragOverIdx !== idx) setDragOverIdx(idx)
              }}
              onDragLeave={() => {
                if (dragOverIdx === idx) setDragOverIdx(null)
              }}
              onDrop={(e) => {
                if (!reorderable) return
                e.preventDefault()
                void handleDrop(idx)
              }}
              onDragEnd={() => {
                setDraggedIdx(null)
                setDragOverIdx(null)
              }}
            >
              {reorderable && (
                <span className="admin-drag-handle" title="Drag to reorder" aria-hidden="true">
                  ⋮⋮
                </span>
              )}
              <div className="admin-item-card__content">{renderCard(item)}</div>
              <div className="admin-item-card__actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--icon"
                  aria-label="Edit"
                  title="Edit"
                  onClick={() => openEdit(item)}
                >
                  <Icon name="FaPenToSquare" size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--icon admin-btn-danger"
                  aria-label="Delete"
                  title="Delete"
                  disabled={mutations.remove.isPending}
                  onClick={() => handleDelete(item.id)}
                >
                  <Icon name="FaTrashCan" size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
