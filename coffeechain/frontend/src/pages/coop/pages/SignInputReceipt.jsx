import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function SignInputReceipt() {
  const [dispatches, setDispatches] = useState([])
  const [signing, setSigning] = useState(null)

  useEffect(() => { load() }, [])

  async function load() {
    try {
      const r = await api.get('/inputs/distribution-status')
      setDispatches((r.data||[]).filter(d => d.status === 'AWAITING_COOP_SIGNATURE'))
    } catch {}
  }

  async function sign(dispatchID) {
    setSigning(dispatchID)
    try {
      await api.post(`/inputs/${dispatchID}/sign`)
      toast.success('Receipt signed. Stock balance updated.')
      load()
    } catch (err) { toast.error(err.response?.data?.message || 'Signing failed') }
    setSigning(null)
  }

  return (
    <div className="space-y-4">
      {dispatches.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-[13px] text-amber-800">
          {dispatches.length} dispatch(es) require your on-chain signature. Once you sign, chain of custody is established and the smart contract adds stock to your balance.
        </div>
      )}
      {dispatches.length === 0 && <div className="text-center py-12 text-[13px] text-gray-400">No pending receipts. County Govt has not dispatched any inputs yet.</div>}
      {dispatches.map(d => (
        <div key={d.dispatchID} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[13px] font-semibold text-gray-900">{d.dispatchID}</p>
            <p className="text-[12px] text-gray-600 mt-0.5">{d.inputType?.replace(/_/g,' ')} — {d.quantity} units</p>
            <p className="text-[11px] text-gray-400 mt-0.5">{d.dispatchDate} · dispatched by County Govt Officer · KES {d.valueKES?.toLocaleString()}</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge text="Awaiting your signature" variant="amber" />
            <button onClick={() => sign(d.dispatchID)} disabled={signing === d.dispatchID}
              className="bg-[#1D9E75] text-white text-[12px] font-medium px-3 py-1.5 rounded-lg hover:bg-[#178a63] disabled:opacity-60">
              {signing === d.dispatchID ? 'Signing...' : 'Sign receipt on-chain'}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
