import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../../utils/api.js'
import Modal from '../../../components/shared/Modal.jsx'

export default function AllFarmers() {
  const [farmers, setFarmers] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => { loadFarmers() }, [])

  async function loadFarmers(q = '', cp = '') {
    setLoading(true)
    try {
      const res = await api.get('/farmers', { params: { search: q, collectionPoint: cp === 'All' ? '' : cp } })
      setFarmers(res.data || [])
    } catch {}
    setLoading(false)
  }

  function handleSearch() { loadFarmers(search, filter) }
  function handleChip(cp) { setFilter(cp); loadFarmers(search, cp) }

  const chips = ['All', 'Kagio', 'Baragwi', 'Kerugoya']

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-gray-900">All registered farmers ({farmers.length})</h2>
        <button onClick={() => navigate('/dashboard/coop/farmers/register')}
          className="bg-[#1D9E75] text-white text-[12px] font-medium px-3 py-1.5 rounded-lg hover:bg-[#178a63]">
          + Register farmer
        </button>
      </div>

      <div className="flex gap-2">
        <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder="Search by name, Farmer ID or location..."
          className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
        <button onClick={handleSearch} className="border border-gray-200 rounded-lg px-3 py-2 text-[12px] text-gray-600 hover:bg-gray-50">Search</button>
      </div>

      <div className="flex gap-2">
        {chips.map(c => (
          <button key={c} onClick={() => handleChip(c)}
            className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors ${filter === c ? 'bg-[#1D9E75] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {c}
          </button>
        ))}
      </div>

      {loading ? <p className="text-[12px] text-gray-400">Loading...</p> : (
        <div className="grid grid-cols-3 gap-3">
          {farmers.map(f => (
            <div key={f.farmerID} onClick={() => setSelected(f)}
              className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
              <p className="text-[10px] text-gray-400">{f.farmerID}</p>
              <p className="text-[13px] font-medium text-gray-900 mt-0.5">{f.fullName}</p>
              <p className="text-[11px] text-gray-500 mt-1">{f.location} · {f.farmSizeHa} ha</p>
            </div>
          ))}
          {farmers.length === 0 && <p className="col-span-3 text-[12px] text-gray-400">No farmers found.</p>}
        </div>
      )}

      {selected && (
        <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Farmer details"
          footer={
            <>
              <button onClick={() => { setSelected(null); navigate('/dashboard/coop/farmers/reset') }}
                className="border border-gray-200 rounded-lg px-3 py-1.5 text-[12px] text-gray-600 hover:bg-gray-50">Reset password</button>
              <button onClick={() => { setSelected(null); navigate('/dashboard/coop/batches') }}
                className="bg-[#1D9E75] text-white rounded-lg px-3 py-1.5 text-[12px] hover:bg-[#178a63]">View deliveries</button>
            </>
          }>
          <div className="space-y-2 text-[13px]">
            <div className="flex justify-between"><span className="text-gray-500">Farmer ID</span><span className="font-medium">{selected.farmerID}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Full name</span><span className="font-medium">{selected.fullName}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">National ID</span><span className="font-medium">****{selected.nationalID?.slice(-4)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Phone</span><span className="font-medium">****{selected.phoneNumber?.slice(-4)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Location</span><span className="font-medium">{selected.location}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Farm size</span><span className="font-medium">{selected.farmSizeHa} ha</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Collection point</span><span className="font-medium">{selected.collectionPoint}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Registered</span><span className="font-medium">{selected.registrationDate}</span></div>
          </div>
        </Modal>
      )}
    </div>
  )
}
