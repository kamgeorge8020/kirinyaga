import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import api from "../../../utils/api.js"
import StatCard from "../../../components/shared/StatCard.jsx"

export default function BankOverview() {
  const [loans, setLoans] = useState([])
  const [payments, setPayments] = useState([])
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      api.get("/loans/active").catch(() => ({data:[]})),
      api.get("/payments/buyer-received").catch(() => ({data:[]})),
      api.get("/accounts").catch(() => ({data:[]})),
    ]).then(([l, p, a]) => {
      setLoans(l.data||[])
      setPayments(p.data||[])
      setAccounts(a.data||[])
      setLoading(false)
    })
  }, [])

  const totalLoans = loans.reduce((s,l) => s+(l.amountKES||0), 0)
  const totalReceived = payments.reduce((s,p) => s+(p.totalAmountKES||0), 0)
  const pendingRelease = payments.filter(p => p.status !== "RELEASED").length

  if (loading) return <div className="text-sm text-gray-400">Loading...</div>

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="ACTIVE LOANS" value={loans.length} sub={"KES " + totalLoans.toLocaleString() + " total"} valueColor="text-amber-600" />
        <StatCard label="FARMER ACCOUNTS" value={accounts.length} sub="Payment accounts registered" valueColor="text-[#1D9E75]" />
        <StatCard label="PAYMENTS RECEIVED" value={payments.length} sub={"KES " + totalReceived.toLocaleString() + " from Buyer"} />
        <StatCard label="PENDING RELEASE" value={pendingRelease} sub="To farmer accounts" valueColor="text-amber-600" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[13px] font-semibold text-gray-800">Recent loans</p>
            <button onClick={() => navigate("/dashboard/bank/loans")} className="text-[11px] border border-gray-200 rounded-lg px-2.5 py-1 text-gray-500 hover:bg-gray-50">View all</button>
          </div>
          {loans.slice(0,5).map(l => (
            <div key={l.loanID||l.farmerID} className="flex justify-between py-1.5 border-b border-gray-50 last:border-0 text-[12px]">
              <span className="text-gray-700">{l.farmerID}</span>
              <span className="font-semibold text-amber-600">KES {l.amountKES?.toLocaleString()}</span>
            </div>
          ))}
          {loans.length === 0 && <p className="text-[12px] text-gray-400">No active loans.</p>}
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[13px] font-semibold text-gray-800">Recent buyer payments</p>
            <button onClick={() => navigate("/dashboard/bank/buyer-payments")} className="text-[11px] border border-gray-200 rounded-lg px-2.5 py-1 text-gray-500 hover:bg-gray-50">View all</button>
          </div>
          {payments.slice(0,5).map(p => (
            <div key={p.batchID} className="flex justify-between py-1.5 border-b border-gray-50 last:border-0 text-[12px]">
              <span className="text-gray-700">{p.batchID}</span>
              <span className="font-semibold text-[#1D9E75]">KES {p.totalAmountKES?.toLocaleString()}</span>
            </div>
          ))}
          {payments.length === 0 && <p className="text-[12px] text-gray-400">No payments received yet.</p>}
        </div>
      </div>
    </div>
  )
}
