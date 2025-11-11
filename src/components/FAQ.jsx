import React from 'react'

const faqs = [
  {
    question: 'Which wallets can I use?',
    answer: 'Phantom, Backpack, and most Solana wallets that support sign-and-send are good. We run in view-only mode on this site.'
  },
  {
    question: 'Where is Degen Chess available?',
    answer: 'Current beta is invite-only and excludes regions that restrict skill-based wagering. We geofence automatically.'
  },
  {
    question: 'How are disputes handled?',
    answer: 'Moves stream to the validator. If someone disconnects, timers resolve in favor of the player still live.'
  },
  {
    question: 'What time controls do you use?',
    answer: 'Default is 3+2 blitz. Custom controls are supported if both players agree before locking stakes.'
  },
  {
    question: 'What is your anti-cheat stance?',
    answer: 'We log move cadence and eval swings. Abusers get flagged and removed from future betas. No engine plugs allowed.'
  },
  {
    question: 'Is this responsible play?',
    answer: 'Yes. Stakes stay small, there is a cooling-off timer, and this demo does not enable real wagering.'
  }
]

export const FAQ = () => (
  <section id="faq" className="faq">
    <div className="container">
      <header style={{ marginBottom: '2rem' }}>
        <p className="tagline">Answers without fluff.</p>
        <h2 style={{ fontSize: '2rem', letterSpacing: '-0.02em' }}>FAQ</h2>
      </header>
      <div style={{ display: 'grid', gap: '1rem' }}>
        {faqs.map(({ question, answer }) => (
          <details key={question} open={question === faqs[0].question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
)
