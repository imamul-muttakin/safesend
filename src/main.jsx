import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { PrivyProvider } from '@privy-io/react-auth'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PrivyProvider
      appId="cmnkfiohw007c0cl1spze3crx"
      config={{
        loginMethods: ['email', 'google'],
        appearance: {
          theme: 'dark',
        },
      }}
    >
      <App />
    </PrivyProvider>
  </StrictMode>,
)