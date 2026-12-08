import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <div>Loading...</div>
  if (!user) return <Navigate to="/auth" />
  if (role && profile?.role !== role) return <div style={{ padding: 20 }}>Aapko is page ka access nahi hai.</div>
  return children
}