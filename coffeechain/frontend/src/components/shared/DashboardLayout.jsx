import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Settings, X, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api.js'

export default function DashboardLayout({
  sidebarSections, accentColor, orgName, username, mspId,
  pageTitle, seasonLabel, contractStatus, children
}) {
  const [activePath, setActivePath] = useState(window.location.pathname)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPw, setShowPw] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)
  const navigate = useNavigate()

  function handleNav(path) {
    setActivePath(path)
    navigate(path)
  }

  function handleLogout() {
    localStorage.removeItem('token')
    toast.success('Logged out')
    navigate('/login', { replace: true })
  }

  async function handleChangePassword(e) {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    if (pwForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    setPwLoading(true)
    try {
      // Re-enrol with new password via CA
      await api.post('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      })
      toast.success('Password changed successfully')
      setShowChangePassword(false)
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    }
    setPwLoading(false)
  }

  const initials = username?.slice(0, 2).toUpperCase() || '??'

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside className="w-[220px] flex-shrink-0 bg-white border-r border-gray-100 flex flex-col">
        {/* Org header */}
        <div className="px-4 pt-5 pb-3 border-b border-gray-100">
          <p className="text-[13px] font-medium text-gray-800">{orgName}</p>
          <p className="text-[11px] text-gray-400">{username} · {mspId}</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {sidebarSections.map((section, si) => (
            <div key={si}>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-2 mb-1">
                {section.label}
              </p>
              {section.items.map((item, ii) => {
                const isActive = activePath === item.path
                return (
                  <button
                    key={ii}
                    onClick={() => handleNav(item.path)}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left transition-colors ${
                      isActive ? 'bg-gray-50 shadow-sm' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full border-2 flex-shrink-0"
                        style={isActive
                          ? { backgroundColor: accentColor, borderColor: accentColor }
                          : { borderColor: '#d1d5db', backgroundColor: 'transparent' }}
                      />
                      <span className={`text-[13px] ${isActive ? 'font-medium text-gray-900' : 'text-gray-500'}`}>
                        {item.label}
                      </span>
                    </div>
                    {item.badge > 0 && (
                      <span className="bg-red-500 text-white text-[10px] rounded-full px-1.5 py-0.5 leading-none">
                        {item.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          ))}

          {/* Settings section */}
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-2 mb-1">
              SETTINGS
            </p>
            <button
              onClick={() => setShowChangePassword(true)}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left hover:bg-gray-50 transition-colors"
            >
              <span className="w-2 h-2 rounded-full border-2 border-gray-300 flex-shrink-0" />
              <span className="text-[13px] text-gray-500">Change password</span>
            </button>
          </div>
        </nav>

        {/* User footer with logout */}
        <div className="px-3 py-3 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-semibold flex-shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium text-gray-800 truncate">{username}</p>
              <p className="text-[11px] text-gray-400 truncate">{mspId}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left hover:bg-red-50 transition-colors group"
          >
            <LogOut size={13} className="text-gray-400 group-hover:text-red-500 flex-shrink-0" />
            <span className="text-[13px] text-gray-400 group-hover:text-red-500">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-[52px] bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0">
          <p className="text-[15px] font-medium text-gray-900">{pageTitle}</p>
          <div className="flex items-center gap-3">
            {seasonLabel && <p className="text-[12px] text-gray-400">{seasonLabel}</p>}
            {contractStatus && (
              <span className="bg-green-50 text-green-700 text-[11px] font-medium px-2.5 py-1 rounded-full border border-green-100">
                {contractStatus}
              </span>
            )}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>

      {/* Change Password Modal */}
      {showChangePassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowChangePassword(false)} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-sm mx-4">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="text-[15px] font-semibold text-gray-900">Change password</h3>
              <button onClick={() => setShowChangePassword(false)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="p-4 space-y-3">
              <div>
                <label className="block text-[12px] font-medium text-gray-600 mb-1">Current password</label>
                <input
                  type="password"
                  value={pwForm.currentPassword}
                  onChange={e => setPwForm(f => ({...f, currentPassword: e.target.value}))}
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2"
                  style={{'--tw-ring-color': accentColor}}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-gray-600 mb-1">New password (min 8 characters)</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={pwForm.newPassword}
                    onChange={e => setPwForm(f => ({...f, newPassword: e.target.value}))}
                    required minLength={8}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 pr-10"
                  />
                  <button type="button" onClick={() => setShowPw(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-gray-600 mb-1">Confirm new password</label>
                <input
                  type="password"
                  value={pwForm.confirmPassword}
                  onChange={e => setPwForm(f => ({...f, confirmPassword: e.target.value}))}
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2"
                />
                {pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword && (
                  <p className="text-[11px] text-red-600 mt-1">Passwords do not match</p>
                )}
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowChangePassword(false)}
                  className="flex-1 border border-gray-200 rounded-lg py-2.5 text-[13px] text-gray-600 hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={pwLoading}
                  className="flex-1 text-white rounded-lg py-2.5 text-[13px] font-medium disabled:opacity-60"
                  style={{ backgroundColor: accentColor }}>
                  {pwLoading ? 'Saving...' : 'Save password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
