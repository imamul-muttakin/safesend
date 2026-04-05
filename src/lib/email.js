export async function sendClaimEmail({ toEmail, fromEmail, amount, message, claimLink }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: 'SafeSend <onboarding@resend.dev>',
      to: toEmail,
      subject: `${fromEmail} sent you $${amount} USDC`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 2rem; background: #080808; color: #fff; border-radius: 16px;">
          <h1 style="font-size: 1.5rem; font-weight: 800; margin-bottom: 0.5rem;">SafeSend<span style="color: #a78bfa;">.</span></h1>
          <p style="color: #888; margin-bottom: 2rem; font-size: 0.9rem;">someone sent you crypto</p>
          
          <div style="background: #111; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
            <p style="color: #666; font-size: 0.8rem; margin-bottom: 0.5rem;">FROM</p>
            <p style="font-weight: 600;">${fromEmail}</p>
          </div>

          <div style="background: #111; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
            <p style="color: #666; font-size: 0.8rem; margin-bottom: 0.5rem;">AMOUNT</p>
            <p style="font-size: 2rem; font-weight: 800;">$${amount} <span style="color: #666; font-size: 1rem;">USDC</span></p>
          </div>

          ${message ? `
          <div style="background: #111; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
            <p style="color: #666; font-size: 0.8rem; margin-bottom: 0.5rem;">MESSAGE</p>
            <p style="font-style: italic; color: #ccc;">"${message}"</p>
          </div>
          ` : ''}

          <div style="background: #111; border-radius: 12px; padding: 1rem; margin-bottom: 2rem; font-size: 0.8rem; color: #555;">
            ⚡ zero gas fees &nbsp;·&nbsp; 📈 earning yield &nbsp;·&nbsp; ↩ auto refund in 48hr if unclaimed
          </div>

          <a href="${claimLink}" style="display: block; background: #fff; color: #000; text-align: center; padding: 1rem; border-radius: 12px; font-weight: 700; text-decoration: none; font-size: 1rem;">
            claim your $${amount} USDC →
          </a>

          <p style="color: #333; font-size: 0.75rem; text-align: center; margin-top: 1.5rem;">
            built on starknet · powered by starkzap
          </p>
        </div>
      `,
    }),
  })

  if (!res.ok) {
    throw new Error('failed to send email')
  }

  return res.json()
}