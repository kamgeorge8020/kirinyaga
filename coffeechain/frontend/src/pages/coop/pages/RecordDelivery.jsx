import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import InfoNote from '../../../components/shared/InfoNote.jsx'

export default function RecordDelivery() {
  const [form, setForm] = useState({ farmerID: '', batchID: '', cherryWeightKg: '', deliveryDate: new Date().toISOString().split('T')[0], collectionPoint: '' })
  const [batches, setBatches] = useState([])
  const [farmerValid, setFarmerValid] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/batches', { params: { status: 'OPEN' } }).then(r => setBatches(r.data || [])).catch(() => {})
  }, [])

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function checkFarmer() {
    if (!form.farmerID) return
    try { await api.get(`/farmers/${form.farmerID}`); setFarmerValid(true) }
    catch { setFarmerValid(false) }
  }

  function selectBatch(batchID) {
    const b = batches.find(b => b.batchID === batchID)
    set('batchID', batchID)
    if (b) set('collectionPoint', b.collectionPoint)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/deliveries', form)
      toast.success('Delivery recorded. Awaiting Mill endorsement.')
      navigate('/dashboard/coop/')
    } catch (err) { setError(err.response?.data?.message || 'Submission failed') }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Record cherry delivery</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Farmer ID</label>
          <input value={form.farmerID} onChange={e => set('farmerID', e.target.value)} onBlur={checkFarmer}
            placeholder="e.g. F-012" required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
          {farmerValid === false && <p className="text-[11px] text-red-600 mt-1">Farmer not found</p>}
          {farmerValid === true && <p className="text-[11px] text-green-600 mt-1">Farmer verified ✓</p>}
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Assign to batch</label>
          <select value={form.batchID} onChange={e => selectBatch(e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]">
            <option value="">Select open batch...</option>
            {batches.length === 0 && <option disabled>No open batches — open a batch first</option>}
            {batches.map(b => <option key={b.batchID} value={b.batchID}>{b.batchID} ({b.collectionPoint} — OPEN)</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Cherry weight (kg)</label>
          <input type="number" min="0.1" step="0.1" value={form.cherryWeightKg} onChange={e => set('cherryWeightKg', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Date</label>
          <input type="date" value={form.deliveryDate} max={new Date().toISOString().split('T')[0]}
            onChange={e => set('deliveryDate', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Collection point</label>
          <input readOnly value={form.collectionPoint || 'Auto-filled from batch'}
            className="w-full border border-gray-100 bg-gray-50 rounded-lg px-3 py-2.5 text-[13px] text-gray-400" />
        </div>
        <InfoNote text="Delivery links Farmer ID + Batch ID + Season contract ID on-chain. Endorsement policy: AND(CoopMSP, MillMSP)." />
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={() => navigate('/dashboard/coop/')}
            className="flex-1 border border-gray-200 rounded-lg py-2.5 text-[13px] text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={loading || batches.length === 0}
            className="flex-1 bg-[#1D9E75] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-60">
            {loading ? 'Submitting...' : 'Submit delivery →'}
          </button>
        </div>
      </form>
    </div>
  )
}
