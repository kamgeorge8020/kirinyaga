import { Routes, Route, useLocation } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import DashboardLayout from '../../components/shared/DashboardLayout.jsx'
import BankOverview from './pages/BankOverview.jsx'
import RegisterAccount from './pages/RegisterAccount.jsx'
import FarmerAccounts from './pages/FarmerAccounts.jsx'
import CreditAssessment from './pages/CreditAssessment.jsx'
import ActiveLoans from './pages/ActiveLoans.jsx'
import FarmerShares from './pages/FarmerShares.jsx'
import BuyerPayments from './pages/BuyerPayments.jsx'
import ReleasePayments from './pages/ReleasePayments.jsx'
import BankSettlement from './pages/BankSettlement.jsx'

const ACCENT = "#1D9E75"

export default function BankDashboard() {
  const token = localStorage.getItem("token")
  const user = token ? jwtDecode(token) : {}
  const location = useLocation()

  const sections = [
    { label: "OVERVIEW", items: [{ label: "Dashboard", path: "/dashboard/bank/" }] },
    { label: "FARMER ACCOUNTS", items: [
      { label: "Register payment account", path: "/dashboard/bank/register-account" },
      { label: "All farmer accounts", path: "/dashboard/bank/accounts" },
    ]},
    { label: "LOANS", items: [
      { label: "Credit assessment", path: "/dashboard/bank/credit" },
      { label: "Active loans", path: "/dashboard/bank/loans" },
    ]},
    { label: "PAYMENTS", items: [
      { label: "Farmer payment shares", path: "/dashboard/bank/farmer-shares" },
      { label: "Buyer payments received", path: "/dashboard/bank/buyer-payments" },
      { label: "Release season payments", path: "/dashboard/bank/release" },
    ]},
    { label: "SETTLEMENT", items: [
      { label: "Approve settlement", path: "/dashboard/bank/settlement" },
    ]},
  ]

  const titles = {
    "/dashboard/bank/": "Dashboard",
    "/dashboard/bank/register-account": "Register Payment Account",
    "/dashboard/bank/accounts": "All Farmer Accounts",
    "/dashboard/bank/credit": "Credit Assessment",
    "/dashboard/bank/loans": "Active Loans",
    "/dashboard/bank/farmer-shares": "Farmer Payment Shares",
    "/dashboard/bank/buyer-payments": "Buyer Payments Received",
    "/dashboard/bank/release": "Release Season Payments",
    "/dashboard/bank/settlement": "Approve Settlement",
  }

  return (
    <DashboardLayout sidebarSections={sections} accentColor={ACCENT}
      orgName="Kirinyaga Bank" username={user.username || "bank_officer"} mspId="BankMSP"
      pageTitle={titles[location.pathname] || "Dashboard"}
      seasonLabel="Season 2024 · Apr-Sep">
      <Routes>
        <Route index element={<BankOverview />} />
        <Route path="register-account" element={<RegisterAccount />} />
        <Route path="accounts" element={<FarmerAccounts />} />
        <Route path="credit" element={<CreditAssessment />} />
        <Route path="loans" element={<ActiveLoans />} />
        <Route path="farmer-shares" element={<FarmerShares />} />
        <Route path="buyer-payments" element={<BuyerPayments />} />
        <Route path="release" element={<ReleasePayments />} />
        <Route path="settlement" element={<BankSettlement />} />
      </Routes>
    </DashboardLayout>
  )
}
