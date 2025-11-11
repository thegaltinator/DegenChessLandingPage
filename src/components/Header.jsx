import React, { useEffect, useState } from 'react'

export const Header = () => {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={scrolled ? 'scrolled' : ''}>
      <div className="container header-shell">
        <a href="#top" className="text-ink" aria-label="Degen Chess wordmark">
          <strong style={{ letterSpacing: '-0.04em', fontSize: '1.2rem' }}>Degen Chess</strong>
        </a>
        <nav aria-label="Primary">
          <div className="nav-actions">
            <a href="#faq">Docs</a>
            <a href="https://twitter.com/degenschess" target="_blank" rel="noreferrer">Twitter</a>
            <a href="#cta" className="button button-ghost" style={{ whiteSpace: 'nowrap' }}>Join the beta</a>
            <span className="tooltip" data-tooltip="Beta access required">
              <button type="button" className="button button-ghost" disabled>
                Connect Wallet
              </button>
            </span>
          </div>
        </nav>
      </div>
    </header>
  )
}
