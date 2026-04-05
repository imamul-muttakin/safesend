import { useState, useEffect } from 'react'
import { connectWallet, sendUSDC, getBalance } from '../lib/starkzap'
import { sendClaimEmail } from '../lib/email'

function SendForm({ user }) {
  const [tab, setTab] = useState('send')
  const [toEmail, setToEmail] = useState('')
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [balance, setBalance] = useState(null)
  const [paymentLink, setPaymentLink] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    async function loadBalance() {
      try {
        const bal = await getBalance(user)
        setBalance(bal)
      } catch (e) {
        console.log('balance error:', e)
      }
    }
    if (user) loadBalance()
  }, [user])

  const handleSend = async (e) => {
  e.preventDefault()
  setLoading(true)
  setError('')

  try {
    const fromEmail = user?.email?.address || user?.google?.email
    const claimLink = `${window.location.origin}/claim?from=${btoa(fromEmail)}&amount=${amount}&msg=${encodeURIComponent(message || '')}`

    await sendClaimEmail({
      toEmail,
      fromEmail,
      amount,
      message,
      claimLink,
    })

    setSubmitted(true)
    setToEmail('')
    setAmount('')
    setMessage('')
    setTimeout(() => setSubmitted(false), 4000)
  } catch (err) {
    setError(err.message || 'something went wrong. try again.')
  } finally {
    setLoading(false)
  }
}

  const handleCreateLink = (e) => {
    e.preventDefault()
    const senderEmail = user?.email?.address || user?.google?.email
    const link = `${window.location.origin}/pay/${btoa(senderEmail)}?amount=${amount}&msg=${encodeURIComponent(message)}`
    setPaymentLink(link)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(paymentLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="send-form">
      {balance !== null && (
        <div className="balance-bar">
          <span>balance</span>
          <span className="balance-num">{balance}</span>
        </div>
      )}

      <div className="tabs">
        <button
          className={tab === 'send' ? 'active' : ''}
          onClick={() => setTab('send')}
        >
          send
        </button>
        <button
          className={tab === 'request' ? 'active' : ''}
          onClick={() => setTab('request')}
        >
          request payment
        </button>
      </div>

      {tab === 'send' && (
        <form onSubmit={handleSend}>
          <div className="field">
            <label>recipient email</label>
            <input
              type="email"
              placeholder="friend@gmail.com"
              value={toEmail}
              onChange={(e) => setToEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>amount (USDC)</label>
            <input
              type="number"
              placeholder="10"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>message (optional)</label>
            <input
              type="text"
              placeholder="for lunch yesterday 🍜"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="info-bar">
            <span className="info-tag">⚡ zero gas</span>
            <span className="info-tag">📈 earns yield</span>
            <span className="info-tag">↩ refunds in 48hr</span>
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button
            type="submit"
            className={`btn-primary ${submitted ? 'success' : ''}`}
            disabled={loading}
          >
            {loading ? 'sending...' : submitted ? '✓ sent successfully' : 'send'}
          </button>
        </form>
      )}

      {tab === 'request' && (
        <form onSubmit={handleCreateLink}>
          <div className="field">
            <label>amount (USDC)</label>
            <input
              type="number"
              placeholder="50"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>note</label>
            <input
              type="text"
              placeholder="freelance invoice, april 2026"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary">
            create payment link
          </button>

          {paymentLink && (
            <div className="payment-link-box">
              <p>share this link</p>
              <input
                type="text"
                value={paymentLink}
                readOnly
                onClick={(e) => e.target.select()}
              />
              <button type="button" onClick={handleCopy}>
                {copied ? '✓ copied!' : 'copy link'}
              </button>
            </div>
          )}
        </form>
      )}
    </div>
  )
}

export default SendForm