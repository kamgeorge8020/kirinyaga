import { useState, useEffect } from 'react'
import api from '../../../utils/api.js'

export default function PricesPage() {
  const [data, setData] = useState(null)
  const [nceHistory, setNceHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/pricing/rates').catch(() => ({data:null})),
      api.get('/pricing/nce-history').catch(() => ({data:[]})),
    ]).then(([r, h]) => { setData(r.data); setNceHistory(h.data||[]); setLoading(false) })
  }, [])

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  const floor = data?.floor || {}
  const grades = [
    { grade: 'AA', floor: floor.aaFloor },
    { grade: 'AB', floor: floor.abFloor },
    { grade: 'C',  floor: floor.cFloor  },
  ]

  return (
    <div className="space-y-5">
      <h2 className="text-[15px] font-semibold text-gray-900">Floor & NCE prices</h2>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Grade','Floor price (KES/kg)','Smart contract rule'].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {grades.map(g => (
              <tr key={g.grade} className="border-b border-gray-50">
                <td className="px-4 py-3 font-semibold text-[14px]">{g.grade}</td>
                <td className="px-4 py-3 font-bold text-[#D85A30]">KES {g.floor || '—'}/kg</td>
                <td className="px-4 py-3 text-[12px] text-red-600">Any offer below KES {g.floor} → AUTO-REJECTED</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {nceHistory.length > 0 && (
        <>
          <h3 className="text-[13px] font-semibold text-gray-800">NCE price history</h3>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-[13px]">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>{['Date','NCE AA (KES/kg)','NCE AB','NCE C','Updated by'].map(h =>
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
              </thead>
              <tbody>
                {nceHistory.map((n,i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="px-4 py-3">{n.readingDate}</td>
                    <td className="px-4 py-3 font-medium">{n.nceAA}</td>
                    <td className="px-4 py-3">{n.nceAB || '—'}</td>
                    <td className="px-4 py-3">{n.nceC || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{n.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-gray-400">Floor prices are set once per season by the County Govt Officer. NCE prices are updated throughout the season.</p>
        </>
      )}
    </div>
  )
}
