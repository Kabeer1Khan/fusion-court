export function BallIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" /><path d="M12 2.5v19M2.5 12h19" /><path d="M5.2 5.2c3.2 3.4 3.2 10.2 0 13.6M18.8 5.2c-3.2 3.4-3.2 10.2 0 13.6" />
    </svg>
  )
}
export function MouseIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 36" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="32" rx="10" />
      <circle className="wheel-dot" cx="12" cy="11" r="2" fill="currentColor" stroke="none" style={{ animation: 'wheel 1.6s ease-in-out infinite' }} />
    </svg>
  )
}
