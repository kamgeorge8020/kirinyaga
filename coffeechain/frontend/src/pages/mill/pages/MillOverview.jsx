import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../../utils/api.js'
import StatCard from '../../../components/shared/StatCard.jsx'
import Badge from '../../../components/shared/Badge.jsx'

export default function MillOverview() {
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/batches').then(r => { setBatches(r.data || []); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const inTransit = batches.filter(b => b.status === 'IN_TRANSIT').length
  const atMill = batches.filter(b => b.status === 'AT_MILL').length
  const graded = batches.filter(b => b.status === 'GRADED').length
  const totalKg = batches.reduce((s, b) => s + (b.totalCherryKg || 0), 0)

  const statusBadge = s => {
    if (s==='IN_TRANSIT') return <Badge text="IN TRANSIT" variant="blue" />
    if (s==='AT_MILL') return <Badge text="AT MILL" variant="green" />
    if (s==='GRADED') return <Badge text="GRADED" variant="purple" />
    return <Badge text={s} variant="gray" />
  }

  if (loading) return <div className="text-sm text-gray-400">Loading...</div>

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="BATCHES IN TRANSIT" value={inTransit} sub="Coming to mill" valueColor="text-blue-600" />
        <StatCard label="BATCHES AT MILL" value={atMill} sub="Processing in progress" valueColor="text-green-600" />
        <StatCard label="BATCHES GRADED" value={graded} sub="Ready for purchase" valueColor="text-purple-600" />
        <StatCard label="TOTAL CHERRY IN" value={`${totalKg.toLocaleString()} kg`} sub="This season" />
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[13px] font-semibold text-gray-800">Active batches</p>
          <button onClick={() => navigate('/dashboard/mill/incoming')} className="text-[11px] border border-gray-200 rounded-lg px-2.5 py-1 text-gray-500 hover:bg-gray-50">View incoming</button>
        </div>
        {batches.filter(b => ['IN_TRANSIT','AT_MILL'].includes(b.status)).map(b => (
          <div key={b.batchID} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <div>
              <p className="text-[13px] font-semibold text-gray-800">{b.batchID}</p>
              <p className="text-[11px] text-gray-400">{b.collectionPoint} · {b.farmerCount} farmers · {b.totalCherryKg} kg</p>
            </div>
            {statusBadge(b.status)}
          </div>
        ))}
        {batches.filter(b => ['IN_TRANSIT','AT_MILL'].includes(b.status)).length === 0 &&
          <p className="text-[12px] text-gray-400">No active batches.</p>}
      </div>
    </div>
  )
}
