import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'
import Modal from '../../../components/shared/Modal.jsx'

export default function ManageBatches() {
  const [tab, setTab] = useState(0)
  const [batches, setBatches] = useState([])
  const [openModal, setOpenModal] = useState(false)
  const [closeTarget, setCloseTarget] = useState(null)
  const [newBatch, setNewBatch] = useState({ collectionPoint: 'Kagio', openDate: new Date().toISOString().split('T')[0] })
  const [closeDate, setCloseDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => { load() }, [])

  async function load() {
    try { const r = await api.get('/batches'); setBatches(r.data || []) } catch {}
  }

  async function handleOpen() {
    setLoading(true)
    try {
      const r = await api.post('/batches/open', { collectionPoint: newBatch.collectionPoint })
      toast.success(`${r.data.batchID} opened at ${newBatch.collectionPoint}.`)
      setOpenModal(false); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to open batch') }
    setLoading(false)
  }

  async function handleClose() {
    setLoading(true)
    try {
      await api.post(`/batches/${closeTarget.batchID}/close`, { closeDate })
      toast.success(`${closeTarget.batchID} closed. Record transport when ready.`)
      setCloseTarget(null); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to close batch') }
    setLoading(false)
  }

  const statusBadge = s => {
    if (s==='OPEN') return <Badge text="OPEN" variant="amber" />
    if (s==='IN_TRANSIT') return <Badge text="IN TRANSIT" variant="blue" />
    if (s==='AT_MILL') return <Badge text="AT MILL" variant="green" />
    if (s==='CLOSED') return <Badge text="CLOSED" variant="gray" />
    if (s==='GRADED') return <Badge text="GRADED" variant="purple" />
    if (s==='PURCHASED') return <Badge text="PURCHASED" variant="green" />
    return <Badge text={s} variant="gray" />
  }

  const open = batches.filter(b => b.status === 'OPEN')
  const transit = batches.filter(b => ['CLOSED','IN_TRANSIT','AT_MILL'].includes(b.status))
  const tabs = ['Open batches', 'Closed & in transit', 'All season batches']

  return (
    <div className="space-y-4">
      <div className="flex gap-1 border-b border-gray-100">
        {tabs.map((t,i) => (
          <button key={i} onClick={() => setTab(i)}
            className={`px-4 py-2 text-[13px] font-medium border-b-2 transition-colors ${tab===i ? 'border-[#1D9E75] text-[#1D9E75]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Tab 0 — Open batches */}
      {tab === 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold text-gray-800">Open batches — accepting deliveries</p>
            <button onClick={() => setOpenModal(true)} className="bg-[#1D9E75] text-white text-[12px] font-medium px-3 py-1.5 rounded-lg hover:bg-[#178a63]">+ Open new batch</button>
          </div>
          {open.length === 0 && <p className="text-[13px] text-gray-400 text-center py-8">No open batches. Open a new batch to start recording deliveries.</p>}
          {open.map(b => (
            <div key={b.batchID} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2"><p className="text-[13px] font-semibold text-gray-900">{b.batchID}</p>{statusBadge(b.status)}</div>
                <p className="text-[11px] text-gray-500 mt-0.5">{b.collectionPoint} · opened {b.openDate} · {b.farmerCount} farmers · {b.totalCherryKg} kg</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => navigate('/dashboard/coop/deliveries/record')} className="border border-gray-200 rounded-lg px-3 py-1.5 text-[12px] text-gray-600 hover:bg-gray-50">Record delivery</button>
                <button onClick={() => setCloseTarget(b)} className="border border-red-200 rounded-lg px-3 py-1.5 text-[12px] text-red-600 hover:bg-red-50">Close batch</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 1 — Closed & in transit */}
      {tab === 1 && (
        <table className="w-full text-[13px]">
          <thead><tr className="border-b border-gray-100 text-[11px] text-gray-400 uppercase">
            <th className="text-left py-2">Batch ID</th><th className="text-left py-2">Farmers</th>
            <th className="text-left py-2">Cherry (kg)</th><th className="text-left py-2">Closed</th>
            <th className="text-left py-2">Status</th><th className="text-left py-2">Action</th>
          </tr></thead>
          <tbody>
            {transit.map(b => (
              <tr key={b.batchID} className="border-b border-gray-50">
                <td className="py-2 font-medium">{b.batchID}</td>
                <td className="py-2">{b.farmerCount}</td>
                <td className="py-2">{b.totalCherryKg}</td>
                <td className="py-2">{b.closeDate || '—'}</td>
                <td className="py-2">{statusBadge(b.status)}</td>
                <td className="py-2">
                  {b.status === 'CLOSED'
                    ? <button onClick={() => navigate('/dashboard/coop/transport')} className="border border-gray-200 rounded px-2 py-1 text-[11px] text-gray-600 hover:bg-gray-50">Record transport</button>
                    : <span className="text-gray-400 text-[11px]">{b.status === 'IN_TRANSIT' ? 'Awaiting mill' : 'Mill processing'}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Tab 2 — All batches */}
      {tab === 2 && (
        <table className="w-full text-[13px]">
          <thead><tr className="border-b border-gray-100 text-[11px] text-gray-400 uppercase">
            <th className="text-left py-2">Batch ID</th><th className="text-left py-2">Collection point</th>
            <th className="text-left py-2">Farmers</th><th className="text-left py-2">Cherry (kg)</th>
            <th className="text-left py-2">Opened</th><th className="text-left py-2">Status</th>
          </tr></thead>
          <tbody>
            {batches.map(b => (
              <tr key={b.batchID} className="border-b border-gray-50">
                <td className="py-2 font-medium">{b.batchID}</td>
                <td className="py-2">{b.collectionPoint}</td>
                <td className="py-2">{b.farmerCount}</td>
                <td className="py-2">{b.totalCherryKg}</td>
                <td className="py-2">{b.openDate}</td>
                <td className="py-2">{statusBadge(b.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Open batch modal */}
      <Modal isOpen={openModal} onClose={() => setOpenModal(false)} title="Open new batch"
        footer={
          <>
            <button onClick={() => setOpenModal(false)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-[12px] text-gray-600">Cancel</button>
            <button onClick={handleOpen} disabled={loading} className="bg-[#1D9E75] text-white rounded-lg px-3 py-1.5 text-[12px] font-medium disabled:opacity-60">
              {loading ? 'Opening...' : 'Open batch →'}
            </button>
          </>
        }>
        <div className="space-y-3">
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Batch ID</label>
            <input readOnly value="Auto-generated" className="w-full border border-gray-100 bg-gray-50 rounded-lg px-3 py-2 text-[13px] text-gray-400" /></div>
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Collection point</label>
            <select value={newBatch.collectionPoint} onChange={e => setNewBatch(n => ({...n, collectionPoint: e.target.value}))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]">
              <option>Kagio</option><option>Baragwi</option><option>Kerugoya</option>
            </select></div>
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Open date</label>
            <input type="date" value={newBatch.openDate} max={new Date().toISOString().split('T')[0]}
              onChange={e => setNewBatch(n => ({...n, openDate: e.target.value}))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" /></div>
        </div>
      </Modal>

      {/* Close batch modal */}
      <Modal isOpen={!!closeTarget} onClose={() => setCloseTarget(null)} title="Close batch"
        footer={
          <>
            <button onClick={() => setCloseTarget(null)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-[12px] text-gray-600">Cancel</button>
            <button onClick={handleClose} disabled={loading} className="bg-red-600 text-white rounded-lg px-3 py-1.5 text-[12px] font-medium disabled:opacity-60">
              {loading ? 'Closing...' : 'Confirm close batch'}
            </button>
          </>
        }>
        <div className="space-y-3">
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-[12px] font-semibold text-red-700">This action cannot be undone</p>
            <p className="text-[12px] text-red-600 mt-1">Closing a batch writes a permanent record to the blockchain. No new farmer deliveries can be added after closing.</p>
          </div>
          {closeTarget && (
            <div className="bg-gray-50 rounded-lg p-3 space-y-1 text-[12px]">
              <div className="flex justify-between"><span className="text-gray-500">Batch ID</span><span className="font-medium">{closeTarget.batchID}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Farmers</span><span className="font-medium">{closeTarget.farmerCount}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Cherry (kg)</span><span className="font-medium">{closeTarget.totalCherryKg}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Collection point</span><span className="font-medium">{closeTarget.collectionPoint}</span></div>
            </div>
          )}
          <div><label className="block text-[12px] font-medium text-gray-600 mb-1">Close date</label>
            <input type="date" value={closeDate} max={new Date().toISOString().split('T')[0]}
              onChange={e => setCloseDate(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-red-500" /></div>
        </div>
      </Modal>
    </div>
  )
}
