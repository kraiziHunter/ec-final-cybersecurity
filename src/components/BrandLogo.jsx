export default function BrandLogo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect x="4" y="7" width="10.5" height="3.5" fill="var(--text-primary)" />
      <rect x="4" y="14.25" width="10.5" height="3.5" fill="var(--text-primary)" />
      <rect x="4" y="21.5" width="10.5" height="3.5" fill="var(--text-primary)" />
      <path d="M17.5 7H28V10.5H21V21.5H28V25H17.5V7Z" fill="var(--text-primary)" />
    </svg>
  );
}
