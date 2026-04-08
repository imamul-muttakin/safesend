import { useState, useEffect } from 'react'
import SendForm from './SendForm'
import { getWalletAddress, getUSDCBalance } from '../lib/starkzap'
import { getTransactions, updateProfile } from '../lib/supabase'

function Dashboard({ user, profile, onLogout }) {
  const [page, setPage] = useState('home')
  const [transactions, setTransactions] = useState([])
  const [balance, setBalance] = useState('0.00')
  const [walletAddress, setWalletAddress] = useState(profile?.wallet_address || '')

  const email = user?.email?.address || user?.google?.email

  const shortAddress = walletAddress
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : 'creating...'

  useEffect(() => {
    async function loadTx() {
      const txs = await getTransactions(email)
      setTransactions(txs)
    }
    loadTx()
  }, [email])

  useEffect(() => {
    async function loadWallet() {
      try {
        const addr = await getWalletAddress(user)
        if (addr) {
          setWalletAddress(addr)
          await updateProfile(email, { wallet_address: addr })
        }
        const bal = await getUSDCBalance(user)
        setBalance(bal)
      } catch (e) {
        console.log('wallet error:', e)
      }
    }
    loadWallet()
  }, [user])

  const copyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress)
    }
  }

  return (
    <div className="dash-layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="sidebar-logo">SafeSend<span className="dot">.</span></div>

          <nav className="sidebar-nav">
            <button
              className={page === 'home' ? 'nav-item active' : 'nav-item'}
              onClick={() => setPage('home')}
            >
              <span className="nav-icon">⌂</span>
              <span>home</span>
            </button>
            <button
              className={page === 'send' ? 'nav-item active' : 'nav-item'}
              onClick={() => setPage('send')}
            >
              <span className="nav-icon">↑</span>
              <span>send</span>
            </button>
            <button
              className={page === 'request' ? 'nav-item active' : 'nav-item'}
              onClick={() => setPage('request')}
            >
              <span className="nav-icon">#</span>
              <span>request</span>
            </button>
            <button
              className={page === 'history' ? 'nav-item active' : 'nav-item'}
              onClick={() => setPage('history')}
            >
              <span className="nav-icon">↻</span>
              <span>history</span>
            </button>
            <button
              className={page === 'settings' ? 'nav-item active' : 'nav-item'}
              onClick={() => setPage('settings')}
            >
              <span className="nav-icon">⚙</span>
              <span>settings</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="avatar" className="sidebar-avatar" />
            ) : (
              <div className="sidebar-avatar-placeholder">
                {profile?.display_name?.[0]?.toUpperCase() || '?'}
              </div>
            )}
            <div className="sidebar-user-info">
              <div className="sidebar-name">
                {profile?.display_name || 'anonymous'}
                {profile?.x_connected && <span className="verified-badge">✓</span>}
              </div>
              <div className="sidebar-email">{email}</div>
            </div>
          </div>
          <button className="btn-logout" onClick={onLogout}>logout</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dash-main">
        {page === 'home' && (
          <div className="page-home">
            <div className="page-header">
              <h2>home</h2>
              <p>welcome back, {profile?.display_name || 'anon'}</p>
            </div>

            <div className="wallet-card-big">
              <div className="wallet-card-top">
                <div>
                  <div className="wc-label">primary wallet</div>
                  <div className="wc-address" onClick={copyAddress} title="click to copy">
                    {shortAddress} <span className="copy-icon">⎘</span>
                  </div>
                </div>
                <div className="wc-balance">
                  <div className="wc-amount">${balance}</div>
                  <div className="wc-currency">USDC</div>
                </div>
              </div>
              <div className="wc-actions">
                <button className="wc-btn" onClick={() => setPage('send')}>
                  ↑ send
                </button>
                <button className="wc-btn">
                  ↓ deposit
                </button>
                <button className="wc-btn">
                  ↗ withdraw
                  <span className="coming-soon-tag">soon</span>
                </button>
              </div>
            </div>

            <div className="section-header">
              <h3>recent transactions</h3>
              <button className="view-all" onClick={() => setPage('history')}>view all →</button>
            </div>

            <div className="tx-list">
              {transactions.length === 0 ? (
                <div className="tx-empty">
                  <p>no transactions yet</p>
                  <span>send your first payment</span>
                </div>
              ) : (
                transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="tx-item">
                    <div className="tx-icon">
                      {tx.from_email === email ? '↑' : '↓'}
                    </div>
                    <div className="tx-left">
                      <div className="tx-email">
                        {tx.from_email === email ? tx.to_email : tx.from_email}
                      </div>
                      {tx.message && <div className="tx-message">"{tx.message}"</div>}
                    </div>
                    <div className="tx-right">
                      <div className={`tx-amount ${tx.from_email === email ? 'sent' : 'received'}`}>
                        {tx.from_email === email ? '-' : '+'}${tx.amount}
                      </div>
                      <div className={`tx-status ${tx.status}`}>{tx.status}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {page === 'send' && (
          <div className="page-send">
            <div className="page-header">
              <h2>send</h2>
              <p>send usdc to anyone via email</p>
            </div>
            <SendForm user={user} profile={profile} hideTabs={true} mode="send" />
          </div>
        )}

        {page === 'request' && (
          <div className="page-send">
            <div className="page-header">
              <h2>request payment</h2>
              <p>create a payment link and share it</p>
            </div>
            <SendForm user={user} profile={profile} hideTabs={true} mode="request" />
          </div>
        )}

        {page === 'history' && (
          <div className="page-history">
            <div className="page-header">
              <h2>history</h2>
              <p>all your transactions</p>
            </div>
            <div className="tx-list">
              {transactions.length === 0 ? (
                <div className="tx-empty">
                  <p>no transactions yet</p>
                  <span>send your first payment</span>
                </div>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="tx-item">
                    <div className="tx-icon">
                      {tx.from_email === email ? '↑' : '↓'}
                    </div>
                    <div className="tx-left">
                      <div className="tx-email">
                        {tx.from_email === email ? tx.to_email : tx.from_email}
                      </div>
                      {tx.message && <div className="tx-message">"{tx.message}"</div>}
                    </div>
                    <div className="tx-right">
                      <div className={`tx-amount ${tx.from_email === email ? 'sent' : 'received'}`}>
                        {tx.from_email === email ? '-' : '+'}${tx.amount}
                      </div>
                      <div className={`tx-status ${tx.status}`}>{tx.status}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {page === 'settings' && (
          <div className="page-settings">
            <div className="page-header">
              <h2>settings</h2>
              <p>manage your profile and wallet</p>
            </div>

            <div className="settings-section">
              <h3>profile</h3>
              <div className="settings-card">
                <div className="settings-row">
                  <span className="settings-label">name</span>
                  <span className="settings-value">{profile?.display_name}</span>
                </div>
                <div className="settings-row">
                  <span className="settings-label">email</span>
                  <span className="settings-value">{email}</span>
                </div>
                <div className="settings-row">
                  <span className="settings-label">x account</span>
                  <span className="settings-value coming-soon-text">coming soon</span>
                </div>
              </div>
            </div>

            <div className="settings-section">
              <h3>wallet</h3>
              <div className="settings-card">
                <div className="settings-row">
                  <span className="settings-label">primary wallet</span>
                  <span className="settings-value mono">{shortAddress}</span>
                </div>
                <div className="settings-row">
                  <span className="settings-label">external wallet</span>
                  <span className="settings-value coming-soon-text">connect wallet — coming soon</span>
                </div>
              </div>
            </div>

            <div className="settings-section">
              <h3>withdraw</h3>
              <div className="settings-card">
                <div className="settings-row">
                  <span className="settings-label">to external wallet</span>
                  <button className="settings-btn coming-soon-btn">coming soon</button>
                </div>
                <div className="settings-row">
                  <span className="settings-label">to bank account</span>
                  <button className="settings-btn coming-soon-btn">coming soon</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard