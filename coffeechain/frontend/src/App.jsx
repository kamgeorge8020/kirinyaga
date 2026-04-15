import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext.jsx'
import LoginPage from './pages/LoginPage.jsx'
import CoopDashboard from './pages/coop/CoopDashboard.jsx'
import MillDashboard from './pages/mill/MillDashboard.jsx'
import BuyerDashboard from './pages/buyer/BuyerDashboard.jsx'
import GovtDashboard from './pages/govt/GovtDashboard.jsx'
import BankDashboard from './pages/bank/BankDashboard.jsx'
import FarmerDashboard from './pages/farmer/FarmerDashboard.jsx'
import AuthGuard from './components/shared/AuthGuard.jsx'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard/coop/*" element={<AuthGuard role="clerk"><CoopDashboard /></AuthGuard>} />
          <Route path="/dashboard/mill/*" element={<AuthGuard role="operator"><MillDashboard /></AuthGuard>} />
          <Route path="/dashboard/buyer/*" element={<AuthGuard role="agent"><BuyerDashboard /></AuthGuard>} />
          <Route path="/dashboard/govt/*" element={<AuthGuard role="officer"><GovtDashboard /></AuthGuard>} />
          <Route path="/dashboard/bank/*" element={<AuthGuard role="officer"><BankDashboard /></AuthGuard>} />
          <Route path="/dashboard/farmer/*" element={<AuthGuard role="farmer"><FarmerDashboard /></AuthGuard>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
