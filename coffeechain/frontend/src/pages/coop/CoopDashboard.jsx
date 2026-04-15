import { useState } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import DashboardLayout from '../../components/shared/DashboardLayout.jsx'
import CoopOverview from './pages/CoopOverview.jsx'
import AllFarmers from './pages/AllFarmers.jsx'
import RegisterFarmer from './pages/RegisterFarmer.jsx'
import RecordDelivery from './pages/RecordDelivery.jsx'
import ResetFarmerPassword from './pages/ResetFarmerPassword.jsx'
import ManageBatches from './pages/ManageBatches.jsx'
import RecordTransport from './pages/RecordTransport.jsx'
import SignInputReceipt from './pages/SignInputReceipt.jsx'
import DistributeInput from './pages/DistributeInput.jsx'
import InputStockBalance from './pages/InputStockBalance.jsx'
import DraftContract from './pages/DraftContract.jsx'
import SignContract from './pages/SignContract.jsx'
import CoSignSettlement from './pages/CoSignSettlement.jsx'

const ACCENT = '#1D9E75'

export default function CoopDashboard() {
  const token = localStorage.getItem('token')
  const user = token ? jwtDecode(token) : {}
  const navigate = useNavigate()
  const location = useLocation()

  const sections = [
    {
      label: 'OVERVIEW',
      items: [{ label: 'Dashboard', path: '/dashboard/coop/' }],
    },
    {
      label: 'FARMER MANAGEMENT',
      items: [
        { label: 'All farmers', path: '/dashboard/coop/farmers' },
        { label: 'Register new farmer', path: '/dashboard/coop/farmers/register' },
        { label: 'Reset farmer password', path: '/dashboard/coop/farmers/reset' },
      ],
    },
    {
      label: 'CHERRY DELIVERY',
      items: [
        { label: 'Record delivery', path: '/dashboard/coop/deliveries/record' },
        { label: 'Manage batches', path: '/dashboard/coop/batches' },
        { label: 'Record transport to mill', path: '/dashboard/coop/transport' },
      ],
    },
    {
      label: 'FARM INPUTS',
      items: [
        { label: 'Sign input receipt', path: '/dashboard/coop/inputs/sign' },
        { label: 'Distribute to farmer', path: '/dashboard/coop/inputs/distribute' },
        { label: 'Input stock balance', path: '/dashboard/coop/inputs/balance' },
      ],
    },
    {
      label: 'CONTRACTS & SETTLEMENT',
      items: [
        { label: 'Draft season contract', path: '/dashboard/coop/contracts/draft' },
        { label: 'Sign contract', path: '/dashboard/coop/contracts/sign' },
        { label: 'Co-sign settlement', path: '/dashboard/coop/settlement' },
      ],
    },
  ]

  const pageTitles = {
    '/dashboard/coop/': 'Dashboard',
    '/dashboard/coop/farmers': 'All Farmers',
    '/dashboard/coop/farmers/register': 'Register New Farmer',
    '/dashboard/coop/farmers/reset': 'Reset Farmer Password',
    '/dashboard/coop/deliveries/record': 'Record Cherry Delivery',
    '/dashboard/coop/batches': 'Manage Batches',
    '/dashboard/coop/transport': 'Record Transport to Mill',
    '/dashboard/coop/inputs/sign': 'Sign Input Receipt',
    '/dashboard/coop/inputs/distribute': 'Distribute Inputs to Farmer',
    '/dashboard/coop/inputs/balance': 'Input Stock Balance',
    '/dashboard/coop/contracts/draft': 'Draft Season Contract',
    '/dashboard/coop/contracts/sign': 'Sign Season Contract',
    '/dashboard/coop/settlement': 'Co-sign End-of-Season Settlement',
  }

  const pageTitle = pageTitles[location.pathname] || 'Dashboard'

  return (
    <DashboardLayout
      sidebarSections={sections}
      accentColor={ACCENT}
      orgName="Kirinyaga Cooperative"
      username={user.username || 'coop_clerk'}
      mspId="CoopMSP"
      pageTitle={pageTitle}
      seasonLabel="Season 2024 · Apr–Sep"
      contractStatus="Contract ACTIVE"
    >
      <Routes>
        <Route index element={<CoopOverview />} />
        <Route path="farmers" element={<AllFarmers />} />
        <Route path="farmers/register" element={<RegisterFarmer />} />
        <Route path="farmers/reset" element={<ResetFarmerPassword />} />
        <Route path="deliveries/record" element={<RecordDelivery />} />
        <Route path="batches" element={<ManageBatches />} />
        <Route path="transport" element={<RecordTransport />} />
        <Route path="inputs/sign" element={<SignInputReceipt />} />
        <Route path="inputs/distribute" element={<DistributeInput />} />
        <Route path="inputs/balance" element={<InputStockBalance />} />
        <Route path="contracts/draft" element={<DraftContract />} />
        <Route path="contracts/sign" element={<SignContract />} />
        <Route path="settlement" element={<CoSignSettlement />} />
      </Routes>
    </DashboardLayout>
  )
}
