import React from 'react'
import { StepCard } from './StepCard'

const steps = [
  {
    step: 1,
    title: 'Create a match link',
    body: 'Spin up a private link in seconds. No lobby waiting or random opponents.',
    accent: 'var(--accent-2)'
  },
  {
    step: 2,
    title: 'Choose the stake in SOL',
    body: 'Agree on the amount. Escrow locks instantly so nobody ghosts when it matters.',
    accent: 'var(--accent)'
  },
  {
    step: 3,
    title: 'Play and auto-settle',
    body: 'Finish the game, settle on-chain, and keep receipts without messy chats.',
    accent: 'var(--ink)'
  }
]

export const HowItWorks = () => (
  <section id="how-it-works">
    <div className="container">
      <header style={{ marginBottom: '2.5rem' }}>
        <p className="tagline">No theatrics. Just chess.</p>
        <h2 style={{ fontSize: '2rem', letterSpacing: '-0.02em' }}>How it works</h2>
      </header>
      <div className="steps-grid">
        {steps.map(({ step, title, body, accent }) => (
          <StepCard key={step} step={step} title={title} body={body} accent={accent} />
        ))}
      </div>
    </div>
  </section>
)
