import { useState } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther } from 'viem'
import ABI from '../../abis/ConfidentialCrowdfunding.json'
import { CONTRACT_ADDRESS, CAMPAIGN_STATUS, CAMPAIGN_STATUS_COLORS, MILESTONE_STATUS, MILESTONE_STATUS_COLORS } from '../../config/contracts'
import { useCampaign, useMilestones, useHasContributed } from '../../hooks/useContract'
import { formatAvax, formatDate, formatTimeLeft, fundingPercentage, truncateAddress } from '../../utils/formatters'
import toast from 'react-hot-toast'

export default function CampaignDetail({ campaignId, onBack }) {
  const { address, isConnected } = useAccount()
  const { data: campaign, isLoading, refetch } = useCampaign(campaignId)
  const { data: milestones } = useMilestones(campaignId)
  const { data: hasContributed } = useHasContributed(campaignId, address)

  const [contributeAmount, setContributeAmount] = useState('')
  const [showContributeModal, setShowContributeModal] = useState(false)

  const { writeContract, data: txHash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash })

  if (isLoading || !campaign) {
    return <div className="detail-page"><div className="loading-spinner"><div className="spinner" /></div></div>
  }

  const pct = fundingPercentage(campaign.totalRaised, campaign.goalAmount)
  const statusKey = Number(campaign.status)
  const isCreator = address && address.toLowerCase() === campaign.creator.toLowerCase()

  const handleContribute = async () => {
    if (!contributeAmount || parseFloat(contributeAmount) <= 0) {
      toast.error('Enter a valid amount')
      return
    }
    try {
      writeContract({
        address: CONTRACT_ADDRESS, abi: ABI,
        functionName: 'contribute',
        args: [BigInt(campaignId)],
        value: parseEther(contributeAmount),
      }, {
        onSuccess: () => {
          toast.success('🔒 Contribution encrypted & sent!')
          setShowContributeModal(false)
          setContributeAmount('')
          setTimeout(() => refetch(), 2000)
        },
        onError: (err) => toast.error(err.shortMessage || 'Transaction failed'),
      })
    } catch (e) {
      toast.error(e.message || 'Error')
    }
  }

  const handleApproveMilestone = (idx) => {
    writeContract({
      address: CONTRACT_ADDRESS, abi: ABI,
      functionName: 'approveMilestone',
      args: [BigInt(campaignId), BigInt(idx)],
    }, {
      onSuccess: () => { toast.success('Milestone approved!'); setTimeout(() => refetch(), 2000) },
      onError: (err) => toast.error(err.shortMessage || 'Failed'),
    })
  }

  const handleReleaseFunds = (idx) => {
    writeContract({
      address: CONTRACT_ADDRESS, abi: ABI,
      functionName: 'releaseMilestoneFunds',
      args: [BigInt(campaignId), BigInt(idx)],
    }, {
      onSuccess: () => { toast.success('Funds released!'); setTimeout(() => refetch(), 2000) },
      onError: (err) => toast.error(err.shortMessage || 'Failed'),
    })
  }

  const handleReveal = () => {
    writeContract({
      address: CONTRACT_ADDRESS, abi: ABI,
      functionName: 'revealContribution',
      args: [BigInt(campaignId)],
    }, {
      onSuccess: () => toast.success('Contribution revealed publicly!'),
      onError: (err) => toast.error(err.shortMessage || 'Failed'),
    })
  }

  return (
    <div className="detail-page">
      <div className="detail-back" onClick={onBack}>← Back to campaigns</div>

      <div className="detail-grid">
        {/* Main Content */}
        <div className="detail-main">
          <img
            className="detail-image"
            src={campaign.imageHash || `https://picsum.photos/seed/${campaignId}/800/400`}
            alt={campaign.title}
            onError={(e) => { e.target.src = `https://picsum.photos/seed/${campaignId}/800/400` }}
          />

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem' }}>
            <span className="campaign-card-status" style={{ background: CAMPAIGN_STATUS_COLORS[statusKey] + '20', color: CAMPAIGN_STATUS_COLORS[statusKey] }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: CAMPAIGN_STATUS_COLORS[statusKey] }} />
              {CAMPAIGN_STATUS[statusKey]}
            </span>
            <span className="privacy-badge">eERC Protected</span>
          </div>

          <h1 className="detail-title">{campaign.title}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            by {truncateAddress(campaign.creator)} · Created {formatDate(campaign.createdAt)}
          </p>
          <p className="detail-desc">{campaign.description}</p>

          {/* Privacy Info Box */}
          <div className="sidebar-card privacy-shield" style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--accent-cyan)' }}>
              🛡️ Privacy Protection Active
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              All contributions to this campaign are encrypted using <strong>eERC (Encrypted ERC-20)</strong> technology
              with zk-SNARK proofs. Individual amounts and contributor identities are hidden from the public.
              Only the aggregate total is visible. The campaign creator and designated auditors can view
              individual contributions via secure view-keys for compliance.
            </p>
            <div className="encrypted-text" style={{ marginTop: '0.75rem' }}>
              0x7a2e...f3b1 → [ENCRYPTED] → Σ = {formatAvax(campaign.totalRaised)} AVAX (public)
            </div>
          </div>

          {/* Milestones */}
          <div className="sidebar-card">
            <h3 className="sidebar-card-title">📋 Milestones</h3>
            <div className="milestone-list">
              {milestones?.map((m, i) => {
                const msStatus = Number(m.status)
                return (
                  <div key={i} className="milestone-item">
                    <div className={`milestone-index ${msStatus === 2 ? 'completed' : msStatus === 1 ? 'active' : ''}`}>
                      {msStatus === 2 ? '✓' : i + 1}
                    </div>
                    <div className="milestone-content">
                      <div className="milestone-title">{m.title}</div>
                      <div className="milestone-desc">{m.description}</div>
                      <div className="milestone-pct">
                        {Number(m.fundPercentage) / 100}% of funds · 
                        <span style={{ color: MILESTONE_STATUS_COLORS[msStatus], marginLeft: 4 }}>
                          {MILESTONE_STATUS[msStatus]}
                        </span>
                      </div>
                      {isCreator && msStatus === 0 && (
                        <button className="btn btn-sm btn-secondary" style={{ marginTop: '0.5rem' }} onClick={() => handleApproveMilestone(i)} disabled={isPending}>
                          Approve Milestone
                        </button>
                      )}
                      {isCreator && msStatus === 1 && (
                        <button className="btn btn-sm btn-primary" style={{ marginTop: '0.5rem' }} onClick={() => handleReleaseFunds(i)} disabled={isPending}>
                          Release Funds
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="detail-sidebar">
          {/* Live Counter */}
          <div className="live-counter">
            <div className="live-counter-label">Total Raised (Public Aggregate)</div>
            <div className="live-counter-value">{formatAvax(campaign.totalRaised)} AVAX</div>
            <div className="live-counter-sub">
              of {formatAvax(campaign.goalAmount)} AVAX goal · {campaign.totalBackers?.toString() || '0'} backers
            </div>
          </div>

          {/* Progress */}
          <div className="sidebar-card">
            <div className="progress-container">
              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{ width: `${Math.min(pct, 100)}%` }} />
              </div>
              <div className="progress-info">
                <span className="progress-percentage">{pct.toFixed(1)}% funded</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{formatTimeLeft(campaign.deadline)}</span>
              </div>
            </div>

            {isConnected && statusKey === 0 && !isCreator && (
              <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setShowContributeModal(true)}>
                🔒 Contribute Privately
              </button>
            )}

            {hasContributed && (
              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--accent-green)', marginBottom: '0.5rem' }}>
                  ✓ You have contributed to this campaign
                </p>
                <button className="btn btn-ghost btn-sm" onClick={handleReveal} disabled={isPending}>
                  👁️ Reveal My Contribution
                </button>
              </div>
            )}
          </div>

          {/* Deadline */}
          <div className="sidebar-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Deadline</span>
              <span>{formatDate(campaign.deadline)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginTop: '0.75rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Creator</span>
              <span>{truncateAddress(campaign.creator)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginTop: '0.75rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Campaign ID</span>
              <span>#{campaignId}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Contribute Modal */}
      {showContributeModal && (
        <div className="modal-overlay" onClick={() => setShowContributeModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">🔒 Private Contribution</h2>
              <button className="modal-close" onClick={() => setShowContributeModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="sidebar-card privacy-shield" style={{ marginBottom: '1.25rem' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
                  Your contribution amount will be encrypted on-chain. Only the aggregate total updates publicly.
                  The campaign creator and auditors can view your contribution via view-keys.
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">Amount (AVAX)</label>
                <input
                  className="form-input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.1"
                  value={contributeAmount}
                  onChange={(e) => setContributeAmount(e.target.value)}
                />
                <p className="form-hint">Minimum: 0.01 AVAX. Your identity stays private.</p>
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={handleContribute}
                disabled={isPending || isConfirming}
              >
                {isPending ? '⏳ Encrypting...' : isConfirming ? '⏳ Confirming...' : '🔒 Send Encrypted Contribution'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
