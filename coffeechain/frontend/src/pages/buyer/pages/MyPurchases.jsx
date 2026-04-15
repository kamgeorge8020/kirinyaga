import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function MyPurchases() {
  const [purchases, setPurchases] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/purchases/my').then(r => { setPurchases(r.data||[]); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">My purchases ({purchases.length})</h2>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Batch ID','AA kg','AB kg','C kg','Total (KES)','Delivery','Payment','Action'].map(h =>
              <th key={h} className="text-left px-3 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {purchases.map(p => (
              <tr key={p.batchID} className="border-b border-gray-50">
                <td className="px-3 py-3 font-medium">{p.batchID}</td>
                <td className="px-3 py-3">{p.aaKg || '—'}</td>
                <td className="px-3 py-3">{p.abKg || '—'}</td>
                <td className="px-3 py-3">{p.cKg || '—'}</td>
                <td className="px-3 py-3 font-medium">KES {p.totalPriceKES?.toLocaleString()}</td>
                <td className="px-3 py-3">
                  {p.deliveryStatus === 'CONFIRMED' ? <Badge text="Delivery confirmed" variant="green" /> : <Badge text="Awaiting delivery" variant="amber" />}
                </td>
                <td className="px-3 py-3">
                  {p.paymentStatus === 'TRIGGERED' ? <Badge text="Payment sent to Bank" variant="green" /> : <Badge text="Pending trigger" variant="amber" />}
                </td>
                <td className="px-3 py-3">
                  {p.deliveryStatus !== 'CONFIRMED'
                    ? <button onClick={() => navigate('/dashboard/buyer/confirm-delivery')} className="text-[11px] text-[#D85A30] border border-[#D85A30] rounded px-2 py-1 hover:bg-orange-50">Confirm delivery</button>
                    : p.paymentStatus !== 'TRIGGERED'
                    ? <button onClick={() => navigate('/dashboard/buyer/trigger-payment')} className="text-[11px] text-white bg-[#D85A30] rounded px-2 py-1 hover:bg-[#c24e28]">Trigger payment</button>
                    : <span className="text-[11px] text-gray-400">Complete</span>}
                </td>
              </tr>
            ))}
            {purchases.length === 0 && <tr><td colSpan={8} className="px-3 py-6 text-center text-gray-400">No purchases yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
