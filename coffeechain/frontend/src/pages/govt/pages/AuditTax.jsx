import { useState, useEffect } from 'react'
import api from '../../../utils/api.js'
import StatCard from '../../../components/shared/StatCard.jsx'

export default function AuditTax() {
  const [records, setRecords] = useState([])
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/audit/tax-records').catch(() => ({data:[]})),
      api.get('/batches').catch(() => ({data:[]})),
    ]).then(([t, b]) => { setRecords(t.data||[]); setBatches(b.data||[]); setLoading(false) })
  }, [])

  async function exportCSV() {
    try {
      const res = await api.get('/audit/tax-export', { responseType: 'blob' })
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a'); a.href = url; a.download = 'tax-records.csv'; a.click()
      URL.revokeObjectURL(url)
    } catch { }
  }

  const totalTax = records.reduce((s,r) => s + (r.taxCollected||0), 0)
  const totalCherry = batches.reduce((s,b) => s + (b.totalCherryKg||0), 0)

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-5">
      <h2 className="text-[15px] font-semibold text-gray-900">Audit & tax records</h2>
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="TOTAL CHERRY VOLUME" value={`${totalCherry.toLocaleString()} kg`} />
        <StatCard label="TAX COLLECTED" value={`KES ${totalTax.toLocaleString()}`} sub={`${records.length} batches`} valueColor="text-[#534AB7]" />
        <StatCard label="BATCHES ON-CHAIN" value={batches.length} />
        <StatCard label="TAX RATE" value="2%" sub="Auto-deducted per batch" />
      </div>
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold text-gray-800">Tax records</h3>
        <button onClick={exportCSV} className="bg-[#534AB7] text-white text-[12px] font-medium px-3 py-1.5 rounded-lg hover:bg-[#453da0]">
          Export season tax report (CSV)
        </button>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Batch ID','Gross (KES)','Tax rate','Tax collected (KES)','Date','Status'].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.batchID} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium">{r.batchID}</td>
                <td className="px-4 py-3">KES {r.grossKES?.toLocaleString()}</td>
                <td className="px-4 py-3">{r.taxRate}%</td>
                <td className="px-4 py-3 font-semibold text-[#534AB7]">KES {r.taxCollected?.toLocaleString()}</td>
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3 text-green-600">{r.status}</td>
              </tr>
            ))}
            {records.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">No tax records yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
