import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import InfoNote from '../../../components/shared/InfoNote.jsx'

export default function DispatchInputs() {
  const [form, setForm] = useState({ inputType: 'CAN_FERTILISER', quantity: '', valueKES: '', dispatchDate: new Date().toISOString().split('T')[0] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(k,v) { setForm(f => ({...f,[k]:v})) }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const r = await api.post('/inputs/dispatch', form)
      toast.success(`Dispatch ${r.data.dispatchID} recorded. Coop Clerk notified to sign receipt.`)
      setForm({ inputType: 'CAN_FERTILISER', quantity: '', valueKES: '', dispatchDate: new Date().toISOString().split('T')[0] })
    } catch (err) { setError(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Dispatch farm inputs</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Input type</label>
          <select value={form.inputType} onChange={e => set('inputType', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]">
            <option value="CAN_FERTILISER">CAN Fertiliser (kg)</option>
            <option value="DIMETHOATE">Dimethoate Pesticide (L)</option>
            <option value="SEEDLINGS">Coffee seedlings (units)</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Quantity</label>
          <input type="number" min="0.1" step="0.1" value={form.quantity} onChange={e => set('quantity', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Value (KES)</label>
          <input type="number" min="1" value={form.valueKES} onChange={e => set('valueKES', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Dispatch date</label>
          <input type="date" value={form.dispatchDate} max={new Date().toISOString().split('T')[0]} onChange={e => set('dispatchDate', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Dispatch ID</label>
          <input readOnly value="Auto-generated on submit"
            className="w-full border border-gray-100 bg-gray-50 rounded-lg px-3 py-2.5 text-[13px] text-gray-400" />
        </div>
        <InfoNote variant="purple" text="Coop Clerk must sign receipt on-chain before chain of custody is established. Smart contract tracks Coop balance — Coop cannot distribute more than received." />
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <button type="submit" disabled={loading}
          className="w-full bg-[#534AB7] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#453da0] disabled:opacity-60">
          {loading ? 'Recording...' : 'Record dispatch →'}
        </button>
      </form>
    </div>
  )
}
