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
