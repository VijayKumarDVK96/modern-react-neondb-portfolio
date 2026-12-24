import { useState } from 'react'
import { useChangePasswordMutation } from '../../hooks/useAdminPortfolio'
import { Icon } from '../Icon'
import { AdminFieldWrapper } from './AdminField'

export function SecuritySection() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const changeMutation = useChangePasswordMutation()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!currentPassword) {
      setError('Current password is required.')
      return
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.')
      return
    }

    try {
      await changeMutation.mutateAsync({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setSuccess('Password updated successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update password.')
    }
  }

  return (
    <div className="admin-panel-section">
      <div className="admin-section-head">
        <div>
          <h2 className="admin-section-title">Security</h2>
          <p className="admin-section-subtitle">
            Update your administrator password stored in Neon Postgres.
          </p>
        </div>
      </div>

      {error && (
        <div className="admin-alert error" role="alert">
          <Icon name="FaCircleExclamation" size={15} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="admin-alert success" role="status">
          <Icon name="FaCircleCheck" size={15} />
          <span>{success}</span>
        </div>
      )}

      <form className="admin-form-card" onSubmit={handleSubmit} noValidate>
        <div className="admin-form-grid">
          <div className="admin-form-span-2">
            <AdminFieldWrapper id="sec-current" label="Current Password" required>
              <input
                id="sec-current"
                type="password"
                className="admin-input"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </AdminFieldWrapper>
          </div>

          <AdminFieldWrapper id="sec-new" label="New Password" required hint="Minimum 8 characters">
            <input
              id="sec-new"
              type="password"
              className="admin-input"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </AdminFieldWrapper>

          <AdminFieldWrapper id="sec-confirm" label="Confirm New Password" required>
            <input
              id="sec-confirm"
              type="password"
              className="admin-input"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </AdminFieldWrapper>
        </div>

        <div className="admin-form-actions">
          <button
            type="submit"
            className="btn btn--primary btn--sm"
            disabled={changeMutation.isPending}
          >
            {changeMutation.isPending ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  )
}
