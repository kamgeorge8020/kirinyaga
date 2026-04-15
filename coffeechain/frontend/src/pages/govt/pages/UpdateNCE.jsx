import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'

export default function UpdateNCE() {
  const [form, setForm] = useState({ nceAA: '', readingDate: new Date().toISOString().split('T')[0], sourceNotes: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(k,v) { setForm(f => ({...f,[k]:v})) }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await api.post('/pricing/nce', form)
      toast.success(`NCE price KES ${form.nceAA}/kg written to ledger.`)
      setForm({ nceAA: '', readingDate: new Date().toISOString().split('T')[0], sourceNotes: '' })
    } catch (err) { setError(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Update NCE price</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">NCE price AA (KES/kg)</label>
          <input type="number" min="1" step="0.01" value={form.nceAA} onChange={e => set('nceAA', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Date of NCE reading</label>
          <input type="date" value={form.readingDate} max={new Date().toISOString().split('T')[0]} onChange={e => set('readingDate', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Source / notes</label>
          <input value={form.sourceNotes} onChange={e => set('sourceNotes', e.target.value)} placeholder="e.g. NCE morning session 8 Jun 2024" required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" />
        </div>
        <p className="text-[11px] text-gray-400">NCE price acts as a price oracle. AB and C prices are derived by the smart contract using standard grade ratios.</p>
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <button type="submit" disabled={loading}
          className="w-full bg-[#534AB7] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#453da0] disabled:opacity-60">
          {loading ? 'Writing...' : 'Write NCE price to ledger →'}
        </button>
      </form>
    </div>
  )
}
