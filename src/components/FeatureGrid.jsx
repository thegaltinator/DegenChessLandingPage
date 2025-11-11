import React from 'react'

const features = [
  {
    title: 'Instant challenges',
    body: 'Mint a match link, send it to your group chat, jump straight into the board.'
  },
  {
    title: 'On-chain stakes',
    body: 'Escrow on Solana keeps both sides honest. No IOUs, no Venmo screenshots.'
  },
  {
    title: 'Anti-stall rules',
    body: 'Timers nudge the game forward and auto-resolve if someone rage-quits.'
  },
  {
    title: 'Friends-only or open lobby',
    body: 'Keep it private or post the link publicly when you want new smoke.'
  }
]

export const FeatureGrid = () => (
  <section id="why">
    <div className="container">
      <header style={{ marginBottom: '2.5rem' }}>
        <p className="tagline">Play like it matters.</p>
        <h2 style={{ fontSize: '2rem', letterSpacing: '-0.02em' }}>Why Degen Chess</h2>
      </header>
      <div className="features-grid">
        {features.map((feature) => (
          <article key={feature.title} className="feature-card">
            <h3 style={{ marginBottom: '0.75rem' }}>{feature.title}</h3>
            <p style={{ color: 'var(--muted)' }}>{feature.body}</p>
          </article>
        ))}
      </div>
    </div>
  </section>
)
