import { useEffect } from 'react'
import { useLocation, Navigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api, ApiError } from '../lib/api'
import { clearAdminSession, useSession } from '../lib/auth'
import { Icon } from './Icon'

export function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession()
  const location = useLocation()

  const meQuery = useQuery({
    queryKey: ['auth', 'me', session?.token],
    queryFn: api.me,
    enabled: Boolean(session?.token),
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    if (meQuery.error instanceof ApiError && meQuery.error.status === 401) {
      clearAdminSession()
    }
  }, [meQuery.error])

  if (isPending || (session && meQuery.isLoading)) {
    return (
      <div className="admin-loading-screen">
        <span className="status-dot" />
        <span>Verifying admin permissions…</span>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/auth" state={{ from: location }} replace />
  }

  if (session.user.role !== 'admin') {
    return <Navigate to="/unauthorized" replace />
  }

  return <>{children}</>
}

export function UnAuthorizedPage() {
  return (
    <div className="unauthorized-page">
      <div className="unauthorized-card">
        <div className="unauthorized-icon">
          <Icon name="FaLock" size={40} />
        </div>
        <h1>Access Denied</h1>
        <p>You do not have administrative privileges to view this section.</p>
        <Link to="/" className="btn btn--primary">
          <Icon name="FaArrowLeft" size={16} />
          Return to Portfolio
        </Link>
      </div>
    </div>
  )
}
