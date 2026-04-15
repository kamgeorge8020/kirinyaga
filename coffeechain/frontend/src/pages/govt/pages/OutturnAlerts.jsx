import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function OutturnAlerts() {
  const [batches, setBatches] = useState([])
  const [flagging, setFlagging] = useState(null)
  const [reason, setReason] = useState('')

  useEffect(() => {
    api.get('/batches').then(r => setBatches((r.data||[]).filter(b => b.outturnStatus === 'ALERT'))).catch(() => {})
  }, [])

  async function flag(batchID) {
    if (!reason) return
    try {
      await api.post(`/outurn/${batchID}/flag`, { reason })
      toast.success('Investigation flagged on-chain.')
      setFlagging(null); setReason('')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  return (
    <div className="space-y-4">
      <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-[13px] text-red-800">
        The following batches have outurn ratios below the 18% threshold. Automatic alerts have been fired. Investigate before approving end-of-season settlement.
      </div>
      {batches.length === 0 && <p className="text-[13px] text-gray-400 text-center py-8">No outurn alerts.</p>}
      {batches.map(b => (
        <div key={b.batchID} className="bg-white rounded-xl border-l-4 border-l-red-500 border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <p className="text-[13px] font-semibold text-gray-900">{b.batchID}</p>
              <Badge text="ALERT — below 18%" variant="red" />
            </div>
            <span className="text-[20px] font-bold text-red-600">{b.outturnRatio}%</span>
          </div>
          <p className="text-[12px] text-gray-500">Cherry: {b.totalCherryKg} kg · Green bean: {b.greenBeanKg} kg · Normal range: 18–22%</p>
          {flagging !== b.batchID
            ? <button onClick={() => setFlagging(b.batchID)} className="mt-2 text-[12px] text-red-600 border border-red-200 rounded-lg px-3 py-1 hover:bg-red-50">Open investigation</button>
            : (
              <div className="mt-2 flex gap-2">
                <input value={reason} onChange={e => setReason(e.target.value)} placeholder="Reason for investigation..."
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-[12px] focus:outline-none" />
                <button onClick={() => flag(b.batchID)} className="bg-red-600 text-white rounded-lg px-3 py-1.5 text-[12px]">Flag</button>
                <button onClick={() => setFlagging(null)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-[12px] text-gray-500">Cancel</button>
              </div>
            )}
        </div>
      ))}
    </div>
  )
}
