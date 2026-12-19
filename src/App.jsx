import { Route, Routes } from 'react-router-dom'
import { ToastProvider } from './components/Toast.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RouteSeo from './components/RouteSeo.jsx'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Welcome from './pages/Welcome.jsx'
import Overview from './pages/Overview.jsx'
import MyPortfolios from './pages/MyPortfolios.jsx'
import CreatePortfolio from './pages/CreatePortfolio.jsx'
import TemplatesPage from './pages/TemplatesPage.jsx'
import Analytics from './pages/Analytics.jsx'
import Settings from './pages/Settings.jsx'
import Editor from './pages/Editor.jsx'
import PrivacyPolicy from './pages/PrivacyPolicy.jsx'
import TermsOfService from './pages/TermsOfService.jsx'
import SeoLanding from './pages/SeoLanding.jsx'
import { NotFound, PreviewPage, PublicPortfolio } from './pages/PublicPages.jsx'
import { PAGES } from './seo/seoConfig.mjs'

// Resume-to-portfolio, portfolio-website-builder, portfolio-for-students, portfolio-for-developers
const LANDING_PAGES = PAGES.filter((p) => p.landing)

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        {/* Keeps the page title, description, canonical URL and robots tag correct on every route */}
        <RouteSeo />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/welcome" element={<Welcome />} />

          {/* Public pages meant to be found on Google (no login required) */}
          {LANDING_PAGES.map((p) => (
            <Route key={p.path} path={p.path} element={<SeoLanding page={p} />} />
          ))}
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />

          <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<Overview />} />
            <Route path="portfolios" element={<MyPortfolios />} />
            <Route path="create" element={<CreatePortfolio />} />
            <Route path="templates" element={<TemplatesPage />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="/dashboard/editor/:id" element={<ProtectedRoute><Editor /></ProtectedRoute>} />
          <Route path="/preview/:id" element={<ProtectedRoute><PreviewPage /></ProtectedRoute>} />

          <Route path="/p/:username" element={<PublicPortfolio />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  )
}