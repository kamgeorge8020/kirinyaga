import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function OutturnRatios() {
  const [batches, setBatches] = useState([])
  const [outturns, setOutturns] = useState({})
  const [flagging, setFlagging] = useState(null)
  const [reason, setReason] = useState('')

  useEffect(() => {
    api.get('/batches').then(async r => {
      const all = (r.data||[]).filter(b => ['AT_MILL','GRADED','PURCHASED'].includes(b.status))
      setBatches(all)
      const results = {}
      await Promise.all(all.map(async b => {
        try { const o = await api.get(`/processing/history/${b.batchID}`); results[b.batchID] = o.data } catch {}
      }))
      setOutturns(results)
    }).catch(()=>{})
  }, [])

  async function flag(batchID) {
    if (!reason) return
    try {
      await api.post(`/outurn/${batchID}/flag`, { reason })
      toast.success('Investigation flagged.')
      setFlagging(null); setReason('')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Outurn ratios</h2>
      <p className="text-[12px] text-gray-500">Normal range: 18–22%. Below 18% triggers an alert to County Govt.</p>
      {batches.length === 0 && <p className="text-[13px] text-gray-400 text-center py-8">No batches with processing data yet.</p>}
      {batches.map(b => {
        const stages = outturns[b.batchID] || []
        const sorting = stages.find(s => s.stage === 'SORTING')
        if (!sorting) return null
        const greenBean = (sorting.aaKg||0)+(sorting.abKg||0)+(sorting.cKg||0)
        const ratio = b.totalCherryKg > 0 ? ((greenBean/b.totalCherryKg)*100).toFixed(1) : '—'
        const isAlert = parseFloat(ratio) < 18
        return (
          <div key={b.batchID} className={`bg-white rounded-xl border p-4 shadow-sm ${isAlert ? 'border-red-200' : 'border-gray-100'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] font-semibold text-gray-900">{b.batchID}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">Cherry: {b.totalCherryKg} kg · Green bean: {greenBean.toFixed(1)} kg</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-[20px] font-bold ${isAlert ? 'text-red-600' : parseFloat(ratio)>22 ? 'text-blue-600' : 'text-green-600'}`}>{ratio}%</span>
                {isAlert ? <Badge text="ALERT" variant="red" /> : parseFloat(ratio)>22 ? <Badge text="ABOVE AVERAGE" variant="blue" /> : <Badge text="NORMAL" variant="green" />}
              </div>
            </div>
            {isAlert && flagging !== b.batchID && (
              <button onClick={() => setFlagging(b.batchID)} className="mt-2 text-[12px] text-red-600 border border-red-200 rounded-lg px-3 py-1 hover:bg-red-50">
                Flag for investigation
              </button>
            )}
            {flagging === b.batchID && (
              <div className="mt-2 flex gap-2">
                <input value={reason} onChange={e => setReason(e.target.value)} placeholder="Reason for investigation..."
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-[12px] focus:outline-none focus:ring-2 focus:ring-red-400" />
                <button onClick={() => flag(b.batchID)} className="bg-red-600 text-white rounded-lg px-3 py-1.5 text-[12px]">Flag</button>
                <button onClick={() => setFlagging(null)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-[12px] text-gray-500">Cancel</button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
