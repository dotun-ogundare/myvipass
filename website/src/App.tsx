import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { HomePage, ReferralPage, AffiliatePage } from './pages'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/referral" element={<ReferralPage />} />
        <Route path="/affiliate" element={<AffiliatePage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
