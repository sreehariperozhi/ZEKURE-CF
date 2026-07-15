import { useAccount } from 'wagmi'
import { useCampaignCount } from '../hooks/useContract'
import { ConnectButton } from '@rainbow-me/rainbowkit'

export default function Hero({ onNavigate }) {
  const { isConnected } = useAccount()
  const { data: campaignCount } = useCampaignCount()

  return (
    <section className="hero">
      <div className="hero-badge">
        <span>🛡️</span> Privacy on Avalanche · eERC Powered
      </div>

      <h1>Confidential Crowdfunding</h1>

      <p>
        Fund projects you believe in — privately. Your contribution amount and identity
        stay encrypted on-chain, while the aggregate total remains publicly verifiable.
      </p>

      <div className="hero-actions">
        {isConnected ? (
          <>
            <button className="btn btn-primary btn-lg" onClick={() => onNavigate('create')}>
              🚀 Create Campaign
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => {
              document.getElementById('campaigns-section')?.scrollIntoView({ behavior: 'smooth' })
            }}>
              Browse Campaigns
            </button>
          </>
        ) : (
          <ConnectButton label="🔗 Connect Wallet to Start" />
        )}
      </div>

      <div className="hero-stats">
        <div className="hero-stat">
          <div className="hero-stat-value">{campaignCount?.toString() || '0'}</div>
          <div className="hero-stat-label">Campaigns</div>
        </div>
        <div className="hero-stat">
          <div className="hero-stat-value">🔒</div>
          <div className="hero-stat-label">Encrypted Contributions</div>
        </div>
        <div className="hero-stat">
          <div className="hero-stat-value">ZK</div>
          <div className="hero-stat-label">Proof Verified</div>
        </div>
      </div>
    </section>
  )
}
