export default function Footer() {
  return (
    <footer className="footer">
      <p>
        🔒 <strong>Confidential Crowdfunding</strong> — Privacy-Preserving Fundraising on{' '}
        <a href="https://avax.network" target="_blank" rel="noopener noreferrer">Avalanche</a>
      </p>
      <p style={{ marginTop: '0.5rem' }}>
        Built with{' '}
        <a href="https://github.com/ava-labs/EncryptedERC" target="_blank" rel="noopener noreferrer">
          eERC
        </a>{' '}
        for Team1 India SpeedRun Hackathon · {new Date().getFullYear()}
      </p>
    </footer>
  )
}
