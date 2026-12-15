import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { LoadingState } from './States'

/** Hanya admin yang sudah login yang boleh membuka halaman di dalamnya. */
export default function ProtectedRoute({ children }) {
  const { session, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingState label="Memeriksa sesi login…" className="min-h-screen" />
  if (!session || !isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }
  return children
}
