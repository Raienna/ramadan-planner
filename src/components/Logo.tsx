export default function Logo({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M6 44V24C6 13 17 9 24 3c7 6 18 10 18 21v20Z" fill="#13201D" stroke="#E8C77B" strokeWidth="2.5" />
      <path d="M31 29a10 10 0 1 1-12-12 8 8 0 0 0 12 12Z" fill="#34D399" />
      <circle cx="30" cy="19" r="2" fill="#E8C77B" />
    </svg>
  );
}