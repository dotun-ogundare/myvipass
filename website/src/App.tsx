import { BrowserRouter, Routes, Route } from 'react-router-dom'
import {
  HomePage,
  ReferralPage,
  AffiliatePage,
  PricingPage,
  ContactPage,
  AboutPage,
  PrivacyPolicyPage,
  TermsPage,
  DpaPage,
  ServicePage,
} from './pages'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/dpa" element={<DpaPage />} />
        <Route path="/referral" element={<ReferralPage />} />
        <Route path="/affiliate" element={<AffiliatePage />} />
        <Route path="/service" element={<ServicePage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
