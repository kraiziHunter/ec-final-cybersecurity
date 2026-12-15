export default function BrandLogo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="7"
        fill="var(--bg-secondary)"
        stroke="var(--border-color)"
        strokeWidth="1"
      />
      <path
        d="M8.5 11L13.5 16L8.5 21"
        fill="none"
        stroke="var(--text-primary)"
        strokeWidth="2.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <line
        x1="15.5"
        y1="21"
        x2="22.5"
        y2="21"
        stroke="var(--text-primary)"
        strokeWidth="2.2"
        strokeLinecap="square"
      />
      <rect x="19" y="10" width="4" height="4" rx="1" fill="var(--text-primary)" />
    </svg>
  );
}
