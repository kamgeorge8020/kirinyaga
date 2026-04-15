import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function AvailableBatches() {
  const [batches, setBatches] = useState([])
  const [floor, setFloor] = useState({})
  const [offers, setOffers] = useState({})
  const [submitting, setSubmitting] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/purchases/available').catch(() => ({data:[]})),
      api.get('/pricing/rates').catch(() => ({data:null})),
    ]).then(([b, p]) => {
      setBatches(b.data || [])
      setFloor(p.data?.floor || {})
      setLoading(false)
    })
  }, [])

  function setOffer(batchID, grade, value) {
    setOffers(o => ({...o, [batchID]: {...(o[batchID]||{}), [grade]: value}}))
  }

  function getOffer(batchID, grade) { return offers[batchID]?.[grade] || '' }

  function isBelowFloor(batchID, grade) {
    const val = parseFloat(getOffer(batchID, grade))
    const floorVal = parseFloat(floor[`${grade.toLowerCase()}Floor`])
    return val && floorVal && val < floorVal
  }

  async function submitOffer(batchID) {
    const o = offers[batchID] || {}
    if (!o.AA || !o.AB || !o.C) { toast.error('Enter all three offer prices'); return }
    if (['AA','AB','C'].some(g => isBelowFloor(batchID, g))) {
      toast.error('Fix the offer prices before submitting.')
      return
    }
    setSubmitting(batchID)
    try {
      await api.post('/purchases/offer', { batchID, aaOfferPrice: o.AA, abOfferPrice: o.AB, cOfferPrice: o.C })
      toast.success(`Offer submitted for ${batchID}.`)
      setBatches(b => b.filter(x => x.batchID !== batchID))
    } catch (err) { toast.error(err.response?.data?.message || 'Submission failed') }
    setSubmitting(null)
  }

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>
  if (batches.length === 0) return <p className="text-[13px] text-gray-400 text-center py-12">No batches available for purchase.</p>

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Available batches ({batches.length})</h2>
      {batches.map(b => (
        <div key={b.batchID} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[13px] font-semibold text-gray-900">{b.batchID} · {b.collectionPoint}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Cert: {b.certID} · Outurn: {b.outturnRatio}%</p>
            </div>
            <Badge text="Cert active" variant="green" />
          </div>

          <div className="grid grid-cols-4 gap-2 text-[12px] bg-gray-50 rounded-lg p-3">
            <div><p className="text-gray-400">AA</p><p className="font-semibold">{b.aaKg} kg</p></div>
            <div><p className="text-gray-400">AB</p><p className="font-semibold">{b.abKg} kg</p></div>
            <div><p className="text-gray-400">C</p><p className="font-semibold">{b.cKg} kg</p></div>
            <div><p className="text-gray-400">Moisture</p><p className="font-semibold">{b.moisturePercent}%</p></div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {['AA','AB','C'].map(g => (
              <div key={g}>
                <label className="block text-[11px] font-medium text-gray-500 mb-1">{g} offer (KES/kg)</label>
                <input type="number" min="0" step="0.01"
                  value={getOffer(b.batchID, g)}
                  onChange={e => setOffer(b.batchID, g, e.target.value)}
                  className={`w-full border rounded-lg px-2.5 py-2 text-[13px] focus:outline-none focus:ring-2 ${
                    isBelowFloor(b.batchID, g) ? 'border-red-400 focus:ring-red-400' : 'border-gray-200 focus:ring-[#D85A30]'
                  }`} />
                {isBelowFloor(b.batchID, g) && (
                  <p className="text-[10px] text-red-600 mt-0.5">{g} below floor KES {floor[`${g.toLowerCase()}Floor`]}/kg — will be auto-rejected</p>
                )}
              </div>
            ))}
          </div>

          <button onClick={() => submitOffer(b.batchID)} disabled={submitting === b.batchID}
            className="w-full bg-[#D85A30] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#c24e28] disabled:opacity-60">
            {submitting === b.batchID ? 'Submitting...' : `Submit offer for ${b.batchID}`}
          </button>
        </div>
      ))}
    </div>
  )
}
