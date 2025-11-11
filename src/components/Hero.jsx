import React, { useEffect, useState } from 'react'

export const Hero = () => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setReduceMotion(mediaQuery.matches)
    updateMotion()
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', updateMotion)
      return () => mediaQuery.removeEventListener('change', updateMotion)
    }
    mediaQuery.addListener(updateMotion)
    return () => mediaQuery.removeListener(updateMotion)
  }, [])

  const handlePointerMove = (event) => {
    if (reduceMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    const limit = 8
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * limit
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * limit
    setTilt({ x, y })
  }

  const resetTilt = () => setTilt({ x: 0, y: 0 })

  return (
    <section className="hero-section" id="top">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="tagline">Built by chess degens for chess degens.</p>
          <h1>Outplay your friends. Stake SOL.</h1>
          <p>Challenge a friend with a link. Set the stakes. No chest-thumping DMs needed.</p>
          <div className="button-row">
            <button type="button" className="button button-primary">Start a match</button>
            <button type="button" className="button button-ghost" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
              See how it works
            </button>
          </div>
          <div className="hero-microcopy">
            <span>Beta with 1,200+ matches.</span>
            <span>Link-based invites. No lobbies.</span>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div
            className="board-shell"
            style={{ transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0)` }}
            onMouseMove={handlePointerMove}
            onMouseLeave={resetTilt}
          >
            <div className="board-grid">
              {Array.from({ length: 36 }).map((_, index) => (
                <span key={index} className="board-cell" />
              ))}
            </div>
            <div className="board-glow" />
            <span className="floating-chip" style={{ top: '-30px', left: '-20px' }} aria-hidden="true">
              Auto-settled stakes
            </span>
            <span className="floating-chip" style={{ bottom: '-30px', right: '-10px' }} aria-hidden="true">
              SOL ready
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
