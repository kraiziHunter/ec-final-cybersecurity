export default function BrandMark({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
    >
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
        d="M12.5 10H6.5V22H12.5M6.5 16H11.5"
        fill="none"
        stroke="var(--text-primary)"
        strokeWidth="2.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <line
        x1="16"
        y1="8.5"
        x2="16"
        y2="23.5"
        stroke="var(--text-primary)"
        strokeWidth="2"
        strokeLinecap="square"
      />
      <path
        d="M25.5 10H19.5V22H25.5"
        fill="none"
        stroke="var(--text-primary)"
        strokeWidth="2.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
