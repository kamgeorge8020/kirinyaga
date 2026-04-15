import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../../utils/api.js'
import StatCard from '../../../components/shared/StatCard.jsx'

export default function BuyerOverview() {
  const [purchases, setPurchases] = useState([])
  const [prices, setPrices] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      api.get('/purchases/my').catch(() => ({data:[]})),
      api.get('/pricing/rates').catch(() => ({data:null})),
    ]).then(([p, pr]) => {
      setPurchases(p.data || [])
      setPrices(pr.data)
      setLoading(false)
    })
  }, [])

  const totalKg = purchases.reduce((s,p) => s + ((p.aaKg||0)+(p.abKg||0)+(p.cKg||0)), 0)
  const totalPaid = purchases.reduce((s,p) => s + (p.totalPriceKES||0), 0)
  const available = purchases.filter(p => p.deliveryStatus === 'AWAITING_DELIVERY').length
  const pendingPayment = purchases.filter(p => p.deliveryStatus === 'CONFIRMED' && p.paymentStatus !== 'TRIGGERED')

  if (loading) return <div className="text-sm text-gray-400">Loading...</div>

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="BATCHES PURCHASED" value={purchases.length} sub="This season" valueColor="text-[#D85A30]" />
        <StatCard label="GREEN BEAN BOUGHT" value={`${totalKg.toLocaleString()} kg`} sub="This season" />
        <StatCard label="TOTAL PAID TO BANK" value={`KES ${totalPaid.toLocaleString()}`} sub="This season" />
        <StatCard label="PENDING PAYMENT" value={pendingPayment.length} sub="Delivery confirmed" valueColor="text-[#D85A30]" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Current prices */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <p className="text-[13px] font-semibold text-gray-800 mb-3">Current prices</p>
          {prices?.floor ? (
            <div className="space-y-2">
              {['AA','AB','C'].map(g => (
                <div key={g} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                  <span className="text-[13px] font-semibold text-gray-800">{g} Grade</span>
                  <div className="text-right">
                    <p className="text-[14px] font-bold text-[#D85A30]">KES {prices.floor[`${g.toLowerCase()}Floor`] || '—'}/kg</p>
                    <p className="text-[10px] text-gray-400">floor price</p>
                  </div>
                </div>
              ))}
              {prices.floor?.effectiveDate && <p className="text-[10px] text-gray-400 pt-1">Effective: {prices.floor.effectiveDate}</p>}
            </div>
          ) : <p className="text-[12px] text-gray-400">No floor prices set yet.</p>}
        </div>

        {/* Pending payment triggers */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <p className="text-[13px] font-semibold text-gray-800 mb-3">Pending payment triggers</p>
          {pendingPayment.length === 0
            ? <p className="text-[12px] text-gray-400">No pending payments.</p>
            : pendingPayment.map(p => (
              <div key={p.batchID} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-[13px] font-medium text-gray-800">{p.batchID}</p>
                  <p className="text-[11px] text-gray-400">KES {p.totalPriceKES?.toLocaleString()} due</p>
                </div>
                <button onClick={() => navigate('/dashboard/buyer/trigger-payment')}
                  className="bg-[#D85A30] text-white text-[11px] font-medium px-2.5 py-1.5 rounded-lg hover:bg-[#c24e28]">
                  Trigger payment →
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}
