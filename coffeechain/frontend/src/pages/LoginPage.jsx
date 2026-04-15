import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../utils/api.js'
import { jwtDecode } from 'jwt-decode'

const ROLE_ROUTES = {
  clerk:    '/dashboard/coop',
  operator: '/dashboard/mill',
  agent:    '/dashboard/buyer',
  officer:  '/dashboard/govt',
  farmer:   '/dashboard/farmer',
}

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const navigate = useNavigate()

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/login', { username, password })
      const { token, role } = res.data
      localStorage.setItem('token', token)

      // Bank officer goes to bank dashboard
      let route = ROLE_ROUTES[role] || '/login'
      if (username.startsWith('bank_')) route = '/dashboard/bank'

      toast.success('Login successful')
      navigate(route, { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Login failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo area */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">☕</div>
          <h1 className="text-xl font-semibold text-gray-900">Kirinyaga Coffee Chain</h1>
          <p className="text-[13px] text-gray-500 mt-1">Hyperledger Fabric Blockchain</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-[15px] font-semibold text-gray-900 mb-5">Sign in</h2>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-gray-600 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="e.g. coop_clerk or F-001"
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-gray-600 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1D9E75] hover:bg-[#178a63] text-white font-medium py-2.5 rounded-lg text-[13px] transition-colors disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <p className="text-center mt-4 text-[12px] text-gray-400">
            Forgot password?{' '}
            <a href="/forgot-password" className="text-[#1D9E75] underline">
              Enter your Farmer ID
            </a>
          </p>
        </div>

        {/* Prefix hint */}
        <div className="mt-4 bg-white/60 rounded-xl p-3 border border-gray-100">
          <p className="text-[11px] text-gray-400 text-center mb-2 font-medium">Username prefix → Dashboard</p>
          <div className="grid grid-cols-2 gap-1 text-[10px] text-gray-500">
            <span>coop_ → Coop Clerk</span>
            <span>mill_ → Mill Operator</span>
            <span>buyer_ → Buyer Agent</span>
            <span>govt_ → County Govt</span>
            <span>bank_ → Bank Officer</span>
            <span>F-001 → Farmer</span>
          </div>
        </div>
      </div>
    </div>
  )
}
