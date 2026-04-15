import { useState } from "react"
import toast from "react-hot-toast"
import api from "../../../utils/api.js"
import InfoNote from "../../../components/shared/InfoNote.jsx"

export default function CreditAssessment() {
  const [farmerID, setFarmerID] = useState("")
  const [farmer, setFarmer] = useState(null)
  const [history, setHistory] = useState([])
  const [loanAmount, setLoanAmount] = useState("")
  const [loading, setLoading] = useState(false)
  const [disbursing, setDisbursing] = useState(false)
  const [error, setError] = useState("")

  async function assess() {
    if (!farmerID) return
    setLoading(true); setError("")
    try {
      const [f, h] = await Promise.all([
        api.get("/farmers/" + farmerID),
        api.get("/farmers/" + farmerID + "/delivery-history"),
      ])
      setFarmer(f.data); setHistory(h.data||[])
    } catch { setError("Farmer not found") }
    setLoading(false)
  }

  const totalKg = history.reduce((s,d) => s+(d.cherryWeightKg||0), 0)
  const maxLoan = Math.round(totalKg * 0.6 * 80)

  async function disburse() {
    if (!loanAmount) return
    if (parseFloat(loanAmount) > maxLoan) { setError("Exceeds max eligibility of KES " + maxLoan.toLocaleString()); return }
    setDisbursing(true); setError("")
    try {
      await api.post("/loans/disburse", { farmerID, amountKES: loanAmount })
      toast.success("Loan of KES " + parseFloat(loanAmount).toLocaleString() + " disbursed to " + farmerID)
      setFarmerID(""); setFarmer(null); setHistory([]); setLoanAmount("")
    } catch (err) { setError(err.response?.data?.message || "Failed") }
    setDisbursing(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Credit assessment and loan disbursement</h2>
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div className="flex gap-2">
          <input value={farmerID} onChange={e => setFarmerID(e.target.value)} placeholder="Enter Farmer ID e.g. F-001"
            onKeyDown={e => e.key === "Enter" && assess()}
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
          <button onClick={assess} disabled={loading}
            className="bg-[#1D9E75] text-white rounded-lg px-4 py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-60">
            {loading ? "Loading..." : "Assess"}
          </button>
        </div>
        {error && !farmer && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        {farmer && (
          <div className="space-y-3">
            <div className="bg-gray-50 rounded-lg p-3 space-y-1.5 text-[12px]">
              <div className="flex justify-between"><span className="text-gray-500">Farmer</span><span className="font-medium">{farmer.fullName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Location</span><span>{farmer.location}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Farm size</span><span>{farmer.farmSizeHa} ha</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Season deliveries</span><span className="font-semibold">{history.length} deliveries - {totalKg.toLocaleString()} kg cherry</span></div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-[12px] font-semibold text-green-800">Maximum loan eligibility</p>
              <p className="text-[20px] font-bold text-green-700 mt-1">KES {maxLoan.toLocaleString()}</p>
              <p className="text-[11px] text-green-600 mt-1">{totalKg.toLocaleString()} kg x 60% x KES 80/kg floor estimate</p>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-gray-600 mb-1">Loan amount to disburse (KES)</label>
              <input type="number" min="1" max={maxLoan} value={loanAmount} onChange={e => setLoanAmount(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
            </div>
            <InfoNote text="Repayment: END_OF_SEASON. Deducted automatically at settlement. Endorsement: AND(BankMSP, CoopMSP)." />
            {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
            <button onClick={disburse} disabled={disbursing || !loanAmount}
              className="w-full bg-[#1D9E75] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-60">
              {disbursing ? "Disbursing..." : "Disburse loan ->"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
