import { ConnectButton } from '@rainbow-me/rainbowkit'

export default function Header({ currentPage, onNavigate }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="logo" onClick={() => onNavigate('home')} style={{ cursor: 'pointer' }}>
          <div className="logo-icon">🔒</div>
          <span>ConfidentialFund</span>
        </div>

        <nav className="header-nav">
          <a
            className={currentPage === 'home' ? 'active' : ''}
            onClick={() => onNavigate('home')}
            style={{ cursor: 'pointer' }}
          >
            Campaigns
          </a>
          <a
            className={currentPage === 'create' ? 'active' : ''}
            onClick={() => onNavigate('create')}
            style={{ cursor: 'pointer' }}
          >
            Create
          </a>
          <a href="https://github.com/ava-labs/EncryptedERC" target="_blank" rel="noopener noreferrer">
            eERC Docs
          </a>
        </nav>

        <div className="header-actions">
          <ConnectButton
            showBalance={true}
            chainStatus="icon"
            accountStatus="avatar"
          />
        </div>
      </div>
    </header>
  )
}
