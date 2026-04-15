import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../../utils/api.js'
import StatCard from '../../../components/shared/StatCard.jsx'
import Badge from '../../../components/shared/Badge.jsx'

export default function GovtOverview() {
  const [batches, setBatches] = useState([])
  const [prices, setPrices] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      api.get('/batches').catch(() => ({data:[]})),
      api.get('/pricing/rates').catch(() => ({data:null})),
    ]).then(([b, p]) => {
      setBatches(b.data || [])
      setPrices(p.data)
      setLoading(false)
    })
  }, [])

  const alertBatches = batches.filter(b => b.outturnStatus === 'ALERT')
  const totalCherry = batches.reduce((s,b) => s + (b.totalCherryKg||0), 0)

  if (loading) return <div className="text-sm text-gray-400">Loading...</div>

  return (
    <div className="space-y-5">
      {alertBatches.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-[13px] text-red-800 flex items-center justify-between">
          <span>OUTURN ALERT — {alertBatches.map(b => b.batchID).join(', ')} ratio below 18% threshold. Investigation required.</span>
          <button onClick={() => navigate('/dashboard/govt/outurn-alerts')} className="underline font-medium ml-4">Review now</button>
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="SEASON CHERRY VOLUME" value={`${totalCherry.toLocaleString()} kg`} sub="All collection points" />
        <StatCard label="TOTAL BATCHES" value={batches.length} sub="This season" />
        <StatCard label="FLOOR PRICE AA" value={prices?.floor?.aaFloor ? `KES ${prices.floor.aaFloor}/kg` : '—'} sub="Current" valueColor="text-[#534AB7]" />
        <StatCard label="PENDING ENDORSEMENTS" value={batches.filter(b => b.status === 'GRADED').length} sub="Awaiting action" valueColor="text-red-600" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[13px] font-semibold text-gray-800">Current floor prices</p>
            <button onClick={() => navigate('/dashboard/govt/floor-prices')} className="text-[11px] border border-gray-200 rounded-lg px-2.5 py-1 text-gray-500 hover:bg-gray-50">Update</button>
          </div>
          {prices?.floor ? (
            <div className="space-y-2 text-[13px]">
              {[['AA', prices.floor.aaFloor], ['AB', prices.floor.abFloor], ['C', prices.floor.cFloor]].map(([g, v]) => (
                <div key={g} className="flex justify-between py-1 border-b border-gray-50 last:border-0">
                  <span className="text-gray-500">{g} grade</span>
                  <span className="font-semibold text-[#534AB7]">KES {v}/kg</span>
                </div>
              ))}
              <p className="text-[10px] text-gray-400">Effective: {prices.floor.effectiveDate}</p>
            </div>
          ) : <p className="text-[12px] text-gray-400">No floor prices set yet.</p>}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <p className="text-[13px] font-semibold text-gray-800 mb-3">Pending endorsements</p>
          {batches.filter(b => b.status === 'GRADED').slice(0,5).map(b => (
            <div key={b.batchID} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
              <span className="text-[12px] text-gray-700">{b.batchID} — Grade assignment</span>
              <button onClick={() => navigate('/dashboard/govt/endorsements')} className="text-[11px] text-[#534AB7] hover:underline">Endorse →</button>
            </div>
          ))}
          {batches.filter(b => b.status === 'GRADED').length === 0 && <p className="text-[12px] text-gray-400">No pending endorsements.</p>}
        </div>
      </div>
    </div>
  )
}
