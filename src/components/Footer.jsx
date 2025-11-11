import React from 'react'

export const Footer = () => (
  <footer>
    <div className="container">
      <nav>
        <a href="/terms.html">Terms</a>
        <a href="/privacy.html">Privacy</a>
        <a href="mailto:hey@degenschess.xyz">Contact</a>
        <a href="https://twitter.com/degenschess" target="_blank" rel="noreferrer">X / Twitter</a>
      </nav>
      <small>Region restrictions apply. Demo only - wagering disabled.</small>
      <small>(c) {new Date().getFullYear()} Degen Chess.</small>
    </div>
  </footer>
)
