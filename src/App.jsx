import { useState, useEffect, useRef } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import FAQ from './components/FAQ'
import Setup from './pages/Setup'
import Dashboard from './components/Dashboard'
import { getProfile } from './lib/supabase'
import './App.css'

function Counter({ target }) {
  const [count, setCount] = useState(0)
  const [visible, setVisible] = useState(false)
  const ref = useRef()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { setVisible(entry.isIntersecting) },
      { threshold: 0.5 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) { setCount(0); return }
    const step = Math.ceil(target / 60)
    const timer = setInterval(() => {
      setCount(prev => {
        if (prev + step >= target) { clearInterval(timer); return target }
        return prev + step
      })
    }, 30)
    return () => clearInterval(timer)
  }, [visible, target])

  return <span ref={ref}>{count.toLocaleString()}</span>
}

function FadeIn({ children, delay = 0 }) {
  const [visible, setVisible] = useState(false)
  const ref = useRef()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { setVisible(entry.isIntersecting) },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.6s ease ${delay}s, transform 0.6s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  )
}

function App() {
  const { ready, authenticated, login, logout, user } = usePrivy()
  const [profile, setProfile] = useState(null)
  const [profileLoaded, setProfileLoaded] = useState(false)

  useEffect(() => {
    async function loadProfile() {
      if (!authenticated || !user) return
      const email = user?.email?.address || user?.google?.email
      const p = await getProfile(email)
      setProfile(p)
      setProfileLoaded(true)
    }
    loadProfile()
  }, [authenticated, user])

  if (!ready) return (
    <div className="loading-screen">
      <div className="loader"></div>
    </div>
  )

  return (
    <div className="app">
      {!authenticated ? (
        <div className="landing">
          <nav className="nav">
            <div className="nav-logo">SafeSend</div>
            <button className="btn-login" onClick={login}>get started →</button>
          </nav>

          <div className="hero">
            <FadeIn delay={0}>
              <div className="badge">built on starknet · powered by starkzap</div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <h1>send crypto to<br /><span className="gradient-text">anyone with an email</span></h1>
            </FadeIn>
            <FadeIn delay={0.2}>
              <p className="hero-sub">send usdc to anyone. no wallet required.</p>
            </FadeIn>
            <FadeIn delay={0.3}>
              <button className="btn-hero" onClick={login}>start sending →</button>
            </FadeIn>
          </div>

          <div className="stats">
            <div className="stat-card">
              <div className="stat-num">$0</div>
              <div className="stat-label">gas paid ever</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">&lt;2s</div>
              <div className="stat-label">transaction time</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">100%</div>
              <div className="stat-label">self custody</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">48hr</div>
              <div className="stat-label">auto refund</div>
            </div>
          </div>

          <div className="features-grid">
            {[
              { icon: '→', title: 'email to email', desc: "send to anyone. they don't need a wallet or any crypto knowledge." },
              { icon: '0', title: 'zero gas fees', desc: 'sponsored by avnu paymaster. you and your recipient pay nothing.' },
              { icon: '%', title: 'earns yield', desc: 'unclaimed funds earn yield automatically until the recipient claims.' },
              { icon: '↩', title: 'auto refund', desc: 'if unclaimed in 48 hours, funds return to you automatically.' },
              { icon: '"', title: 'send a message', desc: 'attach a personal note with every payment. like a digital envelope.' },
              { icon: '#', title: 'payment links', desc: 'create a payment request link. share it anywhere. get paid instantly.' },
            ].map((f, i) => (
              <FadeIn key={i} delay={i * 0.08}>
                <div className="feat-card">
                  <div className="feat-icon">{f.icon}</div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={0}>
            <FAQ />
          </FadeIn>

          <FadeIn delay={0}>
            <div className="cta">
              <h2>ready to send?</h2>
              <p>sign in with email or google. takes 10 seconds.</p>
              <button className="btn-hero" onClick={login}>get started →</button>
            </div>
          </FadeIn>

          <footer className="footer">
            <span>SafeSend © 2026</span>
            <span>built with starkzap SDK on starknet</span>
          </footer>
        </div>
      ) : !profileLoaded ? (
        <div className="loading-screen">
          <div className="loader"></div>
        </div>
      ) : !profile ? (
        <Setup user={user} onComplete={async () => {
          const email = user?.email?.address || user?.google?.email
          const p = await getProfile(email)
          setProfile(p)
        }} />
      ) : (
        <Dashboard
          user={user}
          profile={profile}
          onLogout={logout}
        />
      )}
    </div>
  )
}

export default App