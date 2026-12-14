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
        d="M19.5 9L24 11.5V20.5L16 25L8 20.5V11.5L12.5 9"
        fill="none"
        stroke="var(--text-primary)"
        strokeWidth="2.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <line
        x1="16"
        y1="6.5"
        x2="16"
        y2="11"
        stroke="var(--text-primary)"
        strokeWidth="2.5"
        strokeLinecap="square"
      />
      <circle cx="16" cy="16" r="2.75" fill="var(--text-primary)" />
    </svg>
  );
}
