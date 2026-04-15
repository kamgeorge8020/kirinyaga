import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../../utils/api.js'
import StatCard from '../../../components/shared/StatCard.jsx'
import Badge from '../../../components/shared/Badge.jsx'

export default function CoopOverview() {
  const [stats, setStats] = useState(null)
  const [batches, setBatches] = useState([])
  const [balance, setBalance] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    async function load() {
      try {
        const [s, b, bal] = await Promise.all([
          api.get('/audit/coop-daily-stats'),
          api.get('/batches'),
          api.get('/inputs/balance'),
        ])
        setStats(s.data)
        setBatches((b.data || []).slice(0, 3))
        setBalance(bal.data || [])
      } catch {}
      setLoading(false)
    }
    load()
  }, [])

  const statusBadge = (s) => {
    if (s === 'OPEN') return <Badge text="OPEN" variant="amber" />
    if (s === 'IN_TRANSIT') return <Badge text="IN TRANSIT" variant="blue" />
    if (s === 'AT_MILL') return <Badge text="AT MILL" variant="green" />
    if (s === 'GRADED') return <Badge text="GRADED" variant="purple" />
    if (s === 'PURCHASED') return <Badge text="PURCHASED" variant="green" />
    return <Badge text={s} variant="gray" />
  }

  if (loading) return <div className="text-sm text-gray-400">Loading...</div>

  const pendingReceipts = balance.filter(b => b.received === 0).length

  return (
    <div className="space-y-5">
      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="FARMERS REGISTERED" value={stats?.farmersCount || 0} sub="Season 2024" />
        <StatCard label="OPEN BATCHES" value={stats?.openBatches || 0} sub="Accepting deliveries" valueColor="text-amber-600" />
        <StatCard label="TOTAL CHERRY THIS SEASON" value={`${(stats?.totalCherryKg || 0).toLocaleString()} kg`} sub="All collection points" />
        <StatCard label="BATCHES AT MILL" value={(stats?.batchesAtMill || 0) + (stats?.batchesInTransit || 0)} sub="Processing in progress" valueColor="text-teal-600" />
      </div>

      {/* Alert bar */}
      {pendingReceipts > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-[13px] text-amber-800 flex items-center justify-between">
          <span>{pendingReceipts} farm input receipt(s) are pending your on-chain signature — County Govt dispatch(es) awaiting.</span>
          <button onClick={() => navigate('/dashboard/coop/inputs/sign')} className="underline font-medium ml-4">Go to Sign input receipt</button>
        </div>
      )}

      {/* Two column */}
      <div className="grid grid-cols-2 gap-4">
        {/* Recent batches */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[13px] font-semibold text-gray-800">Recent batches</p>
            <button onClick={() => navigate('/dashboard/coop/batches')} className="text-[11px] border border-gray-200 rounded-lg px-2.5 py-1 text-gray-500 hover:bg-gray-50">Manage batches</button>
          </div>
          {batches.length === 0 && <p className="text-[12px] text-gray-400">No batches yet.</p>}
          {batches.map(b => (
            <div key={b.batchID} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div>
                <p className="text-[13px] font-semibold text-gray-800">{b.batchID}</p>
                <p className="text-[11px] text-gray-400">{b.collectionPoint} · {b.farmerCount} farmers · {b.totalCherryKg} kg</p>
              </div>
              <div className="flex items-center gap-2">
                {statusBadge(b.status)}
                <button onClick={() => navigate('/dashboard/coop/batches')} className="text-[11px] border border-gray-200 rounded px-2 py-0.5 text-gray-500 hover:bg-gray-50">Manage</button>
              </div>
            </div>
          ))}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Pending actions */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-[13px] font-semibold text-gray-800 mb-3">Pending actions</p>
            {pendingReceipts > 0 && (
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[12px] text-gray-600">{pendingReceipts} unsigned input receipt(s)</span>
                <span className="text-[11px] font-medium text-red-600">Urgent</span>
              </div>
            )}
            {batches.filter(b => b.status === 'CLOSED').map(b => (
              <div key={b.batchID} className="flex items-center justify-between py-1.5">
                <span className="text-[12px] text-gray-600">{b.batchID} ready for transport</span>
                <span className="text-[11px] font-medium text-amber-600">Pending</span>
              </div>
            ))}
            {pendingReceipts === 0 && batches.filter(b => b.status === 'CLOSED').length === 0 && (
              <p className="text-[12px] text-gray-400">No pending actions.</p>
            )}
          </div>

          {/* Input stock balance */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-[13px] font-semibold text-gray-800 mb-3">Input stock balance</p>
            {balance.map(b => (
              <div key={b.inputType} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                <span className="text-[12px] text-gray-600">{b.inputType.replace(/_/g,' ')}</span>
                <span className="text-[12px] font-medium text-gray-800">{b.remaining} remaining</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
