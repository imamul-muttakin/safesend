import { useState } from 'react'

const faqs = [
    {
  q: 'what is safesend and why should i use it?',
  a: "starknet is one of the most secure blockchains out there. your funds sit on starknet infrastructure, earn yield, and come back to you if unclaimed. we just made it dead simple to use."
},
  {
    q: 'do i need a crypto wallet to use safesend?',
    a: 'nope. just sign in with your email or google account. we handle everything behind the scenes.'
  },
  {
    q: 'what if the person i\'m sending to has never used crypto before?',
    a: "perfect. that's exactly who safesend is built for. they just click the link, sign in with google, and claim their money. no tutorials needed."
  },
  {
    q: 'how much does it cost to send?',
    a: 'zero. gas fees are sponsored by avnu paymaster. you pay nothing, your recipient pays nothing.'
  },
  {
    q: 'how fast does the recipient get the money?',
    a: 'instantly. starknet transactions confirm in seconds. your recipient sees the funds the moment they claim.'
  },
  {
    q: 'what happens if my recipient never claims the money?',
    a: 'if unclaimed within 48 hours, the funds automatically return to your wallet. no action needed.'
  },
  {
    q: 'what is yield and how does it work?',
    a: 'while your funds are waiting to be claimed, they earn yield automatically via starknet defi. the recipient gets the original amount + any yield earned.'
  },
  {
    q: 'can i get scammed or hacked?',
    a: "no private keys, no seed phrases — nothing to steal. built on starknet's zk infrastructure. even if someone gets your email, they can't touch your funds."
  },
  {
    q: 'can i use this to pay freelancers or send invoices?',
    a: 'yes. create a payment link with your amount and note. share it on twitter, telegram, or email. get paid in usdc directly to your wallet.'
  },
  {
    q: 'what currency can i send?',
    a: 'currently usdc on starknet. more tokens coming soon.'
  },
  {
    q: 'is this available in my country?',
    a: 'yes. safesend works globally. anyone with an email can send or receive crypto, regardless of location.'
  },
]

function FAQ() {
  const [open, setOpen] = useState(null)

  return (
    <div className="faq-section">
      <div className="faq-header">
        <h2>frequently asked questions</h2>
        <p>everything you need to know about safesend</p>
      </div>
      <div className="faq-list">
        {faqs.map((item, i) => (
          <div
            key={i}
            className={`faq-item ${open === i ? 'open' : ''}`}
            onClick={() => setOpen(open === i ? null : i)}
          >
            <div className="faq-q">
              <span>{item.q}</span>
              <span className="faq-arrow">{open === i ? '−' : '+'}</span>
            </div>
            {open === i && (
              <div className="faq-a">{item.a}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default FAQ