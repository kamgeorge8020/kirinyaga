import { useState, useEffect } from 'react'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function MillingCertificates() {
  const [certs, setCerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/grading/certificates').then(r => { setCerts(r.data||[]); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Milling certificates ({certs.length})</h2>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Cert ID','Batch ID','Grade','Moisture %','Defect %','Issued','Status'].map(h =>
              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody>
            {certs.map(c => (
              <tr key={c.certID} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium text-[12px]">{c.certID}</td>
                <td className="px-4 py-3">{c.batchID}</td>
                <td className="px-4 py-3 font-semibold">{c.overallGrade}</td>
                <td className="px-4 py-3">{c.moisturePercent}%</td>
                <td className="px-4 py-3">{c.defectPercent}%</td>
                <td className="px-4 py-3 text-[11px]">{c.issuedDate?.split('T')[0]}</td>
                <td className="px-4 py-3">
                  {c.status==='ACTIVE' ? <Badge text="ACTIVE" variant="green" /> :
                   c.status==='PENDING_COUNTY_GOVT' ? <Badge text="Pending County Govt" variant="amber" /> :
                   <Badge text={c.status} variant="gray" />}
                </td>
              </tr>
            ))}
            {certs.length === 0 && <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-400">No certificates yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
