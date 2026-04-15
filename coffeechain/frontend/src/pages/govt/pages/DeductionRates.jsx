import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'

const RATE_TYPES = [
  { key: 'transport',    label: 'Transport',        basis: 'KES/kg cherry', goesTo: 'Coop', when: 'Per batch' },
  { key: 'warehousing',  label: 'Warehousing',       basis: 'KES/kg cherry', goesTo: 'Coop/Mill', when: 'Per batch' },
  { key: 'milling',      label: 'Milling fee',       basis: 'KES/kg cherry', goesTo: 'Mill', when: 'Per batch' },
  { key: 'coopLevy',     label: 'Coop levy',         basis: '% of gross', goesTo: 'Coop operations', when: 'Per batch' },
  { key: 'countyTax',    label: 'County Govt tax',   basis: '% of gross', goesTo: 'County Govt', when: 'Per batch' },
]

export default function DeductionRates() {
  const [rates, setRates] = useState({})
  const [editing, setEditing] = useState(null)
  const [editForm, setEditForm] = useState({ newRate: '', reason: '', effectiveDate: new Date().toISOString().split('T')[0] })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/pricing/rates').then(r => setRates(r.data?.deductions || {})).catch(() => {})
  }, [])

  async function saveRate() {
    setLoading(true)
    try {
      await api.post('/pricing/deduction', { rateType: editing, ...editForm })
      toast.success(`${editing} rate updated.`)
      setRates(r => ({...r, [editing]: editForm.newRate}))
      setEditing(null)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Deduction rates</h2>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Deduction type','Rate','Based on','Goes to','When applied','Action'].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {RATE_TYPES.map(r => (
              <>
                <tr key={r.key} className="border-b border-gray-50">
                  <td className="px-4 py-3 font-medium">{r.label}</td>
                  <td className="px-4 py-3 font-semibold text-[#534AB7]">{rates[r.key] || '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{r.basis}</td>
                  <td className="px-4 py-3 text-gray-500">{r.goesTo}</td>
                  <td className="px-4 py-3 text-gray-500">{r.when}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => { setEditing(r.key); setEditForm({ newRate: rates[r.key]||'', reason: '', effectiveDate: new Date().toISOString().split('T')[0] }) }}
                      className="text-[11px] border border-gray-200 rounded px-2 py-1 text-gray-600 hover:bg-gray-50">Edit rate</button>
                  </td>
                </tr>
                {editing === r.key && (
                  <tr key={r.key + '-edit'} className="bg-purple-50">
                    <td colSpan={6} className="px-4 py-3">
                      <div className="flex gap-3 items-end">
                        <div><label className="block text-[11px] font-medium text-gray-600 mb-1">New rate</label>
                          <input type="number" min="0" step="0.01" value={editForm.newRate} onChange={e => setEditForm(f => ({...f, newRate: e.target.value}))}
                            className="border border-gray-200 rounded-lg px-3 py-2 text-[13px] w-28 focus:outline-none focus:ring-2 focus:ring-[#534AB7]" /></div>
                        <div className="flex-1"><label className="block text-[11px] font-medium text-gray-600 mb-1">Reason</label>
                          <input value={editForm.reason} onChange={e => setEditForm(f => ({...f, reason: e.target.value}))} placeholder="Reason for change"
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" /></div>
                        <div><label className="block text-[11px] font-medium text-gray-600 mb-1">Effective date</label>
                          <input type="date" value={editForm.effectiveDate} onChange={e => setEditForm(f => ({...f, effectiveDate: e.target.value}))}
                            className="border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#534AB7]" /></div>
                        <button onClick={saveRate} disabled={loading} className="bg-[#534AB7] text-white rounded-lg px-3 py-2 text-[12px] font-medium disabled:opacity-60">
                          {loading ? 'Saving...' : 'Update rate'}
                        </button>
                        <button onClick={() => setEditing(null)} className="border border-gray-200 rounded-lg px-3 py-2 text-[12px] text-gray-500">Cancel</button>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-gray-400">All rates publicly visible on ledger. Any change requires County Govt Officer signature and is permanently logged.</p>
    </div>
  )
}
