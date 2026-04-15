import { Routes, Route, useLocation } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import DashboardLayout from '../../components/shared/DashboardLayout.jsx'
import BuyerOverview from './pages/BuyerOverview.jsx'
import PricesPage from './pages/PricesPage.jsx'
import AvailableBatches from './pages/AvailableBatches.jsx'
import SubmitOffer from './pages/SubmitOffer.jsx'
import MyPurchases from './pages/MyPurchases.jsx'
import ConfirmDelivery from './pages/ConfirmDelivery.jsx'
import TriggerPayment from './pages/TriggerPayment.jsx'
import BuyerContract from './pages/BuyerContract.jsx'
import SeasonSummary from './pages/SeasonSummary.jsx'

const ACCENT = '#D85A30'

export default function BuyerDashboard() {
  const token = localStorage.getItem('token')
  const user = token ? jwtDecode(token) : {}
  const location = useLocation()

  const sections = [
    { label: 'OVERVIEW', items: [{ label: 'Dashboard', path: '/dashboard/buyer/' }] },
    { label: 'MARKET', items: [
      { label: 'Floor & NCE prices', path: '/dashboard/buyer/prices' },
      { label: 'Available batches', path: '/dashboard/buyer/batches' },
    ]},
    { label: 'ORDERS', items: [
      { label: 'Submit purchase offer', path: '/dashboard/buyer/offer' },
      { label: 'My purchases', path: '/dashboard/buyer/purchases' },
      { label: 'Confirm delivery receipt', path: '/dashboard/buyer/confirm-delivery' },
      { label: 'Trigger payment to Bank', path: '/dashboard/buyer/trigger-payment' },
    ]},
    { label: 'CONTRACT', items: [
      { label: 'Season contract', path: '/dashboard/buyer/contract' },
      { label: 'Season summary', path: '/dashboard/buyer/summary' },
    ]},
  ]

  const titles = {
    '/dashboard/buyer/': 'Dashboard',
    '/dashboard/buyer/prices': 'Floor & NCE Prices',
    '/dashboard/buyer/batches': 'Available Batches',
    '/dashboard/buyer/offer': 'Submit Purchase Offer',
    '/dashboard/buyer/purchases': 'My Purchases',
    '/dashboard/buyer/confirm-delivery': 'Confirm Delivery Receipt',
    '/dashboard/buyer/trigger-payment': 'Trigger Payment to Bank',
    '/dashboard/buyer/contract': 'Season Contract',
    '/dashboard/buyer/summary': 'Season Summary',
  }

  return (
    <DashboardLayout sidebarSections={sections} accentColor={ACCENT}
      orgName="Kirinyaga Buyer" username={user.username || 'buyer_agent'} mspId="BuyerMSP"
      pageTitle={titles[location.pathname] || 'Dashboard'}
      seasonLabel="Season 2024 · Apr–Sep">
      <Routes>
        <Route index element={<BuyerOverview />} />
        <Route path="prices" element={<PricesPage />} />
        <Route path="batches" element={<AvailableBatches />} />
        <Route path="offer" element={<SubmitOffer />} />
        <Route path="purchases" element={<MyPurchases />} />
        <Route path="confirm-delivery" element={<ConfirmDelivery />} />
        <Route path="trigger-payment" element={<TriggerPayment />} />
        <Route path="contract" element={<BuyerContract />} />
        <Route path="summary" element={<SeasonSummary />} />
      </Routes>
    </DashboardLayout>
  )
}
