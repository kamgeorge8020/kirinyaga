import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import InfoNote from '../../../components/shared/InfoNote.jsx'

export default function DraftContract() {
  const [form, setForm] = useState({ seasonID: '', buyerName: '', startDate: '', endDate: '', minVolumeKg: '', maxVolumeKg: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  function set(k,v) { setForm(f => ({...f,[k]:v})) }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const r = await api.post('/contracts/create', form)
      toast.success(`${r.data.contractID} created as DRAFT. Awaiting three signatures to go ACTIVE.`)
      navigate('/dashboard/coop/contracts/sign')
    } catch (err) { setError(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  const field = (label, key, opts={}) => (
    <div><label className="block text-[12px] font-medium text-gray-600 mb-1">{label}</label>
      <input value={form[key]} onChange={e => set(key, e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" {...opts} /></div>
  )

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Draft season contract</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Contract ID</label>
          <input readOnly value="Auto-generated on submit" className="w-full border border-gray-100 bg-gray-50 rounded-lg px-3 py-2.5 text-[13px] text-gray-400" /></div>
        {field('Season ID', 'seasonID', { placeholder: 'e.g. SEASON-2025', required: true })}
        {field('Buyer name', 'buyerName', { placeholder: 'e.g. Kirinyaga Export Ltd', required: true })}
        {field('Season start date', 'startDate', { type: 'date', required: true })}
        {field('Season end date', 'endDate', { type: 'date', min: form.startDate, required: true })}
        {field('Minimum volume (kg green bean)', 'minVolumeKg', { type: 'number', min: '1000', required: true })}
        {field('Maximum volume (kg green bean)', 'maxVolumeKg', { type: 'number', min: form.minVolumeKg || '1000', required: true })}
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Payment timing</label>
          <input readOnly value="End of season" className="w-full border border-gray-100 bg-gray-50 rounded-lg px-3 py-2.5 text-[13px] text-gray-400" /></div>
        <InfoNote text="Contract is created with status DRAFT. Three signatures are required before it goes ACTIVE: Buyer Agent, Coop Clerk, County Govt Officer." />
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={() => navigate('/dashboard/coop/')} className="flex-1 border border-gray-200 rounded-lg py-2.5 text-[13px] text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={loading} className="flex-1 bg-[#1D9E75] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-60">
            {loading ? 'Submitting...' : 'Submit draft to ledger →'}
          </button>
        </div>
      </form>
    </div>
  )
}
