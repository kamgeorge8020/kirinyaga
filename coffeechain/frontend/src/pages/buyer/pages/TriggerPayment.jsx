import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'

export default function TriggerPayment() {
  const [purchases, setPurchases] = useState([])
  const [selected, setSelected] = useState('')
  const [triggering, setTriggering] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/purchases/my').then(r => {
      setPurchases((r.data||[]).filter(p => p.deliveryStatus === 'CONFIRMED' && p.paymentStatus !== 'TRIGGERED'))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const batch = purchases.find(p => p.batchID === selected)
  const total = batch ? ((batch.aaKg||0)*( batch.aaPrice||0) + (batch.abKg||0)*(batch.abPrice||0) + (batch.cKg||0)*(batch.cPrice||0)) : 0

  async function trigger() {
    if (!selected || !batch) return
    setTriggering(true)
    try {
      await api.post('/payments/trigger', { batchID: selected, totalAmountKES: batch.totalPriceKES || total })
      toast.success(`Payment of KES ${(batch.totalPriceKES||total).toLocaleString()} triggered to Bank for ${selected}.`)
      setPurchases(p => p.filter(x => x.batchID !== selected))
      setSelected('')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setTriggering(false)
  }

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Trigger payment to Bank</h2>
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Batch ID</label>
          <select value={selected} onChange={e => setSelected(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#D85A30]">
            <option value="">Select batch with confirmed delivery...</option>
            {purchases.map(p => <option key={p.batchID} value={p.batchID}>{p.batchID} — KES {p.totalPriceKES?.toLocaleString()}</option>)}
          </select>
          {purchases.length === 0 && <p className="text-[11px] text-gray-400 mt-1">No batches ready for payment. Confirm delivery first.</p>}
        </div>

        {batch && (
          <div className="bg-gray-50 rounded-lg p-3 space-y-1.5 text-[12px]">
            <div className="flex justify-between"><span className="text-gray-500">AA: {batch.aaKg} kg × KES {batch.aaPrice}/kg</span><span className="font-medium">KES {((batch.aaKg||0)*(batch.aaPrice||0)).toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">AB: {batch.abKg} kg × KES {batch.abPrice}/kg</span><span className="font-medium">KES {((batch.abKg||0)*(batch.abPrice||0)).toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">C: {batch.cKg} kg × KES {batch.cPrice}/kg</span><span className="font-medium">KES {((batch.cKg||0)*(batch.cPrice||0)).toLocaleString()}</span></div>
            <div className="flex justify-between pt-1.5 border-t border-gray-200 font-semibold text-[14px]">
              <span>Total to Bank</span>
              <span className="text-[#D85A30]">KES {(batch.totalPriceKES||total).toLocaleString()}</span>
            </div>
            <p className="text-[10px] text-gray-400 pt-1">Payment goes directly to Bank. Coop never receives or holds farmer funds.</p>
          </div>
        )}

        <button onClick={trigger} disabled={!selected || triggering}
          className="w-full bg-[#D85A30] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#c24e28] disabled:opacity-60">
          {triggering ? 'Processing...' : 'Confirm & trigger payment →'}
        </button>
      </div>
    </div>
  )
}
