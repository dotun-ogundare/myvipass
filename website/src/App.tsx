import { Box } from '@mui/material'
import {
  Header,
  HeroSection,
  CoreValueSection,
  UseCasesSection,
  TrustSection,
  ProductPositioningSection,
  FinalCTASection,
  Footer,
} from './components'

function App() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <Box component="main" sx={{ flex: 1 }}>
        <HeroSection />
        <CoreValueSection />
        <UseCasesSection />
        <TrustSection />
        <ProductPositioningSection />
        <FinalCTASection />
      </Box>

      <Footer />
    </Box>
  )
}

export default App
