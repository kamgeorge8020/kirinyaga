import { Routes, Route, useLocation } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import DashboardLayout from '../../components/shared/DashboardLayout.jsx'
import MillOverview from './pages/MillOverview.jsx'
import IncomingBatches from './pages/IncomingBatches.jsx'
import RecordProcessing from './pages/RecordProcessing.jsx'
import OutturnRatios from './pages/OutturnRatios.jsx'
import AssignGrade from './pages/AssignGrade.jsx'
import MillingCertificates from './pages/MillingCertificates.jsx'
import MillContract from './pages/MillContract.jsx'

const ACCENT = '#378ADD'

export default function MillDashboard() {
  const token = localStorage.getItem('token')
  const user = token ? jwtDecode(token) : {}
  const location = useLocation()

  const sections = [
    { label: 'OVERVIEW', items: [{ label: 'Dashboard', path: '/dashboard/mill/' }] },
    { label: 'BATCHES', items: [
      { label: 'Incoming batches', path: '/dashboard/mill/incoming' },
      { label: 'Record processing', path: '/dashboard/mill/processing' },
      { label: 'Outurn ratios', path: '/dashboard/mill/outurn' },
    ]},
    { label: 'GRADING', items: [
      { label: 'Assign grade', path: '/dashboard/mill/grading' },
      { label: 'Milling certificates', path: '/dashboard/mill/certificates' },
    ]},
    { label: 'CONTRACT', items: [
      { label: 'Season contract', path: '/dashboard/mill/contract' },
    ]},
  ]

  const titles = {
    '/dashboard/mill/': 'Dashboard',
    '/dashboard/mill/incoming': 'Incoming Batches',
    '/dashboard/mill/processing': 'Record Processing',
    '/dashboard/mill/outurn': 'Outurn Ratios',
    '/dashboard/mill/grading': 'Assign Grade',
    '/dashboard/mill/certificates': 'Milling Certificates',
    '/dashboard/mill/contract': 'Season Contract',
  }

  return (
    <DashboardLayout sidebarSections={sections} accentColor={ACCENT}
      orgName="Kirinyaga Mill" username={user.username || 'mill_operator'} mspId="MillMSP"
      pageTitle={titles[location.pathname] || 'Dashboard'}
      seasonLabel="Season 2024 · Apr–Sep">
      <Routes>
        <Route index element={<MillOverview />} />
        <Route path="incoming" element={<IncomingBatches />} />
        <Route path="processing" element={<RecordProcessing />} />
        <Route path="outurn" element={<OutturnRatios />} />
        <Route path="grading" element={<AssignGrade />} />
        <Route path="certificates" element={<MillingCertificates />} />
        <Route path="contract" element={<MillContract />} />
      </Routes>
    </DashboardLayout>
  )
}
