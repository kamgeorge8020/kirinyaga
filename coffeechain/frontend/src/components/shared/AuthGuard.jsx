import { Navigate } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'

const ROLE_ROUTES = {
  clerk:    '/dashboard/coop',
  operator: '/dashboard/mill',
  agent:    '/dashboard/buyer',
  officer:  '/dashboard/govt',
  farmer:   '/dashboard/farmer',
}

export default function AuthGuard({ role, children }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" replace />
  try {
    const decoded = jwtDecode(token)
    if (decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem('token')
      return <Navigate to="/login" replace />
    }
    // bank_officer has role=officer, redirect to bank dashboard
    if (decoded.username?.startsWith('bank_') && decoded.role === 'officer') {
      if (role === 'officer' && !window.location.pathname.includes('bank')) {
        return <Navigate to="/dashboard/bank" replace />
      }
    }
    if (decoded.role !== role) {
      const dest = ROLE_ROUTES[decoded.role] || '/login'
      return <Navigate to={dest} replace />
    }
    return children
  } catch {
    return <Navigate to="/login" replace />
  }
}
