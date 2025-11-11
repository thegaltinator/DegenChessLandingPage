import React from 'react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { FeatureGrid } from './components/FeatureGrid'
import { SolanaBlock } from './components/SolanaBlock'
import { SocialProof } from './components/SocialProof'
import { FAQ } from './components/FAQ'
import { CTABand } from './components/CTABand'
import { Footer } from './components/Footer'

function App() {
  return (
    <div className="app-shell">
      <div className="tie-dye-canvas" aria-hidden="true">
        <div className="tie-dye-layer one" />
        <div className="tie-dye-layer two" />
        <div className="tie-dye-layer three" />
      </div>
      <div className="layout-shell">
        <Header />
        <main>
          <Hero />
          <HowItWorks />
          <FeatureGrid />
          <SolanaBlock />
          <SocialProof />
          <FAQ />
          <CTABand />
        </main>
        <Footer />
      </div>
    </div>
  )
}

export default App
