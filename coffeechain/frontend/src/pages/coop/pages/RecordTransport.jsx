import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import InfoNote from '../../../components/shared/InfoNote.jsx'

export default function RecordTransport() {
  const [form, setForm] = useState({ batchID: '', vehicleReg: '', departureWeightKg: '', departureDate: new Date().toISOString().split('T')[0], expectedArrivalDate: '' })
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/batches').then(r => setBatches((r.data||[]).filter(b => b.status === 'CLOSED'))).catch(()=>{})
  }, [])

  function set(k,v) { setForm(f => ({...f, [k]: v})) }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await api.post(`/batches/${form.batchID}/transport`, { vehicleReg: form.vehicleReg, departureWeightKg: form.departureWeightKg, departureDate: form.departureDate, expectedArrivalDate: form.expectedArrivalDate })
      toast.success(`Transport recorded for ${form.batchID}. Mill notified.`)
      navigate('/dashboard/coop/batches')
    } catch (err) { setError(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Record transport to mill</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Batch ID</label>
          <select value={form.batchID} onChange={e => set('batchID', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]">
            <option value="">Select closed batch...</option>
            {batches.map(b => <option key={b.batchID} value={b.batchID}>{b.batchID} (closed — awaiting transport record)</option>)}
          </select>
        </div>
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Vehicle registration</label>
          <input value={form.vehicleReg} onChange={e => set('vehicleReg', e.target.value)} placeholder="e.g. KBZ 123A" required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" /></div>
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Departure weight (kg)</label>
          <input type="number" min="0.1" step="0.1" value={form.departureWeightKg} onChange={e => set('departureWeightKg', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
          <p className="text-[11px] text-gray-400 mt-1">This weight will be compared against the Mill gate-in weight. Any discrepancy is permanently flagged on-chain.</p></div>
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Departure date</label>
          <input type="date" value={form.departureDate} max={new Date().toISOString().split('T')[0]} onChange={e => set('departureDate', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" /></div>
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Expected arrival at mill</label>
          <input type="date" value={form.expectedArrivalDate} min={form.departureDate} onChange={e => set('expectedArrivalDate', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" /></div>
        <InfoNote text="Mill Operator confirms arrival weight on their dashboard. Departure vs gate-in discrepancy is flagged permanently. Endorsement: AND(CoopMSP, MillMSP)." />
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={() => navigate('/dashboard/coop/batches')} className="flex-1 border border-gray-200 rounded-lg py-2.5 text-[13px] text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={loading} className="flex-1 bg-[#1D9E75] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-60">
            {loading ? 'Recording...' : 'Record transport →'}
          </button>
        </div>
      </form>
    </div>
  )
}
