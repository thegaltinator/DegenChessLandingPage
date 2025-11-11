# Degen Chess landing page

Premium, light-mode neumorphic site for Degen Chess built with React + Vite. No UI libraries, just hand-tuned CSS tokens and a glass board hero.

## Setup

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Key files

- `src/styles/tokens.css` and `src/styles/global.css` — design tokens, resets, tie-dye helpers.
- `src/components/` — modular sections (`Hero`, `HowItWorks`, `FeatureGrid`, `SolanaBlock`, `SocialProof`, `FAQ`, `CTABand`, `Footer`).
- `public/og.png` — share image with tie-dye backdrop + glass board.

## Editing copy

Update copy inside the section components:

- Hero + tagline: `src/components/Hero.jsx`
- Process steps: `src/components/HowItWorks.jsx`
- Features + Solana blurb: `src/components/FeatureGrid.jsx`, `src/components/SolanaBlock.jsx`
- Social proof + FAQ: `src/components/SocialProof.jsx`, `src/components/FAQ.jsx`
- CTA + footer disclaimers: `src/components/CTABand.jsx`, `src/components/Footer.jsx`

Keep the tone concise, insider, and avoid buzzwords per project brief.
