import { useState, useEffect } from "react"
import api from "../../../utils/api.js"
import Badge from "../../../components/shared/Badge.jsx"

export default function BuyerPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get("/payments/buyer-received").then(r => { setPayments(r.data||[]); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const total = payments.reduce((s,p) => s+(p.totalAmountKES||0), 0)

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-gray-900">Buyer payments received ({payments.length})</h2>
        <span className="text-[12px] text-gray-500">Total: <b className="text-[#1D9E75]">KES {total.toLocaleString()}</b></span>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{["Batch ID","Amount (KES)","Date","Status"].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.batchID} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium">{p.batchID}</td>
                <td className="px-4 py-3 font-semibold text-[#1D9E75]">KES {p.totalAmountKES?.toLocaleString()}</td>
                <td className="px-4 py-3">{p.paymentDate?.split("T")[0]}</td>
                <td className="px-4 py-3"><Badge text={p.status||"TRIGGERED"} variant="green" /></td>
              </tr>
            ))}
            {payments.length === 0 && <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">No payments received yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
