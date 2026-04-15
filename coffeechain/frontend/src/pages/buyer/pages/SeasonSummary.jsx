import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import StatCard from '../../../components/shared/StatCard.jsx'
import Badge from '../../../components/shared/Badge.jsx'

export default function SeasonSummary() {
  const [purchases, setPurchases] = useState([])
  const [contract, setContract] = useState(null)
  const [completing, setCompleting] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/purchases/my').catch(() => ({data:[]})),
      api.get('/contracts/active').catch(() => ({data:null})),
    ]).then(([p, c]) => { setPurchases(p.data||[]); setContract(c.data); setLoading(false) })
  }, [])

  async function completeContract() {
    setCompleting(true)
    try {
      const r = await api.post(`/contracts/${contract.contractID}/complete`)
      toast.success('Contract completion signed.')
      setContract(c => ({...c, status: 'COMPLETED'}))
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setCompleting(false)
  }

  const totalKg = purchases.reduce((s,p) => s+((p.aaKg||0)+(p.abKg||0)+(p.cKg||0)),0)
  const totalPaid = purchases.reduce((s,p) => s+(p.totalPriceKES||0),0)
  const minVol = contract?.minVolumeKg || 1
  const pct = Math.min(100, Math.round((totalKg/minVol)*100))

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-5">
      <h2 className="text-[15px] font-semibold text-gray-900">Season summary</h2>
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="BATCHES PURCHASED" value={purchases.length} />
        <StatCard label="GREEN BEAN KG" value={totalKg.toLocaleString()} />
        <StatCard label="TOTAL PAID TO BANK" value={`KES ${totalPaid.toLocaleString()}`} />
        <StatCard label="MIN VOL COMMITMENT" value={`${pct}%`} valueColor={pct >= 100 ? 'text-green-600' : 'text-amber-600'} sub={`${totalKg.toLocaleString()} of ${minVol.toLocaleString()} kg`} />
      </div>

      {/* Progress bar */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
        <div className="flex justify-between mb-1 text-[12px] text-gray-500">
          <span>Volume commitment progress</span><span>{pct}%</span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-[#D85A30] rounded-full transition-all" style={{width:`${pct}%`}} />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Batch ID','AA kg','AB kg','C kg','Total (KES)','Status'].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {purchases.map(p => (
              <tr key={p.batchID} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium">{p.batchID}</td>
                <td className="px-4 py-3">{p.aaKg||'—'}</td>
                <td className="px-4 py-3">{p.abKg||'—'}</td>
                <td className="px-4 py-3">{p.cKg||'—'}</td>
                <td className="px-4 py-3">KES {p.totalPriceKES?.toLocaleString()}</td>
                <td className="px-4 py-3"><Badge text={p.paymentStatus||'PENDING'} variant={p.paymentStatus==='TRIGGERED'?'green':'amber'} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {contract && contract.status !== 'COMPLETED' && pct >= 100 && (
        <button onClick={completeContract} disabled={completing}
          className="bg-[#D85A30] text-white rounded-lg px-4 py-2.5 text-[13px] font-medium hover:bg-[#c24e28] disabled:opacity-60">
          {completing ? 'Signing...' : 'Sign contract completion →'}
        </button>
      )}
    </div>
  )
}
