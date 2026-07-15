import { useState } from 'react'
import { useAccount } from 'wagmi'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import Hero from './components/Hero'
import CampaignList from './components/campaign/CampaignList'
import CampaignDetail from './components/campaign/CampaignDetail'
import CreateCampaign from './components/campaign/CreateCampaign'
import { Toaster } from 'react-hot-toast'

function App() {
  const [page, setPage] = useState('home')
  const [selectedCampaignId, setSelectedCampaignId] = useState(null)
  const { isConnected } = useAccount()

  const navigateTo = (p, id = null) => {
    setPage(p)
    setSelectedCampaignId(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{ className: 'toast-custom', duration: 4000 }}
      />
      <Header
        currentPage={page}
        onNavigate={navigateTo}
      />

      {page === 'home' && (
        <>
          <Hero onNavigate={navigateTo} />
          <CampaignList
            onSelectCampaign={(id) => navigateTo('detail', id)}
            onNavigate={navigateTo}
          />
        </>
      )}

      {page === 'create' && (
        <CreateCampaign
          onSuccess={(id) => navigateTo('detail', id)}
          onBack={() => navigateTo('home')}
        />
      )}

      {page === 'detail' && selectedCampaignId && (
        <CampaignDetail
          campaignId={selectedCampaignId}
          onBack={() => navigateTo('home')}
        />
      )}

      <Footer />
    </>
  )
}

export default App
