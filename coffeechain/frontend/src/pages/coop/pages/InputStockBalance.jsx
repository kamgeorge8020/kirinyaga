import { useState, useEffect } from 'react'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function InputStockBalance() {
  const [balance, setBalance] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/inputs/balance').then(r => { setBalance(r.data||[]); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Input stock balance</h2>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr><th className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">Input type</th>
              <th className="text-right px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">Received</th>
              <th className="text-right px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">Distributed</th>
              <th className="text-right px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">Remaining</th>
              <th className="text-right px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">Status</th>
            </tr>
          </thead>
          <tbody>
            {balance.map(b => (
              <tr key={b.inputType} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium">{b.inputType.replace(/_/g,' ')}</td>
                <td className="px-4 py-3 text-right">{b.received}</td>
                <td className="px-4 py-3 text-right">{b.distributed}</td>
                <td className="px-4 py-3 text-right font-semibold">{b.remaining}</td>
                <td className="px-4 py-3 text-right">
                  {b.received === 0 ? <Badge text="None received" variant="gray" />
                    : b.remaining === 0 ? <Badge text="Depleted" variant="red" />
                    : <Badge text="Available" variant="green" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-gray-400">Balance is enforced by smart contract. Coop cannot distribute more than received from County Govt.</p>
    </div>
  )
}
