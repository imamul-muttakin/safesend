import { StarkZap, OnboardStrategy, Amount, fromAddress, getPresets } from 'starkzap'
import CartridgeController from '@cartridge/controller'
import { updateProfile } from './supabase'

let sdk = null
let wallet = null
let controller = null

export function getController() {
  if (!controller) {
    controller = new CartridgeController({
      policies: [],
      theme: 'dark',
    })
  }
  return controller
}

export async function connectWallet(user, email) {
  if (wallet) return wallet

  if (!sdk) {
    sdk = new StarkZap({ network: 'sepolia' })
  }

  const ctrl = getController()

  try {
    const { wallet: w } = await sdk.onboard({
      strategy: OnboardStrategy.Cartridge,
      cartridge: {
        controller: ctrl,
      },
      deploy: 'if_needed',
    })

    wallet = w

    // save address to supabase
    if (email && wallet.address) {
      await updateProfile(email, {
        wallet_address: wallet.address.toString(),
      })
    }

    return wallet
  } catch (err) {
    console.error('wallet connect error:', err)
    throw err
  }
}

export async function getWalletAddress(user) {
  const ctrl = getController()
  try {
    const username = await ctrl.username()
    if (username) {
      const address = await ctrl.address()
      return address
    }
  } catch {
    return null
  }
  return null
}

export async function getUSDCBalance(walletInstance) {
  try {
    if (!walletInstance) return '0.00'
    const presets = getPresets(walletInstance.getChainId())
    const USDC = presets.USDC
    if (!USDC) return '0.00'
    const balance = await walletInstance.balanceOf(USDC)
    return balance.toFormatted()
  } catch {
    return '0.00'
  }
}

export async function sendUSDC({ toAddress, amount, wallet: w }) {
  const walletToUse = w || wallet
  if (!walletToUse) throw new Error('no wallet connected')

  const presets = getPresets(walletToUse.getChainId())
  const USDC = presets.USDC

  const tx = await walletToUse.transfer(USDC, [
    {
      to: fromAddress(toAddress),
      amount: Amount.parse(amount, USDC),
    },
  ])

  await tx.wait()
  return tx
}