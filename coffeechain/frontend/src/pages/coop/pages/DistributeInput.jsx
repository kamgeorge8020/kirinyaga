import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import InfoNote from '../../../components/shared/InfoNote.jsx'

export default function DistributeInput() {
  const [form, setForm] = useState({ farmerID: '', inputType: '', quantity: '', valueKES: '' })
  const [balance, setBalance] = useState([])
  const [farmerName, setFarmerName] = useState(null)
  const [farmerError, setFarmerError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { api.get('/inputs/balance').then(r => setBalance(r.data||[])).catch(()=>{}) }, [])

  function set(k,v) { setForm(f => ({...f, [k]: v})) }

  async function checkFarmer() {
    if (!form.farmerID) return
    try { const r = await api.get(`/farmers/${form.farmerID}`); setFarmerName(r.data.fullName); setFarmerError(false) }
    catch { setFarmerName(null); setFarmerError(true) }
  }

  const selectedBalance = balance.find(b => b.inputType === form.inputType)
  const exceedsBalance = selectedBalance && parseFloat(form.quantity) > selectedBalance.remaining

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await api.post('/inputs/distribute', form)
      toast.success(`Distribution recorded. Awaiting ${form.farmerID} acknowledgement.`)
      setForm({ farmerID: '', inputType: '', quantity: '', valueKES: '' })
      setFarmerName(null)
    } catch (err) { setError(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Distribute inputs to farmer</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Farmer ID</label>
          <input value={form.farmerID} onChange={e => set('farmerID', e.target.value)} onBlur={checkFarmer} placeholder="e.g. F-012" required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
          {farmerName && <p className="text-[11px] text-green-600 mt-1">{farmerName} ✓</p>}
          {farmerError && <p className="text-[11px] text-red-600 mt-1">Farmer not found</p>}
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Input type</label>
          <select value={form.inputType} onChange={e => set('inputType', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]">
            <option value="">Select input type...</option>
            {balance.map(b => (
              <option key={b.inputType} value={b.inputType} disabled={b.remaining <= 0}>
                {b.inputType.replace(/_/g,' ')} ({b.remaining > 0 ? `${b.remaining} remaining` : '0 — none available'})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Quantity</label>
          <input type="number" min="0.1" step="0.1" value={form.quantity} onChange={e => set('quantity', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
          {exceedsBalance && <p className="text-[11px] text-red-600 mt-1">Exceeds available balance of {selectedBalance.remaining}. Distribution will be rejected by smart contract.</p>}
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Value (KES)</label>
          <input type="number" min="1" value={form.valueKES} onChange={e => set('valueKES', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
        </div>
        <InfoNote text="Smart contract deducts from Coop balance immediately. Distribution is auto-rejected if balance is insufficient. Input value will be deducted from farmer end-of-season payment." />
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <button type="submit" disabled={loading || exceedsBalance}
          className="w-full bg-[#1D9E75] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-60">
          {loading ? 'Recording...' : 'Record distribution →'}
        </button>
      </form>
    </div>
  )
}
