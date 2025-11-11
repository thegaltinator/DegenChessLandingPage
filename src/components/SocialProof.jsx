import React from 'react'

const badges = [
  'Beta with 1,200+ matches.',
  'Open-sourced core game engine soon.'
]

export const SocialProof = () => (
  <section>
    <div className="container">
      <div className="trust-grid">
        {badges.map((badge) => (
          <div key={badge} className="badge">{badge}</div>
        ))}
        <div className="quote-card">
          "Putting SOL on the line keeps everyone honest. No chirping, just moves." - @chessdegen
        </div>
      </div>
    </div>
  </section>
)
