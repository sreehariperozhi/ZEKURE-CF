import { useReadContract } from 'wagmi'
import { hardhat } from 'wagmi/chains'
import ABI from '../../abis/ConfidentialCrowdfunding.json'
import { CONTRACT_ADDRESS, CAMPAIGN_STATUS, CAMPAIGN_STATUS_COLORS } from '../../config/contracts'
import { useCampaignCount } from '../../hooks/useContract'
import { formatAvax, formatTimeLeft, fundingPercentage } from '../../utils/formatters'

function CampaignCard({ campaignId, onClick }) {
  const { data: campaign, isLoading } = useReadContract({
    address: CONTRACT_ADDRESS, abi: ABI, functionName: 'getCampaign',
    args: [BigInt(campaignId)],
    chainId: hardhat.id,
  })

  if (isLoading || !campaign) {
    return <div className="campaign-card" style={{ minHeight: 380 }}><div className="loading-spinner"><div className="spinner" /></div></div>
  }

  const pct = fundingPercentage(campaign.totalRaised, campaign.goalAmount)
  const statusKey = Number(campaign.status)

  return (
    <div className="campaign-card" onClick={() => onClick(campaignId)}>
      <img
        className="campaign-card-image"
        src={campaign.imageHash || `https://picsum.photos/seed/${campaignId}/800/400`}
        alt={campaign.title}
        onError={(e) => { e.target.src = `https://picsum.photos/seed/${campaignId}/800/400` }}
      />
      <div className="campaign-card-body">
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span
            className="campaign-card-status"
            style={{ background: CAMPAIGN_STATUS_COLORS[statusKey] + '20', color: CAMPAIGN_STATUS_COLORS[statusKey] }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: CAMPAIGN_STATUS_COLORS[statusKey] }} />
            {CAMPAIGN_STATUS[statusKey]}
          </span>
          <span className="privacy-badge">eERC Protected</span>
        </div>

        <h3 className="campaign-card-title">{campaign.title}</h3>
        <p className="campaign-card-desc">{campaign.description}</p>

        <div className="progress-container">
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${Math.min(pct, 100)}%` }} />
          </div>
          <div className="progress-info">
            <span className="progress-raised">
              {formatAvax(campaign.totalRaised)} <span>/ {formatAvax(campaign.goalAmount)} AVAX</span>
            </span>
            <span className="progress-percentage">{pct.toFixed(1)}%</span>
          </div>
        </div>

        <div className="campaign-card-meta">
          <div className="meta-item">
            <span className="meta-icon">👥</span>
            <div>
              <div className="meta-value">{campaign.totalBackers?.toString() || '0'}</div>
              <div className="meta-label">Backers</div>
            </div>
          </div>
          <div className="meta-item">
            <span className="meta-icon">⏰</span>
            <div>
              <div className="meta-value">{formatTimeLeft(campaign.deadline)}</div>
              <div className="meta-label">Remaining</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CampaignList({ onSelectCampaign, onNavigate }) {
  const { data: count, isLoading } = useCampaignCount()
  const campaignCount = count ? Number(count) : 0

  return (
    <section className="section" id="campaigns-section">
      <div className="section-header">
        <div>
          <h2 className="section-title">Active Campaigns</h2>
          <p className="section-subtitle">All contributions are encrypted with eERC zero-knowledge proofs</p>
        </div>
        <button className="btn btn-secondary" onClick={() => onNavigate('create')}>
          + New Campaign
        </button>
      </div>

      {isLoading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : campaignCount === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>No campaigns yet</h3>
          <p>Be the first to create a privacy-preserving campaign!</p>
          <button className="btn btn-primary" onClick={() => onNavigate('create')} style={{ marginTop: '1rem' }}>
            Create Campaign
          </button>
        </div>
      ) : (
        <div className="campaign-grid">
          {Array.from({ length: campaignCount }, (_, i) => (
            <CampaignCard key={i + 1} campaignId={i + 1} onClick={onSelectCampaign} />
          ))}
        </div>
      )}
    </section>
  )
}
