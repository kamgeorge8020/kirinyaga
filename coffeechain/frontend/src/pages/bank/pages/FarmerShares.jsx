import { useState, useEffect } from "react"
import api from "../../../utils/api.js"

export default function FarmerShares() {
  const [payouts, setPayouts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get("/settlement/preview").then(r => { setPayouts(r.data||[]); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const totalNet = payouts.reduce((s,p) => s+(p.netPayoutKES||0), 0)

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-gray-900">Farmer payment shares</h2>
        <span className="text-[12px] text-gray-500">Total net payout: <b className="text-[#1D9E75]">KES {totalNet.toLocaleString()}</b></span>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[12px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{["Farmer ID","Gross (KES)","Govt tax","Coop levy","Loan repay","Net payout (KES)"].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {payouts.map(p => (
              <tr key={p.farmerID} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium">{p.farmerID}</td>
                <td className="px-4 py-3">KES {p.grossSeasonEarnings?.toLocaleString()}</td>
                <td className="px-4 py-3 text-red-500">-KES {p.govtTaxDeduction?.toLocaleString()||0}</td>
                <td className="px-4 py-3 text-red-500">-KES {p.coopLevyDeduction?.toLocaleString()||0}</td>
                <td className="px-4 py-3 text-red-500">-KES {p.loanRepayment?.toLocaleString()||0}</td>
                <td className="px-4 py-3 font-bold text-[#1D9E75] text-[14px]">KES {p.netPayoutKES?.toLocaleString()}</td>
              </tr>
            ))}
            {payouts.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">No payment data yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
