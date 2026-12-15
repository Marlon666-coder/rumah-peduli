import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { ToastProvider } from '@/context/ToastContext'
import PublicLayout from '@/layouts/PublicLayout'
import ScrollToTop from '@/components/ScrollToTop'
import ProtectedRoute from '@/components/ProtectedRoute'
import { LoadingState } from '@/components/States'

import Home from '@/pages/Home'
import Programs from '@/pages/Programs'
import ProgramDetail from '@/pages/ProgramDetail'
import Donate from '@/pages/Donate'
import DonationStatus from '@/pages/DonationStatus'
import ConfirmPayment from '@/pages/ConfirmPayment'
import FinancialReport from '@/pages/FinancialReport'
import News from '@/pages/News'
import NewsDetail from '@/pages/NewsDetail'
import Gallery from '@/pages/Gallery'
import About from '@/pages/About'
import NotFound from '@/pages/NotFound'

// Halaman admin dimuat terpisah agar pengunjung publik tidak mengunduhnya.
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'))
const Login = lazy(() => import('@/pages/admin/Login'))
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'))
const AdminDonations = lazy(() => import('@/pages/admin/Donations'))
const AdminPrograms = lazy(() => import('@/pages/admin/Programs'))
const AdminBeneficiaries = lazy(() => import('@/pages/admin/Beneficiaries'))
const AdminFinance = lazy(() => import('@/pages/admin/Finance'))
const AdminPosts = lazy(() => import('@/pages/admin/Posts'))
const AdminDocumentation = lazy(() => import('@/pages/admin/Documentation'))
const AdminBankAccounts = lazy(() => import('@/pages/admin/BankAccounts'))

export default function App() {
  return (
    // HashRouter: URL berbentuk /rumah-peduli/#/program sehingga refresh
    // halaman tidak menghasilkan 404 di GitHub Pages.
    <HashRouter>
      <ToastProvider>
        <AuthProvider>
          <ScrollToTop />
          <Suspense fallback={<LoadingState className="min-h-screen" />}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route index element={<Home />} />
                <Route path="program" element={<Programs />} />
                <Route path="program/:slug" element={<ProgramDetail />} />
                <Route path="donasi" element={<Donate />} />
                <Route path="donasi/status/:ref" element={<DonationStatus />} />
                <Route path="donasi/:slug" element={<Donate />} />
                <Route path="konfirmasi" element={<ConfirmPayment />} />
                <Route path="laporan" element={<FinancialReport />} />
                <Route path="berita" element={<News />} />
                <Route path="berita/:slug" element={<NewsDetail />} />
                <Route path="galeri" element={<Gallery />} />
                <Route path="tentang" element={<About />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route path="admin/login" element={<Login />} />
              <Route
                path="admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="donasi" element={<AdminDonations />} />
                <Route path="program" element={<AdminPrograms />} />
                <Route path="penerima" element={<AdminBeneficiaries />} />
                <Route path="keuangan" element={<AdminFinance />} />
                <Route path="berita" element={<AdminPosts />} />
                <Route path="dokumentasi" element={<AdminDocumentation />} />
                <Route path="rekening" element={<AdminBankAccounts />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  )
}
