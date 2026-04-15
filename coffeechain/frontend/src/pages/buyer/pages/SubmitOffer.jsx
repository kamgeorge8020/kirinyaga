import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'

export default function SubmitOffer() {
  const [batches, setBatches] = useState([])
  const [floor, setFloor] = useState({})
  const [form, setForm] = useState({ batchID: '', aaOfferPrice: '', abOfferPrice: '', cOfferPrice: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/purchases/available').catch(() => ({data:[]})),
      api.get('/pricing/rates').catch(() => ({data:null})),
    ]).then(([b, p]) => { setBatches(b.data||[]); setFloor(p.data?.floor||{}) })
  }, [])

  function set(k,v) { setForm(f => ({...f,[k]:v})) }

  function belowFloor(grade, val) {
    const f = parseFloat(floor[`${grade.toLowerCase()}Floor`])
    return val && f && parseFloat(val) < f
  }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await api.post('/purchases/offer', form)
      toast.success(`Offer submitted for ${form.batchID}.`)
      setForm({ batchID: '', aaOfferPrice: '', abOfferPrice: '', cOfferPrice: '' })
    } catch (err) { setError(err.response?.data?.message || 'Submission failed') }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Submit purchase offer</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Batch ID</label>
          <select value={form.batchID} onChange={e => set('batchID', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#D85A30]">
            <option value="">Select available batch...</option>
            {batches.map(b => <option key={b.batchID} value={b.batchID}>{b.batchID} — {b.collectionPoint}</option>)}
          </select>
        </div>
        {['AA','AB','C'].map(g => {
          const key = `${g.toLowerCase()}OfferPrice`
          const below = belowFloor(g, form[key])
          return (
            <div key={g}>
              <label className="block text-[12px] font-medium text-gray-600 mb-1">{g} offer price (KES/kg) — floor: {floor[`${g.toLowerCase()}Floor`] || '—'}</label>
              <input type="number" min="0" step="0.01" value={form[key]} onChange={e => set(key, e.target.value)} required
                className={`w-full border rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 ${below ? 'border-red-400 focus:ring-red-400' : 'border-gray-200 focus:ring-[#D85A30]'}`} />
              {below && <p className="text-[11px] text-red-600 mt-1">{g} offer is below floor price — smart contract will auto-reject.</p>}
            </div>
          )
        })}
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <button type="submit" disabled={loading}
          className="w-full bg-[#D85A30] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#c24e28] disabled:opacity-60">
          {loading ? 'Submitting...' : 'Submit offer →'}
        </button>
      </form>
    </div>
  )
}
