import { useState } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther } from 'viem'
import ABI from '../../abis/ConfidentialCrowdfunding.json'
import { CONTRACT_ADDRESS } from '../../config/contracts'
import toast from 'react-hot-toast'

export default function CreateCampaign({ onSuccess, onBack }) {
  const { isConnected } = useAccount()
  const { writeContract, data: txHash, isPending } = useWriteContract()
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash: txHash })

  const [form, setForm] = useState({
    title: '', description: '', imageHash: '',
    goalAmount: '', durationDays: '30',
  })

  const [milestones, setMilestones] = useState([
    { title: '', description: '', percentage: '' },
  ])

  const updateForm = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const addMilestone = () => {
    if (milestones.length >= 10) return
    setMilestones([...milestones, { title: '', description: '', percentage: '' }])
  }

  const removeMilestone = (idx) => {
    if (milestones.length <= 1) return
    setMilestones(milestones.filter((_, i) => i !== idx))
  }

  const updateMilestone = (idx, key, value) => {
    const updated = [...milestones]
    updated[idx][key] = value
    setMilestones(updated)
  }

  const totalPercentage = milestones.reduce((sum, m) => sum + (parseInt(m.percentage) || 0), 0)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.title || !form.goalAmount || !form.durationDays) {
      toast.error('Fill in all required fields')
      return
    }

    if (totalPercentage !== 100) {
      toast.error(`Milestone percentages must sum to 100% (currently ${totalPercentage}%)`)
      return
    }

    for (const m of milestones) {
      if (!m.title || !m.percentage) {
        toast.error('Fill in all milestone fields')
        return
      }
    }

    try {
      writeContract({
        address: CONTRACT_ADDRESS, abi: ABI,
        functionName: 'createCampaign',
        args: [
          form.title,
          form.description,
          form.imageHash,
          parseEther(form.goalAmount),
          BigInt(form.durationDays),
          milestones.map(m => m.title),
          milestones.map(m => m.description),
          milestones.map(m => BigInt(parseInt(m.percentage) * 100)), // Convert to basis points
        ],
      }, {
        onSuccess: () => {
          toast.success('🎉 Campaign created successfully!')
          setTimeout(() => onSuccess(1), 2000)
        },
        onError: (err) => toast.error(err.shortMessage || 'Transaction failed'),
      })
    } catch (e) {
      toast.error(e.message || 'Error creating campaign')
    }
  }

  if (!isConnected) {
    return (
      <div className="create-page">
        <div className="empty-state">
          <div className="empty-state-icon">🔗</div>
          <h3>Connect your wallet first</h3>
          <p>You need to connect your wallet to create a campaign.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="create-page">
      <div className="detail-back" onClick={onBack}>← Back to campaigns</div>
      <h1>Create Campaign</h1>
      <p className="section-subtitle">Launch a privacy-preserving fundraising campaign on Avalanche</p>

      <form onSubmit={handleSubmit}>
        <div className="sidebar-card">
          <h3 className="sidebar-card-title">📝 Campaign Details</h3>

          <div className="form-group">
            <label className="form-label">Campaign Title *</label>
            <input className="form-input" placeholder="e.g., Build a Privacy-First Social App" value={form.title} onChange={e => updateForm('title', e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="Describe your project and why people should contribute..." value={form.description} onChange={e => updateForm('description', e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Image URL (optional)</label>
            <input className="form-input" placeholder="https://..." value={form.imageHash} onChange={e => updateForm('imageHash', e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Goal Amount (AVAX) *</label>
              <input className="form-input" type="number" step="0.01" min="0.01" placeholder="10" value={form.goalAmount} onChange={e => updateForm('goalAmount', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Duration (days) *</label>
              <input className="form-input" type="number" min="1" max="365" placeholder="30" value={form.durationDays} onChange={e => updateForm('durationDays', e.target.value)} required />
            </div>
          </div>
        </div>

        <div className="sidebar-card" style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 className="sidebar-card-title" style={{ marginBottom: 0 }}>🎯 Milestones</h3>
            <span style={{
              fontSize: '0.8rem', fontWeight: 600,
              color: totalPercentage === 100 ? 'var(--accent-green)' : 'var(--accent-amber)',
            }}>
              Total: {totalPercentage}% {totalPercentage === 100 ? '✓' : '(must be 100%)'}
            </span>
          </div>

          {milestones.map((m, i) => (
            <div key={i} className="milestone-form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Title</label>
                <input className="form-input" placeholder={`Milestone ${i + 1}`} value={m.title} onChange={e => updateMilestone(i, 'title', e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Fund %</label>
                <input className="form-input" type="number" min="1" max="100" placeholder="%" value={m.percentage} onChange={e => updateMilestone(i, 'percentage', e.target.value)} />
              </div>
              <button type="button" className="milestone-remove" onClick={() => removeMilestone(i)} disabled={milestones.length <= 1}>×</button>
            </div>
          ))}

          {milestones.length < 10 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={addMilestone} style={{ marginTop: '0.5rem' }}>
              + Add Milestone
            </button>
          )}
        </div>

        <div className="sidebar-card privacy-shield" style={{ marginTop: '1.5rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
            🔒 All contributions to your campaign will be encrypted using eERC. Contributors' identities and amounts
            remain private. You'll have view-key access to see contributor details for fulfillment.
          </p>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          style={{ width: '100%', marginTop: '1.5rem' }}
          disabled={isPending || isConfirming}
        >
          {isPending ? '⏳ Creating...' : isConfirming ? '⏳ Confirming...' : '🚀 Launch Campaign'}
        </button>
      </form>
    </div>
  )
}
