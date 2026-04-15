import { useState } from "react"
import toast from "react-hot-toast"
import api from "../../../utils/api.js"
import InfoNote from "../../../components/shared/InfoNote.jsx"

export default function RegisterAccount() {
  const [form, setForm] = useState({ farmerID: "", paymentMethod: "M-PESA", accountNumber: "" })
  const [farmerName, setFarmerName] = useState(null)
  const [farmerError, setFarmerError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  function set(k,v) { setForm(f => ({...f,[k]:v})) }

  async function checkFarmer() {
    if (!form.farmerID) return
    try { const r = await api.get("/farmers/" + form.farmerID); setFarmerName(r.data.fullName); setFarmerError(false) }
    catch { setFarmerName(null); setFarmerError(true) }
  }

  async function handleSubmit(e) {
    e.preventDefault(); setError(""); setLoading(true)
    try {
      await api.post("/accounts", form)
      toast.success("Payment account registered for " + form.farmerID)
      setForm({ farmerID: "", paymentMethod: "M-PESA", accountNumber: "" })
      setFarmerName(null)
    } catch (err) { setError(err.response?.data?.message || "Failed") }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Register farmer payment account</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Farmer ID</label>
          <input value={form.farmerID} onChange={e => set("farmerID", e.target.value)} onBlur={checkFarmer}
            placeholder="e.g. F-001" required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
          {farmerName && <p className="text-[11px] text-green-600 mt-1">{farmerName} verified</p>}
          {farmerError && <p className="text-[11px] text-red-600 mt-1">Farmer not found</p>}
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Payment method</label>
          <select value={form.paymentMethod} onChange={e => set("paymentMethod", e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]">
            <option value="M-PESA">M-PESA</option>
            <option value="EQUITY">Equity Bank</option>
            <option value="KCB">KCB</option>
            <option value="COOP_BANK">Co-operative Bank</option>
            <option value="FAMILY_BANK">Family Bank</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-600 mb-1">Account number / phone number</label>
          <input value={form.accountNumber} onChange={e => set("accountNumber", e.target.value)}
            placeholder="Full account or phone number" required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
        </div>
        <InfoNote text="Only last 4 digits stored on-chain. Full account number never visible to Coop, Mill, or County Govt. Only Bank can see payment destinations." />
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <button type="submit" disabled={loading}
          className="w-full bg-[#1D9E75] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#178a63] disabled:opacity-60">
          {loading ? "Registering..." : "Register payment account ->"}
        </button>
      </form>
    </div>
  )
}
