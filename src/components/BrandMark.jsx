export default function BrandMark({ compact = false }) {
  return (
    <span className={`brand-mark${compact ? ' brand-mark--compact' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <rect x="4" y="6" width="24" height="22" rx="5" />
        <path d="M10 3v6M22 3v6M4 13h24M11 18h3M18 18h3M11 23h3" />
      </svg>
    </span>
  )
}
