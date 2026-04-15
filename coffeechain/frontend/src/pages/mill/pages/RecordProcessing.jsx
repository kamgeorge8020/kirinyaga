import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import InfoNote from '../../../components/shared/InfoNote.jsx'

const STAGES = ['PULPING', 'DRYING', 'HULLING', 'SORTING']

export default function RecordProcessing() {
  const [batches, setBatches] = useState([])
  const [form, setForm] = useState({ batchID: '', stage: 'PULPING', inputWeightKg: '', outputWeightKg: '', stageDate: new Date().toISOString().split('T')[0], moisturePercent: '', dryingMethod: '', aaKg: '', abKg: '', cKg: '', wasteKg: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/batches').then(r => setBatches((r.data||[]).filter(b => b.status === 'AT_MILL'))).catch(()=>{})
  }, [])

  function set(k,v) { setForm(f => ({...f,[k]:v})) }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await api.post('/processing/stage', form)
      toast.success(`Stage ${form.stage} recorded for ${form.batchID}.`)
      setForm(f => ({...f, stage: STAGES[STAGES.indexOf(f.stage)+1] || 'PULPING', inputWeightKg: '', outputWeightKg: '', moisturePercent: '', aaKg: '', abKg: '', cKg: '', wasteKg: ''}))
    } catch (err) { setError(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Record processing stage</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Batch ID</label>
          <select value={form.batchID} onChange={e => set('batchID', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]">
            <option value="">Select batch at mill...</option>
            {batches.map(b => <option key={b.batchID} value={b.batchID}>{b.batchID} — {b.totalCherryKg} kg</option>)}
          </select></div>
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Stage</label>
          <select value={form.stage} onChange={e => set('stage', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]">
            {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
          </select></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Input weight (kg)</label>
            <input type="number" min="0.1" step="0.1" value={form.inputWeightKg} onChange={e => set('inputWeightKg', e.target.value)} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Output weight (kg)</label>
            <input type="number" min="0.1" step="0.1" value={form.outputWeightKg} onChange={e => set('outputWeightKg', e.target.value)} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
        </div>
        <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Stage date</label>
          <input type="date" value={form.stageDate} max={new Date().toISOString().split('T')[0]} onChange={e => set('stageDate', e.target.value)} required
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
        {form.stage === 'DRYING' && <>
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Moisture % (max 12.5)</label>
            <input type="number" min="0" max="12.5" step="0.1" value={form.moisturePercent} onChange={e => set('moisturePercent', e.target.value)} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Drying method</label>
            <input value={form.dryingMethod} onChange={e => set('dryingMethod', e.target.value)} placeholder="e.g. Sun drying" required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
        </>}
        {form.stage === 'SORTING' && <>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-[12px] font-medium text-gray-600 mb-1">AA (kg)</label>
              <input type="number" min="0" step="0.1" value={form.aaKg} onChange={e => set('aaKg', e.target.value)} required
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
            <div><label className="block text-[12px] font-medium text-gray-600 mb-1">AB (kg)</label>
              <input type="number" min="0" step="0.1" value={form.abKg} onChange={e => set('abKg', e.target.value)} required
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
            <div><label className="block text-[12px] font-medium text-gray-600 mb-1">C (kg)</label>
              <input type="number" min="0" step="0.1" value={form.cKg} onChange={e => set('cKg', e.target.value)} required
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
            <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Waste (kg)</label>
              <input type="number" min="0" step="0.1" value={form.wasteKg} onChange={e => set('wasteKg', e.target.value)} required
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#378ADD]" /></div>
          </div>
          <InfoNote text="AA + AB + C + Waste must equal hulling output ±1 kg. Outturn ratio auto-calculated after sorting." />
        </>}
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-700">{error}</div>}
        <button type="submit" disabled={loading} className="w-full bg-[#378ADD] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#2a6eb5] disabled:opacity-60">
          {loading ? 'Recording...' : `Record ${form.stage} stage →`}
        </button>
      </form>
    </div>
  )
}
