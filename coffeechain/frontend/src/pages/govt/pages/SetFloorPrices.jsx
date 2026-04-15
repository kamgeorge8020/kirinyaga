import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import InfoNote from '../../../components/shared/InfoNote.jsx'

export default function SetFloorPrices() {
  const [form, setForm] = useState({ aaFloor: '', abFloor: '', cFloor: '', effectiveDate: new Date().toISOString().split('T')[0], reason: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/pricing/rates').then(r => {
      const f = r.data?.floor || {}
      setForm(prev => ({ ...prev, aaFloor: f.aaFloor||'', abFloor: f.abFloor||'', cFloor: f.cFloor||'' }))
    }).catch(() => {})
  }, [])

  function set(k,v) { setForm(f => ({...f,[k]:v})) }

  async function handleSubmit(e) {
    e.preventDefault(); setError('')
    if (parseFloat(form.abFloor) >= parseFloat(form.aaFloor)) return setError('AB floor must be less than AA floor')
    if (parseFloat(form.cFloor) >= parseFloat(form.abFloor)) return setError('C floor must be less than AB floor')
    setLoading(true)
    try {
      await api.post('/pricing/floor', form)
      toast.success('Floor prices updated and visible to all organisations immediately.')
    } catch (err) { setError(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Set floor prices</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        {[['AA floor price (KES/kg)', 'aaFloor'], ['AB floor price (KES/kg)', 'abFloor'], ['C floor price (KES/kg)', 'cFloor']].map(([label, key]) => (
          <div key={key}>
            <label className="block text-[12px] font-medium text-gray-600 mb-1">{label}</label>
            <input type="number" min="1" step="0.01" value={form[key]} onChange={e => set(key, e.target.value)} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" />
          </div>
        ))}
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Effective date</label>
          <input type="date" value={form.effectiveDate} onChange={e => set('effectiveDate', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Reason for change</label>
          <input value={form.reason} onChange={e => set('reason', e.target.value)} placeholder="e.g. Revised NCE projections for Q3 2024" required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" />
        </div>
        <InfoNote variant="purple" text="Smart contract auto-rejects any Buyer offer below these prices per grade. Any change is logged permanently with old rate, new rate, reason and timestamp." />
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <button type="submit" disabled={loading}
          className="w-full bg-[#534AB7] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#453da0] disabled:opacity-60">
          {loading ? 'Updating...' : 'Update floor prices →'}
        </button>
      </form>
    </div>
  )
}
