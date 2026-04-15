import { useState, useEffect } from "react"
import toast from "react-hot-toast"
import api from "../../../utils/api.js"
import InfoNote from "../../../components/shared/InfoNote.jsx"

export default function ReleasePayments() {
  const [payouts, setPayouts] = useState([])
  const [unlinked, setUnlinked] = useState([])
  const [releasing, setReleasing] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get("/settlement/preview").then(r => { setPayouts(r.data||[]); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  async function release() {
    setReleasing(true)
    try {
      const r = await api.post("/payments/release-all")
      toast.success("Season payments released to all " + (r.data.paymentResults?.length||0) + " farmers.")
    } catch (err) {
      const d = err.response?.data
      if (d?.error === "SETTLEMENT_NOT_APPROVED") toast.error("Settlement not yet approved by all 3 parties.")
      else if (d?.error === "UNLINKED_PAYMENT_ACCOUNTS") { toast.error("Some farmers have no payment accounts."); setUnlinked(d.farmers||[]) }
      else toast.error(d?.message||"Release failed")
    }
    setReleasing(false)
  }

  const total = payouts.reduce((s,p) => s+(p.netPayoutKES||0), 0)

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Release season payments</h2>
      {unlinked.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-[13px] text-red-800">
          Farmers with no payment accounts: {unlinked.join(", ")}. Register accounts before releasing.
        </div>
      )}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[12px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{["Farmer ID","Net payout (KES)","Payment method"].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {payouts.map(p => (
              <tr key={p.farmerID} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium">{p.farmerID}</td>
                <td className="px-4 py-3 font-bold text-[#1D9E75]">KES {p.netPayoutKES?.toLocaleString()}</td>
                <td className="px-4 py-3 text-gray-500">M-PESA / Bank transfer</td>
              </tr>
            ))}
            {payouts.length === 0 && <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-400">No payouts calculated yet.</td></tr>}
          </tbody>
        </table>
        {payouts.length > 0 && (
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-between text-[13px]">
            <span className="font-semibold text-gray-700">Total to release</span>
            <span className="font-bold text-[#1D9E75]">KES {total.toLocaleString()}</span>
          </div>
        )}
      </div>
      <InfoNote text="Requires ApproveSettlement signed by Coop + Bank + County Govt. All farmers must have registered payment accounts. Cannot be undone." />
      <button onClick={release} disabled={releasing}
        className="bg-[#1D9E75] text-white rounded-lg px-4 py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-60">
        {releasing ? "Releasing..." : "Release payments to all " + payouts.length + " farmers ->"}
      </button>
    </div>
  )
}
