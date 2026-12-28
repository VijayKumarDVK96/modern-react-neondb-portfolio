import { useRef, useState } from 'react'
import { useUploadAssetMutation } from '../../hooks/useAdminPortfolio'
import { Icon } from '../Icon'

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
])

type FieldWrapperProps = {
  id: string
  label: string
  required?: boolean
  hint?: string
  error?: string
  children: React.ReactNode
}

export function AdminFieldWrapper({
  id,
  label,
  required,
  hint,
  error,
  children,
}: FieldWrapperProps) {
  return (
    <div className="admin-field">
      <label htmlFor={id} className="admin-field__label">
        <span>{label}</span>
        {required && <span className="admin-field__req" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && <span className="admin-field__hint">{hint}</span>}
      {error && (
        <span className="admin-field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

type AdminImageFieldProps = {
  id: string
  label: string
  value: string
  onChange: (nextUrl: string) => void
  error?: string
  hint?: string
}

export function AdminImageField({
  id,
  label,
  value,
  onChange,
  error,
  hint = 'PNG, JPG, WebP, GIF, or SVG up to 5 MB (uploaded to Neon Object Storage)',
}: AdminImageFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const uploadMutation = useUploadAssetMutation()
  const [localError, setLocalError] = useState<string | null>(null)

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setLocalError(null)

    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      setLocalError('Unsupported image format. Use PNG, JPG, WebP, GIF, or SVG.')
      return
    }
    if (file.size > MAX_BYTES) {
      setLocalError('Image must be 5 MB or smaller.')
      return
    }

    try {
      const asset = await uploadMutation.mutateAsync(file)
      onChange(asset.url)
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const displayError = localError ?? error

  return (
    <AdminFieldWrapper id={id} label={label} hint={hint} error={displayError}>
      <div className="admin-image-upload">
        {value ? (
          <div className="admin-image-preview">
            <img src={value} alt={`${label} preview`} />
            <button
              type="button"
              className="admin-image-clear"
              onClick={() => onChange('')}
              aria-label={`Remove ${label}`}
            >
              <Icon name="FaXmark" size={12} />
            </button>
          </div>
        ) : (
          <div className="admin-image-placeholder" aria-hidden="true">
            <Icon name="FaImage" size={20} />
          </div>
        )}

        <div className="admin-image-controls">
          <div className="admin-image-actions">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              className="sr-only"
              id={`${id}-file`}
              onChange={handleFileSelect}
            />
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              disabled={uploadMutation.isPending}
              onClick={() => fileRef.current?.click()}
            >
              <Icon name="FaCloudArrowUp" size={14} />
              <span>{uploadMutation.isPending ? 'Uploading to Neon…' : 'Upload Image'}</span>
            </button>
          </div>

          <input
            id={id}
            type="url"
            className="admin-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste image URL (https://…)"
          />
        </div>
      </div>
    </AdminFieldWrapper>
  )
}


type AdminMultiImageFieldProps = {
  id: string
  label: string
  value: string[]
  onChange: (nextUrls: string[]) => void
  error?: string
  hint?: string
}

export function AdminMultiImageField({
  id,
  label,
  value,
  onChange,
  error,
  hint = 'Select multiple PNG, JPG, WebP, GIF, or SVG files up to 5 MB each',
}: AdminMultiImageFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const uploadMutation = useUploadAssetMutation()
  const [localError, setLocalError] = useState<string | null>(null)
  const [urlInput, setUrlInput] = useState('')
  const [uploadingCount, setUploadingCount] = useState(0)

  async function handleFilesSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    if (files.length === 0) return
    setLocalError(null)

    for (const file of files) {
      if (file.type && !ALLOWED_TYPES.has(file.type)) {
        setLocalError(`Unsupported format: ${file.name}. Use PNG, JPG, WebP, GIF, or SVG.`)
        return
      }
      if (file.size > MAX_BYTES) {
        setLocalError(`File too large: ${file.name}. Must be 5 MB or smaller.`)
        return
      }
    }

    setUploadingCount(files.length)
    try {
      const uploadedUrls: string[] = []
      for (const file of files) {
        const asset = await uploadMutation.mutateAsync(file)
        uploadedUrls.push(asset.url)
      }
      onChange(Array.from(new Set([...value, ...uploadedUrls])))
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploadingCount(0)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function handleAddUrl() {
    const trimmed = urlInput.trim()
    if (!trimmed) return
    if (!value.includes(trimmed)) {
      onChange([...value, trimmed])
    }
    setUrlInput('')
  }

  function handleRemove(index: number) {
    onChange(value.filter((_, idx) => idx !== index))
  }

  const displayError = localError ?? error

  return (
    <AdminFieldWrapper id={id} label={label} hint={hint} error={displayError}>
      <div className="admin-multi-image">
        {value.length > 0 && (
          <div className="admin-multi-image__grid">
            {value.map((url, idx) => (
              <div key={`${url}-${idx}`} className="admin-image-preview">
                <img src={url} alt={`${label} ${idx + 1}`} />
                <button
                  type="button"
                  className="admin-image-clear"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                >
                  <Icon name="FaXmark" size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="admin-image-controls">
          <div className="admin-image-actions">
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              className="sr-only"
              id={`${id}-files`}
              onChange={handleFilesSelect}
            />
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              disabled={uploadingCount > 0}
              onClick={() => fileRef.current?.click()}
            >
              <Icon name="FaCloudArrowUp" size={14} />
              <span>
                {uploadingCount > 0
                  ? `Uploading ${uploadingCount} image${uploadingCount > 1 ? 's' : ''}…`
                  : 'Upload Gallery Images'}
              </span>
            </button>
          </div>

          <div className="admin-multi-image__url-row">
            <input
              id={id}
              type="url"
              className="admin-input"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddUrl()
                }
              }}
              placeholder="Or paste image URL (https://…) and press Add"
            />
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={handleAddUrl}
            >
              Add URL
            </button>
          </div>
        </div>
      </div>
    </AdminFieldWrapper>
  )
}
