import { Routes, Route, useLocation } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import DashboardLayout from '../../components/shared/DashboardLayout.jsx'
import GovtOverview from './pages/GovtOverview.jsx'
import SetFloorPrices from './pages/SetFloorPrices.jsx'
import UpdateNCE from './pages/UpdateNCE.jsx'
import DeductionRates from './pages/DeductionRates.jsx'
import PendingEndorsements from './pages/PendingEndorsements.jsx'
import OutturnAlerts from './pages/OutturnAlerts.jsx'
import GovtContract from './pages/GovtContract.jsx'
import DispatchInputs from './pages/DispatchInputs.jsx'
import MonitorDistribution from './pages/MonitorDistribution.jsx'
import AuditTax from './pages/AuditTax.jsx'
import ApproveSettlement from './pages/ApproveSettlement.jsx'

const ACCENT = '#534AB7'

export default function GovtDashboard() {
  const token = localStorage.getItem('token')
  const user = token ? jwtDecode(token) : {}
  const location = useLocation()

  const sections = [
    { label: 'OVERVIEW', items: [{ label: 'Dashboard', path: '/dashboard/govt/' }] },
    { label: 'PRICING', items: [
      { label: 'Set floor prices', path: '/dashboard/govt/floor-prices' },
      { label: 'Update NCE price', path: '/dashboard/govt/nce' },
      { label: 'Deduction rates', path: '/dashboard/govt/deductions' },
    ]},
    { label: 'REGULATORY', items: [
      { label: 'Pending endorsements', path: '/dashboard/govt/endorsements' },
      { label: 'Outurn alerts', path: '/dashboard/govt/outurn-alerts' },
      { label: 'Season contract', path: '/dashboard/govt/contract' },
    ]},
    { label: 'INPUTS & AUDIT', items: [
      { label: 'Dispatch farm inputs', path: '/dashboard/govt/dispatch-inputs' },
      { label: 'Monitor input distribution', path: '/dashboard/govt/monitor-inputs' },
      { label: 'Audit & tax records', path: '/dashboard/govt/audit' },
      { label: 'Approve settlement', path: '/dashboard/govt/settlement' },
    ]},
  ]

  const titles = {
    '/dashboard/govt/': 'Dashboard',
    '/dashboard/govt/floor-prices': 'Set Floor Prices',
    '/dashboard/govt/nce': 'Update NCE Price',
    '/dashboard/govt/deductions': 'Deduction Rates',
    '/dashboard/govt/endorsements': 'Pending Endorsements',
    '/dashboard/govt/outurn-alerts': 'Outurn Alerts',
    '/dashboard/govt/contract': 'Season Contract',
    '/dashboard/govt/dispatch-inputs': 'Dispatch Farm Inputs',
    '/dashboard/govt/monitor-inputs': 'Monitor Input Distribution',
    '/dashboard/govt/audit': 'Audit & Tax Records',
    '/dashboard/govt/settlement': 'Approve Settlement',
  }

  return (
    <DashboardLayout sidebarSections={sections} accentColor={ACCENT}
      orgName="Kirinyaga County Govt" username={user.username || 'govt_officer'} mspId="GovtMSP"
      pageTitle={titles[location.pathname] || 'Dashboard'}
      seasonLabel="Season 2024 · Apr–Sep">
      <Routes>
        <Route index element={<GovtOverview />} />
        <Route path="floor-prices" element={<SetFloorPrices />} />
        <Route path="nce" element={<UpdateNCE />} />
        <Route path="deductions" element={<DeductionRates />} />
        <Route path="endorsements" element={<PendingEndorsements />} />
        <Route path="outurn-alerts" element={<OutturnAlerts />} />
        <Route path="contract" element={<GovtContract />} />
        <Route path="dispatch-inputs" element={<DispatchInputs />} />
        <Route path="monitor-inputs" element={<MonitorDistribution />} />
        <Route path="audit" element={<AuditTax />} />
        <Route path="settlement" element={<ApproveSettlement />} />
      </Routes>
    </DashboardLayout>
  )
}
