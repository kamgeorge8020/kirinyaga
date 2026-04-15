import { useState, useEffect } from "react"
import api from "../../../utils/api.js"
import Badge from "../../../components/shared/Badge.jsx"

export default function ActiveLoans() {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get("/loans/active").then(r => { setLoans(r.data||[]); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const total = loans.reduce((s,l) => s+(l.amountKES||0), 0)

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-gray-900">Active loans ({loans.length})</h2>
        <span className="text-[12px] text-gray-500">Total outstanding: <b className="text-amber-600">KES {total.toLocaleString()}</b></span>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{["Farmer ID","Amount (KES)","Disbursed","Repayment","Status"].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {loans.map(l => (
              <tr key={l.loanID||l.farmerID} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium">{l.farmerID}</td>
                <td className="px-4 py-3 font-semibold text-amber-600">KES {l.amountKES?.toLocaleString()}</td>
                <td className="px-4 py-3">{l.disbursementDate}</td>
                <td className="px-4 py-3">End of season</td>
                <td className="px-4 py-3">
                  {l.status === "ACTIVE_CONFIRMED" ? <Badge text="Confirmed" variant="green" /> : <Badge text="Pending Coop" variant="amber" />}
                </td>
              </tr>
            ))}
            {loans.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No active loans.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
