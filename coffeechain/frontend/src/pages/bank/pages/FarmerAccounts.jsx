import { useState, useEffect } from "react"
import api from "../../../utils/api.js"
import Badge from "../../../components/shared/Badge.jsx"

export default function FarmerAccounts() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get("/accounts").then(r => { setAccounts(r.data||[]); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">All farmer payment accounts ({accounts.length})</h2>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{["Farmer ID","Payment method","Account (masked)","Registered","Status"].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {accounts.map(a => (
              <tr key={a.farmerID} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium">{a.farmerID}</td>
                <td className="px-4 py-3">{a.paymentMethod}</td>
                <td className="px-4 py-3 font-mono">****{a.maskedAccountNumber}</td>
                <td className="px-4 py-3 text-[11px]">{a.registrationDate?.split("T")[0]}</td>
                <td className="px-4 py-3"><Badge text="Active" variant="green" /></td>
              </tr>
            ))}
            {accounts.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No accounts registered yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
