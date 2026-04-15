import { useState, useEffect } from 'react'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function MonitorDistribution() {
  const [data, setData] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/inputs/distribution-status').then(r => { setData(r.data||[]); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Monitor input distribution</h2>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Dispatch ID','Input type','Dispatched','Receipt signed','Distributed','Remaining','Status',''].map(h =>
              <th key={h} className="text-left px-3 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {data.map(d => (
              <>
                <tr key={d.dispatchID} className="border-b border-gray-50">
                  <td className="px-3 py-3 font-medium">{d.dispatchID}</td>
                  <td className="px-3 py-3">{d.inputType?.replace(/_/g,' ')}</td>
                  <td className="px-3 py-3">{d.quantity}</td>
                  <td className="px-3 py-3">{d.coopSigned ? <Badge text="Signed" variant="green" /> : <Badge text="Pending" variant="amber" />}</td>
                  <td className="px-3 py-3">{d.distributed || 0}</td>
                  <td className="px-3 py-3 font-medium">{d.remaining}</td>
                  <td className="px-3 py-3">{d.remaining > 0 ? <Badge text="Available" variant="green" /> : <Badge text="Depleted" variant="red" />}</td>
                  <td className="px-3 py-3">
                    {d.distributions?.length > 0 && (
                      <button onClick={() => setExpanded(expanded === d.dispatchID ? null : d.dispatchID)}
                        className="text-[11px] text-[#534AB7] hover:underline">
                        {expanded === d.dispatchID ? 'Hide' : `${d.distributions.length} farmers`}
                      </button>
                    )}
                  </td>
                </tr>
                {expanded === d.dispatchID && d.distributions?.map(f => (
                  <tr key={f.farmerID} className="bg-purple-50 border-b border-gray-50">
                    <td colSpan={2} className="px-6 py-2 text-[12px] text-gray-500">↳ {f.farmerID}</td>
                    <td className="px-3 py-2 text-[12px]">{f.quantity}</td>
                    <td className="px-3 py-2 text-[12px]">KES {f.valueKES}</td>
                    <td colSpan={2} className="px-3 py-2 text-[12px]">{f.acknowledged ? <Badge text="Acknowledged" variant="green" /> : <Badge text="Pending" variant="amber" />}</td>
                    <td colSpan={2}></td>
                  </tr>
                ))}
              </>
            ))}
            {data.length === 0 && <tr><td colSpan={8} className="px-3 py-6 text-center text-gray-400">No dispatches recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
