import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import InfoNote from '../../../components/shared/InfoNote.jsx'

export default function AssignGrade() {
  const [batches, setBatches] = useState([])
  const [form, setForm] = useState({ batchID: '', overallGrade: 'AA', moisturePercent: '', defectPercent: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/batches').then(r => setBatches((r.data||[]).filter(b => b.status === 'AT_MILL'))).catch(()=>{})
  }, [])

  function set(k,v) { setForm(f => ({...f,[k]:v})) }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await api.post('/grading', form)
      toast.success(`Grade assigned for ${form.batchID}. Certificate pending County Govt.`)
      setForm({ batchID: '', overallGrade: 'AA', moisturePercent: '', defectPercent: '' })
    } catch (err) { setError(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Assign grade</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Batch ID</label>
          <select value={form.batchID} onChange={e => set('batchID', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]">
            <option value="">Select batch...</option>
            {batches.map(b => <option key={b.batchID} value={b.batchID}>{b.batchID}</option>)}
          </select></div>
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Overall grade</label>
          <select value={form.overallGrade} onChange={e => set('overallGrade', e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]">
            <option>AA</option><option>AB</option><option>C</option>
          </select></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Moisture % (max 12.5)</label>
            <input type="number" min="0" max="12.5" step="0.1" value={form.moisturePercent} onChange={e => set('moisturePercent', e.target.value)} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Defect % (max 5.0)</label>
            <input type="number" min="0" max="5" step="0.1" value={form.defectPercent} onChange={e => set('defectPercent', e.target.value)} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
        </div>
        <InfoNote variant="blue" text="Grade reads kg values from SORTING stage. Milling certificate created automatically with status PENDING_COUNTY_GOVT. Endorsement: AND(MillMSP, GovtMSP)." />
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <button type="submit" disabled={loading} className="w-full bg-[#378ADD] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#2a6eb5] disabled:opacity-60">
          {loading ? 'Assigning...' : 'Assign grade →'}
        </button>
      </form>
    </div>
  )
}
