import { useState, useEffect } from "react"
import toast from "react-hot-toast"
import api from "../../../utils/api.js"

export default function BankSettlement() {
  const [preview, setPreview] = useState([])
  const [contract, setContract] = useState(null)
  const [loading, setLoading] = useState(true)
  const [approving, setApproving] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get("/settlement/preview").catch(() => ({data:[]})),
      api.get("/contracts/active").catch(() => ({data:null})),
    ]).then(([p, c]) => { setPreview(p.data||[]); setContract(c.data); setLoading(false) })
  }, [])

  async function approve() {
    setApproving(true)
    try {
      const r = await api.post("/settlement/approve")
      toast.success(r.data.status === "APPROVED" ? "Settlement approved! You can now release payments." : "Approved. " + r.data.signaturesCollected + " of 3 collected.")
    } catch (err) { toast.error(err.response?.data?.message||"Failed") }
    setApproving(false)
  }

  const seasonComplete = contract?.status === "COMPLETED"
  const totalNet = preview.reduce((s,p) => s+(p.netPayoutKES||0), 0)

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Approve settlement</h2>
      <div className={"inline-flex items-center px-3 py-1.5 rounded-full text-[12px] font-medium " + (seasonComplete ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-gray-100 text-gray-500")}>
        {seasonComplete ? "Settlement ready - review and approve" : "Season in progress - not yet available"}
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[12px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{["Farmer ID","Gross (KES)","Deductions","Loan","Net payout (KES)"].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {preview.map(p => (
              <tr key={p.farmerID} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium">{p.farmerID}</td>
                <td className="px-4 py-3">KES {p.grossSeasonEarnings?.toLocaleString()}</td>
                <td className="px-4 py-3 text-red-500">-KES {((p.govtTaxDeduction||0)+(p.coopLevyDeduction||0)).toLocaleString()}</td>
                <td className="px-4 py-3 text-red-500">-KES {p.loanRepayment?.toLocaleString()||0}</td>
                <td className="px-4 py-3 font-bold text-[#1D9E75]">KES {p.netPayoutKES?.toLocaleString()}</td>
              </tr>
            ))}
            {preview.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No settlement data yet.</td></tr>}
          </tbody>
        </table>
        {preview.length > 0 && (
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-between text-[13px]">
            <span className="font-semibold">Total net payout</span>
            <span className="font-bold text-[#1D9E75]">KES {totalNet.toLocaleString()}</span>
          </div>
        )}
      </div>
      <button onClick={approve} disabled={!seasonComplete || approving}
        className="bg-[#1D9E75] text-white rounded-lg px-4 py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-50">
        {approving ? "Approving..." : "Approve and sign settlement ->"}
      </button>
    </div>
  )
}
