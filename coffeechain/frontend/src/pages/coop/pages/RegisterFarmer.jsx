import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import InfoNote from '../../../components/shared/InfoNote.jsx'

export default function RegisterFarmer() {
  const [form, setForm] = useState({ fullName: '', nationalID: '', phoneNumber: '', location: '', farmSizeHa: '', collectionPoint: 'Kagio' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!/^\d{8}$/.test(form.nationalID)) return setError('National ID must be exactly 8 digits')
    if (!/^(07\d{8}|\+2547\d{8})$/.test(form.phoneNumber.replace(/\s/g,''))) return setError('Enter a valid Kenyan mobile number')
    setLoading(true)
    try {
      const res = await api.post('/farmers/register', form)
      toast.success(res.data.message)
      navigate('/dashboard/coop/farmers')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    }
    setLoading(false)
  }

  const field = (label, key, opts = {}) => (
    <div>
      <label className="block text-[12px] font-medium text-gray-600 mb-1">{label}</label>
      <input value={form[key]} onChange={e => set(key, e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]"
        {...opts} />
    </div>
  )

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Register new farmer</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        {field('Full name', 'fullName', { placeholder: 'As on National ID', required: true })}
        {field('National ID number', 'nationalID', { placeholder: '8-digit number', required: true })}
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Farmer ID (auto-generated)</label>
          <input readOnly value="Auto-assigned on submit" className="w-full border border-gray-100 bg-gray-50 rounded-lg px-3 py-2.5 text-[13px] text-gray-400" />
        </div>
        {field('Phone number', 'phoneNumber', { placeholder: '07xx xxx xxx', required: true })}
        {field('Location / village', 'location', { placeholder: 'e.g. Kagio West', required: true })}
        {field('Farm size (hectares)', 'farmSizeHa', { type: 'number', min: '0.1', step: '0.1', required: true })}
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Collection point</label>
          <select value={form.collectionPoint} onChange={e => set('collectionPoint', e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]">
            <option>Kagio</option><option>Baragwi</option><option>Kerugoya</option>
          </select>
        </div>
        <InfoNote variant="green" text="Farmer ID is auto-assigned. A first password is auto-generated and sent to the farmer's phone by SMS in Swahili via Africa's Talking (Safaricom, Airtel, Telkom Kenya)." />
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={() => navigate('/dashboard/coop/farmers')}
            className="flex-1 border border-gray-200 rounded-lg py-2.5 text-[13px] text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={loading}
            className="flex-1 bg-[#1D9E75] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-60">
            {loading ? 'Registering...' : 'Register farmer →'}
          </button>
        </div>
      </form>
    </div>
  )
}
