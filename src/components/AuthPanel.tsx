import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { api } from '../lib/api'
import { setAdminSession } from '../lib/auth'
import { validateLogin, type FieldErrors, type LoginInput } from '../lib/validators'
import { Icon } from './Icon'

/**
 * Admin Sign-In card. Registration is disabled; credentials are verified
 * against the database-backed admin account.
 */
export function AuthPanel() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<LoginInput>>({})

  const loginMutation = useMutation({
    mutationFn: (input: LoginInput) => api.login(input),
    onSuccess: (data) => {
      setAdminSession(data.token, data.user)
    },
  })

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const input = { email: email.trim(), password }
    const errors = validateLogin(input)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    loginMutation.mutate(input)
  }

  const serverError =
    loginMutation.error instanceof Error ? loginMutation.error.message : null

  return (
    <div className="auth-card">
      <div className="auth-card__header">
        <div className="auth-card__badge">
          <Icon name="FaLock" size={24} />
        </div>
        <h2 className="auth-card__title">Admin Sign In</h2>
        <p className="auth-card__subtitle">
          Sign in to access the portfolio content management dashboard
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label htmlFor="auth-email">Email Address</label>
          <div className="auth-input-wrapper">
            <span className="auth-input-icon" aria-hidden="true">
              <Icon name="FaEnvelope" size={16} />
            </span>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }))
              }}
              placeholder="vijay.dvk96@gmail.com"
              aria-invalid={Boolean(fieldErrors.email)}
              required
            />
          </div>
          {fieldErrors.email && (
            <span className="admin-field-error" role="alert">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div className="auth-field">
          <label htmlFor="auth-password">Password</label>
          <div className="auth-input-wrapper">
            <span className="auth-input-icon" aria-hidden="true">
              <Icon name="FaKey" size={16} />
            </span>
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }))
              }}
              placeholder="••••••••••••"
              aria-invalid={Boolean(fieldErrors.password)}
              required
            />
            <button
              type="button"
              className="auth-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <Icon name={showPassword ? 'FaEyeSlash' : 'FaEye'} size={15} />
            </button>
          </div>
          {fieldErrors.password && (
            <span className="admin-field-error" role="alert">
              {fieldErrors.password}
            </span>
          )}
        </div>

        {serverError && (
          <div className="auth-alert error" role="alert">
            <Icon name="FaCircleExclamation" size={16} />
            <span>{serverError}</span>
          </div>
        )}

        <button
          type="submit"
          className="btn btn--primary auth-submit-btn"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? (
            <>
              <span className="status-dot" />
              <span>Authenticating…</span>
            </>
          ) : (
            <>
              <Icon name="FaRightToBracket" size={16} />
              <span>Sign In</span>
            </>
          )}
        </button>
      </form>
    </div>
  )
}
