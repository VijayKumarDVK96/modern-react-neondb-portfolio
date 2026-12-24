import { useMemo, useState } from 'react'
import {
  useSkillCategoryMutations,
  useSkillMutations,
} from '../../hooks/useAdminPortfolio'
import { useSkillCategories, useSkills } from '../../hooks/usePortfolio'
import {
  validateSkill,
  validateSkillCategory,
  type SkillFormValues,
} from '../../lib/validators'
import { Icon } from '../Icon'
import { AdminFieldWrapper, AdminImageField } from './AdminField'
import { CrudManager } from './CrudManager'

export function SkillsAdminSection() {
  const skillsQuery = useSkills()
  const categoriesQuery = useSkillCategories()
  const skillMutations = useSkillMutations()
  const categoryMutations = useSkillCategoryMutations()

  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [manageCategories, setManageCategories] = useState(false)
  const [newCategoryLabel, setNewCategoryLabel] = useState('')
  const [editingCatId, setEditingCatId] = useState<number | null>(null)
  const [editingCatLabel, setEditingCatLabel] = useState('')
  const [catError, setCatError] = useState<string | null>(null)

  const categories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data],
  )
  const allSkills = useMemo(
    () => skillsQuery.data ?? [],
    [skillsQuery.data],
  )

  const categoryLabels = useMemo(() => {
    const map = new Map<string, string>()
    for (const c of categories) map.set(c.slug, c.label)
    return map
  }, [categories])

  const filteredSkills = useMemo(() => {
    if (activeCategory === 'all') return allSkills
    return allSkills.filter((s) => s.category === activeCategory)
  }, [allSkills, activeCategory])

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault()
    const errs = validateSkillCategory({ label: newCategoryLabel })
    if (errs.label) {
      setCatError(errs.label)
      return
    }
    setCatError(null)
    try {
      await categoryMutations.create.mutateAsync({
        label: newCategoryLabel.trim(),
        order: categories.length,
      })
      setNewCategoryLabel('')
    } catch (err) {
      setCatError(err instanceof Error ? err.message : 'Failed to create category.')
    }
  }

  async function handleSaveCategory(id: number) {
    const errs = validateSkillCategory({ label: editingCatLabel })
    if (errs.label) {
      setCatError(errs.label)
      return
    }
    setCatError(null)
    try {
      await categoryMutations.update.mutateAsync({
        id,
        data: { label: editingCatLabel.trim() },
      })
      setEditingCatId(null)
      setEditingCatLabel('')
    } catch (err) {
      setCatError(err instanceof Error ? err.message : 'Failed to update category.')
    }
  }

  async function handleDeleteCategory(id: number, slug: string, label: string) {
    if (!window.confirm(`Delete category "${label}"?`)) return
    setCatError(null)
    try {
      await categoryMutations.remove.mutateAsync(id)
      if (activeCategory === slug) setActiveCategory('all')
    } catch (err) {
      setCatError(err instanceof Error ? err.message : 'Failed to delete category.')
    }
  }

  const defaultCategorySlug = categories[0]?.slug ?? 'frontend'

  const toolbar = (
    <div className="admin-skills-toolbar">
      {manageCategories && (
        <div className="admin-category-panel">
          <div className="admin-category-panel__head">
            <h3>Skill Categories</h3>
            <form className="admin-category-add" onSubmit={handleAddCategory}>
              <input
                className="admin-input"
                value={newCategoryLabel}
                onChange={(e) => {
                  setNewCategoryLabel(e.target.value)
                  if (catError) setCatError(null)
                }}
                placeholder="New category name…"
              />
              <button
                type="submit"
                className="btn btn--primary btn--sm"
                disabled={categoryMutations.create.isPending}
              >
                <Icon name="FaPlus" size={12} />
                <span>Add</span>
              </button>
            </form>
          </div>

          {catError && (
            <div className="admin-alert error" role="alert">
              <Icon name="FaCircleExclamation" size={14} />
              <span>{catError}</span>
            </div>
          )}

          <div className="admin-category-list">
            {categories.map((cat) => (
              <div key={cat.id} className="admin-category-chip">
                {editingCatId === cat.id ? (
                  <>
                    <input
                      className="admin-input admin-category-chip__input"
                      value={editingCatLabel}
                      onChange={(e) => setEditingCatLabel(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => handleSaveCategory(cat.id)}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => setEditingCatId(null)}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <span>{cat.label}</span>
                    <button
                      type="button"
                      className="admin-chip-action"
                      aria-label={`Edit ${cat.label}`}
                      onClick={() => {
                        setEditingCatId(cat.id)
                        setEditingCatLabel(cat.label)
                        setCatError(null)
                      }}
                    >
                      <Icon name="FaPenToSquare" size={12} />
                    </button>
                    <button
                      type="button"
                      className="admin-chip-action is-danger"
                      aria-label={`Delete ${cat.label}`}
                      onClick={() => handleDeleteCategory(cat.id, cat.slug, cat.label)}
                    >
                      <Icon name="FaTrashCan" size={12} />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="admin-filter-bar" role="tablist" aria-label="Filter skills by category">
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'all'}
          className={`admin-filter-pill ${activeCategory === 'all' ? 'is-active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          All ({allSkills.length})
        </button>
        {categories.map((cat) => {
          const count = allSkills.filter((s) => s.category === cat.slug).length
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.slug}
              className={`admin-filter-pill ${activeCategory === cat.slug ? 'is-active' : ''}`}
              onClick={() => setActiveCategory(cat.slug)}
            >
              {cat.label} ({count})
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <CrudManager
      title="Skills"
      subtitle="Manage technical skills with name, image, and category."
      addLabel="Add Skill"
      items={filteredSkills}
      isLoading={skillsQuery.isLoading}
      gridClassName="admin-items-grid is-4-cols"
      toolbar={toolbar}
      headerActions={
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => setManageCategories((prev) => !prev)}
        >
          <Icon name="FaTags" size={13} />
          <span>{manageCategories ? 'Hide Categories' : 'Manage Categories'}</span>
        </button>
      }
      initialForm={
        {
          name: '',
          category: activeCategory === 'all' ? defaultCategorySlug : activeCategory,
          image: '',
          icon: 'FaCode',
        } satisfies SkillFormValues
      }
      toForm={(s) => ({
        name: s.name,
        category: s.category,
        image: s.image ?? '',
        icon: s.icon ?? 'FaCode',
      })}
      toPayload={(f) => ({
        name: f.name.trim(),
        category: f.category,
        image: f.image.trim() || null,
        icon: f.icon.trim() || 'FaCode',
      })}
      validate={validateSkill}
      mutations={skillMutations}
      renderCard={(s) => (
        <div className="admin-card-preview is-compact">
          {s.image ? (
            <img src={s.image} alt={s.name} className="admin-card-thumb is-square" />
          ) : (
            <div className="admin-card-icon-box" aria-hidden="true">
              <Icon name={s.icon || 'FaCode'} size={16} color={s.color} />
            </div>
          )}
          <div className="admin-card-meta">
            <strong className="admin-card-name">{s.name}</strong>
            <span className="admin-dash-badge">
              {categoryLabels.get(s.category) ?? s.category}
            </span>
          </div>
        </div>
      )}
      renderForm={({ form, setField, errors }) => (
        <>
          <AdminFieldWrapper id="skill-name" label="Skill Name" required error={errors.name}>
            <input
              id="skill-name"
              className="admin-input"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="TypeScript"
            />
          </AdminFieldWrapper>

          <AdminFieldWrapper
            id="skill-category"
            label="Category"
            required
            error={errors.category}
          >
            <select
              id="skill-category"
              className="admin-input"
              value={form.category}
              onChange={(e) => setField('category', e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>
          </AdminFieldWrapper>

          <div className="admin-form-span-2">
            <AdminImageField
              id="skill-image"
              label="Skill Image"
              value={form.image}
              onChange={(url) => setField('image', url)}
              error={errors.image}
            />
          </div>
        </>
      )}
    />
  )
}
