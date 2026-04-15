import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import InfoNote from '../../../components/shared/InfoNote.jsx'

export default function ResetFarmerPassword() {
  const [farmerID, setFarmerID] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/farmers/reset-password', { farmerID })
      setSent(true)
      toast.success(`SMS sent to the registered phone for ${farmerID}.`)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP')
    }
    setLoading(false)
  }

  if (sent) return (
    <div className="max-w-sm">
      <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center space-y-2">
        <div className="text-3xl">📱</div>
        <p className="text-[14px] font-semibold text-green-800">SMS sent successfully</p>
        <p className="text-[12px] text-green-700">OTP sent to the registered phone for <b>{farmerID}</b>. The farmer should receive a 6-digit code valid for 5 minutes.</p>
        <button onClick={() => { setSent(false); setFarmerID('') }}
          className="mt-2 border border-green-300 rounded-lg px-4 py-2 text-[12px] text-green-700 hover:bg-green-100">
          Reset another farmer
        </button>
      </div>
    </div>
  )

  return (
    <div className="max-w-sm space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Reset farmer password</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Farmer ID</label>
          <input
            value={farmerID}
            onChange={e => setFarmerID(e.target.value)}
            placeholder="e.g. F-001"
            required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]"
          />
        </div>
        <InfoNote variant="amber" text="System retrieves the farmer's registered phone number and sends a 6-digit OTP by SMS in Swahili. OTP expires in 5 minutes. Maximum 3 wrong attempts." />
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <button type="submit" disabled={loading}
          className="w-full bg-[#1D9E75] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-60">
          {loading ? 'Sending SMS...' : 'Trigger SMS OTP →'}
        </button>
      </form>
    </div>
  )
}
