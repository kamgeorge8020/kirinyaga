import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'
import Modal from '../../../components/shared/Modal.jsx'

export default function IncomingBatches() {
  const [batches, setBatches] = useState([])
  const [target, setTarget] = useState(null)
  const [form, setForm] = useState({ gateInWeightKg: '', arrivalDate: new Date().toISOString().split('T')[0] })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/batches').then(r => setBatches((r.data||[]).filter(b => b.status === 'IN_TRANSIT'))).catch(()=>{})
  }, [])

  async function confirm() {
    setLoading(true)
    try {
      const r = await api.post(`/batches/${target.batchID}/arrive`, form)
      toast.success(`${target.batchID} gate-in confirmed.${r.data?.discrepancyFlagged ? ' ⚠️ Weight discrepancy flagged!' : ''}`)
      setTarget(null)
      setBatches(b => b.filter(x => x.batchID !== target.batchID))
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Incoming batches</h2>
      {batches.length === 0 && <p className="text-[13px] text-gray-400 text-center py-8">No batches in transit.</p>}
      {batches.map(b => (
        <div key={b.batchID} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[13px] font-semibold text-gray-900">{b.batchID}</p>
              <Badge text="IN TRANSIT" variant="blue" />
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">{b.collectionPoint} · {b.farmerCount} farmers · {b.totalCherryKg} kg departure weight</p>
          </div>
          <button onClick={() => setTarget(b)} className="bg-[#378ADD] text-white text-[12px] font-medium px-3 py-1.5 rounded-lg hover:bg-[#2a6eb5]">
            Confirm arrival
          </button>
        </div>
      ))}

      <Modal isOpen={!!target} onClose={() => setTarget(null)} title="Confirm batch arrival"
        footer={
          <>
            <button onClick={() => setTarget(null)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-[12px] text-gray-600">Cancel</button>
            <button onClick={confirm} disabled={loading} className="bg-[#378ADD] text-white rounded-lg px-3 py-1.5 text-[12px] font-medium disabled:opacity-60">
              {loading ? 'Confirming...' : 'Confirm arrival →'}
            </button>
          </>
        }>
        <div className="space-y-3">
          <p className="text-[12px] text-gray-500">Batch: <b>{target?.batchID}</b> · Departure weight: <b>{target?.totalCherryKg} kg</b></p>
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Gate-in weight (kg)</label>
            <input type="number" min="0.1" step="0.1" value={form.gateInWeightKg}
              onChange={e => setForm(f => ({...f, gateInWeightKg: e.target.value}))} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Arrival date</label>
            <input type="date" value={form.arrivalDate} max={new Date().toISOString().split('T')[0]}
              onChange={e => setForm(f => ({...f, arrivalDate: e.target.value}))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
          <p className="text-[11px] text-amber-600">⚠️ Any discrepancy &gt;2% between departure and gate-in weight will be permanently flagged on-chain.</p>
        </div>
      </Modal>
    </div>
  )
}
