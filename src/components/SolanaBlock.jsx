import React from 'react'

export const SolanaBlock = () => (
  <section id="solana">
    <div className="container">
      <div className="solana-block">
        <div>
          <p className="tagline" style={{ marginBottom: '1rem' }}>Fast lanes only.</p>
          <h2 style={{ fontSize: '2rem', letterSpacing: '-0.02em', marginBottom: '0.75rem' }}>
            Built for speed on Solana.
          </h2>
          <p style={{ color: 'var(--muted)', marginBottom: '0.75rem' }}>
            Fast lanes only. We picked Solana because waiting is not part of the game.
          </p>
          <p style={{ color: 'var(--muted)' }}>Lamport-tight fees. Near-instant finality.</p>
        </div>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem' }}>
          {['Sub-second confirmations', 'Programs audited + open review', 'Native SOL escrow'].map((item) => (
            <li key={item} style={{ color: 'var(--muted)', fontWeight: 500 }}>{item}</li>
          ))}
        </ul>
        <small>For demo only. No wagering feature active on this site.</small>
      </div>
    </div>
  </section>
)
