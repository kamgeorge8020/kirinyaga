import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../../utils/api.js'
import Badge from '../../../components/shared/Badge.jsx'

export default function BuyerContract() {
  const [contract, setContract] = useState(null)
  const [loading, setLoading] = useState(true)
  const [signing, setSigning] = useState(false)

  useEffect(() => {
    api.get('/contracts/active').then(r => { setContract(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  async function sign() {
    setSigning(true)
    try {
      const r = await api.post(`/contracts/${contract.contractID}/sign`)
      toast.success(r.data.status === 'ACTIVE' ? 'Contract is now ACTIVE!' : `Signed. ${r.data.signaturesCollected} of 3 collected.`)
      setContract(c => ({...c, signedBy: {...(c.signedBy||{}), BuyerMSP: new Date().toISOString()}}))
    } catch (err) { toast.error(err.response?.data?.message || 'Signing failed') }
    setSigning(false)
  }

  const statusVariant = { DRAFT: 'gray', PENDING_SIGNATURES: 'amber', ACTIVE: 'green', COMPLETED: 'blue' }
  const parties = { CoopMSP: 'Coop Clerk', BuyerMSP: 'Buyer Agent', GovtMSP: 'County Govt Officer' }

  if (loading) return <p className="text-[12px] text-gray-400">Loading...</p>
  if (!contract) return <p className="text-[13px] text-gray-500">No active contract found.</p>

  const buyerSigned = contract.signedBy?.BuyerMSP

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-[15px] font-semibold text-gray-900">Season contract</h2>
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold text-gray-900">{contract.contractID}</p>
          <Badge text={contract.status} variant={statusVariant[contract.status] || 'gray'} />
        </div>
        <div className="grid grid-cols-2 gap-2 text-[12px] text-gray-500">
          <span>Buyer: <b className="text-gray-800">{contract.buyerName}</b></span>
          <span>Season: <b className="text-gray-800">{contract.startDate} → {contract.endDate}</b></span>
          <span>Min vol: <b className="text-gray-800">{contract.minVolumeKg?.toLocaleString()} kg</b></span>
          <span>Max vol: <b className="text-gray-800">{contract.maxVolumeKg?.toLocaleString()} kg</b></span>
        </div>
        <div className="border-t border-gray-100 pt-3 space-y-2">
          <p className="text-[11px] font-semibold text-gray-400 uppercase">Signature status</p>
          {Object.entries(parties).map(([msp, label]) => (
            <div key={msp} className="flex items-center justify-between py-1">
              <span className="text-[13px] text-gray-700">{label}</span>
              {contract.signedBy?.[msp]
                ? <span className="text-[12px] text-green-600 font-medium">✓ Signed {contract.signedBy[msp].split('T')[0]}</span>
                : <span className="text-[12px] text-amber-600">Awaiting signature</span>}
            </div>
          ))}
        </div>
        {!buyerSigned && (
          <button onClick={sign} disabled={signing}
            className="w-full bg-[#D85A30] text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-[#c24e28] disabled:opacity-60">
            {signing ? 'Signing...' : 'Sign contract →'}
          </button>
        )}
        {buyerSigned && <p className="text-center text-[12px] text-green-600 font-medium">✓ You have signed this contract</p>}
      </div>
    </div>
  )
}
