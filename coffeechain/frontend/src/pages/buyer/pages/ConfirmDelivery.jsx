import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function ConfirmDelivery() {
  const [purchases, setPurchases] = useState([])
  const [confirming, setConfirming] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/purchases/my').then(r => {
      setPurchases((r.data||[]).filter(p => p.deliveryStatus !== 'CONFIRMED'))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  async function confirm(batchID) {
    setConfirming(batchID)
    try {
      await api.post(`/deliveries/${batchID}/confirm-receipt`, { deliveryDate: new Date().toISOString().split('T')[0] })
      toast.success(`Physical delivery confirmed for ${batchID}. You can now trigger payment to Bank.`)
      setPurchases(p => p.filter(x => x.batchID !== batchID))
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setConfirming(null)
  }

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Confirm delivery receipt</h2>
      {purchases.length === 0 && <p className="text-[13px] text-gray-400 text-center py-8">No batches awaiting delivery confirmation.</p>}
      {purchases.map(p => (
        <div key={p.batchID} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[13px] font-semibold text-gray-900">{p.batchID}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              AA: {p.aaKg}kg · AB: {p.abKg}kg · C: {p.cKg}kg · KES {p.totalPriceKES?.toLocaleString()}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge text="Awaiting delivery" variant="amber" />
            <button onClick={() => confirm(p.batchID)} disabled={confirming === p.batchID}
              className="bg-[#D85A30] text-white text-[12px] font-medium px-3 py-1.5 rounded-lg hover:bg-[#c24e28] disabled:opacity-60">
              {confirming === p.batchID ? 'Confirming...' : 'Confirm physical delivery receipt on-chain'}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
