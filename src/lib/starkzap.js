import { StarkZap, StarkSigner, OnboardStrategy, Amount, fromAddress, sepoliaTokens } from 'starkzap'

let sdk = null
let wallet = null

export async function initSDK() {
  if (sdk) return { sdk, wallet }
  
  sdk = new StarkZap({ network: 'sepolia' })
  return { sdk }
}

export async function connectWallet(privyUser) {
  const { sdk } = await initSDK()
  
  // privy user এর embedded wallet use করব
  const embeddedWallet = privyUser?.wallet

  if (!embeddedWallet) {
    throw new Error('no wallet found')
  }

  wallet = await sdk.connectWallet({
    strategy: OnboardStrategy.Privy,
    account: {
      address: embeddedWallet.address,
    },
    deploy: 'if_needed',
  })

  return wallet
}

export async function sendUSDC({ fromUser, toEmail, amount }) {
  if (!wallet) {
    wallet = await connectWallet(fromUser)
  }

  const USDC = sepoliaTokens.USDC

  const tx = await wallet.transfer(USDC, [
    {
      to: fromAddress(toEmail), // এইটা পরে email resolver দিয়ে replace হবে
      amount: Amount.parse(amount, USDC),
    },
  ])

  await tx.wait()
  return tx
}

export async function getBalance(user) {
  if (!wallet) {
    wallet = await connectWallet(user)
  }

  const USDC = sepoliaTokens.USDC
  const balance = await wallet.balanceOf(USDC)
  return balance.toFormatted()
}
