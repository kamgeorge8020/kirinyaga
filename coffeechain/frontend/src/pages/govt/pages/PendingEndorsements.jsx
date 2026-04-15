import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function PendingEndorsements() {
  const [certs, setCerts] = useState([])
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [acting, setActing] = useState(null)

  useEffect(() => {
    Promise.all([
      api.get('/grading/certificates').catch(() => ({data:[]})),
      api.get('/batches').catch(() => ({data:[]})),
    ]).then(([c, b]) => {
      setCerts((c.data||[]).filter(x => x.status === 'PENDING_COUNTY_GOVT'))
      setBatches((b.data||[]).filter(x => x.status === 'GRADED' && !x.gradeEndorsed))
      setLoading(false)
    })
  }, [])

  async function endorseGrade(batchID) {
    setActing(batchID + '-grade')
    try {
      await api.post(`/endorsements/grade/${batchID}`)
      toast.success(`Grade endorsed for ${batchID}.`)
      setBatches(b => b.filter(x => x.batchID !== batchID))
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setActing(null)
  }

  async function endorseCert(certID) {
    setActing(certID + '-cert')
    try {
      await api.post(`/endorsements/certificate/${certID}`)
      toast.success(`Certificate ${certID} activated.`)
      setCerts(c => c.filter(x => x.certID !== certID))
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setActing(null)
  }

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>

  const total = batches.length + certs.length
  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Pending endorsements ({total})</h2>
      {total === 0 && <p className="text-[13px] text-gray-400 text-center py-8">No pending endorsements.</p>}

      {batches.map(b => (
        <div key={b.batchID} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge text="Grade Assignment" variant="purple" />
              <p className="text-[13px] font-semibold text-gray-900">{b.batchID}</p>
            </div>
            <p className="text-[12px] text-gray-500">Grade: {b.overallGrade} · AA: {b.aaKg}kg · AB: {b.abKg}kg · C: {b.cKg}kg · Moisture: {b.moisturePercent}% · Defect: {b.defectPercent}%</p>
          </div>
          <button onClick={() => endorseGrade(b.batchID)} disabled={acting === b.batchID + '-grade'}
            className="bg-[#534AB7] text-white text-[12px] font-medium px-3 py-1.5 rounded-lg hover:bg-[#453da0] disabled:opacity-60">
            {acting === b.batchID + '-grade' ? 'Endorsing...' : 'Endorse grade →'}
          </button>
        </div>
      ))}

      {certs.map(c => (
        <div key={c.certID} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge text="Milling Certificate" variant="amber" />
              <p className="text-[13px] font-semibold text-gray-900">{c.certID}</p>
            </div>
            <p className="text-[12px] text-gray-500">Batch: {c.batchID} · Grade: {c.overallGrade} · Issued: {c.issuedDate?.split('T')[0]}</p>
          </div>
          <button onClick={() => endorseCert(c.certID)} disabled={acting === c.certID + '-cert'}
            className="bg-[#534AB7] text-white text-[12px] font-medium px-3 py-1.5 rounded-lg hover:bg-[#453da0] disabled:opacity-60">
            {acting === c.certID + '-cert' ? 'Activating...' : 'Activate certificate →'}
          </button>
        </div>
      ))}
    </div>
  )
}
