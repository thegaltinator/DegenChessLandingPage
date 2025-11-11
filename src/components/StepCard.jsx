import React from 'react'

export const StepCard = ({ step, title, body, accent }) => {
  return (
    <article className="step-card">
      <span className="step-tag">Step {step}</span>
      <svg viewBox="0 0 64 64" role="presentation" aria-hidden="true">
        <circle cx="32" cy="32" r="28" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.4" />
        <path
          d="M10 36 C 20 28, 32 44, 54 24"
          fill="none"
          stroke={accent}
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="20" cy="22" r="4" fill={accent} opacity="0.55" />
        <circle cx="46" cy="42" r="5" fill={accent} opacity="0.35" />
      </svg>
      <h3>{title}</h3>
      <p>{body}</p>
    </article>
  )
}
